/*
  Copyright (C) 2025 Sber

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
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber

  Contributors:
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
*/

import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import storeManager from '@back/storage/manager.mjs';
import {checkAllKeys, manifestByKey, pushManifest} from '@back/storage/manifestHolder.mjs';
import axios from 'axios';
import {ROLES_MODE_V2_ENABLED} from '@back/helpers/env.mjs';
import {DEFAULT_DOMAIN_WITHOUT_ROLE_MODEL_V2} from '@back/cluster/constants.mjs';

const LOG_TAG = '/b/m/manifestFromCache';
const logger = getLoggerWithTag(LOG_TAG);

/**
 * Добавляем манифест в запрос.
 * Если работаем в режиме кластера, тогда:
 *  - добавляем манифест на основе полученных прав если ролевая модель включена
 *  - добавляем общий манифест если ролевая модель выключена
 * Если работаем в режиме backend, тогда добавляем манифест из app.storage
 * @param app - глобальное пространство
 * @param cache - реализация кеша
 */
export default (app, cache) => {
    async function uploadManifestFromCache(rights) {
        for (const right of rights) {
            const getManifest = await cache.getManifest(right);
            pushManifest(right, getManifest);
        }
    }

    // Если запущены в режиме кластера, то проверяем, подходит ли кеш для использования. Если нет - кидаем ошибку
    app.isCluster && throwIfCacheNotValidForUse(cache);

    /**
     * Определяем права пользователя
     * Если ролевая модель V2 выключена то возвращаем дефолтное право, иначе получаем из источника прав список
     * @returns {Promise<string[]|any>} - список прав в виде массива строк
     */
    async function getRights() {
        if (!ROLES_MODE_V2_ENABLED) {
            return [DEFAULT_DOMAIN_WITHOUT_ROLE_MODEL_V2];
        } else {
            const rightResponse =  await axios.get('http://localhost:9090/rights');
            return rightResponse.data;
        }
    }

    app.use(async(req, res, next) => {
        if (!app.isCluster) {
            req.storage = app.storage;
        } else {
            const rights = await getRights();
            logger.debug(() => `rightResponse = ${rights}`);
            if (!Array.isArray(rights) || rights.length === 0) {
                logger.debug(() => `no manifest for rights ${rights}`);
                res.status(400).json({error: 'no manifest for user rights'});
            }
            const notExistRights = checkAllKeys(rights);
            await uploadManifestFromCache(notExistRights);
            let manifest = manifestByKey(rights);
            if (!manifest) {
                logger.debug(() => `no manifest for rights ${rights}`);
                res.status(400).json({error: `no manifest for rights ${rights}`});
            } else {
                req.storage = await storeManager.applyManifest(manifest, true, false);
                delete req.storage.parser;
                logger.debug(() => `apply manifest by hash ${manifest.hash}`);
            }
        }
        if (req.storage) {
            next();
        }
    });

    /**
     * Для работы этого фильтра нужен кеш, в котором есть функция getManifest
     * Если ее нет, то использовать такой кеш не получится
     * @param cache
     * @returns {boolean}
     */
    function throwIfCacheNotValidForUse(cache) {
        if (!cache || !cache.getManifest || typeof cache.getManifest !== 'function') {
            throw Error('It\'s impossible to use the passed cache for middleware operation; the required getManifest function is missing. The cache implementation must be modified or it must not be passed.');
        }
    }
};
