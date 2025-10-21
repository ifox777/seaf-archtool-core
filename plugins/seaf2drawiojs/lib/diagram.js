/*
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
*/

import mustache from 'mustache';
import xmlTool from 'xml2js';
import { v4 as uuidv4 } from 'uuid';
import { DRAWIO_XML_END, DRAWIO_XML_START } from './constants';


export default class Diagram {
  diagrams = {};
  data = {};

  addDiagram(id, name, pattern) {
    const rootIndex = pattern.indexOf('</root>');
    const start = pattern.slice(0, rootIndex);
    const end = pattern.slice(rootIndex);
    this.diagrams[name] = { id, name, start, end };
  }

  addObject(page, xmlPattern, key) {
    if (!this.data[page]) this.data[page] = {};
    if (!this.data[page][key]) this.data[page][key] = xmlPattern;
  }

  addLinks(page, xmlDoc) {
    if (!this.data[page]) this.data[page] = {};
    const key = `link_${uuidv4()}`;
    this.data[page][key] = {...xmlDoc};
  }

  generateXml() {
    let output = DRAWIO_XML_START;
    for (const key in this.data) {
      let diagramXml = this.diagrams[key].start;
      for (const id in this.data[key]) {
        const item = this.data[key][id];
        const builder = new xmlTool.Builder({
          headless: true,
          rootName: item.tag
        });
        let xml = '';
        try {
          xml = builder.buildObject(item.template);
        } catch (e) {
          console.log(`Faled to create XML from template for item ${key}, id ${id}`, item.template, e);
          continue;
        }
        xml = mustache.render(xml, {...item.primaryVars, ...item.secondaryVars }, {}, [ '{', '}' ]);
        xml = mustache.render(xml, item.secondaryVars, {}, [ '[[', ']]' ]);
        diagramXml += xml;
      }
      diagramXml += this.diagrams[key].end;
      output += diagramXml;
    }
    return output + DRAWIO_XML_END;
  }

  hasObject(page, key) {
    return this.data[page] && key in this.data[page];
  }

  updateNode(page, key, value) {
    Object.assign(this.data[page][key], value);
  }
}
