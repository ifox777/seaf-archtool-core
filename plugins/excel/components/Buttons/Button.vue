<template>
  <button
    class="button"
    aria-label="button"
    v-bind:class="classes"
    v-bind:type="type"
    v-bind:disabled="isLoading || isDisabled"
  >
    <Loader v-if="isLoading" color="white" />
    <template v-else>
      <span v-if="buttonText" class="button__text">
        <slot name="button_text"></slot>
      </span>
      <slot v-if="buttonIcon" name="button_icon"></slot>
    </template>
  </button>
</template>

<script>

  export default {
    name: 'my-button',
    components: {

    },

    props: {
      type: {
        type: String,
        default: 'button',
        validator: (prop) => ['button', 'submit', 'reset'].includes(prop)
      },
      color: {
        type: String,
        default: 'primary',
        validator: (prop) => ['primary', 'grey', 'black', 'outlined'].includes(prop)
      },
      height: {
        type: String,
        default: 'md',
        validator: (value) => ['sm', 'md', 'lg', 'auto'].includes(value)
      },
      isDisabled: {
        type: Boolean,
        default: false
      },
      isLoading: {
        type: Boolean,
        default: false
      },
      loaderProps: {
        type: Object,
        default: () => ({
          color: 'primary',
          size: 'xs'
        })
      }
    },
    computed: {
      classBtnColor() {
        return `button-color_${this.color}`;
      },
      classBtnHeight() {
        return `button-height_${this.height}`;
      },
      classLoading() {
        return this.isLoading ? 'button_loading' : '';
      },
      classes() {
        return [this.classBtnColor, this.classBtnHeight, this.classLoading];
      },
      buttonText() {
        return this.$slots.button_text;
      },
      buttonIcon() {
        return this.$slots.button_icon;
      }
    }
  };
</script>

<style scoped>
.button {
  display: flex;
  justify-content: center;
  align-items: center;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.button__text {
  display: flex;
  align-items: center;
  letter-spacing: 0.2px;
}

.button:not(.button_loading)[disabled] {
  color: gray;
  background-color: lightgray;
  cursor: not-allowed;
}

.button_loading {
  cursor: wait;
}

/* Button Color Variants */
.button-color_primary {
  color: white;
  background-color: black;
}

.button-color_primary:hover {
  background-color: darkgray;
}

.button-color_primary:active {
  background-color: dimgray;
}

.button-color_primary:not(.button_loading)[disabled] {
  color: white;
  background: black;
  cursor: not-allowed;
  opacity: 0.5;
}

.button-color_outlined {
  color: black;
  border: 1px solid black;
}

.button-color_outlined:hover {
  color: darkgray;
  border: 1px solid darkgray;
}

.button-color_outlined:active {
  color: dimgray;
  border: 1px solid dimgray;
}

.button-color_black {
  color: white;
  background-color: gray;
}

.button-color_black:hover {
  background-color: darkgray;
}

.button-color_black:active {
  background: black;
}

.button-color_grey {
  color: gray;
  background-color: lightgray;
}

.button-color_grey:not(.button_loading)[disabled] {
  color: white;
  cursor: default;
  opacity: 0.5;
}

.button-color_grey:hover {
  color: black;
}

/* Button Heights */
.button-height_auto {
  height: auto;
}

.button-height_sm {
  height: 32px;
  padding: 5px 10px;
}

.button-height_md {
  height: 38px;
  padding: 8px 12px;
}

.button-height_lg {
  height: 48px;
  padding: 13px 18px;
}
</style>
