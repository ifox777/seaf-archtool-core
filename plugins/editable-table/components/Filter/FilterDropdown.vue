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
  <div>
    <v-menu 
      v-model="isFilterOpen" 
      offset-y 
      transition="slide-y-transition"
      v-bind:disabled="false"
      content-class="editable-table-colors dropdown-wrapper"
      v-bind:close-on-content-click="false">
      <template #activator="{ on, attrs }">
        <div v-bind="attrs" class="content" v-on="on">
          <button
            class="button"
            v-bind:class="{'button_active': $attrs.filter}">
            <icon
              class="button-icon"
              type="filter" />
          </button>
        </div>
      </template>
      <filter-card 
        v-if="isFilterOpen" 
        v-bind="$attrs" 
        v-on:on-save="handleClickSave" 
        v-on:on-cancel="isFilterOpen = false" />
    </v-menu>
  </div>
</template>

<script>
  import Icon from '../Icon/Icon.vue';
  import FilterCard from './FilterCard.vue';

  export default {
    components: {  Icon, FilterCard },
    data() {
      return {
        isFilterOpen: false
      };
    },

    methods: {
      handleClickSave(filterValue) {
        this.isFilterOpen = false;
        this.$emit('on-save', filterValue);
      }
    }
  };
</script>

<style scoped>
.dropdown-wrapper {
  box-shadow: 0px 0px 8px 4px rgba(34, 60, 80, 0.8);
  background-color: var(--color-bg-cell);
  padding: 8px 12px;
}

.button {
  background-color: var(--color-bg-icon);
  border-radius: 4px;
  padding: 2px;
}

.button_active {
  background-color: var(--color-primary-focus);
}

.button-icon {
  font-size: 20px;
  color: var(--color-text-with-dark-bg);
}
</style>
