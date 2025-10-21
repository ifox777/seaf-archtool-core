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
  <div v-bind:class="classCell">
    <div class="wrapper" v-on:click="handleClick">
      <div class="text">
        {{ text }}
      </div>

      <sort-badge
        v-if="sortMap[headerID]"
        class="badge"
        v-bind:priority="sortMap[headerID].priority + 1"
        v-bind:direction="sortMap[headerID].direction" />

      <div class="action-block">
        <slot />
      </div>
    </div>
  </div>
</template>

<script>
  import CellMixin from '../../mixins/CellMixin.vue';
  import SortBadge from './SortBadge/SortBadge.vue';

  export default {
    components: { SortBadge },
    mixins: [CellMixin],
    props: {
      sortMap: {
        type: Object,
        required: true
      },
      header: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
        headerID: this.header.headerID,
        text: this.header.text ?? this.header.value
      };
    },
    methods: {
      handleClick() {
        this.header.sortable && this.$emit('click');
      }
    }
  };
</script>

<style scoped>
.wrapper {
  display: flex;
  align-items: center;
  justify-content: center;

  position: relative;

  color: var(--color-bg-cell);
  font-weight: 600;
}

.text {
  text-align: center;
}

.badge {
  position: absolute;
  top: 0px;
  right: -2px;
}

.action-block {
  position: absolute;
  top: 0px;
  left: -2px;

  display: flex;
  gap: 4px;
}

.button {
  background-color: var(--color-bg-icon);
  border-radius: 4px;
  padding: 2px;
}

.button-icon {
  font-size: 20px;
  color: var(--color-text-with-dark-bg);
}
</style>
