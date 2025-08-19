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
  <div class="wrapper" v-bind:style="stylesToApply">
    <input
      ref="checkbox"
      class="checkbox"
      type="checkbox"
      v-bind:checked="checked"
      v-bind:disabled="disabled"
      v-on:change="handleChange">
  </div>
</template>

<script>
  import { getStylesToApply } from '../../../lib/helpers';

  export default {
    model: {
      prop: 'checked',
      event: 'change'
    },
    props: {
      checked: {
        type: [Boolean, null],
        required: false,
        default: false
      },
      disabled: {
        type: Boolean,
        required: false,
        default: false
      },
      styles: {
        type: Object,
        required: false,
        default: () => ({})
      },
      inputs: {
        type: [Array, null],
        default: null,
        required: false
      }
    },
    computed: {
      stylesToApply() {
        return getStylesToApply(this.value, this.styles);
      }
    },
    mounted() {
      if(this.inputs) {
        const index = this.inputs.push(this.$refs.checkbox);
        this.$refs.checkbox.id = index - 1;
      }
    },
    methods: {
      handleChange(e) {
        this.$emit('change', e.target.checked);
      }
    }
  };
</script>

<style scoped>
.wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.checkbox {
  cursor: pointer;
  margin: 0;
  width: 18px;
  height: 18px;
}

.checkbox:focus {
  outline-color: var(--color-focus);
}
</style>
