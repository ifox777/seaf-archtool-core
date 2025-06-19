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
import {DEFAULT_ROLE, isRolesMode} from '../utils/rules.mjs';
import storeManager from '../storage/manager.mjs';

// Создает ответ на JSONata запрос и при необходимости кэширует ответ
// app - express app instance
// query - jsonata запрос
// [res] - http response object
// [params] - request query params
// [subject] - request query subject
// [ruleId] - current rule id
export async function makeJSONataQueryResponse(app, query, res, params, subject, ruleId) {
  let key;
  if (isRolesMode()) {
    key = { query, params, subject, ruleId };
  } else {
    key = { query, params, subject };
  }
  return await cache.pullFromCache(app.storage.hash, JSON.stringify(key), async () => {
    let context;
    if (isRolesMode()) {
      context = ruleId === '' ? app.storage.manifests[DEFAULT_ROLE] : app.storage.manifests[ruleId];
      storeManager.resetCustomFunctions(context);
    } else {
      context = app.storage.manifest;
    }
    return await datasets(app).parseSource(
      context,
      query,
      subject,
      params
    );
  }, res).catch(() => {
    return;
  });
}

