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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber

  Contributors:
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
-->

<template>
  <div id="seaf2drawiojs">
    <h1>Seaf2DrawioJS</h1>
    <iframe ref="frame" class="diagram-cont" v-bind:src="serverURI" />
  </div>
</template>

<script>
  import { ref } from 'vue';
  import mustache from 'mustache';
  import { v4 as uuidv4 } from 'uuid';

  import dc from '../patterns/dc.json';
  import main from '../patterns/main.json';
  import office from '../patterns/office.json';
  import seafDrawio from '../lib/seaf-drawio';
  import Diagram from '../lib/diagram';
  import { MAIN_SCHEMA_XML } from '../lib/constants';
  import env from '@front/helpers/env';

  const diagramIds = {'Main Schema': []};

  export default {
    name: 'seaf2drawiojs',
    props: {
      // Требуем обязательно передавать профайл документа
      profile: {
        type: Object,
        required: true
      },
      // Требуем обязательно передавать функцию получения контента
      getContent: {
        type: Function,
        required: true
      },
      // Требуем обязательно передавать функцию доступа к Data Lake
      pullData: {
        type: Function,
        required: true
      },
      // Требуем обязательно сообщать путь к объекту описывающему документ в коде
      path: {
        type: String,
        required: true
      },
      // Запрашиваем параметры рендеринга
      params: {
        type: Object,
        default: null
      },
      // Признак рендеринга для печати
      toPrint: {
        type: Boolean,
        default: false
      }
    },
    setup() {
      const frame = ref(null);
      const serverURI = process.env.VUE_APP_DOCHUB_PLUGIN_DRAWIO_SERVER_URI ?? 'https://embed.diagrams.net/?embed=1&ui=atlas&spin=1&modified=unsavedChanges&saveAndExit=0&noExitBtn=1&proto=json';
      return {
        frame,
        serverURI
      };
    },
    data() {
      return {
        editorReady: false,
        data: null,
        xml: null,
        diagram: null,
        diagramPages: {'main': ['Main Schema'], 'office': [], 'dc': []},
        diagramIds: {'Main Schema': []}
      };
    },
    watch: {
      editorReady() {
        if (this.editorReady && this.xml) this.loadContent();
      }
    },
    mounted() {
      this.onRefresh();
      window.addEventListener('message', (evt) => {
        if (evt.data.length > 0 && evt.source === this.frame?.contentWindow) {
          const data = JSON.parse(evt.data);
          if (data.event === 'init') {
            this.editorReady = true;
          } else if (data.event === 'save') {
            this.saveXml(data.xml);
          }
        }
      });
    },
    methods: {
      loadContent() {
        if (this.editorReady) {
          const content = JSON.stringify( { action: 'load', xml: this.xml });
          this.frame.contentWindow.postMessage(content, '*');
        }
      },
      addPages(patternName, patternData) {
        if (patternData.ext_page) {
          const pageData = seafDrawio.getObject(this.data, patternData.schema);
          for (const key in pageData) {
            const renderedExtPage = mustache.render(
              patternData.ext_page,
              {
                id: key + '_page',
                name: pageData[key].title,
                width: 1360,
                height: 864
              },
              {},
              [ '{', '}' ]
            );
            this.diagram.addDiagram(key + '_page', pageData[key].title, renderedExtPage);
            this.diagramPages[patternName].push(pageData[key].title);
            if (!diagramIds[pageData[key].title]) {
              diagramIds[pageData[key].title] = [];
            }
            diagramIds[pageData[key].title].push(key);
          }
        }
      },

      getParentValue(patternData, currentParent) {
        let output = '';
        if (patternData.parent_key) {
          const obj = seafDrawio.findByKey(this.data, currentParent);
          output = seafDrawio.findByKey(obj, patternData.parent_key);
        }
        return output;
      },

      returnReady(patternData) {
        if (++patternData.count === patternData.deep) {
          patternData.count = 0;
        }
        return !patternData.count;
      },

      positionOffset(patternData) {
        switch (patternData.algo) {
          case 'Y+':
            // По оси Y cверху вниз относительно родительского объекта
            if (this.returnReady(patternData)) {
              patternData.x = patternData.x + patternData.w + patternData.offset;
              patternData.y = patternData.y - (patternData.h + patternData.offset) * patternData.deep;
            }
            patternData.y = patternData.y + patternData.h + patternData.offset;
            break;

          case 'Y-':
            if (this.returnReady(patternData)) {
              patternData.x = patternData.x + patternData.w + patternData.offset;
              patternData.y = patternData.y + (patternData.h + patternData.offset) * patternData.deep;
            }
            patternData.y = patternData.y - patternData.h - patternData.offset;
            break;

          case 'X-':
            if (this.returnReady(patternData)) {
              patternData.y = patternData.y + patternData.h + patternData.offset;
              patternData.x = patternData.x + (patternData.w + patternData.offset) * patternData.deep;
            }
            patternData.x = patternData.x - patternData.w - patternData.offset;
            break;

          case 'X+':
            // По оси X слева направо
            if (this.returnReady(patternData)) {
              patternData.y = patternData.y + patternData.h + patternData.offset;
              patternData.x = patternData.x - (patternData.w + patternData.offset) * patternData.deep;
            }
            patternData.x = patternData.x + patternData.w + patternData.offset;
            break;
        }
      },

      addOrUpdateObject(patternData, page, value, key, defaultPattern) {
        if (!diagramIds[page]) diagramIds[page] = [];
        if (this.diagram.hasObject(page, key)) {
          this.diagram.updateNode(page, key, value);
          if (!diagramIds[page].includes(key)) diagramIds[page].push(key);
          return;
        }

        let patternCount = 0;
        let currentParent = '';
        const xmlDoc = seafDrawio.getObjectsFromXml(patternData.xml);
        for (const xmlPattern of xmlDoc) {
          if (patternData?.parent_id) {
            if (seafDrawio.findCommonElement(seafDrawio.findByKey(value, patternData.parent_id), diagramIds[page])) {
              if (patternCount === 0) {
                const parentId = patternData.parent_id;
                const parentValue = seafDrawio.findByKey(value, parentId);
                currentParent = seafDrawio.findCommonElement(parentValue, diagramIds[page]);
                if (currentParent) {
                  if (!diagramIds[page].includes(key)) diagramIds[page].push(key);
                  if (currentParent !== patternData.lastParent) {
                    defaultPattern.parent = this.getParentValue(patternData, currentParent);
                    Object.assign(patternData, defaultPattern);
                    patternData.lastParent = currentParent;
                  }
                }
              }
            }
          }

          xmlPattern.primaryVars = {
            ...value,
            'Group_ID': `${key}_0`,
            parent_id: currentParent,
            parent_type: defaultPattern.parent,
            description: value.description ?? ''
          };
          value['OID'] = key;

          if (diagramIds[page]?.includes(key)) {
            if (value.id) {
              value.sid = value.id;
              value.id = null;
            }
            value.schema = patternData.schema;

            if (value.parent_tmp) {
              value.parent_tmp = null;
            }

            const isObject = xmlPattern.tag === 'object';
            const objKey = isObject ? key : `${key}_${patternCount}`;

            xmlPattern.secondaryVars = {
              id: objKey,
              label: value.title,
              x_pos: patternData.x,
              y_pos: patternData.y,
              width: patternData.w,
              height: patternData.h,
              url: patternData.ext_page ?? value.title
            };

            isObject && Object.assign(xmlPattern.template.$, value);

            this.diagram.addObject(
              page,
              xmlPattern,
              objKey
            );

            if (patternCount++ === 0) {
              this.positionOffset(patternData);
            }
          }
        }
      },

      addLinks(patternData, patternName, pageName, options) {
        const objects = seafDrawio.getObject(this.data, patternData.schema, { type: patternData.type });
        for (let key in objects) {
          let target = structuredClone(objects[key]);
          if (options?.logical_link) {
            target.OID = key;
            key = target.source;
            target.schema = patternData.schema;
          }
          if (diagramIds[pageName]?.includes(key)) {
            if (patternData?.parent_id) {
              target = { [patternData.targets]: [this.getParentValue(patternData, target[patternData.parent_id])] };
            }
            for (let targetKey of target[patternData.targets]) {
              if (Array.isArray(targetKey)) {
                targetKey = targetKey[0];
              }
              if (diagramIds[pageName]?.includes(targetKey)) {
                const xmlObjects = seafDrawio.getObjectsFromXml(patternData.xml, target);
                let style = patternData.style;
                if (options?.logical_link) {
                  style = `style${target.direction}`;
                }
                for (const xmlObject of xmlObjects) {
                  xmlObject.primaryVars = {
                    id: uuidv4(),
                    style,
                    source_id: key,
                    target_id: targetKey
                  };
                  this.diagram.addLinks(pageName, xmlObject);
                }
              }
            }
          }
        }
      },

      composeDiagram() {
        const root_object = 'seaf.ta.services.dc_region';
        const patterns = { main, office, dc };
        this.diagram = new Diagram();
        this.diagram.addDiagram(uuidv4(), 'Main Schema', MAIN_SCHEMA_XML);

        diagramIds['Main Schema'] = Object.keys(seafDrawio.getObject(this.data, root_object));


        for (const [patternSetName, pages] of Object.entries(this.diagramPages)) {

          for (const page of pages) {
            for (const [patternName, initPatternData] of Object.entries(patterns[patternSetName])) {
              const patternData = structuredClone(initPatternData);

              const objectData = seafDrawio.getObject(this.data, patternData.schema, { type: patternData.type, sort: patternData.parent_id });
              try {
                this.addPages(patternName, patternData);
              } catch (err) {
                console.error(`Can't create pages for pattern ${patternName}`, err);
              }
              Object.assign(patternData, {
                count: 0,
                lastParent: '',
                parent: ''
              });
              const defaultPattern = structuredClone(patternData);
              for (const [key, value] of Object.entries(objectData ?? {})) {
                try {
                  this.addOrUpdateObject(patternData, page, value, key, defaultPattern);
                } catch (err) {
                  console.error(`Can't create object for pattern ${patternName}`, err);
                }
              }

              if (patternName.startsWith('network_links')) {
                try {
                  this.addLinks(patternData, patternName, page);
                } catch (err) {
                  console.error(`Can't create links for pattern ${patternName}`, err);
                }
              }
            }
          }
        }
        this.xml = this.diagram.generateXml();
        this.loadContent();
        this.diagramIds = diagramIds;
      },

      doRefresh() {
        this.pullData().then((data) => {
          if (data) {
            this.data = data;
            this.composeDiagram();
          } else {
            console.error('PullData() не вернул данных для построения');
          }
        }).catch((error) => console.error(`Ошибка получения данных`, error));
      },

      onRefresh() {
        if (this.refresher) clearTimeout(this.refresher);
        this.refresher = setTimeout(this.doRefresh, 50);
      },
      saveXml(xml) {
        const encode = window.btoa(unescape(encodeURIComponent(xml)));
        const xmlUrl = `data:text/xml;base64,${encode}`;
        if (env.isPlugin()) {
          window.$PAPI.download(
            xmlUrl,
            'Save XML',
            'Выберите файл для сохранения выгрузки',
            'drawio'
          );
        } else {
          const link = document.createElement('a');
          link.download = `drawio_${Date.now()}.drawio`;
          link.href = xmlUrl;
          link.click();
        }
      }
    }
  };
</script>

<style>
.diagram-cont {
  width: 100%;
  height: 90vh;
}
</style>
