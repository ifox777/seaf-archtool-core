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
  <div class="content-container content-container_checkbox" v-bind:style="stylesToApply">
    <input
      v-model="inputValue"
      type="checkbox"
      class="checkbox"
      v-bind:disabled="disabled"
      v-on:change="updateInput">
  </div>
</template>

<script>
  import { getStylesToApply } from '../../lib/helpers';

  export default {
    props: {
      value: {
        type: Boolean,
        required: false,
        default: () => false
      },
      disabled: {
        type: Boolean,
        required: true
      },
      styles: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
        inputValue: this.value
      };
    },
    computed: {
      stylesToApply() {
        return getStylesToApply(this.inputValue, this.styles);
      }
    },
    watch: {
      value() {
        this.inputValue = this.value;
      }
    },
    methods: {
      updateInput() {
        this.$emit('input', this.inputValue);
      }
    }
  };
</script>

<style scoped>
.checkbox {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.checkbox:focus {
  outline-color: var(--color-primary);
}
</style>
