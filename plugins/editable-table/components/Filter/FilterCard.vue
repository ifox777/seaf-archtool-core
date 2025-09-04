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
  <div class="wrapper">
    <h4 class="header-title">{{ header.text ?? header.value }}</h4>

    <filter-options-selector
      v-if="filtrationModesList.length > 1"
      v-bind:filtration-modes="filtrationModesList"
      v-bind:mode="filtrationMode"
      v-bind:header="header"
      v-on:change="filtrationMode = $event" />

    <template v-if="!isEmptyMode">
      <template v-if="header.type === 'multiple-select' || header.type === 'select' || header.type === 'checkbox'">
        <div v-if="selectedItems.length > 0" class="selected-list">
          <selected-item
            v-for="(selectID) in selectedItems"
            v-bind:id="selectID"
            v-bind:key="selectID"
            v-bind:disabled="header.type === 'checkbox'"
            v-bind:text="optionNameMap[selectID]"
            v-on:remove-item="handleChangeFromOptions" />
        </div>

        <options
          v-bind:show-filter="header.type !== 'checkbox'"
          v-bind:is-open="true"
          v-bind:options="mergedOptions"
          class="options"
          v-bind:value="selectedItems"
          v-bind:multiple="isMultipleSelector"
          v-on:on-close="() => { }"
          v-on:change="handleChangeFromOptions" />
      </template>

      <template v-else>
        <dh-textarea v-model="value" auto-focus class="input" />
      </template>
    </template>

    <div class="action-block">
      <v-btn color="green" v-bind:disabled="isSaveButtonDisabled" v-on:click="onSave">Сохранить</v-btn>
      <v-btn color="red" v-on:click="onReset">Сбросить</v-btn>
      <v-btn color="gray" v-on:click="$emit('on-cancel')">Отменить</v-btn>
    </div>
  </div>
</template>

<script>
  import { FILTRATION_MODES, HEADER_TYPES_FILTRATION_MODES } from '../../lib/const';
  import { checkIsValueEmpty } from '../../lib/helpers';
  
  import Textarea from '../TableCell/Textarea/Textarea.vue';
  import FilterOptionsSelector from './FilterModeSelector.vue';
  import Options from '../TableCell/Select/Options.vue';
  import SelectedItem from '../TableCell/Select/SelectedItem.vue';

  export default {
    components: {
      'dh-textarea': Textarea,
      FilterOptionsSelector,
      Options,
      SelectedItem
    },
    props: {
      header: {
        type: Object,
        required: true
      },
      filter: {
        type: Object,
        required: true,
        default: () => ({})
      }
    },
    data() {
      return {
        checkboxOptions: [
          { value: true, text: 'Да' },
          { value: false, text: 'Нет' }
        ],

        filtrationModesList: HEADER_TYPES_FILTRATION_MODES[this.header.type].availableValues,

        value: this.filter?.value,
        filtrationMode: this.filter?.filtrationMode ?? HEADER_TYPES_FILTRATION_MODES[this.header.type].default
      };
    },

    computed: {
      isEmptyMode() {
        return this.filtrationMode === FILTRATION_MODES.empty ||  this.filtrationMode === FILTRATION_MODES.notEmpty;
      },

      isSelector() {
        return this.header.type === 'multiple-select' || this.header.type === 'select' || this.header.type === 'checkbox';
      },

      isMultipleSelector() {
        return this.header.type === 'multiple-select' || this.filtrationMode === FILTRATION_MODES.oneOfMany;
      },

      isSaveButtonDisabled() {
        return !this.isEmptyMode && (this.value === null || this.value === undefined || this.value?.length === 0);
      },

      mergedOptions() {
        if (this.header.type === 'checkbox') {
          return this.checkboxOptions;
        } else if (this.isSelector) {
          return Array.isArray(this.header.options)
            ? this.header.options
            : Object.values(this.header.options).reduce((acc, value) => acc.concat(value), []);
        }
        return null;
      },

      optionNameMap() {
        return Object.assign({}, ...this.mergedOptions.map(({ value, text }) => ({ [value]: text })));
      },

      selectedItems() {
        if (this.isSelector && (this.value || typeof this.value === 'boolean')) {
          return Array.isArray(this.value)
            ? this.value
            : [this.value];
        } else {
          return [];
        }
      }
    },

    watch: {
      filtrationMode() {
        this.value = null;
      }
    },

    methods: {
      onSave() {
        if (
          this.filtrationMode !== FILTRATION_MODES.empty &&
          this.filtrationMode !== FILTRATION_MODES.notEmpty &&
          checkIsValueEmpty(this.value)
        ) {
          return this.onReset();
        }

        const filter = { [this.header.headerID]: { filtrationMode: this.filtrationMode, value: this.value } };
        this.$emit('on-save', filter);
      },

      onReset() {
        const filter = { [this.header.headerID]: undefined };
        this.$emit('on-save', filter);
      },

      handleChangeFromOptions(value) {
        let newValue;
        if (this.isMultipleSelector) {
          if (typeof this.value !== 'boolean' && !this.value) {
            newValue = [value];
          } else {
            newValue = this.value.includes(value)
              ? this.value.filter(selectedValue => selectedValue !== value)
              : [...this.value, value];

            if (newValue.length === 0) {
              newValue = null;
            }
          }
          this.value = newValue;
        } else {
          this.value = value === this.value ? null : value;
        }
      }
    }
  };
</script>



<style scoped>
.wrapper {
  --color-green-dark: rgb(0, 117, 93);
  --color-white: white;
  --color-white-dark: #eee;
  --color-blue-light: #d1ecff;
  --color-gray: rgba(134, 134, 134);
  --color-gray-dark: rgb(205, 205, 205);
  --color-red: red;
  --color-red-light: rgb(255, 115, 115);

  --color-primary: var(--color-green-dark);
  --color-bg-header: var(--color-green-dark);
  --color-focus: var(--color-green-dark);
  --color-bg-selected: var(--color-white-dark);
  --color-bg-cell: var(--color-white);
  --color-select: var(--color-blue-light);
  --color-bg-icon: var(--color-gray-dark);
  --color-bg-chips: var(--color-blue-light);
  --color-border: var(--color-gray-dark);
  --color-warning: var(--color-red);
  --color-notification: var(--color-white-dark);
  --color-focus-animation: var(--color-red-light);

  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 600px;
}

.header-title {
  text-align: center;
  margin: 0;
  font-size: 16px;
}

.input {
  outline: 2px solid gray;
  min-height: 36px;
  padding: 4px;
}

.input:hover:not(:focus-within):not(.cell_header) {
  outline-color: teal;
  outline-style: dashed;
}

.input:focus-within {
  outline-color: teal;
}

.selected-list {
  max-width: 100%;
  padding: 16px 4px 4px 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-flow: row wrap;
}

.options>>>.options-list {
  max-height: 210px;
}

.action-block {
  display: flex;
  gap: 8px;
}
</style>
