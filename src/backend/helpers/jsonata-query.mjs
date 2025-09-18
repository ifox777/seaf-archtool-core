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
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber

  Contributors:
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2025
*/

import datasets from '../helpers/datasets.mjs';
import cache from '../storage/cache.mjs';
import {isRolesMode} from '../utils/roles.mjs';
import storeManager from '../storage/manager.mjs';
import {logger} from '../utils/logger/index.mjs';

// Создает ответ на JSONata запрос и при необходимости кэширует ответ
// app - express app instance
// query - jsonata запрос
// [res] - http response object (опционально)
// [params] - параметры jsonata запроса (опционально)
// [subject] - request query subject (опционально)
// [ruleId] - role id текущего пользователя

const LOG_TAG = 'jsonata-query';

export async function makeJSONataQueryResponse(app, query, res, params, subject, roleId) {
  let key;
  if (isRolesMode()) {
    key = { query, params, subject, roleId };
    logger.log(`makeJSONataQueryResponse - isRolemode is true, key is ${JSON.stringify(key)}`, LOG_TAG, 'info');
  } else {
    key = { query, params, subject };
    logger.log(`makeJSONataQueryResponse - isRolemode is false, key is ${JSON.stringify(key)}`, LOG_TAG, 'info');
  }
  logger.log(`cache.pullFromCache - app.storage.hash is ${app.storage.hash}, key is ${JSON.stringify(key)}`, LOG_TAG, 'info');
  return await cache.pullFromCache(app.storage.hash, JSON.stringify(key), async () => {
    let context;
    if (isRolesMode()) {
      context = app.storage.manifests[roleId];
      storeManager.resetCustomFunctions(context);
      logger.log(`cache.pullFromCache isRoleMode() true - context is ${JSON.stringify(context)}`, LOG_TAG, 'info');
    } else {
      context = app.storage.manifest;
      logger.log(`cache.pullFromCache isRoleMode() false - context is ${JSON.stringify(context)}`, LOG_TAG, 'info');
    }
    return await datasets(app).parseSource(
      context,
      query,
      subject,
      params
    );
  }, res).catch(() => {
    
  });
}

