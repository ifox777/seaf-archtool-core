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
      R.Piontik <r.piontik@mail.ru> - 2023
      Rostislav Kabalin <kabalin2009@yandex.ru> - 2022
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
-->

<template>
  <v-list dense class="grey lighten-4">
    <errexp v-if="error" v-bind:error="error"/>
    <v-list-item v-else>
      <v-text-field dense clearable v-on:input="inputFilter">
        <v-icon slot="append">
          mdi-magnify
        </v-icon>
      </v-text-field>
    </v-list-item>
    <template v-for="(item, i) in menu">
      <v-list-item
        v-if="(item.route !== '/problems') || (problems.length)"
        v-bind:key="i"
        v-bind:class="{ 'menu-item': true, 'menu-item-selected': isMenuItemSelected(item) }"
        v-bind:style="{ 'padding-left': '' + (item.level * 8) + 'px' }">
        <v-list-item-action class="menu-item-action">
          <v-icon v-if="item.isGroup" v-on:click="onClickMenuExpand(item)">
            <template v-if="isExpandItem(item)">expand_more</template>
            <template v-else>chevron_right</template>
          </v-icon>
        </v-list-item-action>
        <v-subheader
          v-bind:class="['menu-item-header', item.route === '/problems' ? 'error--text' : '']"
          v-on:mousedown="onMenuItemMouseDown($event, item)">
          {{ item.title }}
          <template v-if="item.route === '/problems'"> ({{ problemsCount }})</template>
        </v-subheader>
        <v-list-item-action v-if="item.icon" class="menu-item-action menu-item-ico">
          <v-icon>{{ item.icon }}</v-icon>
        </v-list-item-action>
      </v-list-item>
    </template>
  </v-list>
</template>

