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
      Navasardyan Suren, Sber - 2023
      Nikolay Temnyakov <temnjakovn@gmail.com>, Sber - 2024
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2024
      R.Piontik <r.piontik@mail.ru> - 2023
-->
<template>
  <v-app-bar
    app
    clipped-left
    color="#00755D"
    dark
    v-bind:class="isPrintVersion ? 'print-version' : ''"
    style="z-index: 99">
    <div class="main-layout__header">
      <div class="main-layout__header__menu">
        <v-app-bar-nav-icon v-on:click="() => handleDrawer()">
          <menu-icon style="padding: 5px 6px 4px 4px" />
        </v-app-bar-nav-icon>
        <div class="main-layout__header__menu__logo" style="cursor: pointer" v-on:click="onLogoClick">
          <header-logo />
          <v-toolbar-title>SEAF</v-toolbar-title>
        </div>
        <v-btn v-if="isBackShow" icon v-on:click="back">
          <v-icon>arrow_back</v-icon>
        </v-btn>
        <v-btn v-if="isBackShow" icon v-on:click="debug">
          <v-icon>mdi-bug</v-icon>
        </v-btn>
        <v-btn v-if="isBackShow" icon v-on:click="refresh">
          <v-icon>refresh</v-icon>
        </v-btn>
      </div>

      <div class="main-layout__header__menu">
        <!-- Подключаем новый компонент отображения профиля -->
        <component
          v-bind:is="
            authenticated && currentUser.initials
              ? 'InitialAvatar'
              : authenticated && currentUser.name || currentUser.surname
                ? 'PartialUserProfile'
                : authenticated
                  ? 'UserProfile'
                  : 'AnonymousIcon'
          "
          v-bind:user="currentUser"
          v-on:click="loginout"/>

        <v-spacer />
        <v-btn v-if="isCriticalError" icon title="Есть критические ошибки!" v-on:click="gotoProblems">
          <v-icon class="material-icons blink" style="display: inline">error</v-icon>
        </v-btn>
        <v-btn v-if="gotoIconShow" icon title="Найти в коде" v-on:click="gotoCode">
          <v-icon class="material-icons" style="display: inline">code</v-icon>
        </v-btn>
        <v-menu offset-y>
          <template #activator="{ on, attrs }">
            <v-btn ref="dots-btn" icon v-bind="attrs" v-on="on">
              <v-icon>mdi-dots-vertical</v-icon>
            </v-btn>
          </template>
          <v-list>
            <v-list-item>
              <v-checkbox v-model="isPrintVersion" />
              <v-list-item-title>Версия для печати</v-list-item-title>
            </v-list-item>
            <v-list-item>
              <v-list-item-title style="cursor: pointer;" v-on:click="doPrint">Печать</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>
    </div>
  </v-app-bar>
</template>

