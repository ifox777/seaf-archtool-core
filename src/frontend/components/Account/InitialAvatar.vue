<!--
  Copyright (C) 2021 owner Roman Piontik R.Piontik@mail.ru

  Copyright (C) 2022 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

  http://www.apache.org/licenses/LICENSE-2.0

  In any derivative products, you must retain the information of
  owner of the original code and provide clear attribution to the project

  https://dochub.info

  The use of this product or its derivatives for any purpose cannot be a secret.


  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      R.Piontik <r.piontik@mail.ru>

  Contributors:
      Nikolay Temnyakov <temnjakovn@gmail.com>, Sber - 2025
-->

<template>
<v-menu
  v-model="profileVisible"
  offset-y
  close-on-click
  content-class="user-profile-card">
<template #activator="{ on, attrs }">
      <v-avatar v-bind="attrs" v-bind:color="avatarColor" v-on="on">
        <template v-if="user.initials">
          {{ user.initials }}
        </template>
        <template v-else>
          <v-icon color="#00755D">mdi-account</v-icon>
        </template>
      </v-avatar>
</template>
    <user-profile v-bind:user="user" />
</v-menu>
</template>

<script>
  import UserProfile from '@front/components/Account/UserProfile.vue';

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
      hasInitials() {
        return typeof this.user?.initials === 'string' && this.user?.initials?.trim()?.length > 0;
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
