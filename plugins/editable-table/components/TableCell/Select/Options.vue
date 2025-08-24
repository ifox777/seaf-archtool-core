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
  <div ref="options" class="options" tabindex="1" v-on:keydown.stop="handleKeyDown">
    <div v-if="isFilterShowed" class="filter">
      <text-area v-model="filter" v-bind:disabled="false" class="input" />
      <strong 
        v-if="filteredOptions.length !== options.length"
        class="counter">
        {{ `${filteredOptions.length} / ${options.length}` }}
      </strong>
    </div>
    <div ref="optionsList" class="options-list">
      <label
        v-for="option in filteredOptions"
        v-bind:key="option.value"
        class="options-item"
        v-bind:class="classOptionItemSelected(option.value)"
        tabindex="1"
        v-on:keydown.space.stop="handleChange(option.value)"
        v-on:change.stop>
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

  export default {
    components: { Checkbox, 'text-area': Textarea },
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
      },
      isOpen: {
        type: Boolean,
        required: true
      }
    },
    data() {
      return {
        filter: '',
        focusIndex: 0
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
      },
      isFilterShowed() {
        return DEFAULT_HEADER_ITEM_OPTIONS.optionsListSize <= this.options.length;
      }
    },

    watch: {
      isOpen(newValue){
        newValue && this.focusInputElement();
      },
      
      focusIndex(newValue) {
        if(newValue === 0) {
          this.focusInputElement();
        } else {
          const element = this.$refs.optionsList.children[newValue - 1];
          element.focus();
        }
      }
    },

    mounted() {
      setTimeout(() => {
        this.isFilterShowed ? this.focusInputElement() : this.$refs.options.focus();
      }, 150);
    },

    methods: {
      handleKeyDown(e) {
        if(e.key === 'ArrowUp') {
          this.focusIndex = Math.max(this.isFilterShowed ? 0 : 1, this.focusIndex - 1);
        } else if(e.key === 'ArrowDown') {
          this.focusIndex = Math.min(this.filteredOptions.length, this.focusIndex + 1);
        } else if(e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.$emit('on-close');
        } 
      },

      focusInputElement() {
        if(this.isFilterShowed && this.$refs.options) {
          const input = this.$refs.options.querySelector('.text-area');
          if(input) {
            input.focus();
            this.focusIndex = 0;
          }
        }
      },

      handleChange(id) {
        this.$emit('change', id);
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

  padding: 4px 0 4px;
}

.options-list {
  overflow: auto;
  max-height: calc(100vh * 0.7)
}

.options-list > :nth-child(n + 2) {
  outline: 1px solid var(--color-border);
}

.options-list::-webkit-scrollbar {
  width: 10px;
  height: 16px;
  background-color: #F5F5F5;
}

.options-list::-webkit-scrollbar-thumb {
  border-radius: 8px;
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, .3);
  background-color: #8b8b8b;
} 

.options-item {
  padding: 0 8px;
  min-height: 34px;
  display: flex;
  gap: 14px;
  align-items: center;
  cursor: pointer;
  width: 100%;
}

.option-text {
  overflow-wrap: break-word;
  max-width: 100%;
  padding-right: 24px;
}

.options-item_selected {
  background-color: var(--color-select);
}

.options-item:focus,
.options-item:focus-within,
.options-item:hover {
  background-color: var(--color-border);
}

.radio {
  display: none;
}

.filter {
  margin: 4px 6px 12px 6px;
  position: relative;
}

.input {
  border-color: var(--color-border);
}

.input:focus-within {
  outline: 1px solid var(--color-focus);
}

.counter {
  position: absolute;
  bottom: -8px;
  right: 4px;
  background-color: var(--color-bg-cell);
  box-shadow: 0px 0px 2px 2px rgba(34, 60, 80, 0.5);
  border-radius: 6px;
  padding: 0 4px 0 4px;
  font-size: 12px;
}
</style>
