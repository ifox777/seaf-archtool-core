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
-->

<template>
  <div class="mkr-grid-section" v-bind:style="style.section">
    <v-card-title v-if="section.title || section.icon">
      <v-icon v-if="section.icon" left>{{ section.icon }}</v-icon>
      <span v-if="section.title" class="title"> {{ section.title }}</span>
    </v-card-title>
    <mkrcontent v-if="isContent" v-bind:src="src" v-bind:style="style.content" />
    <template v-else>
      <mkrcolumns
        v-if="(section.type || '').toLowerCase()==='columns'"
        v-bind:items="items" />
      <mkrrows
        v-if="(section.type || '').toLowerCase()==='rows'"
        v-bind:items="items" />
    </template>
  </div>
</template>

<script>

  import MKRColumns from './Columns.vue';
  import MKRContent from '../elements/Content.vue';
  import MKRRows from './Rows.vue';
  import { appendParams } from '../../helpers/src';

  const contentStyles = ['padding'];

  export default {
    name: 'MKRSection',
    components: {
      mkrcolumns: MKRColumns,
      mkrrows: MKRRows,
      mkrcontent: MKRContent
    },
    props: {
      // Требуем обязательно передавать структуру секции
      section: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
      };
    },
    computed: {
      style() {
        const content = {};
        const section = {};
        const style = this.section.style ?? {};

        for (const id in style) {
          if (contentStyles.indexOf(id) >=0 ) content[id] = style[id];
          else section[id] = style[id];
        }

        if (section.border) {
          section['box-shadow'] = '0 3px 1px -2px #0003, 0 2px 2px 0 #00000024, 0 1px 5px 0 #0000001f';
        }

        if (section['max-height'] && section['max-width']) section.overflow = 'auto';
        else if (section['max-height']) section['overflow-y'] = 'auto';
        else if (section['max-width']) section['overflow-x'] = 'auto';

        return {
          content,
          section
        };
      },
      isObject() {
        return (this.section?.src || '').slice(0, 1) === '@';
      },
      src() {
        return appendParams(this.section.src, this.section.params);
      },
      isContent() {
        return !!this.section?.src;
      },
      items() {
        return this.section?.items || [];
      }
    }
  };
</script>

<style scoped>

  .mkr-grid-section > .dochub-object {
    margin: 0 !important;
    position: relative;
  }

</style>
