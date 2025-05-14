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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber

  Contributors:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
*/

import cache from '../services/cache.mjs'; // Сервис управления кэшем

import {
  checkIsObject,
  createChildPath,
  getImportsDifferences,
  getStorePath
} from './helpers.mjs';

class SourceItem {
  constructor({ owner, uri, data }) {
    this.uri = uri;
    this.owner = owner;
    this.manifest = data;

    const imports = data?.imports ?? [];
    this.imports = imports.map((path) => cache.makeURIByBaseURI(path, uri));

    delete this.manifest.imports;
  }
}

export class Parser {
  constructor() {
    this.parserVersion = 'v3';

    this.rootImports = [];
    this.imports = [];
    this.sources = {};

    this.sourceMap = {};
    this.mergeMap = {};

    this.manifest = {};
    this.changes = new Set();

    this.isManifestBuilded = false;
  }

  // ***************************** ОБРАБОТКА ОШИБОК *****************************
  // ****************************************************************************

  registerError(e, uri) {
    const errorPath = `$errors/requests/${new Date().getTime()}`;

    this.pushToMergeMap({ path: errorPath, location: uri });

    try {
      if (typeof e === 'string') e = JSON.parse(e);
    } catch (e) {
      true;
    }

    let errorType = (() => {
      switch (e.name) {
        case 'YAMLSyntaxError':
        case 'YAMLSemanticError':
          return 'syntax';
        case 'TypeError':
          return 'core';
        case 'EntryIsADirectory (FileSystemError)':
          return 'file-system';
        case 'Package':
          uri = e.uri;
          return 'package';
        default:
          return 'net';
      }
    })();

    this.onError &&
      this.onError(errorType, {
        uri,
        error: e
      });
  }

  // ********************************* ЗАГРУЗКА *********************************
  // ****************************************************************************

  pushRequest = async function(uri, baseURI) {
    const request = this.onPullSource
      ? this.onPullSource(uri,  baseURI ?? '/', this)
      : this.cache.request(uri, '/');

    return new Promise((res, rej) => {
      request
        .then((response) => {
          const data =
            typeof response.data === 'object'
              ? response.data
              : JSON.parse(response.data);

          if (data) {
            res(data);
          } else {
            throw new Error(
              `Файл ${uri} пустой или содержит ошибку в манифесте`
            );
          }
        })
        .catch(rej);
    });
  };

  _loadSourceTree({ uri, baseURI, owner = null, root, sources, imports }) {
    return this.pushRequest(uri, baseURI)
      .then((data) => {
        imports.push(uri);

        const source = new SourceItem({
          owner,
          uri: baseURI ? cache.makeURIByBaseURI(uri, baseURI): uri,
          data
        });

        sources[uri] = source;

        root.importStack += source.imports.length;

        source.imports.forEach((childUri) => {
          this._loadSourceTree({
            uri: cache.makeURIByBaseURI(childUri, source.uri),
            owner: source,
            root,
            sources,
            imports
          });
        });
      })
      .catch((e) => {
        if (root.isRootImport) {
          // ошибка при загрузке rootImport
          root.rej(e);
        } else {
          // ошибка при загрузке вложенного импорта
          this.registerError(e, uri);
        }
      })
      .finally(() => {
        root.isRootImport = false;

        root.importStack -= 1;

        if (root.importStack <= 0) {
          // Загрузка дерева импортов упешно завершена
          root.res({ sources, imports });
        }
      });
  }

  loadSourceTree({ uri, baseURI, owner = null }) {
    const sources = {};
    const imports = [];

    return new Promise((res, rej) => {
      const root = { importStack: 1, res, rej, isRootImport: true };
      this._loadSourceTree({ uri, baseURI, owner, root, sources, imports });
    });
  }

  import = async function(uri, baseURI) {
    try {
      const { sources, imports } = await this.loadSourceTree({ uri, baseURI });
      let startIndex = this.imports.indexOf(uri) + this.imports.length + 1;
      this.imports.splice(startIndex, 0, ...imports);
      Object.assign(this.sources, sources);
      this.rootImports.push(uri);
    } catch (e) {
      this.registerError(e, e?.uri || uri);
    }
  };

