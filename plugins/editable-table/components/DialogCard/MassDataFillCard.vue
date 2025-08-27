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
    <div class="card">
      <div class="title">
        <label class="select">
          <dh-checkbox v-bind:checked="selected.length === editableHeaders.length" v-on:change="onSelectAll" />
          Выбрать все
        </label>
        <div class="selected-items">
          <span>Выбранные значения: </span>
          <span v-for="name in selectedItemNames" v-bind:key="name">{{ name }}; </span>
        </div>
      </div>

      <hr class="separator">

      <div class="body">
        <div v-for="header in editableHeaders" v-bind:key="header.headerID" class="item">
          <label class="select">
            <dh-checkbox
              v-bind:id="header.headerID"
              v-bind:checked="selected.includes(header.headerID)"
              v-on:change="onSelect(header.headerID)" />
            {{ header.text }}:
          </label>
          <cell-body v-bind:header="header" v-bind:row="data" class="cell cell_body" />
        </div>
      </div>

      <hr class="separator">

      <div class="action-block">
        <button class="button button_save" v-bind:disabled="selected.length === 0" v-on:click="onClickSave">
          Сохранить
        </button>
        <button class="button button_cancel" v-on:click="onClickCancel">Отменить</button>
      </div>
    </div>
  </div>
</template>

<script>
  import Checkbox from '../TableCell/Checkbox/Checkbox.vue';
  import CellBody from '../TableCell/CellBody.vue';

  export default {
    components: {
      'dh-checkbox': Checkbox,
      CellBody
    },
    props: {
      headers: {
        type: Array,
        required: true
      }
    },
    data() {
      return {
        data: {},
        selected: []
      };
    },
    computed: {
      editableHeaders() {
        return this.headers.filter(({ editable }) => Boolean(editable));
      },
      headerNameMap() {
        return this.editableHeaders.reduce((acc, { headerID, text }) => {
          acc[headerID] = text;
          return acc;
        }, {});
      },
      selectedItemNames() {
        return this.selected.map(id => this.headerNameMap[id]);
      }
    },
    methods: {
      onSelect(id) {
        this.selected = this.selected.includes(id)
          ? this.selected.filter((item) => item !== id)
          : [...this.selected, id];
      },
      onSelectAll() {
        this.selected =
          this.selected.length < this.editableHeaders.length
            ? this.editableHeaders.map(({ headerID }) => headerID)
            : [];
      },
      resetData() {
        this.selected = [];
        this.data = {};
      },
      onClickSave() {
        this.$emit('click-save', this.selected, this.data);
        this.resetData();
      },
      onClickCancel() {
        this.$emit('click-cancel');
        this.resetData();
      }
    }
  };
</script>

<style scoped>
.cell {
  position: relative;
  min-height: 30px;
  outline: 2px solid var(--color-border);
}

.cell> :first-child {
  padding: 4px;
  min-height: 100%;
}

.cell.cell_editable:hover:not(:focus-within) {
  outline-color: var(--color-focus);
  outline-style: dashed;
}

.cell:focus-within {
  outline-color: var(--color-focus);
}

.card {
  --color-green-dark: rgb(0, 117, 93);
  --color-white: white;
  --color-white-dark: #eee;
  --color-blue-light: #d1ecff;
  --color-gray: rgba(134, 134, 134);
  --color-gray-dark: rgb(205, 205, 205);
  --color-red: red;

  --color-primary: var(--color-green-dark);
  --color-bg-header: var(--color-green-dark);
  --color-focus: var(--color-green-dark);
  /* --color-bg-filter: var(--color-white-dark); */
  --color-bg-selected: var(--color-white-dark);
  --color-bg-cell: var(--color-white);
  --color-select: var(--color-blue-light);
  --color-bg-icon: var(--color-gray-dark);
  --color-bg-chips: var(--color-white-dark);
  /* --color-bg-cell-filter: var(--color-white-dark); */
  --color-border: var(--color-gray-dark);
  --color-warning: var(--color-red);
  --color-notification: var(--color-white-dark);

  width: 100%;
  overflow-x: hidden;
  padding: 4px 8px;
}

.separator {
  margin: 16px 0 16px;
}

.title {
  font-size: 16px;
}

.select {
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.selected-items {
  font-size: 14px;
}

.body {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.action-block {
  padding: 4px 0 4px;
  display: flex;
  gap: 8px;
  justify-content: end;
}

.button {
  border-radius: 4px;
  padding: 4px 6px;
  color: white;
}

.button:disabled {
  background-color: var(--color-primary);
  opacity: .5;
}

.button_save {
  background-color: var(--color-primary);
}

.button_cancel {
  background-color: gray;
}
</style>
