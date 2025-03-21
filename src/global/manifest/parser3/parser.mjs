import cache from "../services/cache.mjs"; // Сервис управления кэшем

import { checkIsObject, createChildPath, getImportsDifferences, getStorePath } from "./helpers.mjs";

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

class Manifest {
  constructor() {
    this.sources = {};
    this.manifest = {};
    this.imports = [];
  }

  // ***************************** ОБРАБОТКА ОШИБОК *****************************
  // ****************************************************************************

  registerError(e, uri) {
    try {
      if (typeof e === "string") e = JSON.parse(e);
    } catch (e) {
      true;
    }
    let errorType = (() => {
      switch (e.name) {
        case "YAMLSyntaxError":
        case "YAMLSemanticError":
          return "syntax";
        case "TypeError":
          return "core";
        case "EntryIsADirectory (FileSystemError)":
          return "file-system";
        case "Package":
          uri = e.uri;
          return "package";
        default:
          return "net";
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

  pushRequest(uri) {
    const request = this.onPullSource ? this.onPullSource(uri, "/", this) : this.cache.request(uri, "/");

    return new Promise((res, rej) => {
      request
        .then((response) => {
          const data = typeof response.data === "object" ? response.data : JSON.parse(response.data);

          if (data) {
            res(data);
          } else {
            throw new Error(`Файл ${uri} пустой или содержит ошибку в манифесте`);
          }
        })
        .catch(rej);
    });
  }

  _loadSourceTree({ uri, owner = null, root, sources, imports }) {
    return this.pushRequest(uri)
      .then((data) => {
        imports.push(uri);

        const source = new SourceItem({
          owner,
          uri,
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
        this.registerError(e, uri);
        if (root.isRootImport) {
          // ошибка при загрузке entryPoint импорта
        } else {
          // ошибка при загрузке вложенного импорта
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

  loadSourceTree({ uri, owner = null }) {
    const sources = {};
    const imports = [];

    return new Promise((res, rej) => {
      const root = { importStack: 1, res, rej, isRootImport: true };
      this._loadSourceTree({ uri, owner, root, sources, imports });
    });
  }

  // ********************************** МЕРЖ ************************************
  // ****************************************************************************

  mergeArray({ source, manifest, key }) {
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
  }

  // ****************************** ОБХОД ДЕРЕВА ********************************
  // ****************************************************************************

  forEachTree({ uri, callbacks }) {
    const source = this.sources[uri];

    if (!source) return;

    if (callbacks?.eachTree) {
      callbacks.eachTree({ sourceUri: uri });
    }

    this.forEachTreeItem({
      slice: source.manifest,
      path: "/",
      sourceUri: uri,
      callbacks
    });

    source.imports.forEach((childUri) => this.forEachTree({ uri: childUri, callbacks }));
  }

  forEachTreeItem({ slice, path, sourceUri, callbacks }) {
    if (callbacks?.eachObject) {
      callbacks.eachObject({ slice, path, sourceUri });
    }

    for (let key in slice) {
      const childPath = createChildPath(path, key);

      if (checkIsObject(slice[key])) {
        this.forEachTreeItem({
          slice: slice[key],
          path: childPath,
          sourceUri,
          callbacks
        });
      } else {
        if (callbacks?.eachProp) {
          callbacks.eachProp({ slice, path: childPath, key, sourceUri });
        }
      }
    }
  }
}

class Parser extends Manifest {
  constructor() {
    super();

    this.mergeMap = {};
    this.sourceMap = {};

    this.changes = new Set();

    this.rootImports = [];
  }

  // *********************************** MAPS ***********************************
  // ****************************************************************************

  pushToMergeMap({ path, sourceUri }) {
    const storePath = getStorePath(path);

    let locations = this.mergeMap[storePath];

    !locations && (this.mergeMap[storePath] = locations = []);
    locations.indexOf(sourceUri) < 0 && locations.push(sourceUri);
  }

  sortSourceMapQueue(path) {
    this.sourceMap[path].sort((a, b) => {
      const indexA = this.imports.indexOf(a.sourceUri);
      const indexB = this.imports.indexOf(b.sourceUri);
      return indexA - indexB;
    });
  }

  // ***************** Функция для внесения изменений в манифест ****************
  // ****************************************************************************

  applyChange() {
    const unmountSliceByPath = (path) => {
      const keys = path.split("/").slice(1);

      if (keys[0] === "") return;

      let currentSlice = this.manifest;
      let parentSlice = null;
      let currentKey = null;
      for (let i = 0; i < keys.length; i++) {
        currentKey = keys[i];
        parentSlice = currentSlice;
        if (checkIsObject(parentSlice[currentKey])) {
          // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
          currentSlice = parentSlice[currentKey];
        } else {
          return;
        }
      }
      delete parentSlice[currentKey];
    };

    const getManifestSliceByPath = (path) => {
      const keys = path.split("/").slice(1);

      if (keys[0] === "") return this.manifest;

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

    const removePrimitiveValues = (object, path) => {
      for (let key in object) {
        if (!checkIsObject(object[key])) {
          delete object[key];
          // delete this.mergeMap[getStorePath(path)];
        }
      }
    };

    const updatePrimitiveValues = (manifest, sources, path) => {
      const result = {};
      const startIndex = sources.findLastIndex(({ slice }) => slice === null) + 1;

      sources.slice(startIndex).forEach(({ slice, sourceUri }) => {
        for (let key in slice) {
          if (checkIsObject(slice[key])) {
            if (key in result) {
              delete result[key];
            }
          } else if (Array.isArray(slice[key])) {
            this.mergeArray({ source: slice, manifest: result, key });

            this.pushToMergeMap({
              path: createChildPath(path, key),
              sourceUri
            });
          } else {
            result[key] = slice[key];
            this.pushToMergeMap({
              path: createChildPath(path, key),
              sourceUri
            });
          }
        }
      });

      Object.assign(manifest, result);
    };

    this.changes.forEach((path) => {
      const sources = this.sourceMap[path];

      if (sources === undefined || sources.length === 0) {
        unmountSliceByPath(path); // если есть примитив то не трогаем
        // delete this.mergeMap[getStorePath(path)];
        return;
      }

      const manifestSlice = getManifestSliceByPath(path);

      removePrimitiveValues(manifestSlice, path);
      updatePrimitiveValues(manifestSlice, sources, path);
    });

    this.changes.clear();
  }

  // ******* вспомогательные cb-функции выполняемые при обходе дерева ***********
  // **************************** mount callbacks *******************************

  mountEachTree = ({ sourceUri }) => {
    if (this.sources[sourceUri].imports.length) {
      this.pushToMergeMap({
        path: "/imports",
        sourceUri
      });
    }
    this.pushToMergeMap({ path: "/", sourceUri });
  };

  mountEachObject = ({ slice, path, sourceUri }) => {
    if (!this.sourceMap[path]) this.sourceMap[path] = [];
    const item = { sourceUri, slice };
    this.sourceMap[path].push(item);
    this.sortSourceMapQueue(path);

    this.changes.add(path);

    if (!this.mergeMap[getStorePath(path)]) {
      this.pushToMergeMap({ path, sourceUri });
    }
  };

  mountEachProp = ({ path, sourceUri }) => {
    if (this.changes.has(path)) {
      this.changes.delete(path);
    }

    if (this.sourceMap[path]) {
      this.sourceMap[path].push({
        slice: null,
        sourceUri
      });
    }
  };

  // *************************** unmount callbacks ******************************

  unmountEachTree = ({ sourceUri }) => {
    const rootPath = "/";
    this.mergeMap[rootPath] = this.mergeMap[rootPath].filter((uri) => uri !== sourceUri);
    this.imports = this.imports.filter((uri) => uri !== sourceUri);
  };

  unmountEachObject = ({ path, sourceUri: uri }) => {
    if (!this.sourceMap[path]) return;
    this.sourceMap[path] = this.sourceMap[path].filter(({ sourceUri }) => {
      return sourceUri !== uri;
    });

    if (this.sourceMap[path].length === 0) {
      delete this.sourceMap[path];
    }

    this.changes.add(path);
  };

  unmountEachProp = ({ path, sourceUri }) => {
    if (this.sourceMap[path]) {
      this.sourceMap[path].filter(({ sourceUri: uri }) => sourceUri !== uri);
    }
  };

  // ********************************** MOUNT ***********************************
  // ****************************************************************************

  rebuildLayers() {
    this.rootImports.forEach((uri) => this.registerMount(uri));
    this.applyChange();
  }

  registerMount(uri) {
    const callbacks = {
      eachObject: this.mountEachObject,
      eachProp: this.mountEachProp,
      eachTree: this.mountEachTree
    };

    this.forEachTree({ uri, callbacks });
  }

  async import(uri) {
    try {
      const { sources, imports } = await this.loadSourceTree({ uri });
      let startIndex = this.imports.indexOf(uri) + this.imports.length + 1;
      this.imports.splice(startIndex, 0, ...imports);
      Object.assign(this.sources, sources);
      this.rootImports.push(uri);
    } catch (e) {
      this.registerError(e, e?.uri || uri);
    }
  }

  // ********************************* UPDATE ***********************************
  // ****************************************************************************

  async registerUpdate(uri) {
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
      slice: sourceToUnmount,
      sourceUri: uri,
      path: "/",
      callbacks: { eachObject: this.unmountEachObject }
    });

    //  Регистрируем mount для нового source
    this.forEachTreeItem({
      slice: updatedSource.manifest,
      sourceUri: uri,
      path: "/",
      callbacks: { eachObject: this.mountEachObject }
    });

    //  Проверяем изменились ли импорты
    const importsDifferences = getImportsDifferences({
      new: updatedSource.imports,
      old: this.sources[uri].imports
    });

    for (let i = 0; i < importsDifferences.length; i++) {
      const { uri, action } = importsDifferences[i];
      if (action === "remove") {
        // Для удаленных импортов регистрируем Unmount
        this.forEachTree({
          uri,
          callbacks: {
            eachObject: this.unmountEachObject,
            eachTree: this.unmountEachTree,
            eachProp: this.unmountEachProp
          }
        });
      } else if (action === "add") {
        // Для добавленных импортов регистрируем Mount
        await this.import(uri);
        this.registerMount(uri);
      }
    }

    this.sources[uri] = updatedSource;
  }

  async onChange(list) {
    for (let i = 0; i < list.length; i++) {
      const uri = list[i];
      await this.registerUpdate(uri);
    }
    this.applyChange();
  }
}

export default Parser;
