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
  <div 
    class="wrapper" 
    v-bind:style="stylesToApply" 
    v-on:mousedown="handleMouseDown" 
    v-on:dblclick="handleSelect">
    <textarea
      ref="textarea"
      v-bind:value="value"
      class="text-area"
      rows="1"
      v-bind:disabled="disabled" />
  </div>
</template>

<script>
  import { getStylesToApply } from '../../../lib/helpers';

  export default {
    props: {
      value: {
        type: [Number, String],
        required: false,
        default: ''
      },
      styles: {
        type: Object,
        required: false,
        default: () => {}
      },
      disabled: {
        type: Boolean,
        required: false,
        default: false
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
      this.autoResize();
      if(this.inputs) {
        const index = this.inputs.push(this.$refs.textarea);
        this.$refs.textarea.id = index - 1;
      }
    },

    methods: {
      handleInput(e) {
        this.$emit('input', e.target.value);
        this.autoResize();
      },

      autoResize() {
        const textarea = this.$refs.textarea;
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
      },

      handleSelect() {
        this.$refs.textarea.select();
      },
      
      handleMouseDown(e) {
        if (e.target !== this.$refs.textarea) {
          this.$refs.textarea.focus();
          e.preventDefault();
        }
      }
    }
  };
</script>

<style scoped>
.wrapper {
  position: relative;
  cursor: text;
}

.wrapper:focus-within {
}

.wrapper:focus-within:hover {
}

.text-area {
  outline: none;
  padding: 0;
  overflow: hidden;
  resize: none;
  width: 100%;
}
</style>
