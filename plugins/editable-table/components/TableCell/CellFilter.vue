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
  <div v-bind:class="classCell">
    <div v-if="!filterable" />

    <dh-select
      v-else-if="type === 'select' || type === 'multiple-select' || type === 'checkbox'"
      v-model="row[headerID]"
      v-bind:option-i-d="optionID"
      v-bind:disabled="false"
      v-bind:header-i-d="headerID"
      v-bind:options="type === 'checkbox' ? checkboxOptions : filterMergedItems"
      v-bind:multiple="type === 'multiple-select'"
      v-bind:styles="styles"
      v-bind:row="row" />

    <dh-textarea v-else v-model="row[headerID]" v-bind:styles="styles" v-bind:disabled="false" />
  </div>
</template>

<script>
  import CellMixin from '../../mixins/CellMixin.vue';

  export default {
    mixins: [CellMixin],
    data() {
      return {
        checkboxOptions: [
          { value: true, text: 'Да' },
          { value: false, text: 'Нет' }
        ],
        filterable: this.header.filterable
      };
    },
    computed: {
      filterMergedItems() {
        return Array.isArray(this.options)
          ? this.options
          : Object.values(this.options).reduce((acc, value) => acc.concat(value), []);
      }
    }
  };
</script>
