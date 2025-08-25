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
  <div class="wrapper">
    <dh-textarea v-bind:value="isChecked ? 'Не заполнено' : value" v-bind:disabled="isChecked" v-bind="$attrs" v-on:input="handleInput" />
    <checkbox v-model="isChecked" class="checkbox" />
  </div>
</template>

<script>
  import { FILTER_EMPTY_VALUE } from '../../lib/const';
  import Checkbox from './Checkbox/Checkbox.vue';
  import Textarea from './Textarea/Textarea.vue';

  export default {
    components: {
      'dh-textarea': Textarea,
      Checkbox
    },
    props: {
      value: {
        type: null,
        required: false,
        default: ''
      }
    },
    data() {
      return {
        isChecked: this.value === FILTER_EMPTY_VALUE
      };
    },
    watch: {
      value(newValue) {
        if(!newValue) this.isChecked = false;
      },
      isChecked(newValue, prevValue) {
        if(newValue === true) {
          this.$emit('input', FILTER_EMPTY_VALUE);
        } else if(newValue === false && prevValue) {
          this.$emit('input', null);
        }
      }
    },
    methods: {
      handleInput(newValue) {
        this.$emit('input', newValue);
      }
    }
  };
</script>

<style scoped>
.wrapper {
  position: relative;
}

.checkbox {
  position: absolute;
  top: 0;
  right: 0;
}
</style>
