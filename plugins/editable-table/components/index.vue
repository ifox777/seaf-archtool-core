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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2024
-->

<template>
  <div class="plugin">
    <dh-table
      v-if="!loading && activeDialog?.type !== 'error'"
      v-bind:key="tableLength"
      v-bind:table-data="tableData"
      v-bind:headers="Object.values(tableHeaders)"
      v-bind:table-options="tableOptions"
      v-bind:selected-rows="selectedRows"
      v-bind:on-select="onSelect"
      v-on:fill-column-with-ai="handleFillColumnWithAI">
      <v-tooltip v-if="tableOptions.editable" bottom>
        <template #activator="{ on, attrs }">
          <v-btn icon color="primary" fab class="action-button" v-bind="attrs" v-on:click="saveTableToFiles" v-on="on">
            <v-icon medium>
              mdi-content-save-outline
            </v-icon>
          </v-btn>
        </template>
        <span>Сохранить</span>
      </v-tooltip>

      <v-tooltip v-if="tableOptions.hasExcelExport" bottom>
        <template #activator="{ on, attrs }">
          <v-btn
            icon
            color="primary"
            fab
            class="action-button"
            v-bind="attrs"
            v-on:click="handleExportToExcel"
            v-on="on">
            <v-icon medium>
              mdi-export
            </v-icon>
          </v-btn>
        </template>
        <span>Экспорт в Excel</span>
      </v-tooltip>

      <v-tooltip v-if="tableOptions.editable" bottom>
        <template #activator="{ on, attrs }">
          <v-btn
            icon
            color="primary"
            fab
            class="action-button"
            v-bind="attrs"
            v-on="on"
            v-on:click="startNewRowCreating">
            <v-icon medium>
              mdi-playlist-plus
            </v-icon>
          </v-btn>
        </template>
        <span>Добавить строку</span>
      </v-tooltip>

      <v-tooltip v-if="tableOptions.editable && tableOptions.selection" bottom>
        <template #activator="{ on, attrs }">
          <v-btn
            class="action-button"
            icon
            color="primary"
            v-bind:disabled="selectedRows.length === 0"
            fab
            v-bind="attrs"
            v-on:click="activeDialog = { type: 'mass-fill' }"
            v-on="on">
            <v-icon medium>
              mdi-playlist-edit
            </v-icon>
          </v-btn>
        </template>
        <span>Заполнить выделенное</span>
      </v-tooltip>

      <v-tooltip v-if="tableOptions.editable" bottom>
        <template #activator="{ on, attrs }">
          <v-btn icon color="primary" fab class="action-button" v-bind="attrs" v-on:click="reload" v-on="on">
            <v-icon medium>
              mdi-reload
            </v-icon>
          </v-btn>
        </template>
        <span>Перезагрузить таблицу</span>
      </v-tooltip>
    </dh-table>

    <template v-if="activeDialog">
      <v-overlay v-model="activeDialog" />
      <v-dialog v-model="activeDialog" hide-overlay max-width="600" persistent>
        <v-alert v-if="activeDialog?.type === 'error'" class="alert" type="error">{{ activeDialog?.message }}</v-alert>
        <mass-fill
          v-if="activeDialog?.type === 'mass-fill'"
          v-bind:headers="Object.values(tableHeaders)"
          v-on:click-save="massDataFill"
          v-on:click-cancel="activeDialog = null" />
        <new-row
          v-else-if="activeDialog?.type === 'new-row'"
          v-bind:table-rows="Object.keys(tableData)"
          v-on:click-save="createNewRow"
          v-on:click-cancel="activeDialog = null" />

        <spinner v-else-if="activeDialog?.type === 'loading'" />
      </v-dialog>
    </template>
  </div>
</template>

