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
  <div
    class="content-container"
    v-bind:style="stylesToApply">
    {{ tableData[rowID][headerID] }}
  </div>
</template>

<script>
  import jsonata from 'jsonata';
  import { getStylesToApply } from '../../lib/helpers';

  export default {
    inject: ['originData', 'params', 'tableHeaders', 'tableData'],
    props: {
      headerID: {
        type: String,
        required: true
      },
      rowID: {
        type: String,
        required: true
      },
      styles: {
        type: Object,
        required: true
      }
    },

    data() {
      return {
        mainProfile: this.$parent.$parent.$parent._props.profile,
        pullData: this.$parent.$parent.$parent._props.pullData,
        row: this.tableData[this.rowID],
        debounceTimeout: null
      };
    },

    computed: {
      stylesToApply() {
        const styles = getStylesToApply(this.tableData[this.rowID][this.headerID], this.styles);
        return styles;
      }
    },

    watch: {
      row: {
        handler() {
          clearTimeout(this.debounceTimeout);
          this.debounceTimeout = setTimeout(this.updateCalculateValue, 500);
        },
        deep: true
      }
    },

    mounted() {
      this.updateCalculateValue();
    },

    unmounted() {
      clearTimeout(this.debounceTimeout);
    },

    methods: {
      updateCalculateValue() {

        const expression = jsonata(this.tableHeaders[this.headerID].fn);
        const externalVars = {
          'params': this.params
        };

        const data = Object.assign({}, this.originData, {row: this.row, [this.headerID]: null});

        expression.evaluate(data, externalVars)
          .then(res => {
            this.tableData[this.rowID][this.headerID] = res;
          })
          .catch(() => this.tableData[this.rowID][this.headerID] = 'Ошибка при вычислении');
      }
    }
  };
</script>
