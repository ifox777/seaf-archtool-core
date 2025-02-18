<template>
  <div 
    class="content-container"
    v-bind:style="stylesToApply">
    {{ valueToShow }}
  </div>
</template>

<script>
  import { getStylesToApply } from '../../lib/helpers';

  export default {
    props: {
      value: {
        type: Object,
        required: true
      },
      styles: {
        type: Object,
        required: true
      }
    },

    data() {
      return {
        valueToShow: null,
        mainProfile: this.$parent.$parent.$parent._props.profile,
        pullData: this.$parent.$parent.$parent._props.pullData,
        row: this.value.tableRow,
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
        this.pullData({
          ...this.mainProfile,
          origin: {...this.mainProfile.origin, row: this.value.rowOrigin},
          source: this.value.fn
        })
          .then(res => {
            this.valueToShow = res;
            this.value.computed = res;
          })
          .catch(() => this.valueToShow = 'Ошибка при вычислении');
      }
    }
  };
</script>