<script>
  import yaml from 'yaml';
  import env, { Plugins } from '@front/helpers/env';
  import Spinner from '@front/components/Controls/Spinner.vue';
  import Table from './Table/Table.vue';
  import MassDataFillCard from './MassDataFillCard.vue';
  import NewRowCard from './NewRowCard.vue';
  import CacheMixin from '../mixins/CacheMixin.vue';
  import {chatService} from '@front/helpers/gigachat/ChatServiceConfigurer';

  import {
    formatHeaderOptions,
    mergeHeaders
  } from '../lib/helpers';
  import jsonata from 'jsonata';
  import { computed } from 'vue';
  import exportToExcel from '@front/helpers/exportToExcel';

  export default {
    components: {
      Spinner,
      'dh-table': Table,
      'mass-fill': MassDataFillCard,
      'new-row': NewRowCard
    },
    mixins: [CacheMixin],
    provide() {
      return {
        originData: this.originData,
        params: this.$attrs.params,
        tableHeaders: computed(() => this.tableHeaders),
        tableData: computed(() => this.tableData)
      };
    },
    props: {
      profile: {
        type: Object,
        required: true
      },
      getContent: {
        type: Function,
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
      }
    },
    data() {
      return {
        loading: true,

        tableData: {},
        tableHeaders: [],

        selectedRows: [],

        activeDialog: null,

        tableOptions: {
          selection: this.profile.selection === true,
          filtration: this.profile.filtration ?? true,
          direction: this.profile.direction ?? 'ltr',
          editable: null,
          maxWidth: 'auto',
          pageSize: this.profile.page_size ?? 20,
          hasExcelExport: this.profile?.excel_export === undefined ? true : Boolean(this.profile.excel_export)
        },

        tableLength: null,

        originData: {},
        
        // AI Chat Service
        chatService: null
      };
    },

    async mounted() {
      this.chatService = chatService();
      await this.initTable();
      this.tableOptions.editable && this.startCaching();
    },

    beforeDestroy() {
      this.stopCaching();
    },

    methods: {
      async reload() {
        this.stopCaching();
        this.clearCache();

        await this.initTable();
        this.tableOptions.editable && this.startCaching();
      },

      handleExportToExcel() {
        const headers = Object.values(this.tableHeaders).map(({ headerID, text }) => ({ text, value: headerID }));
        const data = Object.values(this.tableData).map((tableRow) => {
          const row = { ...tableRow };

          for (let i = 0; i < headers.length; i++) {
            const { value: headerID } = headers[i];
            const { type } = this.tableHeaders[headerID];

            if (typeof row[headerID] === 'string') {
              continue;
            } else if (!row[headerID] && typeof row[headerID] !== 'boolean') {
              row[headerID] = '';
              continue;
            } else if (type === 'checkbox') {
              row[headerID] = row[headerID] ? 'ИСТИНА' : 'ЛОЖЬ';
            } else if (type === 'link') {
              if (Array.isArray(row[headerID])) {
                row[headerID] = row[headerID].map(({ href }) => href).join('\n');
              } else {
                row[headerID] = row[headerID].href;
              }
            } else if (Array.isArray(row[headerID])) {
              row[headerID] = row[headerID].join('\n');
            }
          }
          return row;
        });

        const tableDirectories = this.$attrs.path.split('/');
        const tableName = tableDirectories.at(-1);

        exportToExcel(headers, data, tableName);
      },

      pullProfileData(expression, extraData) {
        if (!expression) return;

        const requestProfile = { source: expression };
        let profileOrigin = this.profile.origin;

        if (profileOrigin && extraData) {
          if (typeof profileOrigin === 'string') {
            profileOrigin = { [profileOrigin]: profileOrigin };
          }
          requestProfile.origin = Object.assign({}, profileOrigin, extraData);
        } else if (profileOrigin && !extraData) {
          requestProfile.origin = profileOrigin;
        } else if (!profileOrigin && extraData) {
          requestProfile.origin = extraData;
        }

        return this.pullData(requestProfile, null, this.$attrs.params);
      },

      async startNewRowCreating() {
        if (this.profile['new_row']) {
          const id = await this.autoCreateNewRowID();
          this.createNewRow(id);
        } else {
          this.activeDialog = { type: 'new-row' };
        }
      },

      async autoCreateNewRowID() {
        try {
          const expression = jsonata(this.profile['new_row']);

          const externalVars = {
            'params': this.$attrs.params,
            'table': this.tableData
          };

          Object.assign(externalVars, this.originData);

          const result = await expression.evaluate({}, externalVars);

          if (typeof result !== 'string') {
            throw new Error();
          }

          return result;

        } catch (e) {
          this.activeDialog = {
            type: 'error',
            message: 'Произошла ошибка при создании новой строки. Проверьте возможность применения описанного JSONata выражения'
          };
        }
      },

      createNewRow(rowID) {
        if (rowID in this.tableData) {
          console.warn(`Строка с идентификатором "${rowID}" уже существует`);
          return;
        }

        const newRow = {};
        for (let key in this.tableHeaders) {
          newRow[key] = null;
        }
        Object.assign(this.tableData, { [rowID]: newRow });
        this.tableLength = Object.keys(this.tableData).length,
        this.activeDialog = null;
      },

      massDataFill(updatedColumns, data) {
        this.selectedRows.forEach(rowID => {
          updatedColumns.forEach((headerID) => {
            if (data[headerID] && typeof data[headerID] === 'object') {
              if (Array.isArray(data[headerID])) {
                this.tableData[rowID][headerID] = [...data[headerID]];
              } else {
                this.tableData[rowID][headerID] = { ...data[headerID] };
              }
            } else {
              this.tableData[rowID][headerID] = data[headerID];
            }
          });
        });

        this.activeDialog = null;
      },

      onSelect(value) {
        this.selectedRows = value;
      },

      async initTable() {
        this.loading = true;

        // ************************** SOURCE DATA **************************
        let sourceData = await this.pullData();
        this.sourceData = sourceData;

        if (!sourceData || !sourceData?.body) {
          let message = 'Не удалось загрузить данные для таблицы. Пожалуйста, проверте корректность заполнения "source".';
          if (sourceData && !sourceData?.body) {
            message += 'Выражение в "source" должно вернуть объект со свойством "body".';
          }
          this.activeDialog = { type: 'error', message };
          return this.loading = false;
        }

        const { body, headers: sourceHeaders } = sourceData;

        // ************************** HEADERS **************************
        if (!this.profile.headers?.length && !sourceHeaders?.length) {
          this.activeDialog = {
            type: 'error',
            message: 'Не заполнены заголовки (headers) для таблицы'
          };
          return this.loading = false;
        }

        const headers = mergeHeaders(this.profile.headers, sourceHeaders);
        let formatedHeaders = {};

        let marginCount = 0;

        for (let i = 0; i < headers.length; i++) {
          const {
            value,
            text = value,
            type = 'text',
            editable = false,
            sortable = true,
            filterable = true,
            list_size,
            options,
            option_id,
            save,
            width = 'auto',
            pinned = false,
            style = {},
            styles = {},
            fn,
            agent
          } = headers[i];

          if (!value) {
            this.activeDialog = {
              type: 'error',
              message: `Не задано значение идентификатора (value) для headers #${i + 1}`
            };
            return this.loading = false;
          }

          formatedHeaders[value] = {
            headerID: value,
            text,
            type,
            disabled: !editable,
            sortable,
            options,
            save,
            filterable: this.profile.filtration === false ? false : filterable,
            width,
            pinned,
            optionId: option_id,
            fn,
            agent,
            styles: {
              _default: style,
              ...styles
            }
          };

          if (editable) {
            if (!save || !save?.path) {
              this.activeDialog = {
                type: 'error',
                message: `Не заполнены опции сохранения ("save") для редактируемой колонки ("editable: true"). Проверте значение "save" для "${value}"`
              };
              return this.loading = false;
            }
            this.tableOptions.editable = true;
          }
          const cellStyles = {};
          if (width) {
            cellStyles.minWidth = width;
          }

          if (pinned) {
            cellStyles.position = 'sticky';
            cellStyles.top = 0;
            cellStyles.left = `${marginCount}px`;
            cellStyles.zIndex = 6;
            cellStyles.outline = '1px solid var(--color-border)';
            marginCount += parseFloat(width);
          }

          formatedHeaders[value].cellStyles = cellStyles;

          if (formatedHeaders[value].filterable) {
            this.tableOptions.filtration = true;
          }

          const parsedWidth = parseFloat(width);
          if (width && parsedWidth > this.tableOptions.maxWidth) {
            this.tableOptions.maxWidth = parsedWidth;
          }

          if (type === 'select' || type === 'multiple-select') {
            let headerOption = options;
            if (typeof options === 'string') {
              try {
                headerOption = await this.pullData({ ...this.profile, source: options }, null, this.$attrs.params);
              } catch (e) {
                headerOption = null;
              }
            }
            const formatedOptions = formatHeaderOptions(headerOption);
            if (!formatedOptions) {
              this.activeDialog = {
                type: 'error',
                message: `
                  Проверте значение "options" для "header/${value}".
                  Допустимые значения:
                  1. массив с объектами формата:
                  {"value": "идетификатор / обязательное значение", "text": "отражаемое имя / необязательное значение"}.
                  2. объект, где ключем является дентификатор строки, а значение массив с объектами (п.1)
                `
              };
              return this.loading = false;
            }
            const listSize = Number.parseInt(list_size);
            formatedHeaders[value].listSize = listSize || listSize === 0 ? listSize : 20;
            formatedHeaders[value].options = formatedOptions;
          }
        }

        // ************************** DATA **************************
        const cache = this.getFromCache();

        const tableData = cache
          ? cache
          : await this.prepareTableData(body, formatedHeaders);

        try {
          const data = await this.pullProfileData('($)');
          Object.assign(this.originData, data);
        } catch (e) {
          const message = 'Произошла ошибка при вычислении origin.';
          this.activeDialog = { type: 'error', message };
          return this.loading = false;
        }

        this.tableData = tableData;
        this.tableHeaders = formatedHeaders;
        this.loading = false;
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
      },

      async prepareTableData(data, headers) {
        const dataTable = {};

        for (let rowID in data) {
          const row = data[rowID];

          if (dataTable[rowID] === undefined) {
            dataTable[rowID] = {};
          }

          for (let headerID in headers) {
            const { type } = headers[headerID];

            if (type === 'checkbox') {
              dataTable[rowID][headerID] = !!row[headerID];
              continue;
            } else if (type === 'link' && row[headerID]) {
              let formatedLink;
              if (typeof row[headerID] === 'string') {
                formatedLink = [{ href: row[headerID], text: row[headerID] }];
              } else if (Array.isArray(row[headerID])) {
                formatedLink = row[headerID];
              } else if (typeof row[headerID] === 'object') {
                formatedLink = [row[headerID]];
              }
              dataTable[rowID][headerID] = formatedLink;
              continue;
            }

            dataTable[rowID][headerID] = row[headerID] ?? null;
          }
        }
        return dataTable;
      },

      mergeDataTable(slicedData) {
        for (let rowID in this.tableData) {
          const tableRow = this.tableData[rowID];

          for (let headerID in this.tableHeaders) {
            const { save, type } = this.tableHeaders[headerID];

            if (!save) {
              continue;
            }

            const { path } = save;

            let tableValue = tableRow[headerID];

            if (type === 'checkbox' && !tableValue) {
              tableValue = false;
            } else if (
              (!tableValue && tableValue !== 0) ||
              (Array.isArray(tableValue) && tableValue.length === 0)
            ) {
              delete slicedData[path]?.[rowID]?.[headerID];

              const originRow = slicedData[path]?.[rowID];
              if (originRow && Object.keys(originRow).length === 0) {
                delete slicedData[path]?.[rowID];
              }

              const entitySlice = slicedData[path];
              if (entitySlice && Object.keys(entitySlice).length === 0) {
                delete slicedData[path];
              }

              continue;
            }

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
        this.stopCaching();
        this.clearCache();

        this.isDialogOpen = true;

        const pathList = this.getPathList();

        Promise.all(pathList.map((path) => this.getDataFromFile(path)))
          .then((slices) => slices.map(((result, index) => ({ [pathList[index]]: result }))))
          .then((slices) => Object.assign({}, ...slices))
          .then(async(slicedData) => {

            if (this.profile.format) {
              const FILE_DATA_NAME = 'file';
              const TABLE_DATA_NAME = 'table';
              const FULL_TABLE_DATA_NAME = 'full_table';
              const SOURCE_TABLE_DATA_NAME = 'source';

              const slicedTableData = Object.assign({}, ...this.mergeDataTable(pathList.map((path) => ({ [path]: undefined }))));
              this.mergeDataTable(slicedTableData);

              for (let path in slicedData) {

                const extraData = {
                  [TABLE_DATA_NAME]: slicedTableData[path],
                  [FULL_TABLE_DATA_NAME]: this.tableData,
                  [SOURCE_TABLE_DATA_NAME]: this.sourceData
                };

                if (slicedData[path]) {
                  Object.assign(extraData, { [FILE_DATA_NAME]: slicedData[path] });
                }

                try {
                  slicedData[path] = await this.pullProfileData(this.profile.format, extraData);
                } catch (e) {
                  throw new Error(`
                    Произошла ошибка при попытки трансформации данных.
                    Проверте возможность применения описанного JSONata выражения в "format".
                  `);
                }

                slicedData[path] = yaml.stringify(slicedData[path]);
              }
            } else {
              this.mergeDataTable(slicedData);

              for (let path in slicedData) {
                slicedData[path] = yaml.stringify(slicedData[path]);
              }
            }

            return slicedData;
          })
          .then((updatedSlicedData) => {
            if (env.isBackendMode) {
              return this.putContent(updatedSlicedData);
            }
            for (let path in updatedSlicedData) {
              this.putContent(path, updatedSlicedData[path]);
            }
          })
          .catch((e) => {
            this.activeDialog = {
              type: 'error',
              message: e?.message || 'Произошла ошибка при сохранении данных.'
            };
          });
      },

      async handleFillColumnWithAI(headerID) {
        const header = this.tableHeaders[headerID];
        if (!header?.agent) {
          console.warn(`Не найдена конфигурация агента для колонки: ${headerID}`);
          return;
        }

        this.activeDialog = { type: 'loading' };

        try {
          const agentConfig = header.agent;
          console.log('Agent config:', agentConfig);
          
          // Извлекаем идентификатор документа и сценария
          const agentPath = Object.keys(agentConfig)[0]; // например, "aichat.scenarios.tech_param_prediction"
          console.log('Agent path:', agentPath);
          const [docId, , scenarioId] = agentPath.split('.');
          console.log('Parsed docId:', docId, 'scenarioId:', scenarioId);
          
          const agentSettings = agentConfig[agentPath];
          const { params = [], input_headers = [], request } = agentSettings;
          
          // Получаем параметры из URL
          const urlParams = this.$attrs.params || {};
          const agentParams = {};
          params.forEach(param => {
            if (urlParams[param]) {
              agentParams[param] = urlParams[param];
            }
          });

          // Инициализируем агента
          const sessionId = await this.initializeAgent(docId, scenarioId, agentParams);
          
          // Обрабатываем каждую строку таблицы последовательно
          const rows = Object.entries(this.tableData);
          let processedCount = 0;
          
          console.log(`Начинаем обработку ${rows.length} строк с агентом в сессии ${sessionId}`);
          
          for (let i = 0; i < rows.length; i++) {
            const [rowId, rowData] = rows[i];
            try {
              console.log(`Обрабатываем строку ${i + 1}/${rows.length}: ${rowId}`);
              
              // Формируем запрос с подстановками
              let formattedRequest = request;
              input_headers.forEach(inputHeader => {
                const value = rowData[inputHeader] || '';
                formattedRequest = formattedRequest.replace(
                  new RegExp(`\\[${inputHeader}\\]`, 'g'), 
                  value
                );
              });

              console.log(`Отправляем запрос агенту для строки ${rowId}: ${formattedRequest}`);
              
              // Отправляем запрос агенту и ждем полного ответа
              const response = await this.sendMessageToAgent(sessionId, formattedRequest);
              
              console.log(`Получен ответ для строки ${rowId}: ${response}`);
              
              // Если ответ не "None", записываем в ячейку
              if (response && response.trim() !== 'None') {
                // Убираем кавычки из ответа если они есть
                let cleanResponse = response.trim();
                if ((cleanResponse.startsWith('"') && cleanResponse.endsWith('"')) ||
                  (cleanResponse.startsWith('\'') && cleanResponse.endsWith('\''))) {
                  cleanResponse = cleanResponse.slice(1, -1);
                }
                
                this.$set(this.tableData[rowId], headerID, cleanResponse);
                processedCount++;
                console.log(`Записан результат в строку ${rowId}: ${cleanResponse}`);
              } else {
                console.log(`Пропускаем строку ${rowId}, ответ пустой или "None"`);
              }
            } catch (error) {
              console.error(`Ошибка при обработке строки ${rowId}:`, error);
            }
          }

          // Завершаем сессию агента
          await this.chatService.endChat(sessionId);
          
          console.log(`Обработано строк: ${processedCount} из ${rows.length}`);
          this.activeDialog = null;
          
        } catch (error) {
          console.error('Ошибка при заполнении колонки с помощью AI:', error);
          this.activeDialog = {
            type: 'error',
            message: 'Произошла ошибка при заполнении колонки с помощью AI. Проверьте настройки агента.'
          };
        }
      },

      async initializeAgent(docId, scenarioId, params) {
        // Получаем все данные и ищем агента
        console.log('Searching for agent:', `${docId}.scenarios.${scenarioId}`);
        
        let agentData;
        try {
          // Получаем все данные и ищем агента
          const allData = await this.pullData({
            source: '($)'
          }, null, params);
          
          console.log('All data structure:', allData);
          console.log('Available docs:', Object.keys(allData.docs || {}));
          
          if (allData.docs && allData.docs[docId]) {
            console.log(`Doc ${docId} structure:`, allData.docs[docId]);
            if (allData.docs[docId].scenarios) {
              console.log(`Scenarios in ${docId}:`, Object.keys(allData.docs[docId].scenarios));
              agentData = allData.docs[docId].scenarios[scenarioId];
              console.log('Found agent data:', agentData);
            } else {
              console.log(`No scenarios found in ${docId}`);
            }
          } else {
            console.log(`Doc ${docId} not found. Available docs:`, Object.keys(allData.docs || {}));
          }
        } catch (error) {
          console.error('Error searching for agent:', error);
        }
        
        if (!agentData) {
          throw new Error(`Не найден агент: ${docId}.scenarios.${scenarioId}`);
        }

        const agentConfig = {
          jsonataParams: params,
          model: agentData.model,
          temperature: agentData.temperature,
          topP: agentData.top_p,
          maxTokens: agentData.max_tokens,
          repetitionPenalty: agentData.repetition_penalty
        };

        // Получаем системный промпт и контекст
        const systemPrompt = agentData.system_prompt;
        
        // Если есть query, настраиваем контекстные данные
        if (agentData.query) {
          try {
            agentConfig.jsonataQuery = agentData.query;
            agentConfig.pullDataTool = this.pullData.bind(this);
            agentConfig.jsonataOrigin = agentData.origin;
          } catch (error) {
            console.warn('Не удалось настроить контекстные данные для агента:', error);
          }
        }

        return await this.chatService.startChat(systemPrompt, agentData.type, agentConfig);
      },

      async sendMessageToAgent(sessionId, message) {
        let responseChunks = [];
        
        console.log(`Отправляем сообщение в сессию ${sessionId}: ${message}`);
        
        try {
          const stream = this.chatService.message(message, sessionId);
          
          for await (const chunk of stream) {
            console.log(`Получен чанк:`, chunk);
            if (chunk.content) {
              responseChunks.push(chunk.content);
            }
          }
          
          // Собираем все чанки
          const fullResponse = responseChunks.join('').trim();
          
          console.log(`Полный ответ от агента: "${fullResponse}"`);
          
          return fullResponse;
          
        } catch (error) {
          console.error(`Ошибка при отправке сообщения агенту:`, error);
          throw error;
        }
      }
    }
  };
</script>

<style scoped>
.plugin {
  --color-border: #e2e2e2;
  --color-bg-selected: #eee;
  --color-bg-filter: #eee;
  --color-bg-header: #3495db;
  --color-bg-cell: white;
  --color-primary: #3495db;
  --color-select: #d1ecff;
  --color-bg-icon: rgba(134, 134, 134);
  --width-size-select: 55px;
}

.action-button {
  width: 36px;
  height: 36px;
  transition: .25;
}

.action-button:hover {
  transform: scale(1.2);
}

.alert {
  margin: 0;
}
</style>

