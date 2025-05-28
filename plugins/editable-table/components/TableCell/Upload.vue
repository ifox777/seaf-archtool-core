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
      Nikolay Temnyakov <temnjakovn@gmail. com>, Sber

  Contributors:
      Nikolay Temnyakov <temnjakovn@gmail. com>, Sber - 2025
-->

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
        this.link = response?.descriptor?.uploadCloudInfo?.cloudUrl;
        this.$emit('input', this.link);
      }
    }
  };
</script>

<style></style>
