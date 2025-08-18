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
  <div class="options">
    <div v-if="options.length > optionsListSize" class="options-filter">
      <text-area v-model="filter" v-bind:disabled="false" class="input" />
      <div class="found-size">
        <div>{{ `${filteredOptions.length}/${options.length}` }}</div>
        <button class="reset-finter-button" v-on:click="cleanFilter">
          <icon type="filter-clean" class="reset-finter-icon" />
        </button>
      </div>
    </div>
    <div v-if="filteredOptions && filteredOptions.length > 0" class="scroll-container">
      <label
        v-for="option in filteredOptions"
        v-bind:key="option.value"
        class="options-item"
        v-bind:class="classOptionItemSelected(option.value)">
        <checkbox
          v-if="multiple"
          v-bind:checked="value?.includes(option.value)"
          v-bind:disabled="false"
          v-on:change="handleChange(option.value)" />
        <input 
          v-else 
          type="radio" 
          class="radio" 
          name="option-item" 
          v-bind:checked="value?.includes(option.value)"
          v-on:change="handleChange(option.value)">
        <span class="option-text">
          {{ option.text }}
        </span>
      </label>
    </div>
  </div>
</template>

<script>
  import { DEFAULT_HEADER_ITEM_OPTIONS } from '../../../lib/const';

  import Checkbox from '../Checkbox/Checkbox.vue';
  import Textarea from '../Textarea/Textarea.vue';
  import Icon from '../../Icon/Icon.vue';

  export default {
    components: { Checkbox, Icon, 'text-area': Textarea },
    props: {
      options: {
        type: Array,
        required: true
      },
      value: {
        type: Array,
        required: true
      },
      multiple: {
        type: Boolean,
        required: true
      }
    },
    data() {
      return {
        optionsListSize: DEFAULT_HEADER_ITEM_OPTIONS.optionsListSize,
        filter: ''
      };
    },
    computed: {
      filteredOptions() {
        if (!this.filter.trim()) {
          return this.options;
        } else {
          return this.options
            .filter(({ text }) => text.toLowerCase()
              .includes(this.filter.toLowerCase()));
        }
      }

    },
    methods: {
      handleChange(id) {
        this.$emit('change', id);
      },

      cleanFilter() {
        this.filter = '';
      },
      
      classOptionItemSelected(optionValue) {
        return {
          'options-item_selected': this.value?.includes(optionValue)
        };
      }
    }
  };
</script>

<style scoped>


.options {
  --color-white: white;
  --color-blue-light: #d1ecff;
  --color-gray-dark: rgb(205, 205, 205);
  --color-green-dark: rgb(0, 117, 93);

  --color-bg-cell: var(--color-white);
  --color-select: var(--color-blue-light);
  --color-border: var(--color-gray-dark);
  --color-focus: var(--color-green-dark);

  background-color: var(--color-bg-cell);
  border-radius: 4px;
  padding: 4px 0;
  border-radius: 4px;
  overflow-x: hidden;
}

.options-item {
  padding: 0 8px;
  min-height: 34px;
  display: flex;
  gap: 14px;
  align-items: center;
  cursor: pointer;
}

.option-text {
  overflow-wrap: break-word;
  max-width: 100%;
  padding-right: 24px;
}

.options-item_selected {
  background-color: var(--color-select);
}

.options-item:hover {
  background-color: var(--color-border);
}

.radio {
  display: none;
}

.options-filter {
  padding: 4px;
}

.input {
  border-color: var(--color-border);
}

.input:focus-within {
  outline: 1px solid var(--color-focus);
}

.scroll-container {
  border-radius: 4px;
  max-height: 410px;
  overflow-x: hidden;
  border-top: 1px solid var(--color-border);
}

.scroll-container::-webkit-scrollbar-track {
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  background-color: #F5F5F5;
}

.scroll-container::-webkit-scrollbar {
  width: 12px;
  height: 16px;
  background-color: #F5F5F5;
}

.scroll-container::-webkit-scrollbar-thumb {
  border-radius: 8px;
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, .3);
  background-color: #8b8b8b;
} 

.scroll-container> :nth-child(n + 2) {
  border-top: 1px solid var(--color-border);
}

.found-size {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.reset-finter-button {
  flex-grow: 2;
  display: flex;
  justify-content: end;
  align-self: center;
}

.reset-finter-button:hover {
  transform: none;
}

.reset-finter-icon {
  font-size: inherit;
}
</style>
