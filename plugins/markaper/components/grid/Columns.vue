<!--
  Copyright (C) 2021 owner Roman Piontik R.Piontik@mail.ru

  Copyright (C) 2022 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

  http://www.apache.org/licenses/LICENSE-2.0

  In any derivative products, you must retain the information of
  owner of the original code and provide clear attribution to the project

  https://dochub.info

  The use of this product or its derivatives for any purpose cannot be a secret.


  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      R.Piontik <r.piontik@mail.ru>

  Contributors:
      R.Piontik <r.piontik@mail.ru> - 2023
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2023
-->

<template>
  <div class="mkr-grid-row">
    <dhsection
      v-for="(item, index) in items"
      v-bind:key="index"
      class="mkr-grid-col"
      v-bind:section="item" />
  </div>
</template>

<script>

  export default {
    name: 'MKRColumn',
    components: {
      dhsection: () => import('./Section.vue')
    },
    props: {
      // Требуем обязательно передавать структуру секции
      items: {
        type: Array,
        required: true
      }
    },
    data() {
      return {
      };
    },
    computed: {
    },
    methods: {
      makeStyle(item) {
        const result = {};
        item.width && (result['max-width'] = item.width);
        return result;
      }
    }

  };
</script>

<style scoped>
  .mkr-grid-row {
    display: grid;
    grid-template-columns: 0.8fr 1fr;
    overflow-inline: auto;
  }
  @media (max-width: 640px) {
    .mkr-grid-row {
      grid-template-columns: 1fr;
    }
  }

</style>
