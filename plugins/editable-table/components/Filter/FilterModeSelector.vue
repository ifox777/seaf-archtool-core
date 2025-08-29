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
  <v-expansion-panels v-model="panel" accordion focusable>
    <v-expansion-panel>
      <v-expansion-panel-header class="panel-header">
        {{ modesNameMap[mode] }}
      </v-expansion-panel-header>
      <v-expansion-panel-content class="panel-content">
        <div class="settings">
          <label
            v-for="item in filtrationModes"
            v-bind:key="item"
            class="mode-item"
            v-bind:class="{
              'mode-item_selected': item === mode
            }">
            <input type="radio" class="radio" name="radio" v-bind:checked="item === mode" v-on:change="$emit('change', item)">
            {{ modesNameMap[item] }}
          </label>
        </div>
      </v-expansion-panel-content>
    </v-expansion-panel>
  </v-expansion-panels>
</template>

<script>
  import { FILTRATION_MODES_NAMES, FILTRATION_MODES_NAMES_OVERRIDES } from '../../lib/const';

  export default {
    props: {
      mode: {
        type: String,
        required: true
      },
      filtrationModes: {
        type: Array,
        required: true
      },
      header: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
        panel: 0
      };
    },
    computed: {
      modesNameMap() {
        const override = FILTRATION_MODES_NAMES_OVERRIDES?.[this.header.type] ?? {};
        return { ...FILTRATION_MODES_NAMES, ...override };
      }
    }
  };
</script>

<style scoped>
.panel-header.v-expansion-panel-header {
  padding: 4px 12px;
  min-height: 36px;
}

.panel-content>>>.v-expansion-panel-content__wrap {
  padding: 8px 6px;
}

.settings {
  display: flex;
  justify-content: space-around;
  flex-direction: column;
  gap: 4px;
}

.mode-item {
  padding: 0 6px;
  cursor: pointer;
}

.radio {
  display: none;
}

.mode-item_selected {
  border-radius: 4px;
  background-color: var(--color-select);
}
</style>
