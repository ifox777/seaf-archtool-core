<!--
  Copyright (C) 2023 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber

  Contributors:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
-->

<script>
  import yaml from 'yaml';
  import env, { Plugins } from '@front/helpers/env';
  import {logger} from '../index';
  import { CellDataError } from '../lib/const';
  import uriTool from '@front/helpers/uri';
  import updateRootFilesInPutContent from '@global/helpers/plugins/updateRootFilesInPutContent';

  export default {
    methods: {
      async getDataFromFile(path) {
        return this.getContent(path)
          .then((res) => {
            let data;
            if (env.isPlugin(Plugins.idea)) {
              data = res.data;
            } else {
              data = yaml.parse(res.data);
            }
            return data;
          })
          .catch((err) => {
            logger.error( () => `Не удалось получить данные из файла "${path}". При сохранении, будет создан новый файл`, err);
            return null;
          });
      },

      mergeDataTable(slicedData) {
        for (let rowID in this.tableData) {
          const tableRow = this.tableData[rowID];

          for (let headerID in this.tableHeaders) {
            const { save } = this.tableHeaders[headerID];

            if (!save) continue;

            const { path } = save;
            let tableValue = tableRow[headerID] instanceof CellDataError
              ? null
              : tableRow[headerID];

            if (!slicedData[path]) {
              slicedData[path] = {};
            }

            if (!slicedData[path][rowID]) {
              slicedData[path][rowID] = {};
            }

            slicedData[path][rowID][headerID] = tableValue;
          }
        }
        return slicedData;
      },

      getPathList() {
        const pathList = new Set();
        for (let columnId in this.tableHeaders) {
          const { save } = this.tableHeaders[columnId];
          if (save) {
            pathList.add(save.path);
          }
        }
        return [...pathList];
      },

      async saveTableToFiles() {
        this.isDialogOpen = true;

        const pathList = this.getPathList();

        Promise.all(pathList.map((path) => this.getDataFromFile(path)))
          .then((slices) => pathList.reduce((acc, path, index) => Object.assign(acc, {[path]: slices[index]}), {}))
          .then(async(slicedFileData) => {
            let mergedSlicedData = {};
            if (this.profile.format) {
              const FILE_DATA_NAME = 'file';
              const TABLE_DATA_NAME = 'table';
              const FULL_TABLE_DATA_NAME = 'full_table';

              const slicedTableData = this.mergeDataTable({});

              for (let path in slicedFileData) {

                const extraData = {
                  [TABLE_DATA_NAME]: slicedTableData[path],
                  [FULL_TABLE_DATA_NAME]: this.tableData
                };

                if (slicedFileData[path]) {
                  Object.assign(extraData, { [FILE_DATA_NAME]: slicedFileData[path] });
                }

                try {
                  mergedSlicedData[path] = await this.pullProfileData(this.profile.format, extraData);
                } catch (e) {
                  throw new Error(`
                    Произошла ошибка при попытки трансформации данных.
                    Проверте возможность применения описанного JSONata выражения в "format".
                  `);
                }

              }
            } else {
              mergedSlicedData = this.mergeDataTable(slicedFileData);
            }

            return mergedSlicedData;
          })
          .then((mergedSlicedData) => {
            yaml.scalarOptions.null.nullStr = this.tableOptions.nullStr;
            const yamlOption = { simpleKeys: true };
            return Object.keys(mergedSlicedData).reduce((acc, path) => {
              const yamlString = yaml.stringify(mergedSlicedData[path], yamlOption);
              return Object.assign(acc, {[path]: yamlString});
            }, {});
          })
          .then((yamledSlicedData) => {
            if (env.isBackendMode) {
              this.putContent(yamledSlicedData);
            } else {
              if(this.updateIndexFile) {
                const updatedImports = updateRootFilesInPutContent({
                  baseUri: uriTool.getBaseURIOfPath(this.profile.$base),
                  rootUri: env.rootManifest,
                  indexFileName: this.updateIndexFile,
                  commitData: yamledSlicedData
                });
                Object.assign(yamledSlicedData, updatedImports);
              }

              for (let path in yamledSlicedData) {
                this.putContent(path, yamledSlicedData[path]);
              }
            }

            this.markStorageAboutTableSaving();
            this.clearCache();
          })
          .catch((e) => {
            this.activeDialog = {
              type: 'error',
              message: e?.message || 'Произошла ошибка при сохранении данных.'
            };
          });
      }
    }
  };
</script>
