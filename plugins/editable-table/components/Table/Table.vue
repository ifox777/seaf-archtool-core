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
  <div class="wrapper">
    <div class="action-block">
      <slot />
      <v-tooltip v-if="!tableOptions.selection && tableOptions.filtration" bottom>
        <template #activator="{ on, attrs }">
          <v-btn icon fab class="action-button" v-bind="attrs" color="primary" v-on:click="onResetFilters" v-on="on">
            <v-icon medium>
              mdi-filter-remove-outline
            </v-icon>
          </v-btn>
        </template>
        <span>Очистить фильтр</span>
      </v-tooltip>

      <v-tooltip v-if="!tableOptions.selection && tableOptions.filtration" bottom>
        <template #activator="{ on, attrs }">
          <v-btn icon fab class="action-button" v-bind="attrs" color="primary" v-on:click="onToggleFilterRowVisibility" v-on="on">
            <v-icon medium>
              {{ isFiltersRowHidden ? "mdi-filter-outline" : "mdi-filter-off-outline" }}
            </v-icon>
          </v-btn>
        </template>
        <span>
          {{ isFiltersRowHidden ? "Показать" : "Скрыть" }}
        </span>
      </v-tooltip>
    </div>

    <div v-if="tableOptions.direction === 'ltr'" key="ltr" class="scroll-container">
      <table v-if="tableOptions.direction === 'ltr'" key="ltr" class="table table_ltr">
        <!-- ***************************** HEADERS ROW ***************************** -->
        <tr class="table__row table__row_header">
          <!-- ************* SELECT ALL ************* -->
          <td v-if="tableOptions.selection" class="cell cell_header cell_select">
            <v-checkbox
              class="select"
              color="gray"
              v-bind:indeterminate="selectedRows.length === filteredAndSortedItems.length"
              v-bind:value="selectedRows.length > 0"
              v-on:change="onSelectAllRows" />
          </td>
          <!-- ************* HEADERS ************* -->
          <th
            v-for="{ headerID, text, sortable, cellStyles, agent } in headers"
            v-bind:key="headerID"
            class="cell, cell_header"
            v-bind:style="cellStyles"
            v-on:click="() => (sortable ? onSetSort(headerID) : undefined)">
            <div class="table__header">
              {{ text }}
              <v-tooltip v-if="agent" bottom>
                <template #activator="{ on, attrs }">
                  <v-btn 
                    icon 
                    small 
                    class="ai-fill-button"
                    v-bind="attrs" 
                    v-on="on"
                    v-on:click.stop="() => fillColumnWithAI(headerID)"
                    v-bind:disabled="isAIProcessing">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48" class="ai-icon">
                      <radialGradient id="aiGradient1" cx="-670.437" cy="617.13" r=".041" gradientTransform="matrix(128.602 652.9562 653.274 -128.6646 -316906.281 517189.719)" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset=".3" stop-color="#5489d6"></stop>
                        <stop offset=".545" stop-color="#9b72cb"></stop>
                        <stop offset=".825" stop-color="#d96570"></stop>
                        <stop offset="1" stop-color="#f49c46"></stop>
                      </radialGradient>
                      <path fill="url(#aiGradient1)" d="M22.882,31.557l-1.757,4.024c-0.675,1.547-2.816,1.547-3.491,0l-1.757-4.024 c-1.564-3.581-4.378-6.432-7.888-7.99l-4.836-2.147c-1.538-0.682-1.538-2.919,0-3.602l4.685-2.08 c3.601-1.598,6.465-4.554,8.002-8.258l1.78-4.288c0.66-1.591,2.859-1.591,3.52,0l1.78,4.288c1.537,3.703,4.402,6.659,8.002,8.258 l4.685,2.08c1.538,0.682,1.538,2.919,0,3.602l-4.836,2.147C27.26,25.126,24.446,27.976,22.882,31.557z"></path>
                      <radialGradient id="aiGradient2" cx="-670.437" cy="617.13" r=".041" gradientTransform="matrix(128.602 652.9562 653.274 -128.6646 -316906.281 517189.719)" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset=".3" stop-color="#5489d6"></stop>
                        <stop offset=".545" stop-color="#9b72cb"></stop>
                        <stop offset=".825" stop-color="#d96570"></stop>
                        <stop offset="1" stop-color="#f49c46"></stop>
                      </radialGradient>
                      <path fill="url(#aiGradient2)" d="M39.21,44.246l-0.494,1.132c-0.362,0.829-1.51,0.829-1.871,0l-0.494-1.132 c-0.881-2.019-2.467-3.627-4.447-4.506l-1.522-0.676c-0.823-0.366-0.823-1.562,0-1.928l1.437-0.639 c2.03-0.902,3.645-2.569,4.511-4.657l0.507-1.224c0.354-0.853,1.533-0.853,1.886,0l0.507,1.224 c0.866,2.088,2.481,3.755,4.511,4.657l1.437,0.639c0.823,0.366,0.823,1.562,0,1.928l-1.522,0.676 C41.677,40.619,40.091,42.227,39.21,44.246z"></path>
                    </svg>
                  </v-btn>
                </template>
                <span>Заполнить с помощью AI</span>
              </v-tooltip>
              <v-badge
                v-if="sortMap[headerID]"
                class="sort-badge"
                color="primary"
                v-bind:content="sortMap[headerID].priority + 1"
                inline>
                <v-icon
                  medium
                  v-bind:class="sortMap[headerID].direction === 'inc'
                    ? 'mdi mdi-arrow-up-bold'
                    : 'mdi mdi-arrow-down-bold'
                  "
                  v-bind:color="sortMap[headerID].direction === 'inc' ? 'green' : 'red'
                  " />
              </v-badge>
            </div>
          </th>
        </tr>

        <!-- ***************************** FILTER ROW ***************************** -->
        <tr v-if="tableOptions.filtration" v-show="!isFiltersRowHidden" class="table__row">
          <!-- ************* RESET ************* -->
          <td v-if="tableOptions.selection" class="cell cell_filter cell_reset-filter">
            <v-btn icon v-on:click="onResetFilters">
              <v-icon medium>
                mdi-filter-off-outline
              </v-icon>
            </v-btn>
          </td>
          <!-- ************* FILTERS ************* -->

          <td
            v-for="{
              headerID,
              type,
              options,
              width,
              filterable,
              cellStyles
            } in headers"
            v-bind:key="headerID"
            v-bind:width="width"
            class="cell cell_filter"
            v-bind:style="cellStyles">
            <table-cell
              v-if="filterable && type === 'checkbox'"
              v-model="filters[headerID]"
              v-bind:has-merged-options="true"
              v-bind:row="filters"
              v-bind:type="'select'"
              v-bind:disabled="false"
              v-bind:items="selectCheckboxOptions"
              v-bind:header-i-d="headerID" />
            <table-cell
              v-else-if="filterable"
              v-model.trim="filters[headerID]"
              v-bind:has-merged-options="true"
              v-bind:row="filters"
              v-bind:type="type"
              v-bind:disabled="false"
              v-bind:items="options"
              v-bind:header-i-d="headerID" />
          </td>
        </tr>

        <!-- ***************************** ITEMS ROW ***************************** -->
        <tr
          v-for="([rowID, row]) in filteredAndSortedItemsSlice"
          v-bind:key="rowID"
          v-bind:class="[
            'table__row',
            { table__row_selected: selectedRows.includes(rowID) },
          ]">
          <!-- ************* SELECT ITEM ************* -->
          <td v-if="tableOptions.selection" class="cell cell_body cell_select">
            <v-checkbox
              class="select"
              color="gray"
              v-bind:input-value="selectedRows.includes(rowID)"
              v-on:change="() => onSelectRowItem(rowID)" />
          </td>

          <!-- ************* ITEMS ************* -->
          <td
            v-for="{
              headerID,
              type,
              width,
              disabled,
              options,
              styles,
              cellStyles
            } in headers"
            v-bind:key="headerID"
            class="cell cell_body"
            v-bind:width="width"
            v-bind:style="cellStyles">
            <table-cell
              v-model.trim="row[headerID]"
              v-bind:row="row"
              v-bind:header-i-d="headerID"
              v-bind:row-i-d="rowID"
              v-bind:type="type"
              v-bind:items="options"
              v-bind:disabled="disabled"
              v-bind:styles="styles" />
          </td>
        </tr>
      </table>
    </div>

    <div v-if="tableOptions.direction === 'ttb'" key="ttb" class="scroll-container">
      <table v-if="tableOptions.direction === 'ttb'" key="ttb" class="table table_ttb">
        <!-- ***************************** SELECT ROW ***************************** -->
        <!-- ************* SELECT ALL ************* -->
        <tr v-if="tableOptions.selection" class="table__row">
          <td class="cell cell_select cell_header">
            <v-checkbox
              class="select"
              color="gray"
              v-bind:indeterminate="selectedRows.length === filteredAndSortedItems.length"
              v-bind:value="selectedRows.length > 0"
              v-on:change="onSelectAllRows" />
          </td>
          <!-- ************* RESET FILTER ************* -->
          <td v-if="tableOptions.isFiltareble" class="cell cell_reset-filter cell_filter">
            <v-btn icon v-on:click="onResetFilters">
              <v-icon medium>cancel</v-icon>
            </v-btn>
          </td>
          <!-- ************* SELECTS ************* -->
          <td
            v-for="([rowID]) in filteredAndSortedItemsSlice"
            v-bind:key="rowID"
            v-bind:class="[
              'cell',
              'cell_select',
              { cell_selected: selectedRows.includes(rowID) },
            ]">
            <v-checkbox
              class="select"
              color="gray"
              v-bind:input-value="selectedRows.includes(rowID)"
              v-on:change="() => onSelectRowItem(rowID)" />
          </td>
        </tr>

        <!-- ***************************** HEADER AND ITEMS ***************************** -->
        <tr
          v-for="{
            headerID,
            text,
            type,
            options,
            disabled,
            filterable,
            sortable,
            styles,
            agent
          } in headers"
          v-bind:key="headerID"
          class="table__row">
          <!-- ************* HEADERS ************* -->
          <th
            class="cell cell_header"
            v-bind:style="tableOptions.maxWidth"
            v-on:click="() => (sortable ? onSetSort(headerID) : undefined)">
            <div class="table__header">
              {{ text }}
              <v-tooltip v-if="agent" bottom>
                <template #activator="{ on, attrs }">
                  <v-btn 
                    icon 
                    small 
                    class="ai-fill-button"
                    v-bind="attrs" 
                    v-on="on"
                    v-on:click.stop="() => fillColumnWithAI(headerID)"
                    v-bind:disabled="isAIProcessing">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48" class="ai-icon">
                      <radialGradient id="aiGradient1" cx="-670.437" cy="617.13" r=".041" gradientTransform="matrix(128.602 652.9562 653.274 -128.6646 -316906.281 517189.719)" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset=".3" stop-color="#5489d6"></stop>
                        <stop offset=".545" stop-color="#9b72cb"></stop>
                        <stop offset=".825" stop-color="#d96570"></stop>
                        <stop offset="1" stop-color="#f49c46"></stop>
                      </radialGradient>
                      <path fill="url(#aiGradient1)" d="M22.882,31.557l-1.757,4.024c-0.675,1.547-2.816,1.547-3.491,0l-1.757-4.024 c-1.564-3.581-4.378-6.432-7.888-7.99l-4.836-2.147c-1.538-0.682-1.538-2.919,0-3.602l4.685-2.08 c3.601-1.598,6.465-4.554,8.002-8.258l1.78-4.288c0.66-1.591,2.859-1.591,3.52,0l1.78,4.288c1.537,3.703,4.402,6.659,8.002,8.258 l4.685,2.08c1.538,0.682,1.538,2.919,0,3.602l-4.836,2.147C27.26,25.126,24.446,27.976,22.882,31.557z"></path>
                      <radialGradient id="aiGradient2" cx="-670.437" cy="617.13" r=".041" gradientTransform="matrix(128.602 652.9562 653.274 -128.6646 -316906.281 517189.719)" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset="0" stop-color="#1ba1e3"></stop>
                        <stop offset=".3" stop-color="#5489d6"></stop>
                        <stop offset=".545" stop-color="#9b72cb"></stop>
                        <stop offset=".825" stop-color="#d96570"></stop>
                        <stop offset="1" stop-color="#f49c46"></stop>
                      </radialGradient>
                      <path fill="url(#aiGradient2)" d="M39.21,44.246l-0.494,1.132c-0.362,0.829-1.51,0.829-1.871,0l-0.494-1.132 c-0.881-2.019-2.467-3.627-4.447-4.506l-1.522-0.676c-0.823-0.366-0.823-1.562,0-1.928l1.437-0.639 c2.03-0.902,3.645-2.569,4.511-4.657l0.507-1.224c0.354-0.853,1.533-0.853,1.886,0l0.507,1.224 c0.866,2.088,2.481,3.755,4.511,4.657l1.437,0.639c0.823,0.366,0.823,1.562,0,1.928l-1.522,0.676 C41.677,40.619,40.091,42.227,39.21,44.246z"></path>
                    </svg>
                  </v-btn>
                </template>
                <span>Заполнить с помощью AI</span>
              </v-tooltip>

              <v-badge
                v-if="sortMap[headerID]"
                class="sort-badge"
                color="primary"
                v-bind:content="sortMap[headerID].priority + 1"
                inline>
                <v-icon
                  medium
                  v-bind:class="sortMap[headerID].direction === 'inc'
                    ? 'mdi mdi-arrow-up-bold'
                    : 'mdi mdi-arrow-down-bold'
                  "
                  v-bind:color="sortMap[headerID].direction === 'inc' ? 'green' : 'red'
                  " />
              </v-badge>
            </div>
          </th>
          <!-- ************* FILTERS ************* -->
          <td v-if="tableOptions.filtration" v-show="!isFiltersRowHidden" class="cell cell_filter" v-bind:style="tableOptions.maxWidth">
            <table-cell
              v-if="filterable && type === 'checkbox'"
              v-model="filters[headerID]"
              v-bind:has-merged-options="true"
              v-bind:row="row"
              class="cell_checbox-selector"
              v-bind:type="'select'"
              v-bind:disabled="false"
              v-bind:items="selectCheckboxOptions"
              v-bind:header-i-d="headerID" />
            <table-cell
              v-else-if="filterable"
              v-model.trim="filters[headerID]"
              v-bind:has-merged-options="true"
              v-bind:row="row"
              v-bind:type="type"
              v-bind:disabled="false"
              v-bind:items="options"
              v-bind:header-i-d="headerID"
              v-bind:row-i-d="rowID" />
          </td>
          <!-- ************* ITEMS ************* -->
          <td
            v-for="([rowID, row]) in filteredAndSortedItemsSlice"
            v-bind:key="rowID"
            v-bind:class="['cell', 'cell_body', { cell_selected: selectedRows.includes(rowID) }]"
            v-bind:style="[tableOptions.maxWidth]">
            <table-cell
              v-model.trim="row[headerID]"
              v-bind:row="row"
              v-bind:header-i-d="headerID"
              v-bind:row-i-d="rowID"
              v-bind:type="type"
              v-bind:items="options"
              v-bind:disabled="disabled"
              v-bind:styles="styles" />
          </td>
        </tr>
      </table>
    </div>

    <v-pagination
      v-if="filteredAndSortedItems.length > tableOptions.pageSize"
      v-model="currentPage"
      class="pagination"
      v-bind:length="numberOfPages"
      v-bind:total-visible="8" />
  </div>
