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
  <div v-bind:class="classCell" tabindex="0" v-on:keydown="handleKeydown">
    <dh-error v-if="hasError" v-model="row[headerID]" v-on:reset-error="resetError" />

    <dh-text
      v-else-if="type === 'text' && disabled"
      v-bind:value="row[headerID]"
      v-bind:styles="styles" />

    <dh-textarea
      v-else-if="type === 'text' && !disabled"
      v-model="row[headerID]"
      v-bind:styles="styles" />

    <dh-select
      v-else-if="type === 'select' || type === 'multiple-select'"
      v-model="row[headerID]"
      v-bind:option-i-d="optionID"
      v-bind:disabled="disabled"
      v-bind:header-i-d="headerID"
      v-bind:options="options"
      v-bind:multiple="type === 'multiple-select'"
      v-bind:styles="styles"
      v-bind:row="row" />

    <dh-checkbox
      v-else-if="type === 'checkbox'"
      v-model="row[headerID]"
      v-bind:disabled="disabled"
      v-bind:styles="styles" />

    <dh-link v-else-if="type === 'link'" v-bind:value="row[headerID]" v-bind:styles="styles" />

    <dh-fn
      v-else-if="type === 'fn'"
      v-model="row[headerID]"
      v-bind:styles="styles"
      v-bind:header-i-d="headerID"
      v-bind:fn="fn"
      v-bind:row="row" 
      v-bind:pull-profile-data="pullProfileData" />

    <dh-upload
      v-else-if="type === 'upload'"
      v-model="row[headerID]"
      v-bind:styles="styles" />
  </div>
</template>

<script>
  import CellMixin from '../../mixins/CellMixin.vue';

  export default {
    mixins: [CellMixin],
    props: {
      pullProfileData: {
        type: Function,
        required: false,
        default: null
      }
    },
    methods: {
      handleKeydown(...args) {
        this.$emit('keydown', ...args);
      },
      resetError() {
        this.hasError = false;
        this.row[this.headerID] = null;
      }
    }
  };
</script>
