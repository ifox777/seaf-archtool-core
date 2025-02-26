<script>
  import useFilesStore from './components/lib/store/files.mjs';
  import IconUpload from './components/icons/IconUpload.vue';
  import ActionFileModal from './components/ActionFileModal.vue';

  export default {
    components: {
      'icon-upload':IconUpload,
      'action-file-modal':ActionFileModal
    },
    data() {
      return {
        filesStore: useFilesStore()
      };
    },
    methods: {
      actionFile() {
        this.filesStore.setShowModal(true, 'actionFile');
      }
    }
  };
</script>

<template>
  <div>
    <button
      title="Загрузить файл"
      class="data__upload"
      v-on:click="actionFile(false)">
      <icon-upload />
    </button>
      <action-file-modal />
  </div>
</template>

<style scoped>

.data__upload {
  width: 36px;
  height: 36px;
  display: flex;
  justify-content: center;
  align-items: center;

  border-radius: 50%;
  border: 1px solid #D1F1E2;
  margin-left: 10px;
  background-color: #D1F1E2;

  &:hover {
    border: 1px solid #40C686;
  }
}
</style>