</template>

<script>
  import { checkIsValueEmpty, getMultipleRowSorter } from '../../lib/helpers';
  import { SELECT_CHECKBOX_OPTIONS } from '../../lib/const';

  import TableCell from '../TableCell/index.vue';

  export default {
    components: {
      'table-cell': TableCell
    },

    props: {
      tableData: {
        type: Object,
        required: true
      },
      headers: {
        type: Array,
        required: true
      },
      tableOptions: {
        type: Object,
        required: true
      },
      onSelect: {
        type: Function,
        required: true
      },
      selectedRows: {
        type: Array,
        required: true
      }
    },

    data() {
      return {
        filters: {},
        isFiltersRowHidden: true,
        selectCheckboxOptions: SELECT_CHECKBOX_OPTIONS,
        sortList: [],
        currentPage: 1,
        isAIProcessing: false
      };
    },
    computed: {
      items() {
        return Object.entries(this.tableData);
      },
      filteredItems() {
        return this.isFilterActive
          ? this.items.filter((row) => this.checkRowIsPassedFiltering(row))
          : this.items;
      },
      filteredAndSortedItems() {
        return this.sortList.length > 0
          ? [...this.filteredItems].sort(getMultipleRowSorter(this.sortList))
          : this.filteredItems;
      },
      filteredAndSortedItemsSlice() {
        const startIndex = (this.currentPage - 1) * this.tableOptions.pageSize;
        return this.filteredAndSortedItems.slice(
          startIndex,
          startIndex + this.tableOptions.pageSize
        );
      },

      isFilterActive() {
        for (let i = 0; i < this.headers.length; i++) {
          if (!checkIsValueEmpty(this.headers[i].headerID)) {
            return true;
          }
        }
        return false;
      },
      numberOfPages() {
        return Math.ceil(this.filteredAndSortedItems.length / this.tableOptions.pageSize);
      },
      sortMap() {
        const result = {};
        this.sortList.forEach((sorter, index) => {
          result[sorter.value] = { ...sorter, priority: index };
        });
        return result;
      },
      isSortActive() {
        return this.sortList.length > 0;
      }
    },

    watch: {
      filters: {
        deep: true,
        handler() {
          this.currentPage = 1;
        }
      }
    },

    methods: {
      onToggleFilterRowVisibility() {
        this.isFiltersRowHidden = !this.isFiltersRowHidden;
      },

      onResetFilters() {
        this.filters = {};
      },

      // eslint-disable-next-line no-unused-vars
      checkRowIsPassedFiltering([_rowID, row]) {
        for (let i = 0; i < this.headers.length; i++) {
          const { headerID, type } = this.headers[i];

          const filterValue = this.filters[headerID];
          const currentValue = row[headerID];

          if (checkIsValueEmpty(filterValue)) {
            continue;
          }

          if (checkIsValueEmpty(currentValue)) {
            return false;
          }

          let isPassed;
          if(type === 'text') {
            const lowerCaseValue = typeof currentValue === 'string'
              ? currentValue.toLowerCase()
              : String(currentValue);

            const lowerCaseFilterValue = typeof filterValue === 'string'
              ? filterValue.toLowerCase()
              : String(filterValue);

            isPassed = lowerCaseValue.includes(lowerCaseFilterValue);
          } else if (type === 'select') {
            isPassed = filterValue === currentValue;

          } else if (type === 'multiple-select') {
            isPassed = filterValue.every((current) =>
              currentValue.includes(current)
            );
          } else if (type === 'checkbox') {
            isPassed = filterValue === String(currentValue);
          }

          if (!isPassed) {
            return false;
          }
        }

        return true;
      },

      onSelectRowItem(rowID) {
        const newValue = this.selectedRows.includes(rowID)
          ? this.selectedRows.filter((selected) => selected !== rowID)
          : [...this.selectedRows, rowID];
        this.onSelect(newValue);
      },

      onSelectAllRows() {
        const newValue =
          this.selectedRows.length === this.filteredAndSortedItems.length
            ? []
            : this.filteredAndSortedItems.map(([rowID]) => rowID);
        this.onSelect(newValue);
      },

      onSetSort(headerID) {
        if (!this.sortMap[headerID]) {
          this.sortList = [
            ...this.sortList,
            {
              value: headerID,
              direction: 'inc'
            }
          ];
          return;
        }

        if (this.sortMap[headerID].direction === 'inc') {
          const index = this.sortMap[headerID].priority;
          this.sortList[index].direction = 'dec';
          return;
        }

        this.sortList = this.sortList.filter(({ value }) => value !== headerID);
      },

      fillColumnWithAI(headerID) {
        this.$emit('fill-column-with-ai', headerID);
      }
    }
  };
