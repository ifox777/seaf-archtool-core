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
  import Button from '../components/buttons/Button.vue';
  import IconAddFile from '../components/icons/IconAddFile.vue';
  import gateway from "../../../src/ide/idea/gateway";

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
