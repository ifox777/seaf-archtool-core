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

<template>
  <div class="plugin">
    <v-btn color="primary" v-on:click="onLoad">Загрузить EXCEL</v-btn>
  </div>
</template>

<script>
  import gateway from '@idea/gateway';
  import ExcelJS from 'exceljs';
  import yaml from 'yaml';
  import env, { Plugins } from '@front/helpers/env';

  export default {
    props: {
      profile: {
        type: Object,
        required: true
      },
      putContent: {
        type: Function,
        default: null,
        required: false
      },
      pullData: {
        type: Function,
        required: true
      },
      getContent: {
        type: Function,
        required: true
      }
    },

    data() {
      return {
        data: {}
      };
    },

    mounted() {
      if(env.isPlugin(Plugins.idea)) {
        gateway.appendListener('plugin:/idea/gateway/uploaded', this.upload);
      }
    },

    unmounted() {
      if(env.isPlugin(Plugins.idea)) {
        gateway.removeListener('plugin:/idea/gateway/uploaded', this.upload);
      }
    },

    methods: {
      async onLoad() {
        const result = window.$PAPI.upload();

        if(env.isPlugin(Plugins.vscode)) {
          result.then(res => this.upload(res));
        }
      },

      async upload(file) {
        if(env.isPlugin(Plugins.idea)) {
          gateway.removeListener('plugin:/idea/gateway/uploaded', this.upload);
        }

        const tableResult = await this.uploadWorkbook(file);
        if (!tableResult) return;

        const sources = await this.getSourceData();

        const result = await this.updateSourceData(sources);
        if (!result) return;

        for (let path in sources) {
          this.putContent(path, yaml.stringify(sources[path]));
        }

        if(env.isPlugin(Plugins.idea)) {
          gateway.appendListener('plugin:/idea/gateway/uploaded', this.upload);
        }
      },

      async uploadWorkbook(file) {
        try {
          const response = Object.values(file)[0];
          const { data } = JSON.parse(response);

          const binaryString = atob(data);

          const uint8Array1 = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            uint8Array1[i] = binaryString.charCodeAt(i);
          }

          const blob = new Blob([uint8Array1], { type: 'application/vnd.ms-excel' });

          const arrayBuffer = await blob.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);

          const workbook = new ExcelJS.Workbook();
          await workbook.xlsx.load(uint8Array);


          workbook.worksheets.forEach((list) => {
            const tables = list.getTables();

            tables.forEach(({ table, name }) => {

              const tableData = [];

              const [firstCell, lastCell] = table.tableRef.split(':');
              const { col: firstColIndex, row: firstRowIndex } = list.getCell(firstCell).fullAddress;
              const { col: lastColIndex, row: lastRowIndex } = list.getCell(lastCell).fullAddress;

              let currentRowIndex = firstRowIndex + 1;

              while (currentRowIndex <= lastRowIndex) {
                const rowData = [];
                const row = list.getRow(currentRowIndex);
                let currentColIndex = firstColIndex;

                while (currentColIndex <= lastColIndex) {
                  rowData.push(row.getCell(currentColIndex).value || null);
                  currentColIndex++;
                }
                tableData.push(rowData);
                currentRowIndex++;
              }

              this.data[name] = tableData;
            });
          });

          return this.data;
        } catch {
          // eslint-disable-next-line no-console
          console.error('Ошибка при получении данных из табллицы');
          return;
        }

      },

      async getSourceData() {
        const sources = {};
        this.profile.tables.forEach(({ output }) => sources[output] = null);
        const sourceList = Object.keys(sources);

        return Promise.all(sourceList.map(path => this.getDataFromFile(path))).then((list) => {
          list.forEach((source, index) => {
            const path = sourceList[index];
            sources[path] = source;
          });

          return sources;
        });
      },

      async updateSourceData(sources) {
        const FILE_DATA_NAME = 'file';
        const TABLE_DATA_NAME = 'table';

        for (let i = 0; i < this.profile?.tables?.length; i++) {
          const table = this.profile?.tables[i];
          const { name, output, source } = table;

          try {
            const origin = sources[output]
              ? { ...this.profile.origin, [TABLE_DATA_NAME]: `(${TABLE_DATA_NAME})`, [FILE_DATA_NAME]: `(${FILE_DATA_NAME})` }
              : { ...this.profile.origin, [TABLE_DATA_NAME]: `(${TABLE_DATA_NAME})` };

            const manifest = sources[output]
              ? { ...this.manifest, [FILE_DATA_NAME]: sources[output], [TABLE_DATA_NAME]: this.data[name] }
              : { ...this.manifest, [TABLE_DATA_NAME]: this.data[name] };

            sources[output] = await this.pullData(
              { ...this.profile, origin, source },
              null,
              this.$attrs.params,
              manifest
            );
          } catch {
            // eslint-disable-next-line no-console
            console.error(`Ошибка при выполнении JSONata выражения в tables c индексом ${i} (name: ${name}). Файл не сохранен`);
            return;
          }
        }

        return sources;
      },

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
            // eslint-disable-next-line no-console
            console.log(
              `Не удалось получить данные из файла "${path}". При сохранении, будет создан новый файл`,
              err
            );
            return null;
          });
      }

    }
  };
</script>

<style>
.plugin {
  padding: 12px;
}
</style>
