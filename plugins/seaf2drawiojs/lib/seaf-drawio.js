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

import xmlTool from 'xml2js';

export default {
  parser: new xmlTool.Parser({ explicitChildren: true, preserveChildrenOrder: true}),

  prepareElement(element) {
    const arr = [element];
    for (const ele of arr) {
      delete ele.$$;
      delete ele['#name'];
      for (const key in ele) {
        if (typeof ele[key] === 'object') {
          arr.push(ele[key]);
        }
      }
    }
  },

  getObjectsFromXml(xml, data) {
    xml = xml.replaceAll('{{', '[[').replaceAll('}}', ']]');
    const input = `<root>${xml}</root>`;
    let output = [];
    this.parser.parseString(input,
      (err, result) => {
        if (err) throw err;
        for (const ele of result.root.$$) {
          const tag = ele['#name'];
          this.prepareElement(ele);
          if (tag === 'object' && data) {
            ele.$ = {
              ...ele.$,
              ...data
            };
          }
          output.push({
            tag,
            template: ele
          });
        }
      }
    );
    return output;
  },

  findCommonElement(sourceOne, sourceTwo) {
    if (typeof sourceOne === 'string') {
      return sourceTwo[sourceTwo.indexOf(sourceOne)];
    }
    for (const ele of sourceOne) {
      if (sourceTwo.includes(ele)) {
        return ele;
      }
    }
  },

  findKeyValue(data, targetKey) {
    const results = [];
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      for (const [key, value] of Object.entries(data)) {
        if (key === targetKey) {
          if (Array.isArray(value) && value.length > 0) {
            return value;
          } else {
            results.push(value);
          }
        }
        if (value && typeof value === 'object') {
          const nested = this.findKeyValue(value, targetKey);
          if (Array.isArray(nested)) {
            results.push(...nested);
          } else if (nested !== undefined) {
            results.push(nested);
          }
        }
      }
    } else if (Array.isArray(data)) {
      for (const item of data) {
        const nested = this.findKeyValue(item, targetKey);
        if (Array.isArray(nested)) {
          results.push(...nested);
        } else if (nested !== undefined) {
          results.push(nested);
        }
      }
    }
    return results;
  },

  findByKey(data, targetKey) {
    const results = [];
    if (Array.isArray(data)) {
      data.forEach((ele) => results.push(...this.findByKey(ele, targetKey)));
    } else if (typeof data === 'object') {
      for (const [key, value] of Object.entries(data)) {
        if (key === targetKey) {
          if (Array.isArray(value) && value.length > 0) {
            return value;
          }
          results.push(value);
        } else if (typeof value === 'object') {
          results.push(...this.findByKey(value, targetKey));
        }
      }
    }
    return results;
  },

  getObject(data, dataKey, options) {
    let output = data[dataKey];
    if (!output) return {};
    let type1, type2;
    if (options?.type) {
      const index = options.type.indexOf(':');
      if (index !== -1) {
        type1 = options.type.substring(0, index);
        type2 = options.type.substring(index + 1);
      } else {
        type1 = 'type';
        type2 = options.type;
      }
      const arr = Object.entries(output).filter(([, value]) => {
        const valueType = this.findByKey(value, type1);
        const list = Array.isArray(valueType) ? valueType : [value];
        if (list && list.includes(type2)) {
          return true;
        }
      });
      if (options.sort) {
        arr.sort((a, b) => {
          if (!b[options.sort]) return -1;
          if (!a[options.sort]) return 1;
          return a[options.sort].localeCompare(b[options.sort]);
        });
      }
      output = Object.fromEntries(arr);
    }
    return output;
  }
};
