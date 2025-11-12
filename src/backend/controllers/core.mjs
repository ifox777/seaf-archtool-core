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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
	  R.Piontik <r.piontik@mail.ru> - 2024
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2025
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber - 2024, 2025
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
*/

import datasets from '../helpers/datasets.mjs';
import jsonata from '../helpers/jsonata.mjs';
import storeManager from '../storage/manager.mjs';
import cache from '../storage/cache.mjs';
import queries from '../../global/jsonata/queries.mjs';
import helpers from './helpers.mjs';
import compression from '../../global/compress/compress.mjs';
import {isRolesMode} from '../utils/roles.mjs';
import {prepareRequestBody} from '../middlewares/prepareRequestBody.mjs';
import {commitToBitbucket} from '../helpers/bitbucketCommit.mjs';
import {checkRepositoryAPI} from '../middlewares/checkRepositoryAPI.mjs';
import {buildUserMenu} from '@global/manifest/services/menu-builder.mjs';
import {extractUserData} from '../helpers/account.mjs';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import {getCachePrefixWithDomain} from '@back/helpers/cachePrefixByDomain.mjs';
import {
    CLUSTER_COMMAND_REFRESH_TIMESTAMP,
    CLUSTER_MANIFEST,
    CLUSTER_MANIFEST_PARSER
} from '@back/cluster/constants.mjs';
import {Parser} from '@global/manifest/parser3/index.mjs';
import objectHash from 'object-hash';
import {findAnyY, ROLES_MODE_V2_VALUE} from '@back/helpers/env.mjs';

const compressor = compression();

const LOG_TAG = 'controller-core';
const logger = getLoggerWithTag(LOG_TAG);

async function restoreParser(storage) {
    if (storage.parser) {
        logger.debug(() => 'when restore parser for request, use existing parser in storage, not really restore');
        return storage.parser;
    }
    const domain = storage.domain;
    logger.debug(() => `restore parser for domain ${domain} from cache`);
    const parserFromCache = await cache.get(CLUSTER_MANIFEST_PARSER + `${domain}`);
    const parser = Parser.fromExistData(storage.manifest, JSON.parse(parserFromCache));
    parser.cache = cache;
    return parser;
}