<script>

  import uri from '@front/helpers/uri';
  import errexp from '@front/components/JSONata/JSONataErrorExplainer.vue';
  import { getUserMenu } from '@front/helpers/menu.mjs';
  import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
  import {manifestByKey} from "@global/manifestHolder.mjs";
  import manifestParser from "@front/manifest/manager.js";

  const logger = getLoggerWithTag('Menu.vue');
  export default {
    name: 'Menu',
    components: {
      errexp
    },
    data() {
      return {
        // Открытые пункты меню
        currentRoute: this.$router.currentRoute,
        error: null,
        filter: {
          text: '',
          query: '',
          timer: null
        },
        menu: null,
        menuCache: null,
        expands: {
          architect: true,
          docs: true
        }
      };
    },
    computed: {
      // Выясняем сколько значимых отклонений зафиксировано
      // исключения не учитываем
      problemsCount() {
        let result = 0;
        this.problems.map((validator) => {
          (validator.items || []).map((problem) =>
            !problem.exception && result++
          );
        });
        return result;
      },
      problems() {
        return this.$store.state.problems || [];
      }
    },
    watch: {
      manifest() {
        this.menuCache = null;
      },
      $route(to) {
        this.currentRoute = to;
      },
      'filter.text'(value) {
        if (this.filter.timer) clearTimeout(this.filter.timer);
        const len = (this.menuCache || []).length;
        let sens = 50;
        if (len > 1000) sens = 500;
        else if (len > 500) sens = 300;
        this.filter.timer = setTimeout(() => {
          this.filter.query = value && value.length > 1 ? value.toLocaleLowerCase() : '';
        }, sens);
      }
    },
    mounted() {
      manifestParser.registerAfterLoadedCallback('Menu.init', this.calcMenu);
    },
    methods: {

      async treeMenu() {
        const result = { items: {} };
        try {
          // const dataset = (this.menuCache ? this.menuCache : await getUserMenu(this.manifest)) || [];

          const manifest = manifestByKey(['ecogroup.berezka', 'ecogroup.dub', 'ecogroup.osinka']);
          const dataset = (this.menuCache ? this.menuCache : await getUserMenu(manifest)) || [];
          logger.debug(() => [
            'build menu tree',
            {title: 'menu dataset', obj: dataset},
            {title: 'filter', obj: this.filter}
          ]);
          !this.menuCache && this.$nextTick(() => this.menuCache = dataset);

          dataset.map((item) => {
            logger.trace(() => [{title: 'process menu item', obj: item}]);
            if (!this.isInFilter(item.location)) {
              logger.trace(() => [{title: 'menu item reject by filter', obj: item}]);
              return;
            }
            const location = item.location?.split('/');
            if (!location) {
              logger.trace(() => [{ title: 'item location in element not exist after split by /', obj: item}]);
              return;
            }
            let node = result;
            let key = null;
            for (let i = 0; i < location.length; i++) {
              key = location[i];
              !node.items[key] && (node.items[key] = { title: key, items: {} });
              node = node.items[key];
            }
            node.title = item.title;
            node.route = item.route;
            node.icon = item.icon;
            if ((node.route === this.currentRoute.fullPath) || (node.route === this.currentRoute.path)) {
              this.$nextTick(() => {
                let subLocation = null;
                location.map((item) => {
                  subLocation = subLocation ? `${subLocation}/${item}` : item;
                  if (!this.expands[subLocation])
                    this.$set(this.expands, subLocation, true);
                });
              });
            }
          });
          this.error = null;
        } catch (err) {
          logger.error(() => 'Error when build menu tree', err);
          this.error = err;
        }
        return result;
      },
      async calcMenu() {
        const result = [];
        const expand = (node, location) => {
          for (const key in node.items) {
            const item = node.items[key];
            const itemLocation = (location || []).concat([key]);
            const menuItem = {
              title: item.title,
              route: item.route,
              icon: item.icon,
              level: itemLocation.length - 1,
              location: itemLocation.join('/')
            };

            result.push(menuItem);

            if (Object.keys(item.items).length) {
              menuItem.isGroup = true;
              if (this.expands[menuItem.location] || this.filter.query) {
                menuItem.expand = true;
                expand(item, itemLocation);
              }
            }
          }
        };

        if (this.treeMenu) {
          let treeMenu = await this.treeMenu();
          expand(treeMenu);
        }

        this.menu = result;
      },
      isExpandItem(item) {
        return this.expands[item.location] || item.expand;
      },
      // Прокладка сделана т.к. инпут с v-model тупит при большом меню
      inputFilter(text) {
        this.filter.text = text;
      },
      isInFilter(text) {
        if (!this.filter.query) return true;
        const struct = this.filter.query.split(' ');
        const request = text.toLocaleLowerCase();
        for (let i = 0; i < struct.length; i++) {
          if (struct[i] && (request.indexOf(struct[i]) < 0)) return false;
        }
        return true;
      },
      isMenuItemSelected(item) {
        return (item.route === this.currentRoute.fullPath) ||
          (item.route === decodeURI(this.currentRoute.fullPath)) ||
          (item.route === this.currentRoute.path);
      },
      onClickMenuExpand(item) {
        this.$set(this.expands, item.location, !this.expands[item.location]);
        item.expand = !item.expand;
        void this.calcMenu();
      },
      //отрабатывает при клике на элементе меню
      onMenuItemMouseDown(event, item) {
        if (event.button === 1) {
          // Средняя кнопка мыши (колесико)
          // не активировать скролл
          event.preventDefault();
          // открыть в новой вкладке
          const routeData = this.$router.resolve(item.route);
          window.open(routeData.href, '_blank');
        }
        else if (event.button === 0) {
          // Левая кнопка мыши — обычный переход
          if (item.route)
            if (uri.isExternalURI(item.route)) {
              window.open(item.route, '_blank');
            } else {
              this.$router.push({path: item.route}).catch(() => null);
            }
          else
            this.onClickMenuExpand(item);
        }
      },
      getLevel(item) {
        return item.route.split('/').length;
      }
    }
  };
</script>

<style scoped>
.menu-item {
  min-height: 20px !important;
  margin-top: 2px;
  margin-bottom: 2px;
}

.menu-item-action {
  padding: 0;
  margin: 2px !important;
}

.menu-item-header {
  flex-grow: 1;
  line-height: 14px;
  height: auto !important;
  min-height: 32px;
  cursor: pointer;
}

.menu-item-ico {
  position: absolute;
  right: 4px;
}

.menu-item-selected {
  background: #00755D;
}

.menu-item-selected * {
  color: #fff !important;
}

.menu-item .menu-item-header .menu-item-link {
  height: unset;
  max-width: 100%;
  min-width: 0;
  padding: 0;
  background: none;
  box-shadow: none;
  overflow-x: hidden;
  text-align: start;
}

.menu-item .menu-item-header .menu-item-link::before {
  display: none;
}

.menu-item .menu-item-header :deep(.menu-item-link) span {
  max-width: 100%;
  text-transform: none;
  letter-spacing: normal;
  text-indent: 0%;
  font-weight: 400;
  font-size: 12px;
  text-wrap-mode: wrap;
}

.menu-item .menu-item-header :deep(.menu-item-link) .v-ripple__container {
  display: none;
}

/* Hover только если нет класса menu-item-selected */
.menu-item:not(.menu-item-selected):hover {
  background-color: #00987933; /* Светлый оттенок зелёного (на основе #00755D) */
}
</style>