  // ****************************** ОБХОД ДЕРЕВА ********************************
  // ****************************************************************************

  forEachTree = function({ uri, manifest = null, callbacks }) {
    const source = this.sources[uri];

    if (!source) return;

    if (callbacks?.eachTree) {
      callbacks.eachTree({ source, manifest, sourceUri: uri });
    }

    this.forEachTreeItem({
      source: source.manifest,
      manifest,
      path: '/',
      structuredPath: [],
      sourceUri: uri,
      callbacks,
      parents: null
    });

    source.imports.forEach((childUri) =>
      this.forEachTree({ uri: childUri, manifest, callbacks })
    );
  };

  forEachTreeItem = ({
    source,
    manifest = null,
    path,
    structuredPath,
    sourceUri,
    callbacks,
    parents
  }) => {
    if (callbacks?.eachObject) {
      callbacks.eachObject({
        source,
        manifest,
        path,
        structuredPath,
        sourceUri,
        parents
      });
    }

    const params = { source, manifest, path, sourceUri, callbacks, parents };

    for (let key in source) {
      const childPath = createChildPath(path, key);
      params.parents = { source, manifest, key, path };
      params.path = childPath;
      params.source = source[key];
      params.manifest = manifest === null ? manifest : manifest[key];
      params.structuredPath = [...structuredPath, key];

      if (checkIsObject(source[key])) {
        if (callbacks?.beforeEachObject) {
          callbacks.beforeEachObject(params);
        }

        this.forEachTreeItem(params);
      } else {
        if (callbacks?.eachProp) {
          callbacks.eachProp(params);
        }
      }
    }
  };

  // ********************************** МЕРЖ ************************************
  // ****************************************************************************

  merge = ({ source, manifest, key }) => {
    if (Array.isArray(source[key])) {
      if (!manifest[key] || !Array.isArray(manifest[key])) {
        manifest[key] = [];
      }
      this.mergeArray({ source, manifest, key });
    } else {
      manifest[key] = source[key];
    }
  };

  mergeArray = ({ source, manifest, key }) => {
    if (!manifest[key] || !Array.isArray(manifest[key])) manifest[key] = [];

    const sourceValue = source[key];
    const temp = [];
    let result = [];

    manifest[key].map((distItem) => {
      const distContent = JSON.stringify(distItem);
      if (
        !sourceValue.find((srcItem, index) => {
          !temp[index] && (temp[index] = JSON.stringify(srcItem));
          return distContent === temp[index];
        })
      ) {
        result.push(distItem);
      }
    });
    result = sourceValue.concat(result);

    manifest[key] = result;
  };

  // *********************************** MAPS ***********************************
  // ****************************************************************************

  pushToMergeMap = function({ path, sourceUri }) {
    const storePath = getStorePath(path);

    let locations = this.mergeMap[storePath];

    !locations && (this.mergeMap[storePath] = locations = []);
    locations.indexOf(sourceUri) < 0 && locations.push(sourceUri);
  };

  createSourceMap = function(path, parents, structuredPath) {
    this.sourceMap[path] = {
      sources: [],
      path,
      structuredPath,
      parentPath: parents?.path || null,
      parentKey: parents?.key || null,
      value: this.isManifestBuilded ? null : {}
    };
  };

  pushObjectToSourceMap = function(source, path, sourceUri, parents) {
    const sourceItem = { sourceUri, source };

    const { sources } = this.sourceMap[path];

    sources.push(sourceItem);
    sources.sort((a, b) => {
      const indexA = this.imports.indexOf(a.sourceUri);
      const indexB = this.imports.indexOf(b.sourceUri);
      return indexA - indexB;
    });

    if (
      !this.isManifestBuilded &&
      parents &&
      parents.key in this.sourceMap[parents.path].value
    ) {
      delete this.sourceMap[parents.path].value[parents.key];
    }
  };

  removeObjectFromSourceMap = function(uri, path) {
    this.sourceMap[path].sources = this.sourceMap[path].sources.filter(
      ({ sourceUri }) => {
        return sourceUri !== uri;
      }
    );

    if (this.sourceMap[path]?.sources.length === 0) {
      delete this.sourceMap[path];
    }
  };

