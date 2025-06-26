<template>
  <v-avatar v-bind:color="avatarColor" v-on:click="$emit('click')">
    <v-icon color="#00755D">mdi-incognito</v-icon>
  </v-avatar>
</template>

<script>
  export default {
    name: 'AnonymousIcon',
    props: {
      avatarColor: { type: String, default: '#FFFFFF' }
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
  color: rgb(0, 117, 93);
}
</style>
