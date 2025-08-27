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
  <div v-if="isBarVisible" class="action-block">
    <action-button
      v-if="tableOptions.editable"
      tooltip="Сохранить"
      icon-type="save"
      v-bind:focused="tableOptions.hasChange"
      v-on:click="handleClick(actions.saveTable)" />

    <action-button
      v-if="tableOptions.hasExcelExport"
      tooltip="Экспорт в Excel"
      icon-type="excel"
      v-on:click="handleClick(actions.exportToExcel)" />

    <action-button
      v-if="tableOptions.editable && tableOptions.isNewRowAllowed"
      tooltip="Добавить строку"
      icon-type="add-item"
      v-on:click="handleClick(actions.addRow)" />

    <action-button
      v-if="tableOptions.editable && tableOptions.selection"
      v-bind:disabled="selectedRows.length === 0"
      tooltip="Заполнить выделенное"
      icon-type="edit-item"
      v-on:click="handleClick(actions.fillSelected)" />

    <action-button
      v-if="tableOptions.filtration"
      tooltip="Очистить фильтр"
      icon-type="filter-clean"
      v-bind:focused="isFilterActive"
      v-on:click="handleClick(actions.resetFilters)" />

    <!-- <action-button
      v-if="tableOptions.filtration"
      v-bind:disabled="isFilterActive"
      v-bind:tooltip="isFiltersRowHidden ? 'Показать' : 'Скрыть'"
      v-bind:icon-type="isFiltersRowHidden ? 'filter' : 'filter-off'"
      v-on:click="handleClick(actions.toggleFilterRow)" /> -->

    <div>
      <slot />
    </div>
  </div>
</template>

<script>
  import ActionButton from './ActionButton.vue';

  export default {
    components: { ActionButton },
    props: {
      tableOptions: {
        type: Object,
        required: true
      },
      // isFiltersRowHidden: {
      //   type: Boolean,
      //   required: true
      // },
      isFilterActive: {
        type: Boolean,
        required: true
      },
      selectedRows: {
        type: Array,
        required: true
      }
    },
    data() {
      return {
        actions: {
          saveTable: 'saveTable',
          exportToExcel: 'exportToExcel',
          addRow: 'addRow',
          fillSelected: 'fillSelected',
          resetFilters: 'resetFilters'
          // toggleFilterRow: 'toggleFilterRow'
        },
        isBarVisible: this.tableOptions.editable || this.tableOptions.hasExcelExport || this.tableOptions.filtration
      };
    },
    methods: {
      handleClick(action) {
        this.$emit(action);
      }
    }
  };
</script>

<style scoped>
.action-block {
  max-width: calc(100vw - 28px);
  display: flex;
  gap: 12px;
  padding: 4px 0 4px;
}
</style>