  updateInitSourceMapValue = function(path, sourceUri, parents) {
    if (this.sourceMap[path]) {
      const sourceItem = {
        source: null,
        sourceUri
      };
      this.sourceMap[path].sources.push(sourceItem);
    }

    if (!this.isManifestBuilded) {
      this.merge({
        source: parents.source,
        manifest: this.sourceMap[parents.path].value,
        key: parents.key
      });
    }
  };

  // *********************** ВНЕСЕНИЕ ИЗМЕНИЙ В МАНИФЕСТ ************************
  // ****************************************************************************

  getManifestSliceByPath = function(keys) {
    if (keys.length === 0) return this.manifest;

    let currentSlice = this.manifest;
    let parentSlice = null;
    let currentKey = null;
    for (let i = 0; i < keys.length; i++) {
      currentKey = keys[i];

      parentSlice = currentSlice;

      if (!checkIsObject(parentSlice[currentKey])) {
        parentSlice[currentKey] = {};
      }
      currentSlice = parentSlice[currentKey];
    }
    return currentSlice;
  };

  removeManifestSliceByPath = function(path) {
    const keys = path.split('/').slice(1);

    if (keys[0] === '') return;

    let currentSlice = this.manifest;
    let parentSlice = null;
    let currentKey = null;
    for (let i = 0; i < keys.length; i++) {
      currentKey = keys[i];
      parentSlice = currentSlice;
      if (checkIsObject(parentSlice[currentKey])) {
        currentSlice = parentSlice[currentKey];
      } else {
        return;
      }
    }
    delete parentSlice[currentKey];
  };

  removePrimitiveValues = function(object) {
    for (let key in object) {
      if (!checkIsObject(object[key])) {
        delete object[key];
      }
    }
  };

  updatePrimitiveValues = function(manifest, sources, path) {
    const result = {};
    const startIndex =
      sources.findLastIndex(({ source }) => source === null) + 1;

    sources.slice(startIndex).forEach(({ source, sourceUri }) => {
      for (let key in source) {
        if (checkIsObject(source[key])) {
          if (key in result) {
            delete result[key];
          }
        } else if (Array.isArray(source[key])) {
          this.mergeArray({ source, manifest: result, key });

          this.pushToMergeMap({
            path: createChildPath(path, key),
            sourceUri
          });
        } else {
          result[key] = source[key];
          this.pushToMergeMap({
            path: createChildPath(path, key),
            sourceUri
          });
        }
      }
    });

    Object.assign(manifest, result);
  };

  applyChanges = async function() {
    this.changes.forEach((path) => {
      if (
        this.sourceMap[path] === undefined ||
        this.sourceMap[path]?.sources?.length === 0
      ) {
        this.removeManifestSliceByPath(path); // если есть примитив то не трогаем
        return;
      }

      const { sources, value, structuredPath } = this.sourceMap[path];

      const manifestSlice = this.getManifestSliceByPath(structuredPath);

      if (this.isManifestBuilded) {
        this.removePrimitiveValues(manifestSlice);
        this.updatePrimitiveValues(manifestSlice, sources, path);
      } else {
        Object.assign(manifestSlice, value);
        this.sourceMap[path].value = null;
      }
    });

    this.isManifestBuilded = true;
    this.changes.clear();
  };

  // ********************* РЕГИСТРАЦИЯ И ПРИМЕНЕНИЕ ИЗМЕНИЙ *********************
  // ****************************************************************************

  // ********************************** MOUNT ***********************************

  mountEachTree = function({ sourceUri }) {
    if (this.sources[sourceUri].imports.length) {
      this.pushToMergeMap({
        path: '/imports',
        sourceUri
      });
    }
    this.pushToMergeMap({ path: '/', sourceUri });
  };

  mountEachObject = function({
    source,
    path,
    structuredPath,
    sourceUri,
    parents
  }) {
    this.changes.add(path);

    if (!this.sourceMap[path]) this.createSourceMap(path, null, structuredPath);

    this.pushObjectToSourceMap(source, path, sourceUri, parents);

    if (!this.mergeMap[getStorePath(path)]) {
      this.pushToMergeMap({ path, sourceUri });
    }
  };

  mountEachProp = function({ path, sourceUri, parents }) {
    if (this.changes.has(path)) {
      this.changes.delete(path);
    }

    this.updateInitSourceMapValue(path, sourceUri, parents);

    this.pushToMergeMap({ path, sourceUri });
  };

