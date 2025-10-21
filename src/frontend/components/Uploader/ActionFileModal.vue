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
  <modal-upload
    v-bind:show="modal"
    v-bind:is-right-btn-loading="isLoading"
    v-on:close="isShowModal(false)"
    v-on:buttonRight="addFile"
    v-on:buttonLeft="isShowModal(false)">
    <template #header> Загрузить файл</template>
    <template #body>
      <div class="upload-modal__container">
        <transition name="fade" mode="out-in">
          <div class="upload-modal">
            <input-text class="upload-modal_long" v-bind:text="form.description" v-on:inputText="addFileDescription">
              Краткое описание
            </input-text>
          </div>
        </transition>
      </div>

      <hr class="upload-modal__hr">
      <div class="upload-modal__add-file">
        <upload-files v-bind:file-types="fileType" v-on:uploadFile="uploads" />
      </div>
    </template>
    <template #button_left> Отменить</template>
    <template #button_right> Загрузить</template>
  </modal-upload>
</template>

<script>
  import Modal from './Modal.vue';
  import InputText from './InputText.vue';
  import UploadFiles from './UploadFiles.vue';
  import { uploadFile } from './lib/helpers/api.helper.js';
  import env from '@front/helpers/env.ts';
  import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

  const logger = getLoggerWithTag('f/c/U/ActionFileModal');

  export default {
    name: 'FileUploadModal',
    components: {
      'upload-files': UploadFiles,
      'input-text': InputText,
      'modal-upload': Modal
    },
    props: {
      modal: {
        type: Boolean
      }
    },
    data() {
      return {
        form: {
          file: {},
          description: '',
          name: ''
        },
        selectedSwitcher: {
          id: 1,
          name: 'ZIP',
          code: 'zip'
        },
        isLoading: false,
        isError: false
      };
    },

    computed: {
      fileType() {
        return this.selectedSwitcher.name === 'ZIP' ? ['.zip'] : ['.rar'];
      },
      validatedForm() {
        return Boolean(this.form.file);
      }
    },

    methods: {
      isShowModal(bool) {
        this.$emit('modal', bool);
        if (!bool) {
          this.form.file = {};
          this.form.description = '';
          this.form.name = '';
        }
        this.isError = false;
        this.isLoading = false;
      },

      addFileDescription(description) {
        this.form.description = description;
      },

      uploads({ fileName, uint8Array1 }) {
        this.form.file = uint8Array1;
        if (!this.form.name) {
          this.form.name = fileName;
        }
      },
      async uploadUserFile(requestData) {
        const fileUploadUrl = `${env.s3CloudUrl}/upload`;
        return await uploadFile(fileUploadUrl, requestData, {
          successMsg: (info) => {
            const { descriptor: { uploadCloudInfo: { serviceUrl } } } = info;
            return `Файл «${serviceUrl}» успешно загружен`;
          },
          500: 'Ошибка загрузки файла'
        });
      },

      async addFile() {
        const file = new File([this.form.file], this.form.name, {
          type: 'application/x-zip-compressed', // MIME-тип файла
          lastModified: Date.now() // Время последнего изменения
        });

        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', this.form.name);
        formData.append('description', this.form.description);



        if (this.validatedForm) {
          this.isLoading = true;
          const uploadFile = await window.$PAPI.postDataInMeta(' ', 'http://10.0.0.2:8080/api/upload', formData);

          this.$emit('upload', JSON.parse(uploadFile.data));

          this.isLoading = false;
          this.isError = false;

          if (uploadFile) {
            this.isShowModal(false);
          } else {
            logger.error(() => 'Произошла ошибка на стороне сервера');
          }
        } else {
          this.isError = true;
        }
      }
    }
  };
</script>

<style scoped>
.upload-modal {
  width: 100%;
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-gap: 20px;
}

.upload-modal__switcher {
  width: 210px;
  margin: 0 auto 24px 0;
}

.upload-modal__container {
  width: 100%;
}

.upload-modal__hr {
  width: 109%;
  height: 1px;
  border: none;
  opacity: 0.4;
  background-color: #c2c2c2;
  margin: 24px -32px;
}

.upload-modal__add-file {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: auto auto;
  grid-gap: 20px;
}

.upload-modal__add-file-description {
  width: 100%;
}

.upload-modal_long {
  grid-column: 1 / 4;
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
