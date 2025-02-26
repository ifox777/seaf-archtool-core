<template>
  <modal-upload
    v-bind:show="filesStore.modals.value.actionFile"
    v-bind:isRightBtnLoading="isLoading"
    v-on:close="isShowModal(false)"
    v-on:buttonRight="addFile()"
    v-on:buttonLeft="isShowModal(false)">
    <template #header> Загрузить файл</template>
    <template #body>
      <div class="upload-modal__container">
        <transition name="fade" mode="out-in">
          <div class="upload-modal">
            <input-text
              class="upload-modal_long"
              v-bind:text="form.description"
              v-on:inputText="addFileDescription">
              Краткое описание
            </input-text>
          </div>
        </transition>
      </div>

      <hr class="upload-modal__hr" />
      <div class="upload-modal__add-file">
        <upload-files v-bind:file-types="fileType" v-on:upload-file="uploadFile" />
      </div>
    </template>
    <template #button_left> Отменить</template>
    <template #button_right> Загрузить</template>
  </modal-upload>
</template>

<script>
  import Modal from 'plugins/test-upload/components/Modal.vue';
  import InputText from 'plugins/test-upload/components/InputText.vue';
  import UploadFiles from 'plugins/test-upload/components/UploadFiles.vue';
  import filesStore from 'plugins/test-upload/components/lib/store/files.mjs';

  export default {
    name: 'FileUploadModal',
    components: {
      'upload-files':UploadFiles,
      'input-text':InputText,
      'modal-upload':Modal
    },
    data() {
      return {
        form: {
          file: {},
          description: "",
          name: ""
        },
        selectedSwitcher: {
          id: 1,
          name: "ZIP",
          code: "zip"
        },
        isLoading: false,
        isError: false
      };
    },

    computed: {
      fileType() {
        return this.selectedSwitcher.name === "ZIP" ? [".zip"] : [".rar"];
      },
      validatedForm() {
        return Boolean(this.form.file.name);
      }
    },

    methods: {
      isShowModal(bool) {
        filesStore.setShowModal(bool, "actionFile");
        if (!bool) {
          this.form.file = {};
          this.form.description = "";
          this.form.name = "";
        }
        this.isError = false;
        this.isLoading = false;
      },

      addFileDescription(description) {
        this.form.description = description;
      },

      uploadFile(obj) {
        this.form.file = obj;
        if (!this.form.name) {
          this.form.name = obj.name.split(".").slice(0, -1).join(".") || this.form.name + "";
        }
      },

      async addFile() {
        const formData = new FormData();
        formData.append("file", this.form.file);
        formData.append("name", this.form.name);
        formData.append("description", this.form.description);

        if (this.validatedForm) {
          this.isLoading = true;
          const uploadFile = await filesStore.uploadUserFile(formData);

          this.isLoading = false;
          this.isError = false;

          if (uploadFile) {
            this.isShowModal(false);
          } else {
            console.error({
              text: "Произошла ошибка на стороне сервера",
              type: "error"
            });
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
