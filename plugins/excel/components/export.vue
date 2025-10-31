<!--
  Copyright (C) 2023 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber

  Contributors:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
-->

<template>
  <div>
    <h2>{{ templateName }}</h2>
    <v-alert v-if="error" class="alert" type="error" width="600">{{ error }}</v-alert>

    <v-btn 
      v-else
      v-bind:loading="loading"
      elevation="2"
      v-bind:disabled="loading || error"
      color="primary" 
      v-on:click="onSave">
      {{ buttonText }}
    </v-btn>
  </div>
</template>

<script>
  import { Book } from '../lib/utils';

  export default {
    props: {
      profile: {
        type: Object,
        required: true
      },
      getContent: {
        type: Function,
        required: true
      },
      putContent: {
        type: Function,
        default: null,
        required: false
      },
      pullData: {
        type: Function,
        required: true
      }
    },

    data() {
      return {
        data: {},
        loading: false,
        error: null,
        buttonText: 'Сохранить шаблон'
      };
    },

    computed: {
      templateName() {
        const path = this.profile.$base.split('/');
        return path[path.length - 1];
      }
    },

    mounted() {
      this.loading = true;

      this.init().
        catch((e) => {
          console.warn(e);
          this.error = 'Произошла непредвиденная ошибка, при получении данных для компонентов';
        })
        .finally(() => this.loading = false);

    },

    methods: {
      pullProfileData(expression, extraData) {
        if (!expression) return;

        const requestProfile = { source: expression };
        let profileOrigin = this.profile.origin;

        if (profileOrigin && extraData) {
          if (typeof profileOrigin === 'string') {
            profileOrigin = { [profileOrigin]: profileOrigin };
          }
          requestProfile.origin = Object.assign({}, profileOrigin, extraData);
        } else if (profileOrigin && !extraData) {
          requestProfile.origin = profileOrigin;
        } else if (!profileOrigin && extraData) {
          requestProfile.origin = extraData;
        }

        return this.pullData(requestProfile, null, this.$attrs.params);
      },
      
      async init() {
        if(this.profile.button_text) {
          this.pullProfileData(this.profile.button_text)
            .then((res) => this.buttonText = res);
        }
        const list = [];
        this.profile.pages.forEach(page => {
          if (page.components) {
            page.components.forEach(async(component) => {
              if (component.source) {
                list.push(this.pullProfileData(component.source).then(res => {
                  if (typeof res === 'object' && res.body) {
                    this.data[component.name] = res;
                  } else {
                    this.error =
                      `JSONata выражение в поле 'source' для компонента ${component.name} должно вернуть объект с обязательным полем 'body' и опциональным полем 'headers'`;
                  }
                }));
              }
            });
          }
        });
        return Promise.all(list);
      },

      async onSave() {
        const book = new Book(this.profile.options);

        this.profile.pages.forEach(page => {
          const { name, link, title, subtitle, description, components = [] } = page;
          const list = book.createPage(page);

          list.addLink(link);
          list.addTitle(title);
          list.addSubtitle(subtitle);
          list.addDescription(description);
          list.addEmptyRows(1);

          components.forEach(component => {
            if (component.type === 'template') {
              if (!this.profile?.templates?.[component.name]) {
                return this.error = `Не удалось получить шаблон (template) для компонента "${component.name}" на странице "${name}"`;
              }
              component = this.profile?.templates?.[component.name];
            }

            const { type, title, subtitle, description } = component;

            list.addTitle(title);
            list.addSubtitle(subtitle);
            list.addDescription(description);

            if (type === 'table') {
              list.addComponentTable(component, this.data[component.name]);
            } else if (type === 'rows') {
              list.addComponentRows(component);
            }

            list.addEmptyRows(1);
          });

          list.applyPageSettings(page);
        });

        !this.error && book.download(this.templateName);
      }
    }
  };
</script>
