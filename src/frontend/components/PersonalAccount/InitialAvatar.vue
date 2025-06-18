<template>
  <v-avatar v-bind:color="avatarColor">
    {{ user.initials }}
  </v-avatar>
</template>

<script>
  export default {
    name: 'InitialAvatar',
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
}

</style>
