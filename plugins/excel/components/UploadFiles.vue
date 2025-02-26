<template>
  <div class="upload-files">
    <Button
      class="upload-files__btn"
      :color="'outlined'"
      @click="addFile">
      <template #button_text>Выбрать файл</template>
      <template #button_icon> <IconAddFile /> </template>
    </Button>


<!--    <input-->
<!--      id="inputFile"-->
<!--      ref="inputAddFile"-->
<!--      type="file"-->
<!--      name="file"-->
<!--      :accept="props.fileTypes"-->
<!--      class="upload-files__input"-->
<!--      :multiple="false"-->
<!--      @change="uploadFiles"-->
<!--      @click="resetFilesUploader"-->
<!--    />-->
<!--    <transition name="fade" mode="out-in">-->
<!--      <span v-if="fileName" class="upload-files__description">-->
<!--        {{ fileName }}-->
<!--      </span>-->
<!--      <span v-else class="upload-files__description">-->
<!--        <slot name="description">-->
<!--          .xls или .csv до 50 МБ небольшое описание ограничений формата-->
<!--          загружаемого файла-->
<!--        </slot>-->
<!--      </span>-->
<!--    </transition>-->
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Button from '@/components/UI-KIT/buttons/Button.vue';
import IconAddFile from '@/components/icons/IconAddFile.vue';

const props = defineProps<{
  fileTypes?: string[];
}>();

const emit = defineEmits<{
  (e: 'uploadFile', val: object): void;
}>();

const inputAddFile = ref();
const fileName = ref('');

const addFile = () => {
  inputAddFile.value.click();
};

const uploadFiles = () => {
  const { length: filesLength } = inputAddFile.value.files;

  if (!filesLength) return;

  fileName.value = inputAddFile.value.files[0].name;

  emit('uploadFile', inputAddFile.value.files[0]);
};

const resetFilesUploader = () => {
  fileName.value = '';
};
</script>

<style scoped lang="scss">
.upload-files {
  display: flex;
  justify-self: left;
  align-items: center;

  input {
    display: none;
  }

  &__btn {
    white-space: nowrap;
  }

  &__description {
    @include text-small-caption;
    color: $GR2;

    margin-left: 20px;
  }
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
