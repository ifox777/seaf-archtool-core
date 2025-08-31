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
  <div class="options-list">
    <label
      v-for="option in options"
      v-bind:key="option.value"
      class="options-item"
      v-bind:class="classOptionItemSelected(option.value)"
      tabindex="1"
      v-on:keydown="handleKeydown"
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
</template>

<script>
  import Checkbox from '../Checkbox/Checkbox.vue';

  export default {
    components: { Checkbox },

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
        required: false,
        default: false
      }
    },
    methods: {
      handleKeydown(e) {
        e.preventDefault();
        if(e.key === ' ') {
          e.target.click();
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
.options-list {
  overflow: auto;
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
</style>
