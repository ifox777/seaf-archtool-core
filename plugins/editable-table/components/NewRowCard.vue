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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2024
-->

<template>
  <v-card class="card">
    <v-text-field
      v-model="value"
      class="card__input"
      label="Введите идентификатор"
      v-bind:rules="rules"
      hide-details="auto" />
    <v-card-actions>
      <v-spacer />
      <v-btn color="primary" v-bind:disabled="hasError" v-on:click="onClickSave"> Сохранить </v-btn>
      <v-btn color="gray" v-on:click="onClickCancel"> Отменить </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
  export default {
    props: {
      tableRows: {
        type: Array,
        required: true
      }
    },
    data() {
      return {
        value: '',
        rules: [
          value => !!value?.trim() || 'Не может быть пустым.',
          value => !this.tableRows.includes(value.trim()) || 'Строка с таким идентификатором уже существует'
        ]
      };
    },
    computed: {
      hasError() {
        for(let i = 0; i < this.rules.length; i++) {
          const rule = this.rules[i];
          if(!(rule(this.value) === true)) {
            return true;
          }
        }
        return false;
      }
    },

    methods: {
      onClickSave() {
        this.$emit('click-save', this.value);
      },
      onClickCancel() {
        this.$emit('click-cancel');
      }
    }
  };
</script>

<style scoped>
.card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card__input {
  min-height: 72px;
  max-height: 600px;
}
</style>
