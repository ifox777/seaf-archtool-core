<script>
  import IconUpload from './icons/IconUpload.vue';
  import ActionFileModal from './ActionFileModal.vue';

  export default {
    components: {
      'icon-upload': IconUpload,
      'action-file-modal': ActionFileModal
    },
    data() {
      return {
        modal: false
      };
    },
    methods: {
      setModal(bool) {
        this.modal = bool;
      },
      upload(response) {
        this.$emit('upload', response);
      }
    }
  };
</script>

<template>
  <div>
    <button title="Загрузить файл" class="data__upload" v-on:click="modal = true">
      <icon-upload />
    </button>
    <action-file-modal v-bind:modal="modal" v-on:modal="setModal" v-on:upload="upload" />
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
}

data__upload:hover {
  border: 1px solid #40C686;
}
</style>
