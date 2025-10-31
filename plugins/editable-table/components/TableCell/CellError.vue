<template>
  <div class="wrapper">
    <span>
      Ошибка
    </span>

    <div class="action-block">
      <v-menu offset-y v-bind:close-on-content-click="false" content-class="dropdown-wrapper">
        <template #activator="{ on, attrs }">
          <button v-bind="attrs" v-on="on">
            <v-icon color="white">
              mdi-alert-circle
            </v-icon>
          </button>
        </template>
        <v-list>
          <div class="error-message">
            {{ value.message }}
          </div>
        </v-list>
      </v-menu>

      <button v-on:click="onReset">
        <v-icon color="white">
          mdi-close-circle-outline
        </v-icon>
      </button>
    </div>
  </div>
</template>

<script>
  export default {
    props: {
      value: {
        type: Object,
        required: true
      }
    },
    methods: {
      onReset() {
        this.$emit('reset-error');
      }
    }
  };
</script>

<style scoped>
.wrapper {
  display: flex;
  justify-content: space-between;
  gap: 8px;

  background-color: var(--color-warning);
  color: var(--color-white);
  font-weight: 500;
}

.error-message {
  white-space: pre-wrap;
  padding: 0 12px;
}

.action-block {
  display: flex;
  align-self: flex-start;
  gap: 4px;
}

.dropdown-wrapper {
  box-shadow: 0px 0px 8px 4px rgba(34, 60, 80, 0.8);
}
</style>