  registerMountTree = function(uri) {
    const callbacks = {
      eachObject: this.mountEachObject.bind(this),
      eachProp: this.mountEachProp.bind(this),
      eachTree: this.mountEachTree.bind(this)
    };

    this.forEachTree({ uri, callbacks });
  };

  // Первичная сборка
  build() {
    this.rootImports.forEach((uri) => this.registerMountTree(uri));
    this.applyChanges();
  }

  // ********************************* UNMOUNT **********************************

  unmountEachTree = function({ sourceUri }) {
    const rootPath = '/';
    this.mergeMap[rootPath] = this.mergeMap[rootPath].filter(
      (uri) => uri !== sourceUri
    );
    this.imports = this.imports.filter((uri) => uri !== sourceUri);
  };

  unmountEachObject = function({ path, sourceUri }) {
    if (!this.sourceMap[path]) return;
    this.removeObjectFromSourceMap(sourceUri, path);
    this.changes.add(path);
  };

  unmountEachProp = function({ path, sourceUri }) {
    if (this.sourceMap[path]) {
      this.removeObjectFromSourceMap(sourceUri, path);
    }
  };

  // ********************************* UPDATE ***********************************

  registerUpdate = async function(uri) {
    const owner = this.sources[uri];

    const updatedSource = await this.pushRequest(uri).then((data) => {
      return new SourceItem({
        owner,
        uri,
        data
      });
    });

    //  Регистрируем Unmount для устаревшего source
    const sourceToUnmount = this.sources[uri].manifest;

    this.forEachTreeItem({
      source: sourceToUnmount,
      sourceUri: uri,
      path: '/',
      structuredPath: [],
      callbacks: { eachObject: this.unmountEachObject.bind(this) }
    });

    //  Регистрируем Mount для нового source
    this.forEachTreeItem({
      source: updatedSource.manifest,
      sourceUri: uri,
      path: '/',
      structuredPath: [],
      callbacks: { eachObject: this.mountEachObject.bind(this) }
    });

    //  Проверяем изменились ли импорты
    const importsDifferences = getImportsDifferences({
      new: updatedSource.imports,
      old: this.sources[uri].imports
    });

    for (let i = 0; i < importsDifferences.length; i++) {
      const { uri, action } = importsDifferences[i];
      if (action === 'remove') {
        // Для удаленных импортов регистрируем Unmount
        this.forEachTree({
          uri,
          callbacks: {
            eachObject: this.unmountEachObject.bind(this),
            eachTree: this.unmountEachTree.bind(this),
            eachProp: this.unmountEachProp.bind(this)
          }
        });
      } else if (action === 'add') {
        // Для добавленных импортов регистрируем Mount
        await this.import(uri);
        this.registerMountTree(uri);
      }
    }

    this.sources[uri] = updatedSource;
  };

  onChange = async function(sources) {
    const list = sources.filter((uri) => this.imports.includes(uri));

    this.onStartReload && this.onStartReload();

    for (let i = 0; i < list.length; i++) {
      const uri = list[i];
      await this.registerUpdate(uri);
    }
    this.applyChanges();

    this.onReloaded && this.onReloaded(this);
  };

  // ********************************* HANDLERS *********************************
  // ****************************************************************************

  getParserData() {
    return {
      rootImports: this.rootImports,
      imports: this.imports,
      sources: this.sources,
      sourceMap: this.sourceMap,
      mergeMap: this.mergeMap,
      manifest: this.manifest,
      isManifestBuilded: this.isManifestBuilded
    };
  }

  clean() {
    this.rootImports = [];
    this.imports = [];
    this.sources = {};

    this.sourceMap = {};
    this.mergeMap = {};

    this.manifest = {};
    this.changes = new Set();

    this.isManifestBuilded = false;
  }

  startLoad() {
    this.onStartReload && this.onStartReload(parser);
  }

  stopLoad() {
    this.build();
    this.onReloaded && this.onReloaded(this);
  }

  checkAwaitedPackages() {
    return true;
  }

  checkLoaded() {
    return true;
  }
}

const parser = new Parser();

export default parser;
