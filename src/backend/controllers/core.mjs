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
import objectHash from 'object-hash';
import {commitToBitbucket} from '../helpers/bitbucketCommit.mjs';
import {checkRepositoryAPI} from '../middlewares/checkRepositoryAPI.mjs';
import {buildUserMenu} from '@global/manifest/services/menu-builder.mjs';
import {extractUserData, generateLogoutUrl, getLogoutConfigForIssuer} from '../helpers/account.mjs';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const compressor = compression();

const LOG_TAG = 'controller-core';
const logger = getLoggerWithTag(LOG_TAG);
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

    // Динамическая конфигурация фронта
    app.get('/api/env-config', (_, res) => {
        res.json(
            {
                clickstreamReportUrl: process.env.VUE_APP_CLICKSTREAM_REPORT_URL,
                clickstreamApiKey: process.env.VUE_APP_CLICKSTREAM_API_KEY,
                roleModeEnabled: global.$roles.MODE,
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

        await jsonata.makeJSONataQueryResponse(app, query, res, request.params, request.subject, req.userProfile?.roleId);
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

        } else if (app.storage?.isCluster) {
            process.send({type: 'manifest_reload'});
            res.json({message: 'command sent'});
        } else {
            if (isRolesMode()) {
                app.storage = {...app.storage, manifests: null};
            }
            const oldHash = app.storage.hash;
            await storeManager.reloadManifest(app)
                .then((storage) => storeManager.applyManifest(app, storage))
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

        let storageManifest = app.storage.manifest;
        let key = {
            path: request.query,
            params: request.params
        };

        if (isRolesMode()) {
            const roleId = req.userProfile.roleId;
            storageManifest = app.storage.manifests[roleId];
            key = {
                path: request.query,
                params: request.params,
                roles: roleId
            };
        }

        await cache.pullFromCache(app.storage.hash, JSON.stringify(key), async() => {
            if (request.query.startsWith('/'))
                return await datasets(app, req.userProfile?.roleId).releaseData(request.query, request.params);
            else {
                let profile;
                const params = request.params;
                if (request.query.startsWith('{'))
                    profile = JSON.parse(request.query);
                else
                    profile = JSON.parse(await compressor.decodeBase64(request.query));

                const ds = datasets(app);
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
        }, res).catch(() => {
            logger.error(() => 'Error of release data');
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
        let storageManifest = app.storage.manifest;

        if (isRolesMode()) {
            key.roleId = req.userProfile.roleId;
            storageManifest = app.storage.manifests[key.roleId];
        }

        await cache.pullFromCache(app.storage.hash, JSON.stringify(key), async() => {
            const datasetDriver = datasets(app);
            return await buildUserMenu(storageManifest, datasetDriver.jsonataDriver);
        }, res).catch((err) => {
            logger.error(() => `Error while building user menu: ${err}`);
        });
    });

    // флаг меняется только с перезапуском, так что вычисляем его один раз
    const enableVersionChecker = process.env.VUE_APP_VERSION_CHECKER_ENABLE !== 'false';
    // Возвращает версии
    app.get('/core/storage/versions', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        res.status(200).json({
            metamodels: app.storage.parser.metamodels,
            archHash: app.storage.hash,
            coreVersion: process.env.npm_package_version,
            enableChecker: enableVersionChecker
        });
    });

    // Возвращает результат работы валидаторов
    app.get('/core/storage/problems/', async function(req, res) {
        if (!helpers.isServiceReady(app, res)) return;
        const start = Date.now();

        res.json(app.storage.problems || []);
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
            const start = Date.now();

            const hash = req.params.hash || '$unknown$';
            const rootPath = app.storage?.md5Map[hash]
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

                await app.storage.parser.onChange(layersToUpdate);
                jsonLog.time = Date.now() - start;
                jsonLog.message = 'On change: manifest has been changed';
                logger.info(() => JSON.stringify(jsonLog));

                app.storage.hash = objectHash(app.storage.manifest);

                res.status(201).json({message: 'Created'});
            } catch (err) {
                jsonLog.time = Date.now() - start;
                jsonLog.message = err;
                logger.error(() => JSON.stringify(jsonLog));

                res.status(err?.response?.status || 500).json(err?.message);
            }

        }
    );

    // Получаем информацию о пользователе с учетом конфигурации в .env.
    app.get('/core/user-info', (req, res) => {
        if (isRolesMode()) {
            const payload = req.userProfile.payload;
            const user = extractUserData(payload);
            res.json({ user });
        }
    });

    // Формируем logout URL для различных oidc providers.
    app.get('/core/logout-url', (req, res) => {
        if (isRolesMode()) {
            // Получаем redirect URL из query параметров.
            const postLogoutRedirectUri = req.query?.post_logout_redirect_uri;

            if (!postLogoutRedirectUri) {
                return res.status(400).json({errorMessage: 'No post_logout_redirect_uri provided'});
            }

            const payload = req.userProfile.payload;
            const iss = payload?.iss;

            // Получаем конфигурацию провайдера
            const providerConfig = getLogoutConfigForIssuer(iss);

            if (!providerConfig) {
                return res.status(500).json({errorMessage: 'Logout is currently unavailable. Please contact support.'});
            }

            // Генерируем URL-адрес выхода из системы на основе конфигурации провайдера.
            const logoutUrl = generateLogoutUrl(providerConfig, postLogoutRedirectUri);

            if (!logoutUrl) {
                return res.status(500).json({errorMessage: 'Logout URL could not be generated'});
            }

            // Везвращаем URL-адрес выхода из системы на фронтенд.
            return res.status(200).json({logoutUrl});
        }
    });
};

