<template>
  <uploader v-on:upload="upload" />
</template>

<script>
  import { getStylesToApply } from '../../lib/helpers';
  import Uploader from '@front/components/Uploader';

  export default {
    components: {
      'uploader': Uploader
    },
    props: {
      value: {
        type: String,
        required: false,
        default: () => ''
      },
      styles: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
        link: this.value
      };
    },

    computed: {
      stylesToApply() {
        const styles = getStylesToApply(this.value, this.styles);
        return styles;
      }
    },

    watch: {
      value() {
        this.link = this.value;
      }
    },

    methods: {
      upload(response) {
        this.link = response?.descriptor?.uploadCloudInfo?.serviceUrl;
        this.$emit('input', this.link);
      }
    }
  };
</script>

<style></style>