</script>

<style scoped>
.wrapper {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.action-block {
  display: flex;
  gap: 12px;
}

.scroll-container {
  flex-grow: 1;
  overflow: auto;
  border-radius: 4px;
  padding: 0 8px 8px 0;
}

.scroll-container::-webkit-scrollbar-track {
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  background-color: #F5F5F5;
}

.scroll-container::-webkit-scrollbar {
  width: 12px;
  height: 12px;
  background-color: #F5F5F5;
}

.scroll-container::-webkit-scrollbar-thumb {
  border-radius: 8px;
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, .3);
  background-color: #555;
}

.table {
  width: auto;
  border-collapse: collapse;
}

.pagination {
  height: 45px;
}

.select {
  margin-left: 7px;
}

.button_massFilling {
  margin-left: auto;
}

.table_ltr>>>.cell_select,
.table_ltr>>>.cell_reset-filter {
  width: var(--width-size-select);
  max-width: var(--width-size-select);
}

.table_ltr>>>.table__row:hover {
  background-color: var(--color-bg-selected);
}

.table__row:hover>.cell_body {
  background-color: var(--color-bg-selected);
}

.table__row_selected>.cell {
  background-color: var(--color-bg-selected);
}

.cell {
  height: 1em;
  border: 1px solid var(--color-border);
  background-color: var(--color-bg-cell);
}

.cell_selected {
  background-color: var(--color-bg-selected);
}

.cell_header {
  position: relative;
  background-color: var(--color-bg-header);
  color: var(--color-bg-cell);
  border: 1px solid var(--color-border);
}

.table__header {
  min-height: 36px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
}

.cell_filter {
  background-color: var(--color-bg-filter);
}

.cell_reset-filter {
  text-align: center;
}

.action-button {
  width: 36px;
  height: 36px;
  transition: .25;
}

.ai-fill-button {
  margin-left: 4px;
  width: 24px !important;
  height: 24px !important;
}

.ai-fill-button:hover {
  background-color: rgba(33, 150, 243, 0.1);
}

.ai-icon {
  transition: transform 0.3s ease;
}

.ai-fill-button:hover .ai-icon {
  transform: scale(1.2);
}
</style>
