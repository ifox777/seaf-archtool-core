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

import queries from '../../global/jsonata/queries.mjs';
import { buildUserMenu } from '@global/manifest/services/menu-builder.mjs';
import datasets from '../helpers/datasets.mjs';
import logger from '../utils/logger/logger.mjs';
import { isRolesMode, retrieveRolesManifest } from '../utils/roles.mjs';

const LOG_TAG =  'menu-warmup';

export default async function(app, cache) {
    logger.log('User menu cache warm up started', LOG_TAG, 'debug');
    const query = `(${queries.IDS.USER_MENU})`;
    if (!isRolesMode()) {
        logger.log(`menu-warmup - isRolemode, app.storage.hash is ${app.storage.hash}, query: ${JSON.stringify({ query })}`, LOG_TAG, 'info');
        await cache.pullFromCache(app.storage.hash, JSON.stringify({ query }), async() => {
            return await buildUserMenu(app.storage.manifest, datasets(app).jsonataDriver, logger);
        }).catch(() => {
            logger.log('User menu warm up failed', LOG_TAG, 'error');
        });
    } else {
        const roleManifest = retrieveRolesManifest();
        for(const role in roleManifest?.roles) {
            logger.log(`menu-warmup - else roles, role is ${role}`, LOG_TAG, 'info');
            await cache.pullFromCache(app.storage.hash, JSON.stringify({ query, ruleId: role }), async() => {
                logger.log(`menu-warmup - cache.pullFromCache, app.storage.hash is ${app.storage.hash}, query: ${JSON.stringify({ query, ruleId: role })}`, LOG_TAG, 'info');
                const menu =  await buildUserMenu(app.storage.manifests[role], datasets(app).jsonataDriver, logger);
                logger.log(`menu-warmup - pullFromCache, menu is ${menu}`, LOG_TAG, 'info');
                return menu;
            }).catch(() => {
                logger.log(`User menu warm up failed for role ${role}`, LOG_TAG, 'error');
            });
        }
    }
    logger.log('User menu cache warm up finished', LOG_TAG, 'debug');
}
