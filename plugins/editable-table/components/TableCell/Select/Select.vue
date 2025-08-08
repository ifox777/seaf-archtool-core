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
  <div class="wrapper" v-on:click="toggleDropdown">
    <button ref="button" class="dropdown-botton">
      <icon type="menu-up" class="dropdown-icon" v-bind:class="classIsDropdownOpen" />
    </button>
    <div v-if="selectedItems.length > 0" class="selected-list">
      <selected-item
        v-for="(selectID, index) in selectedItems"
        v-bind:id="selectID"
        v-bind:key="selectID"
        v-bind:style="stylesToApply[index]"
        v-bind:text="optionNameMap[selectID]"
        v-bind:disabled="disabled"
        v-on:remove-item="handleChange" />
    </div>
    <div ref="dropdownWrapper" class="dropdown-wrapper">
      <options
        v-if="!isOptionsDisabled && isDropdownOpen"
        v-click-outside="closeDropdown"
        class="dropdown"
        v-bind:options="selectedOptions"
        v-bind:value="selectedItems"
        v-bind:multiple="multiple"
        v-on:change="handleChange" />
    </div>
  </div>
</template>

<script>
  import { getStylesToApply } from '../../../lib/helpers';

  import SelectedItem from './SelectedItem.vue';
  import Options from './Options.vue';
  import Icon from '../../Icon/Icon.vue';

  export default {
    components: { SelectedItem, Options, Icon },

    props: {
      value: {
        type: null,
        required: true
      },
      options: {
        type: [Array, Object],
        required: true
      },
      multiple: {
        type: Boolean,
        required: false,
        default: false
      },
      disabled: {
        type: Boolean,
        required: false,
        default: false
      },
      headerID: {
        type: String,
        required: true
      },
      row: {
        type: Object,
        required: true
      },
      optionID: {
        type: String,
        required: false,
        default: null
      },
      styles: {
        type: Object,
        required: true
      }
    },

    data() {
      return {
        isDropdownOpen: false
      };
    },

    computed: {
      selectedItems() {
        if (typeof this.value !== 'boolean' && !this.value) return [];
        return Array.isArray(this.value)
          ? this.value
          : [this.value];
      },

      classIsDropdownOpen() {
        return { 
          'dropdown-icon_open': this.isDropdownOpen,
          'dropdown-icon_inactive': this.isOptionsDisabled  
        };
      },

      currentOptionKey() {
        return this.row[this.optionID];
      },

      selectedOptions() {
        return Array.isArray(this.options)
          ? this.options
          : this.options[this.currentOptionKey] ?? [];
      },

      optionNameMap() {
        return Object.assign({}, ...this.selectedOptions.map(({ value, text }) => ({ [value]: text })));
      },

      isOptionsDisabled() {
        return this.disabled || this.selectedOptions.length === 0;
      },

      stylesToApply() {
        return this.selectedItems.map(value => getStylesToApply(value, this.styles));
      }
    },

    watch: {
      currentOptionKey() {
        this.cleanValue();
      },
      
      selectedOptions(){
        this.closeDropdown();
      }
    },

    methods: {
      toggleDropdown(e) {
        this.$refs.button.focus();
        if(!this.isOptionsDisabled) {
          this.isDropdownOpen
            ? this.closeDropdown()
            : this.openDropdown(e);
        }
      },

      openDropdown(e) {
        const rect = e.target.getBoundingClientRect();
        const dropdown = this.$refs.dropdownWrapper;
        dropdown.style.top =  `${rect.y}px`;
        this.isDropdownOpen = true;
      },

      closeDropdown() {
        this.isDropdownOpen = false;
      },

      handleChange(id) {
        let newValue;
        if (this.multiple) {
          if (typeof this.value !== 'boolean' && !this.value) {
            newValue = [id];
          } else {
            newValue = this.value.includes(id)
              ? this.value.filter(value => value !== id)
              : [...this.value, id];
            if (newValue.length === 0) {
              newValue = null;
            }
          }
        } else {
          newValue = this.value === id ? null : id;
          this.closeDropdown();
        }

        this.$emit('input', newValue);
      },

      cleanValue() {
        this.$emit('input', null);
      }
    }
  };
</script>

<style scoped>
.wrapper {
  position: relative;
}

.selected-list {
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-flow: row wrap;
}

.selected-list :nth-child(n) {
  align-self: flex-start;
}

.dropdown-wrapper {
  position: fixed;
  z-index: 10;
}

.dropdown {
  margin-top: 12px;
  max-width: 600px;
}

.dropdown-botton {
  position: absolute;
  top: -6px;
  right: -4px;
}

.dropdown-botton:focus {
  outline: none;
}

.dropdown-icon {
  transition: .15s;
  color: var(--color-focus);
}

.dropdown-icon_open {
  transform: rotateX(180deg);
}

.dropdown-icon_inactive {
  opacity: .3;
}
</style>
