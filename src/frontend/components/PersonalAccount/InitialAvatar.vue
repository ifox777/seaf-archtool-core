<template>
<v-menu v-model="profileVisible" offset-y close-on-click content-class="user-profile-card">
<template #activator="{ on, attrs }">
  <v-avatar v-bind="attrs" v-on="on" v-bind:color="avatarColor">
    {{ user.initials }}
  </v-avatar>
</template>
    <user-profile v-bind:user="user" />
</v-menu>
</template>

<script>
  import UserProfile from '@front/components/PersonalAccount/UserProfile.vue';

  export default {
    name: 'InitialAvatar',
    components: {
      'user-profile': UserProfile
    },
    props: {
      // eslint-disable-next-line vue/require-default-prop
      user: Object,
      avatarColor: { type: String, default: '#FFFFFF' }
    },
    computed: {
      textColor() {
        return this.user ? '#00755D' : '#000';
      }
    }
  };
</script>

<style scoped>

.v-avatar {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
  color: rgb(0, 117, 93);
}

</style>
