/*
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
      R.Piontik <r.piontik@mail.ru> - 2023
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2023
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2023
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
*/

import cache from '@front/manifest/cache';
import requests from '@front/helpers/requests';
import env from '@front/helpers/env';

import manifestParserV3, {newParser} from '@global/manifest/parser3';
import {pushManifest} from "@global/manifestHolder.mjs";

const manifestParser = manifestParserV3;

manifestParser.cache = cache;

manifestParser.reloadManifest = async function(payload) {
  await manifestParser.startLoad();
  if (payload) {
    await (
      async function parserImport(next = 0) {
        if (payload?.length > next) {
          if (payload[next] === env.rootManifest) {
            await manifestParser.clean();
            /* Подключаем базовую метамодель */
            await manifestParser.import(manifestParser.cache.makeURIByBaseURI(env.uriMetamodel, requests.getSourceRoot()));
          }
          await manifestParser.import(payload[next]);
          await parserImport(next + 1);
        }
      }
    )();
  } else {
    await manifestParser.clean();
    if (!env.isPlugin()) {
      // Подключаем метамодель
      await manifestParser.import(manifestParser.cache.makeURIByBaseURI(env.uriMetamodel, requests.getSourceRoot()));

      // Если необходимо, подключаем документацию DocHub
      env.isAppendDocHubDocs
        && await manifestParser.import(manifestParser.cache.makeURIByBaseURI('/documentation/dochub.yaml', requests.getSourceRoot()));

      let rootManifest = env.rootManifest;

      const user = await window.OidcUserManager.getUser();
      if (user && rootManifest?.endsWith('.yaml')) {
        const role = user.profile?.roles?.filter(role => role.startsWith('dh-'))[0];
        if (role) {
          rootManifest = rootManifest.slice(0, -4) + role + '.yaml';
        }
      }

      let rootUrl = manifestParser.cache.makeURIByBaseURI(rootManifest, requests.getSourceRoot());
      const rootData = await manifestParser.pushRequest(rootUrl);
      for(let key in rootData.archList) {
        const arch = rootData.archList[key];
        let parser = newParser();
        parser.cache = cache;
        await parser.startLoad();
        await parser.import(makeURIByBaseURI(env.uriMetamodel, requests.getSourceRoot()));
        await parser.import(makeURIByBaseURI(arch.root, rootUrl));
        await parser.stopLoad();
        pushManifest(arch.domain, parser);
      }

      // Если корневой манифест указан загружаем
      rootManifest
        && await manifestParser.import(manifestParser.cache.makeURIByBaseURI(rootManifest, requests.getSourceRoot()));
    } else {
      /* Подключаем базовую метамодель */
      await manifestParser.import(manifestParser.cache.makeURIByBaseURI(env.uriMetamodel, requests.getSourceRoot()));

      await manifestParser.import(
        manifestParser.cache.makeURIByBaseURI(env.rootManifest, requests.getSourceRoot()));

      manifestParser.loaded = {};
    }
  }
  await manifestParser.checkAwaitedPackages();
  manifestParser.checkLoaded();

  manifestParser.stopLoad();
};

function makeURIByBaseURI(uri, baseURI) {
  // if (('' + uri).startsWith('gitlab:')) debugger;
  let result;
  // Анализируем URI
  try {
    // Если URI ссылка на прямой ресурс, оставляем его как есть
    new URL(uri);
    result = uri;
  } catch (e) {
    // Если возникла ошибка, считаем путь относительным
    if (!baseURI) {
      throw `Error in base URI ${uri}! Base URI is empty.`;
    }
    const protocol = (new URL(baseURI)).protocol;

    if (protocol === 'gitlab:' || protocol === 'bitbucket:') {
      const segments = baseURI.split('@');
      if (segments.length !== 2) {
        // Не найден разделитель репозитория+ветка от файла
        throw `Error in URI ${baseURI}! Not found divider '@'`;
      }
      const basePathURL = new URL(`/${segments[1]}`, 'http://nop.none');
      const targetURL = new URL(uri, basePathURL);
      result = `${segments[0]}@${targetURL.pathname.slice(1)}${targetURL.search}${targetURL.hash}`;
    } else if (protocol === 'backend:') {
      result = new URL(uri.replace(/\.\./g, '%E2%86%90'), baseURI);
    } else {
      result = new URL(uri, baseURI);
    }
  }
  return result.toString();
}

export default manifestParser;
