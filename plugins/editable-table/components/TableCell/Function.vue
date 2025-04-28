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
        valueToShow: '',
        mainProfile: this.$parent.$parent.$parent._props.profile,
        pullData: this.$parent.$parent.$parent._props.pullData,
        row: this.tableData[this.rowID],
        debounceTimeout: null
      };
    },

    computed: {
      stylesToApply() {
        const styles = getStylesToApply(this.valueToShow, this.styles);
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
