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
  <div class="editable-table-colors editable-table-plugin">
    <loader v-if="loading" v-bind:table-name="tableName" />

    <error-block v-else-if="error" v-bind:error="error" />

    <dh-table
      v-else
      v-bind:table-data="tableData"
      v-bind:created-rows="createdRows"
      v-bind:headers="Object.values(tableHeaders)"
      v-bind:table-options="tableOptions"
      v-bind:selected-rows="selectedRows"
      v-bind:on-select="onSelect"
      v-bind:pull-profile-data="pullProfileData"
      v-on:saveTable="saveTableToFiles"
      v-on:exportToExcel="handleExportToExcel"
      v-on:add-row="handleAddRow"
      v-on:fillSelected="activeDialog = 'mass-fill'" 
      v-on:reload="reload"
      v-on:reset-created-rows-list="resetCreatedRowsList"
      v-on:change-sorting="resetCreatedRowsList"
      v-on:fill-column-with-ai="handleFillColumnWithAI" />

    <dialog-panel
      v-bind:is-active="Boolean(activeDialog)">
      <mass-data-fill-card
        v-if="activeDialog === 'mass-fill'"
        v-bind:headers="Object.values(tableHeaders)"
        v-on:click-save="massDataFill"
        v-on:click-cancel="activeDialog = null" />
      <page-leave-boundary-card 
        v-else-if="activeDialog === 'leave'"
        v-bind:table-name="tableName"
        v-bind:edited-components-to-leave="editedComponentsToLeave"
        v-on:leave="handleClickNext"
        v-on:cancel="handleClickBack" />
      <div v-else-if="activeDialog === 'loading'">
        <v-progress-linear
          indeterminate
          color="teal" />
      </div>
    </dialog-panel>
  </div>
</template>

<script>
  import TableDataMixin from './mixins/TableDataMixin.vue';
  import SaveTableMixin from './mixins/SaveTableMixin.vue';
  import CacheMixin from './mixins/CacheMixin.vue';
  import LeavingConfirmationMixin from './mixins/LeavingConfirmationMixin.vue';
  import GigaChatMixin from './mixins/GigaChatMixin.vue';

  import exportToExcel from '@front/helpers/exportToExcel';
  import { chatService } from '@front/helpers/gigachat/ChatServiceConfigurer';

  import ErrorBlock from './components/ErrorBlock/ErrorBlock.vue';
  import Table from './components/Table/Table.vue';
  import MassDataFillCard from './components/DialogCard/MassDataFillCard.vue';
  import Dialog from './components/Dialog/Dialog.vue';
  import Loader from './components/Loader/Loader.vue';
  import PageLeaveBoundaryCard from './components/PageLeaveBoundaryCard/PageLeaveBoundaryCard.vue';

  export default {
    components: {
      ErrorBlock,
      'dialog-panel': Dialog,
      'dh-table': Table,
      MassDataFillCard,
      Loader,
      PageLeaveBoundaryCard
    },
    mixins: [
      TableDataMixin,
      SaveTableMixin,
      CacheMixin,
      LeavingConfirmationMixin,
      GigaChatMixin
    ],

    beforeDestroy() {
      this.unregisterRouteLeave();
    },

    mounted() {
      this.loading = true;
      setTimeout(() => {
        this.init()
          .then(() => this.tableHeaders = this.tableHeaders.headers)
          .catch((err) => this.error = err)
          .finally(() => {
            this.loading = false;
            this.registerRouteLeave();
            this.chatService = chatService();
          });
      }, 100);
    },

    methods: {
      reload() {
        this.clearCache();

        this.loading = true;
        this.tableData = null;
        this.tableHeaders = []; 
        this.selectedRows = [];
        this.activeDialog = null;
        this.tableLength = null;
        this.createdRows = [];
        this.error = null;
        this.tableOptions.hasChange = null;
        setTimeout(() => {
          this.init()
            .then(() => this.tableHeaders = this.tableHeaders.headers)
            .catch((err) => this.error = err)
            .finally(() => {
              this.loading = false;
            });
        }, 100);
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

      handleAddRow(newRow) {
        const newRowId = Object.keys(newRow)[0];
        this.createdRows.push(newRowId);

        this.tableData = { ...this.tableData, ...newRow};
        this.tableLength = Object.keys(this.tableData).length;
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
      }
    }
  };
</script>

<style scoped>
.editable-table-plugin {
  font-size: 14px;
}

.alert {
  margin: 0;
}
</style>
