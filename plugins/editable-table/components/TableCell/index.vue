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
      Nikolay Temnyakov <temnjakovn@gmail. com>, Sber - 2025
-->

<template>
  <div class="table-cell">
    <dh-text
      v-if="type === 'text' && disabled"
      v-bind:value="value"
      v-bind:styles="styles" />

    <dh-textarea
      v-if="type === 'text' && !disabled"
      v-bind:value="value"
      v-bind:styles="styles"
      v-on:input="updateInput" />

    <dh-select
      v-else-if="type === 'select' || type === 'multiple-select'"
      v-bind:has-merged-options="hasMergedOptions"
      v-bind:disabled="disabled"
      v-bind:header-i-d="headerID"
      v-bind:options="items"
      v-bind:multiple="type === 'multiple-select'"
      v-bind:value="value"
      v-bind:styles="styles"
      v-bind:row="row"
      v-on:input="updateInput" />

    <dh-checkbox
      v-else-if="type === 'checkbox'"
      v-bind:value="value"
      v-bind:disabled="disabled"
      v-bind:styles="styles"
      v-on:input="updateInput" />

    <dh-link
      v-if="type === 'link'"
      v-bind:value="value"
      v-bind:styles="styles" />

    <dh-fn
      v-if="type === 'fn'"
      v-bind:styles="styles"
      v-bind:header-i-d="headerID"
      v-bind:row-i-d="rowID" />

    <dh-upload
      v-if="type === 'upload' && !value"
      v-bind:value="value"
      v-bind:styles="styles"
      v-on:input="updateInput" />
    <dh-link
      v-if="type === 'upload' && value"
      v-bind:value="value"
      v-bind:styles="styles"
      v-on:input="updateInput" />
  </div>
</template>

<script>
  import Textarea from './Textarea.vue';
  import Select from './Select.vue';
  import Checkbox from './Checkbox.vue';
  import Text from './Text.vue';
  import Link from './Link.vue';
  import Function from './Function.vue';
  import Upload from './Upload.vue';

  export default {
    components: {
      'dh-textarea': Textarea,
      'dh-select': Select,
      'dh-checkbox': Checkbox,
      'dh-text': Text,
      'dh-link': Link,
      'dh-fn': Function,
      'dh-upload': Upload
    },
    props: {
      value: {
        type: null,
        required: true
      },
      row: {
        type: Object,
        required: true
      },
      headerID: {
        type: String,
        required: true
      },
      rowID: {
        type: String,
        required: false,
        default: () => null
      },
      type: {
        type: String,
        require: true,
        default: 'default'
      },
      items: {
        type: [Array, Object],
        required: false,
        default: () => []
      },
      disabled: {
        type: Boolean,
        required: true
      },
      styles: {
        type: Object,
        required: false,
        default: () => ({})
      },
      hasMergedOptions: {
        type: Boolean,
        required: false,
        default: false
      }
    },

    methods: {
      updateInput(value) {
        this.$emit('input', value);
      }
    }
  };
</script>

<style scoped>
.table-cell {
  --color-primary: #3495db;
  --color-border: #e2e2e2;
  --color-bg-icon: rgba(134, 134, 134);
  --color-bg-cell: white;
  --color-bg-filter: #eee;
  --color-select: #d1ecff;

  min-height: 60px;
  padding: 6px;
  height: 100%;
  width: 100%;
}

.content-container {
  padding: 4px 8px;
  min-width: 100%;
  min-height: 100%;
  border-radius: 4px;
}

.content-container_checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
