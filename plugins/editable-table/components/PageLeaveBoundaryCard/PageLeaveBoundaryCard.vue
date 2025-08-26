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
  <v-card class="wrapper">
    <h3>Данные не сохранены</h3>

    <p class="description">Сохраните или отменить изменения перед переходом</p>

    <div v-if="editedComponentsToLeave" class="components">
      <div v-for="(comp, index) in editedComponentsToLeave" v-bind:key="index" class="component-item">
        <div class="component-name">
          {{ comp.$attrs.path.split('/').at(-1) }}
        </div>

        <div v-if="comp.$attrs.params" class="params-list">
          <div v-for="([key, param]) in Object.entries(comp.$attrs.params)" v-bind:key="key">
            <span>{{ key }}: {{ param }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="action-block">
      <v-btn class="action-button" color="green" v-on:click="$emit('leave')">Отменить и продолжить</v-btn>
      <v-btn class="action-button" color="gray" v-on:click="$emit('cancel')">Вернуться</v-btn>
    </div>
  </v-card>
</template>

<script>
  export default {
    props: {
      editedComponentsToLeave: {
        type: Array,
        requred: false,
        default: () => ([])
      }
    }
  };
</script>

<style scoped>
.wrapper {
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.description {
  margin: 0;
}

.components {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.component-name {
  font-weight: 600;
}

.params-list {
  font-size: 14px;
}

.action-block {
  padding: 12px 0 12px;
  display: flex;
  gap: 8px;
}

.action-button {
  font-size: 14px;
}
</style>
