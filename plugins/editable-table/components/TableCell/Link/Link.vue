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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber

  Contributors:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
-->

<template>
  <div>
    <template v-if="typeof value === 'string'">
      <d-c-link v-bind:href="value" v-bind:style="stylesToApply"> {{ value }} </d-c-link>
    </template>
    <div v-else-if="Array.isArray(value)" class="link-list">
      <d-c-link v-for="(link, ind) in value" v-bind:key="ind" v-bind:href="link.href" v-bind:style="stylesToApply[ind]">
        {{ link.text || link.href }}
      </d-c-link>
    </div>
    <template v-else-if="Boolean(value) && typeof value === 'object'">
      <d-c-link v-bind:href="value.href" v-bind:style="stylesToApply"> {{ value.text || value.href }} </d-c-link>
    </template>
  </div>
</template>

<script>
  import DCLink from '@front/components/Controls/DCLink.vue';
  import { getStylesToApply } from '../../../lib/helpers';

  export default {
    components: {
      DCLink
    },
    props: {
      value: {
        type: [String, Array, Object],
        required: false,
        default: ''
      },
      styles: {
        type: Object,
        required: true
      }
    },

    computed: {
      stylesToApply() {
        if (Array.isArray(this.value)) {
          return this.value.map(({ href }) => getStylesToApply(href, this.styles));
        } else if (this.value && typeof this.value === 'object') {
          return getStylesToApply(this.value?.href, this.styles);
        } else {
          return getStylesToApply(this.value, this.styles);
        }
      }
    }
  };
</script>

<style scoped>
.link-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.link-list :nth-child(n) {
  width: fit-content;
} 
</style>
