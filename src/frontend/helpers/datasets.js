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
      Saveliy Zaznobin <zaznobins@yandex.ru> - 2025
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2024
      Nikolay Temnyakov <temnjakovn@gmail.com>, Sber - 2023
      Rostislav Kabalin <kabalin2009@yandex.ru> - 2022
*/

import requests from './requests';
import query from '../manifest/query';
import source from '../../global/datasets/source.mjs';
import datasetDriver from '@global/datasets/driver.mjs';
import pathTool from '@global/manifest/tools/path.mjs';
import env from '@front/helpers/env';
import compress from '@global/compress/compress.mjs';
import { PerformanceLogger } from '@global/logger/perf-logger.mjs';
import {getLogger, getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import {sourceMapByKey} from "@global/manifestHolder.mjs";

const compressor = compress({
  // eslint-disable-next-line no-undef
  DecompressionStream,
  // eslint-disable-next-line no-undef
  CompressionStream
});

const LOG_TAG = 'dataset-driver';
const logger = getLoggerWithTag(LOG_TAG);

export default function() {
  return Object.assign({
    parentParseSource: datasetDriver.parseSource
  }, datasetDriver,
    {
      // Дефолтный метод получения объекта данных
      dsResolver(datasetID) {
        const state = window.Vuex.state;
        return {
          // Обогащаем профиль информацией об идентификаторе
          subject: Object.assign({ _id: datasetID }, (state.manifest.datasets || {})[datasetID]),
          baseURI: state.sources[`/datasets/${datasetID}`][0]
        };
      },
      pathResolver(path, context) {
        if (env.isBackendMode)
          throw `pathResolver is not correct call for backend mode ... [${path}]`;
        const state = window.Vuex.state;
          let actualContext = context || state.manifest;
          let domain = actualContext?.sber?.domain;
          let sources = sourceMapByKey(domain);
          let subject = pathTool.get(actualContext, path);
          let baseURI = (sources[path] || context?.sources[path] || state.sources[path] || ['/'])[0];
          return {
          context: actualContext,
          subject: subject,
          baseURI: baseURI
        };
      },
      // Драйвер запросов к ресурсам
      request(url, baseURI) {
        return requests.request(url, baseURI);
      },
      // Драйвер запросов JSONata
      jsonataDriver: query,
      performanceLogger: env.isPerfLoggerEnabled ? new PerformanceLogger(getLogger()) : null,
      async parseSource(context, data, subject, params, baseURI, domain) {
        const sourceType = source.type(data);
        if (sourceType === 'id' && env.isPlugin()) {
          const args = { context, data, subject, params, baseURI };
          return await window.$PAPI.pullFromCache(`{"path":"/datasets/${data}"}`, async() => {
            return await this.parentParseSource(context, data, subject, params, baseURI, null, domain);
          }, args);
        } else {
          return await this.parentParseSource(context, data, subject, params, baseURI, null, domain);
        }
      },
      // Переопределяем метод получения данных для работы с бэком
      getDataOriginal: datasetDriver.getData,
      async getData(context, subject, params, baseURI, domain) {
        if (env.isBackendMode) {
          //todo: Нужно разобраться с первопричиной, почему передаётся объект целиком
          // subject.source = `$backend/${md5(subject.source)}`;
          // const query = encodeURIComponent(JSON.stringify(subject));
          const query = encodeURIComponent(await compressor.encodeBase64(JSON.stringify(subject)));
          const url = new URL(`backend://release-data-profile/${query}`);
          url.searchParams.set('params', JSON.stringify(params || null));
          url.searchParams.set('baseuri', baseURI);
          try {
            const response = await requests.request(url);
            return response.data;
          } catch (e) {
            if (e?.response?.data) {
              logger.error(() => `Error request to url ${url}` ,e);
              return Promise.reject(e.response.data.message ?? e.response.data);
            } else return Promise.reject(e);
          }
        } else return await this.getDataOriginal(context, subject, params, baseURI, domain);
      },
      getReleaseData: datasetDriver.releaseData,
      async releaseData(path, params, context) {
        if (env.isBackendMode) {
          let url = `backend://release-data-profile/${encodeURIComponent(path)}`;
          url += `?params=${encodeURIComponent(JSON.stringify(params || null))}`;
          return (await requests.request(url)).data;
        } else return await this.getReleaseData(path, params, context);
      }
    });
}
