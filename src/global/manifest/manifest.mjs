import cache from './services/cache.mjs'; // Сервис управления кэшем

const checkIsObject = (object) => {
  return (
    Boolean(object) && !Array.isArray(object) && typeof object === 'object'
  );
};

const createChildPath = (path, key) => {
  return `${path === '/' ? '' : path}/${key}`;
};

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

export class Manifest {
  constructor() {
    this.sources = {};
    this.manifest = {};
    this.imports = [];
  }

  // ********************************* ЗАГРУЗКА *********************************
  // ****************************************************************************

  pushRequest(uri, baseURI) {
    const request = this.onPullSource
      ? this.onPullSource(uri, baseURI ?? '/')
      : cache.request(uri, '/');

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
  }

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
        this.registerError && this.registerError(e, uri);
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

  loadSourceTree({ uri, baseURI, owner = null }) {
    const sources = {};
    const imports = [];

    return new Promise((res, rej) => {
      const root = { importStack: 1, res, rej, isRootImport: true };
      this._loadSourceTree({ uri, baseURI, owner, root, sources, imports });
    });
  }

  async loadManifestTree({ uri, baseURI }) {
    const { sources, imports } = await this.loadSourceTree({ uri, baseURI });
    let startIndex = this.imports.indexOf(uri) + this.imports.length + 1;
    this.imports.splice(startIndex, 0, ...imports);
    Object.assign(this.sources, sources);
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
      path: '/',
      sourceUri: uri,
      callbacks
    });

    source.imports.forEach((childUri) =>
      this.forEachTree({ uri: childUri, callbacks })
    );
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
        callbacks.eachProp({ slice, path: childPath, key, sourceUri });
      }
    }
  }

  async import(uri, baseURI) {
    const createObjectSliceByPath = (object, path) => {
      const pathList = path.split('/').slice(1);
      if (pathList[0] === '') return;

      let parent = null;
      let key = null;
      let slice = object;
      pathList.forEach((currentKey) => {
        key = currentKey;
        parent = slice;

        if (!checkIsObject(parent[key])) {
          parent[key] = {};
        }
        slice = parent[key];
      });
    };

    const getParentObjectSliceByPath = (object, path) => {
      const pathList = path.split('/').slice(1);
      if (pathList[0] === '') return object;

      let parent = null;
      let key = null;
      let slice = object;

      for(let i = 0; i < pathList.length - 1; i ++) {
        const currentKey = pathList[i];
        key = currentKey;
        parent = slice;
        slice = parent[key];
      }

      return checkIsObject(slice) ? slice : null;
    };

    const eachObject = ({  path }) => {
      createObjectSliceByPath(this.manifest, path);
    };
    
    const eachProp = ({ slice, path, key }) => {
      const manifestSlice = getParentObjectSliceByPath(this.manifest, path);
      if (Array.isArray(slice[key])) {
        this.mergeArray({ source:slice, manifest: manifestSlice, key });
      } else {
        manifestSlice[key] = slice[key];
      }
    };

    const callbacks = { eachObject, eachProp };

    await this.loadManifestTree({ uri, baseURI });
    this.forEachTree({ uri, callbacks });

    return this;
  }
}
