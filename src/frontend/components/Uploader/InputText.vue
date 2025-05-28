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
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber

  Contributors:
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber - 2025
-->

<template>
  <div class="input" v-bind:class="{ isDisabled: isDisabled }">
    <input
      class="input__text"
      v-bind:class="{
        input__error_color: textError || (text && checkMinMaxNumber),
        'input_background-grey': colorGrey,
      }"
      v-bind:type="type"
      v-bind:value="text"
      v-bind:maxlength="maxLength"
      required
      v-on:input="changeValue($event.target)"
      v-on:keyup.enter="$event.currentTarget.blur()">
    <span class="input__placeholder">
      <slot>Введите текст</slot>
    </span>
    <transition name="fade" mode="out-in">
      <div v-if="textError" class="input__error">
        {{ textError }}
      </div>
      <div v-else-if="String(text)" class="input__error">
        {{ checkMinMaxNumber }}
      </div>
    </transition>
  </div>
</template>

<script>
  export default {
    name: 'InputText',
    props: {
      type: {
        type: String,
        default: 'text',
        validator: (prop) =>
          ['number', 'text', 'email', 'tel', 'password'].includes(prop)
      },
      minNumber: {
        type: Number
      },
      maxNumber: {
        type: Number
      },
      maxLength: {
        type: Number
      },
      textError: {
        type: String,
        default: ''
      },
      colorGrey: {
        type: Boolean,
        default: false
      },
      text: {
        type: String,
        default: '',
        required: true
      }
    },

    data() {
      return {
        isDisabled: false,
        ERROR_MAX_NUMBER: 'Число больше максимального значения',
        ERROR_MIN_NUMBER: 'Число меньше минимального значения'
      };
    },

    computed: {
      checkMinMaxNumber() {
        const number = Number(this.text);

        if (this.maxNumber && number > this.maxNumber) {
          return this.ERROR_MAX_NUMBER;
        } else if (this.minNumber && number < this.minNumber) {
          return this.ERROR_MIN_NUMBER;
        } else {
          return '';
        }
      }
    },

    methods: {
      checkMaxLength(input) {
        if (this.maxLength && input.length > this.maxLength) {
          return input.slice(0, this.maxLength);
        } else {
          return input;
        }
      },

      changeValue(target) {
        target.value = this.checkMaxLength(target.value);
        this.$emit('inputText', target.value);
      }
    }
  };
</script>

<style scoped>
.input {
  width: 100%;
  height: 38px;
}

.input__text {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 2px 2px 0 0;
  background-color: #ffffff;
  box-shadow: inset 0px -1px #535353;
  padding: 0 33px 0 10px;
  color: #333333;
  -webkit-appearance: none;
  transition: all 0.3s ease;
}

.input__text:focus,
.input__text:not(:focus):valid {
  padding: 10px 33px 0 10px;
}

.input__text:focus~.input__placeholder,
.input__text:not(:focus):valid~.input__placeholder {
  top: 0;
  left: 10px;
  font-size: 12px;
}

.input__placeholder {
  position: absolute;
  pointer-events: none;
  left: 10px;
  top: 10px;
  transition: all 0.3s ease;
  color: #989898;
}

.input__error {
  font-size: 12px;
  color: #d94236;
}

.input__error_color {
  background-color: #fbeced;
}

.input_background-grey {
  background-color: #f5f5f5;
}

.isDisabled {
  pointer-events: none;
}

.isDisabled .input__text {
  background-color: #fafafa;
  box-shadow: inset 0px -1px #c2c2c2;
}

.isDisabled .input__text:focus,
.isDisabled .input__text:not(:focus):valid {
  padding: 10px 33px 0 10px;
}

.isDisabled .input__text:focus~.input__placeholder,
.isDisabled .input__text:not(:focus):valid~.input__placeholder {
  top: 0;
  left: 10px;
  font-size: 12px;
}

.isDisabled .input__placeholder {
  color: #c2c2c2;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
