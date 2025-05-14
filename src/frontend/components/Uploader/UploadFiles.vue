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
  <div class="upload-files">
    <button-upload class="upload-files__btn" v-bind:color="'outlined'" v-on:click="uploadFiles">
      <template #button_text>Выбрать файл</template>
      <template #button_icon> <icon-add-file /> </template>
    </button-upload>
    <input
      id="inputFile"
      ref="inputAddFile"
      type="file"
      name="file"
      v-bind:accept="fileTypes"
      class="upload-files__input"
      v-bind:multiple="false">
    <transition name="fade" mode="out-in">
      <span v-if="fileName" class="upload-files__description">
        {{ fileName }}
      </span>
      <span v-else class="upload-files__description">
        <slot name="description">
          файлы до 30 МБ
        </slot>
      </span>
    </transition>
  </div>
</template>

<script>
  import gateway from '@idea/gateway';
  import Button from './buttons/Button.vue';
  import IconAddFile from './icons/IconAddFile.vue';

  export default {
    name: 'UploadFiles',

    components: {
      'button-upload': Button,
      'icon-add-file':IconAddFile
    },
    props: {
      fileTypes: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        inputAddFile: null,
        fileName: ''
      };
    },
    mounted() {
      gateway.appendListener('plugin:/idea/gateway/uploaded', this.upload);
    },
    unmounted() {
      gateway.removeListener('plugin:/idea/gateway/uploaded', this.upload);
    },
    methods: {
      async uploadFiles() {
        window.$PAPI.upload();
      },
      async upload(file) {
        const response = Object.values(file)[0];
        const { data, fileName } = JSON.parse(response);
        this.fileName = fileName;
        const binaryString = atob(data);
        const uint8Array1 = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          uint8Array1[i] = binaryString.charCodeAt(i);
        }
        this.$emit('uploadFile', {uint8Array1, fileName});
      }
    }
  };
</script>

<style scoped>
.upload-files {
  display: flex;
  justify-self: left;
  align-items: center;
}

.upload-files input {
  display: none;
}

.upload-files__btn {
  white-space: nowrap;
}

.upload-files__description {
  font-size: 13px;
  color: #535353;
  margin-left: 20px;
}
</style>
