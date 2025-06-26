<template>
  <div class="user-profile-card">
    <h3>{{ user.name }}</h3>
    <p class="subtitle">Пользователь</p>
    <p><strong>Роли:</strong> {{ rolesList }}</p>
    <button v-on:click="logout">
      <v-icon small class="mr-2">mdi-exit-to-app</v-icon>
      Выход
    </button>
  </div>
</template>
<script>

  import oidcClient from '@front/auth/oidc-client';

  export default {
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
      rolesList() {
        if (!this.user.roles || this.user.roles.length === 0) return '';
        return this.user.roles.join(', ');
      }
    },
    methods: {
      logout() {
        oidcClient.logout();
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

h4 {
  margin-bottom: 0.5rem;
  color: #0000008a;
}

button {
  cursor: pointer;
  background-color: transparent;
  border: none;
  display: flex;
  align-items: center;
  color: #0000008a;
}
.subtitle {
  margin-top: -0.75rem;
  margin-bottom: 0.5rem;
  color: #0000008a;
  font-size: 0.9rem;
}
</style>