<script>
  import env, { Plugins } from '@front/helpers/env';
  import oidcClient from '@front/auth/oidc-client';

  // Новые компоненты
  import InitialAvatar from '@front/components/PersonalAccount/InitialAvatar.vue';
  import AnonymousIcon from '@front/components/PersonalAccount/AnonymousIcon.vue';
  import UserProfile from '@front/components/PersonalAccount/UserProfile.vue';
  import PartialUserProfile from '@front/components/PersonalAccount/PartialUserProfile.vue';
  import AnonymousUserProfile from '@front/components/PersonalAccount/AnonymousUserProfile.vue';

  import HeaderLogo from './HeaderLogo';
  import MenuIcon from './MenuIcon';


  export default {
    name: 'Header',
    components: {
      HeaderLogo,
      MenuIcon,
      InitialAvatar,
      AnonymousIcon,
      UserProfile,
      PartialUserProfile,
      AnonymousUserProfile
    },
    data() {
      return {
        isBackShow: env.isPlugin(Plugins.vscode),
        user: null,
        showUserMenu: false,
        authenticated: false,
        currentUser: {}
      };
    },
    computed: {
      isRolesMode() {
        return env.isRolesMode;
      },
      gotoIconShow() {
        return env.isPlugin() && this.$route.name === 'entities';
      },
      isCriticalError() {
        return !!(this.$store.state.problems || []).find((item) => item.critical);
      },
      isPrintVersion: {
        set(value) {
          this.handleDrawer(!value);
          this.$store.commit('setPrintVersion', value);
        },
        get() {
          return this.$store.state.isPrintVersion;
        }
      },
      isFullScreenMode: {
        set(value) {
          this.$store.commit('setFullScreenMode', value);
        },
        get() {
          return this.$store.state.isFullScreenMode;
        }
      }
    },
    mounted() {
      window.OidcUserManager.getUser().then((user) => {
        // eslint-disable-next-line no-console
        console.log('AAAAAAAAAAAAAAAAAAAa', user);
        if (!user || !user.profile) {
          // eslint-disable-next-line no-console
          console.warn('Пользователь не найден или профиль не доступен.');
          return;
        }

        const userName = user?.profile?.name;
        // eslint-disable-next-line no-console
        console.log('user', user);
        this.authenticated = !!userName;
        this.currentUser = {
          name: user?.profile?.name,
          surname: user?.profile?.family_name,
          roles: user?.profile?.groups,
          initials: `${user?.profile?.given_name?.charAt(0)}${user?.profile?.family_name?.charAt(0)}`
        };
        if (this.authenticated) {
          window.Vuex.dispatch("reloadRootManifest");
        }
      }).catch(error => {
        // eslint-disable-next-line no-console
        console.error('Ошибка при получении пользователя:', error);
      });
    },
    methods: {
      gotoProfile() {
        this.showUserMenu = false;
        this.$router.push({ name: 'profile' }).catch(() => {});
      },
      doPrint() {
        this.$refs['dots-btn'].$attrs['aria-expanded'] = false;
        setTimeout(() => {
          if (env.isPlugin(Plugins.vscode)) {
            window.$PAPI.print();
          } else {
            window.print();
          }
        }, 50);
      },
      handleDrawer(value) {
        this.$emit('handleDrawer', value);
      },
      back() {
        this.$router.back();
      },
      gotoProblems() {
        this.$router.push({ name: 'problems' }).catch(() => {});
      },
      debug() {
        window.$PAPI.debug();
      },
      async refresh() {
        const currentRoute = { path: this.$route.path, query: this.$route.query };
        await window.$PAPI.reload(currentRoute);
      },
      onLogoClick() {
        this.$router.push({ name: 'main' }).catch(() => {});
      },
      gotoCode() {
        const location = window.location;
        const struct = window.location.hash.split('/');
        const entity = struct?.[2];
        const url = new URL(location.hash.slice(1), location);

        // Пытаемся извлечь идентификатор из параметра содержащий "id" или "domain" (для berezka)
        // Или берем последний фрагмент пути как идентификатор
        const idRegex = /\b(\w*id|domain\w*)=([^&\s]+)\b/;
        const id = idRegex.exec(url.search)?.[2] || struct[struct.length - 1];

        if (!entity || !id) return false;

        // Запрос в IDE на открытие entity с id
        window.$PAPI.goto(null, entity, id);
      },
      loginout() {
        this.authenticated
          ? oidcClient.logout()
          : oidcClient.login().then(() => {
            window.Vuex.dispatch('setRolesFromToken');
          });
      }
    }
  };
</script>

<style scoped>
.main-layout__header {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;
}

.main-layout__header__menu {
  display: flex;
  align-items: center;
  gap: 10px;
}

.main-layout__header__menu__logo {
  display: flex;
  align-items: center;
  gap: 2px;
}

header.print-version {
  position: absolute;
}

.blink {
  color: #A00 !important;
  animation: blink 1s step-start 0s infinite;
}
</style>
