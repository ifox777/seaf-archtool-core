<template>
  <v-menu v-model="profileVisible" offset-y>
    <template #activator="{ on, attrs }">
      <v-btn icon v-bind="attrs" v-on="on">
        <v-icon>person</v-icon>
      </v-btn>
    </template>
    <div class="user-profile-card">
      <h3>{{ visibleName }}</h3>
      <p><strong>Роли:</strong> {{ rolesList }}</p>
      <button v-on:click="logout">Выход</button>
    </div>
  </v-menu>
</template>

<script>
  import { VMenu, VBtn, VIcon } from 'vuetify/lib';

  export default {
    components: {
      VMenu,
      VBtn,
      VIcon
    },
    props: {
      // eslint-disable-next-line vue/require-default-prop
      user: Object
    },
    data() {
      return {
        profileVisible: false
      };
    },
    computed: {
      visibleName() {
        return this.user.name || this.user.surname || 'Аноним';
      },
      rolesList() {
        if (!this.user.roles || this.user.roles.length === 0) return '';
        return this.user.roles.join(', ');
      }
    },
    methods: {
      logout() {
        // Логика выхода из аккаунта
        // eslint-disable-next-line no-console
        console.log('Logout initiated');
      }
    }
  };
</script>

<style scoped>
.user-profile-card {
  background-color: white;
  padding: 1rem;
  border-radius: 5px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  max-width: 200px;
}

h3 {
  margin-bottom: 0.5rem;
}

button {
  cursor: pointer;
  background-color: transparent;
  border: none;
  color: blue;
  text-decoration: underline;
}
</style>