export default (app) => {

    // Парсит переданные во внутреннем формате данные
    function parseRequest(req) {
        return {
            query: req.params.query,
            params: req.query?.params ? JSON.parse(req.query?.params) : undefined,
            subject: req.query?.subject ? JSON.parse(req.query?.subject) : undefined,
            baseURI: req.query?.baseuri
        };
    }

    // Получаем тайтл из переменной окружения
    app.get('/api/title', (_, res) => {
        res.json({title: process.env.VUE_APP_DOCHUB_TITLE || 'SEAF'});
    });

    const anyRoleModeEnabledFlag = findAnyY([
        global.$roles.MODE,
        ROLES_MODE_V2_VALUE
    ]);

    // Динамическая конфигурация фронта
    app.get('/api/env-config', (_, res) => {
        res.json(
            {
                clickstreamReportUrl: process.env.VUE_APP_CLICKSTREAM_REPORT_URL,
                clickstreamApiKey: process.env.VUE_APP_CLICKSTREAM_API_KEY,
                roleModeEnabled: anyRoleModeEnabledFlag,
                authorityServer: process.env.VUE_APP_DOCHUB_AUTHORITY_SERVER,
                authorityClientId: process.env.VUE_APP_DOCHUB_AUTHORITY_CLIENT_ID,
                authorityScope: process.env.VUE_APP_DOCHUB_AUTHORITY_SCOPE
            }
        );
    });

    // Выполняет произвольные запросы 
    app.get('/core/storage/jsonata/:query', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        const start = Date.now();
        const request = parseRequest(req);
        const query = (request.query.length === 36) && queries.QUERIES[request.query]
            ? `(${queries.makeQuery(queries.QUERIES[request.query], request.params)})`
            : request.query;

        await jsonata.makeJSONataQueryResponse(req.storage, query, res, request.params, request.subject, req.userProfile?.roleId);
        const end = Date.now();
        logger.info(() => JSON.stringify({
            userName: req.userProfile?.userName,
            time: end - start,
            originalUrl: req.originalUrl
        }));
    });

    // Запрос на обновление манифеста
    app.put('/core/storage/reload', async function(req, res) {
        const start = Date.now();
        const reloadSecret = req.query.secret;
        if (reloadSecret !== process.env.VUE_APP_DOCHUB_RELOAD_SECRET) {
            res.status(403).json({
                error: `Error reload secret is not valid [${reloadSecret}]`
            });

        } else if (app.isCluster) {
            process.send({type: 'manifest_reload'});
            res.json({message: 'command sent'});
        } else {
            if (isRolesMode()) {
                app.storage = {...app.storage, manifests: null};
            }
            const oldHash = req.storage.hash;
            await storeManager.reloadManifest()
                .then((storage) => {
                    // TODO: тут скорее всего не надо ничего сохранять, возможно чистить кеш
                    app.storage = storeManager.applyManifest(storage);
                })
                .then(() => cache.clearCache(oldHash))
                .then(() => res.json({message: 'success'}));

            const end = Date.now();
            logger.info(() => JSON.stringify({
                userName: req.userProfile?.userName,
                time: end - start,
                originalUrl: req.route.path
            }));
        }
    });

    // Выполняет произвольные запросы 
    app.get('/core/storage/release-data-profile/:query', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        const start = Date.now();

        const request = parseRequest(req);

        let storageManifest = req.storage.manifest;
        let key = {
            path: request.query,
            params: request.params
        };

        if (isRolesMode()) {
            const roleId = req.userProfile.roleId;
            storageManifest = req.storage.manifests[roleId];
            key = {
                path: request.query,
                params: request.params,
                roles: roleId
            };
        }

        const cachePrefix = getCachePrefixWithDomain(req.storage);
        await cache.pullFromDataCache(cachePrefix, JSON.stringify(key), async() => {
            if (request.query.startsWith('/'))
                return await datasets(req.storage, req.userProfile?.roleId).releaseData(request.query, request.params);
            else {
                let profile;
                const params = request.params;
                if (request.query.startsWith('{'))
                    profile = JSON.parse(request.query);
                else
                    profile = JSON.parse(await compressor.decodeBase64(request.query));

                const ds = datasets(req.storage);
                if (profile.$base) {
                    const path = ds.pathResolver(profile.$base);
                    if (!path) {
                        res.status(400).json({
                            error: `Error $base location [${profile.$base}]`
                        });
                        return;
                    }
                    return await ds.getData(path.context, profile, params, path.baseURI);
                }
                if (profile.separateDatasets && typeof profile.origin === 'object') {
                    const origin = await Promise.all(Object.keys(profile.origin).map(async(id) => {
                        return {[id]: await ds.releaseData(`/datasets/${id}`)};
                    }));
                    return await ds.getData(origin, {source: profile.source}, params);
                }
                return await ds.getData(storageManifest, profile, params);
            }
        }, res).catch((e) => {
            logger.error(() => 'Error of release data', e);
        });
        const end = Date.now();
        logger.info(() => JSON.stringify({
            userName: req.userProfile?.userName,
            time: end - start,
            originalUrl: req.originalUrl
        }));
    });

    // Возвращает главное меню
    app.get('/core/storage/user-menu', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        let key = {query: `(${queries.IDS.USER_MENU})`};
        let storageManifest = req.storage.manifest;
        const cachePrefix = getCachePrefixWithDomain(req.storage);
        if (isRolesMode()) {
            key.roleId = req.userProfile.roleId;
            storageManifest = req.storage.manifests[key.roleId];
        }

        await cache.pullFromDataCache(cachePrefix, JSON.stringify(key), async() => {
            const datasetDriver = datasets(req.storage);
            return await buildUserMenu(storageManifest, datasetDriver.jsonataDriver);
        }, res).catch((err) => {
            logger.error(() => `Error while building user menu: ${err}`, err);
        });
    });

    // флаг меняется только с перезапуском, так что вычисляем его один раз
    const enableVersionChecker = process.env.VUE_APP_VERSION_CHECKER_ENABLE !== 'false';
    // Возвращает версии
    app.get('/core/storage/versions', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        res.status(200).json({
            archHash: req.storage.hash,
            coreVersion: process.env.npm_package_version,
            enableChecker: enableVersionChecker
        });
    });

    // Возвращает результат работы валидаторов
    app.get('/core/storage/problems/', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        const start = Date.now();

        res.json(req.storage.problems || []);
        const end = Date.now();
        logger.info(() => JSON.stringify({
            userName: req.userProfile?.userName,
            time: end - start,
            originalUrl: req.originalUrl
        }));
    });

    // Создает коммит в репозитории
    app.post(
        '/core/storage/put-content/:hash',
        checkRepositoryAPI,
        prepareRequestBody,
        async function requestBitbucket(req, res) {
            if (req.storage._joinManifest) {
                res.status(400).json({
                    message: 'Сохранение данных не доступно если у пользователя есть права на несколько организаций'
                });
                return;
            }
            const start = Date.now();

            const hash = req.params.hash || '$unknown$';
            let storage = req.storage;
            const rootPath = storage?.md5Map[hash]
                .split('@')[1]
                .split('/')
                .slice(0, -1)
                .join('/');

            const basePath = Boolean(rootPath) && rootPath !== '/'
                ? `${rootPath}/`
                : '';

            const {content} = req.body;

            const layersToUpdate = [];
            const uriStart = process.env.VUE_APP_DOCHUB_ROOT_MANIFEST.split('@')[0];

            const updatedContent = {};
            for (let url in content) {
                const path = `${basePath}${url}`;
                layersToUpdate.push(`${uriStart}@${path}`);
                updatedContent[path] = content[url];
            }

            const jsonLog = {
                userName: req.userProfile?.userName,
                originalUrl: req.originalUrl
            };     

            try {
                await commitToBitbucket(updatedContent);
                jsonLog.time = Date.now() - start;
                jsonLog.message = 'On change: bitbucket repository has been updated';
                logger.info(() => JSON.stringify(jsonLog));
                const parser = await restoreParser(storage);
                await parser.onChange(layersToUpdate);
                const newHash = objectHash(parser.manifest);
                if (app.isCluster) {
                    storage.hash = newHash;
                    storage.manifestHash = newHash;
                    storage.parser = null;
                    await cache.set(CLUSTER_MANIFEST_PARSER + `${parser.manifest.domain}`, JSON.stringify(parser));
                    await cache.set(CLUSTER_MANIFEST + `${parser.manifest.domain}`, JSON.stringify(storage));
                    await cache.set(CLUSTER_COMMAND_REFRESH_TIMESTAMP, Date.now());
                } else {
                    storage.hash = newHash;
                    storage.manifestHash = newHash;
                    app.storage.hash = app.storage.manifestHash;
                }
                jsonLog.time = Date.now() - start;
                jsonLog.message = 'On change: manifest has been changed';
                logger.info(() => JSON.stringify(jsonLog));


                res.status(201).json({message: 'Created'});
            } catch (err) {
                jsonLog.time = Date.now() - start;
                jsonLog.message = err;
                logger.error(() => JSON.stringify(jsonLog), err);

                res.status(err?.response?.status || 500).json(err?.message);
            }

        }
    );

    // Получаем информацию о пользователе с учетом конфигурации в .env.
    app.get('/core/user-info', (req, res) => {
        const roleMode = isRolesMode();
        logger.debug(() => `/core/user-info request, roleMode = ${JSON.stringify(roleMode)}`);
        if (roleMode) {
            const payload = req.userProfile.payload;
            if (!payload || Object.keys(payload).length === 0) {
                logger.debug(() => '/core/user-info request roleMode if');
                res.json();
            } else {
                logger.debug(() => '/core/user-info request roleMode else');
                const user = extractUserData(payload);
                res.json({user});
            }
        } else {
            logger.debug(() => '/core/user-info request not roleMode');
            res.status(200).json();
        }
    });
};

