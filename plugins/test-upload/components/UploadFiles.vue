<template>
  <div class="upload-files">
    <button-upload class="upload-files__btn" v-bind:color="'outlined'" v-on:click="addFile">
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
      v-bind:multiple="false"
      v-on:change="uploadFiles"
      v-on:click="resetFilesUploader"/>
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
  import Button from 'plugins/test-upload/components/buttons/Button.vue';
  import IconAddFile from 'plugins/test-upload/components/icons/IconAddFile.vue';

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
      this.inputAddFile = this.$refs.inputAddFile;
    },
    methods: {
      addFile() {
        this.inputAddFile.click();
      },
      uploadFiles() {
        if (!this.inputAddFile.files.length) return;

        this.fileName = this.inputAddFile.files[0].name;
        this.$emit('uploadFile', this.inputAddFile.files[0]);
      },
      resetFilesUploader() {
        this.fileName = '';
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
