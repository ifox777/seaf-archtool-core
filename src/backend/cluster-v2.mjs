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
      Vladislav Markin <markinvy@yandex.ru>, Sber

  Contributors:
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2025
*/

import './helpers/env.mjs';
import express from 'express';
import middlewareCompression from './middlewares/compression.mjs';
import controllerStatic from './controllers/static.mjs';
import controllerCore from './controllers/core.mjs';
import controllerStorage from './controllers/storage.mjs';
import controllerEntity from './controllers/entity.mjs';
import controllerGigachat from './controllers/gigachat.js';
import middlewareAccess from './middlewares/access.mjs';
import middlewareHeaders from './middlewares/headers.mjs';
import middlewareManifest from './middlewares/manifestFromCache.mjs';
import cluster from 'node:cluster';
import {Worker} from 'node:worker_threads';
// import storeManager from './storage/manager.mjs';
import { ClusterCache } from './cluster/cache.mjs';
// import storageCache from './storage/cache.mjs';
import perfRecorder from './utils/logger/perf-recorder.mjs';
import { NodeStatus } from './cluster/constants.mjs';
import {changeLoggerImpl, getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import {mainLogger} from '@back/utils/logger/constLoggers.mjs';
import { registerJsonataVersionFunction } from './helpers/jsonata/versionsFunc.mjs';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';
import {invalidateManifestHolderCache} from '@global/manifestHolder.mjs';
import controllerLogger from "@back/controllers/logger.mjs";

const CHECK_CLUSTER_STATUS_INTERVAL = 5000;

const WORKER_STATUS_MESSAGE_TYPE = 'workerStatus';
const WORKER_STATUS = {
    LOADING: 'workerLoading',
    READY: 'workerReady'
};

changeLoggerImpl(mainLogger);
const LOG_TAG = 'cluster';
const logger = getLoggerWithTag(LOG_TAG);

if (global.$logger.profileEnable) perfRecorder.start();

const nodeId = `${uuidv4().split('-')[0]}@${os.hostname()}`;

/**
 * Запускает нового воркера. workerStatusRegistry служит для отслеживания состояния запуска воркеров
 * для своевременной раздачи манифеста в ведомых подах. Если передан manifestHash, хеш будет передан в воркер
 * по окончании его запуска.
 * @param {Cluster} cluster экземпляр nodejs cluster
 * @param {Object<number, string>} workerStatusRegistry хранилище статусов воркеров
 * @param {string} [manifestHash = null] хеш манифеста для нового воркера
 */
function startWorker(cluster, workerStatusRegistry, manifestHash = null) {
    // Пришлось переопределить переменную окружения в текущем процессе. Переданные через options env игнорировались.
    // const workerNodeEnv = Object.assign({}, process.env, { 'NODE_OPTIONS' : process.env.VUE_APP_DOCHUB_CLUSTER_NODE_PARAMS_WORKER });
    process.env.NODE_OPTIONS = process.env.VUE_APP_DOCHUB_CLUSTER_NODE_PARAMS_WORKER;
    const newWorker = cluster.fork();
    workerStatusRegistry[newWorker.id] = WORKER_STATUS.LOADING;
    newWorker.on('message', (message) => {
        if (message.type === WORKER_STATUS_MESSAGE_TYPE) {
            workerStatusRegistry[newWorker.id] = message.status;
            if (manifestHash && message.status === WORKER_STATUS.READY) newWorker.send({ type: 'manifest', data: manifestHash });
        }
    });
}

async function _checkImMaster() {
    const status = await cache.statusV2(nodeId);
    const masterId = status.info?.id;
    if (masterId === nodeId) {
        logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: I'm a master node`);
    } else {
        logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: I'm NOT a master node`);
    }
}

function initControllers(app) {
    // API ядра
    controllerCore(app);

    // API сущностей
    controllerEntity(app);

    // Контроллер доступа к файлам в хранилище
    controllerStorage(app);

    // Контроллер логирования
    controllerLogger(app);

    // GigaChat
    controllerGigachat(app);

    // Статические ресурсы
    controllerStatic(app);

    registerJsonataVersionFunction();
}

function startClusterWorker(app, serverPort, cache) {
    // Актуальный манифест
    app.storage = null;
    middlewareAccess(app);
    middlewareHeaders(app);
    middlewareCompression(app);
    middlewareManifest(app, cache, 'v2');

    app.get('/health', async(req, res) => {
        const commandState = await cache?.getCommandState();
        return commandState
            ? res.status(200).json({ status: commandState })
            : res.status(503).json({ status: 'Not ready' });
    });

    // Проба readiness
    app.get('/health/readyz', (req, res) => {
        if (app.readyz) {
            return res.status(app.readyz.code).json(app.readyz.message);
        }
        return app.manifestHash == null
            ? res.status(503).json({ status: 'loading manifest' })
            : res.status(200).json({ status: 'ready' });
    });

    // Запуск сервера
    const server = app.listen(serverPort, function() {
        logger.info(() => `Cluster fork ${process.pid} running on ${serverPort}`);
    });

    server.setTimeout(500000);
}

const cache = new ClusterCache();
await cache.init();

if (cluster.isPrimary) {
    let livenessWorker;
    const clusterState = {
        state: {
            launchTimestamp: Date.now(),
            status: 'loading',
            messageCurrent: 'Cluster is loading',
            lastSuccessfulReloadTimestamp: null,
            lastReloadTimestamp: null,
            lastReloadSuccess: null
        },
        update(values = {}) {
            Object.assign(this.state, values);
            livenessWorker?.postMessage(this.state);
        }
    };

    logger.info(() => `Master node in nodeJs with pid=${process.pid} on nodeId=${nodeId} is running`);
    logger.info(() => `Primary process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`);


    const noRequestsOnLoading = (process.env.VUE_APP_DOCHUB_CLUSTER_NO_REQUESTS_ON_LOADING || 'off') === 'on';

    const livenessNodeEnv = Object.assign({}, process.env, { 'NODE_OPTIONS' : process.env.VUE_APP_DOCHUB_CLUSTER_NODE_PARAMS_LIVENESS });
    let startLivenessWorker = () => livenessWorker =
        new Worker('./src/backend/cluster/liveness.mjs', {
            env: livenessNodeEnv,
            execArgv: ['--import', './src/backend/cluster/register-hooks.mjs']
        });
    startLivenessWorker();
    clusterState.update();
    livenessWorker.on('exit', (code) => {
        logger.warn(() => `Liveness worker died with code: ${code}. Restarting...`);
        startLivenessWorker();
        clusterState.update();
    });

    let manifestEndLoadTime = null;

    const spreadManifest = function(manifestEndLoadTime) {
        for (const id in cluster.workers) {
            cluster.workers[id].send({type: 'manifest', data: manifestEndLoadTime});
        }
        logger.debug(() => 'Spreading manifest to workers');
    };

    const spreadReadyz = function(status) {
        if (!noRequestsOnLoading)
            return;

        for (const id in cluster.workers) {
            cluster.workers[id].send({type: 'readyz', data: status});
        }
        logger.debug(() => [{ title: 'Spreading readyz to workers finished', obj: status}]);
    };

    const workerStatusRegistry = {};

    const clusterForksRaw = process.env.VUE_APP_DOCHUB_CLUSTER_FORKS;
    const clusterForksNumber = parseInt(clusterForksRaw);
    if (isNaN(clusterForksNumber) || clusterForksNumber <= 0) {
        logger.warn(() => 'Cluster forks = 0, servers for receiving requests are not running! ' +
            'To start them, you need to specify a variable "VUE_APP_DOCHUB_CLUSTER_FORKS=(number)" in the environment. ' +
            `Current value ${clusterForksRaw}`);
    } else {
        logger.info(() => `Cluster forks: ${clusterForksNumber}`);
        for (let i = 0; i < clusterForksNumber; i++) {
            startWorker(cluster, workerStatusRegistry);
        }
    }

    // Пробуем перезапустить рабочие воркеры, если они отвалились.
    cluster.on('exit', (worker) => {
        logger.warn( () => `Worker ${worker.process.pid} died, restarting`);
        delete workerStatusRegistry[worker.id];
        startWorker(cluster, workerStatusRegistry, manifestEndLoadTime);
    });

    let isLoading = false;
    // Загружаем манифест в отдельном потоке
    const loadManifest = () => {
        if (isLoading) {
            logger.info(() => 'Manifest is loading');
            return;
        }

        clusterState.update({ status: 'loading', messageCurrent: 'Loading manifest' });

        const manifestLoaderNodeEnv = Object.assign({}, process.env, { 'NODE_OPTIONS' : process.env.VUE_APP_DOCHUB_CLUSTER_NODE_PARAMS_RELOAD });
        const manifestLoader = new Worker('./src/backend/cluster/manifest-loader.mjs', {
            env: manifestLoaderNodeEnv,
            execArgv: ['--import', './src/backend/cluster/register-hooks.mjs']
        });
        isLoading = true;
        cache.updateCommandState('loading manifest');
        spreadReadyz({code: 503, message: {status: 'Loading manifest'}});

        manifestLoader.once('message', (result) => {
            //TODO: тут получаем сообщение от загрузчика манифеста и тут надо его обработать, например очищать manifestHolder. но манифестов теперь много, это надо учесть
            //       пока в лоб на каждое сообщение делаю чистку всего
            logger.debug(() => [{ title: 'accept message from manifestLoader with data', obj: result }]);
            if (result?.status === 'success') {
                setTimeout(() => {
                    isLoading = false;
                    cache.updateCommandState('ready');
                }, CHECK_CLUSTER_STATUS_INTERVAL * 2);

                manifestEndLoadTime = result.endLoadTime;
                cache.initializeManifestV2(manifestEndLoadTime);
                spreadManifest(manifestEndLoadTime);
                clusterState.update({
                    status: 'ready',
                    messageCurrent: 'Manifest received from loader',
                    lastSuccessfulReloadTimestamp: Date.now(),
                    lastReloadTimestamp: Date.now(),
                    lastReloadSuccess: true
                });
                spreadReadyz();
            }
            if (result.error) {
                logger.error(() => `Error reported in manifest loader: ${result.error}`);
            }
        });
        manifestLoader.on('exit', (code) => {
            logger.info(() => `Manifest loading exited with code ${code}`);
            if (code !== 0) {
                if (manifestEndLoadTime) {
                    logger.error(() => 'Manifest reload attempt failed. Running on the old manifest.');
                    cache.updateCommandState('ready');
                    clusterState.update({
                        status: 'ready',
                        messageCurrent: 'Manifest reload failed, running on the old manifest',
                        lastReloadTimestamp: Date.now(),
                        lastReloadSuccess: false
                    });
                    spreadReadyz();
                    isLoading = false;
                } else {
                    logger.error(() => 'Manifest loading failed (manifestEndLoadTime is undefined). Exiting.');
                    process.exit(1);
                }
            }
        });
    };

    void _checkImMaster();

    setInterval(async() => {
        const status = await cache.statusV2(nodeId);
        const masterId = status.info?.id;
        switch (status.status) {
            case NodeStatus.MASTER:
                if (status.endLoadTime && status.endLoadTime !== manifestEndLoadTime) {
                    invalidateManifestHolderCache();
                }
                break;
            case NodeStatus.SLAVE:
                if (status.endLoadTime && status.endLoadTime !== manifestEndLoadTime) {
                    if (!Object.keys(workerStatusRegistry).length || Object.values(workerStatusRegistry).some((value) => value !== WORKER_STATUS.READY)) {
                        logger.info( () =>
                            `[myId ${nodeId}, masterId ${masterId}]: Slave. Not all forks started, skipping this update, and waiting for the next one`
                        );
                        break;
                    }
                    logger.info( () => `[myId ${nodeId}, masterId ${masterId}]: Slave. EndLoadTime hash updated. Sync. endLoadTime=${status.endLoadTime}`);
                    manifestEndLoadTime = status.endLoadTime;
                    invalidateManifestHolderCache();
                    if (manifestEndLoadTime) {
                        spreadManifest(manifestEndLoadTime);
                        clusterState.update({
                            status: 'ready',
                            messageCurrent: 'Manifest loaded from cache',
                            lastSuccessfulReloadTimestamp: Date.now(),
                            lastReloadTimestamp: Date.now(),
                            lastReloadSuccess: true
                        });
                    }
                }
                break;
            case NodeStatus.WAIT:
                if (nodeId === masterId) {
                    logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: Waiting for my main thread to finish working`);
                } else {
                    logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: I'm waiting for the master server to finish its work.`);
                }
                break;
            case NodeStatus.NO_MANIFEST:
                if (manifestEndLoadTime) {
                    logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: processing 'NO_MANIFEST' node status, current manifestEndLoadTime = ${manifestEndLoadTime}, initialize it`);
                    cache.initializeManifest(manifestEndLoadTime);
                    cache.updateCommandState('ready');
                } else {
                    logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: processing 'NO_MANIFEST' node status, current manifestEndLoadTime null, start load manifest`);
                    loadManifest();
                }
                break;
            case NodeStatus.RELOAD:
                logger.info(() => `[myId ${nodeId}, masterId ${masterId}]: Get node status 'RELOAD' and start reload`);
                loadManifest();
                break;
            default:
                logger.warn(() => `[myId ${nodeId}, masterId ${masterId}]: Unknown cache status: ${status.status}`);
        }
    }, CHECK_CLUSTER_STATUS_INTERVAL);

    // Обрабатываем команду на загрузку манифеста
    cluster.on('message', async(worker, message) => {
       if(message.type === 'manifest_reload') {
           const commandState = await cache.getCommandState();
           if (commandState === 'ready' || commandState === 'error') {
               clusterState.update({messageCurrent: 'Manifest reload pending'});
               await cache.setCommand('manifest_reload');
           }
       }
    });

} else {

    logger.info(() => `Worker process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`);

    const app = express();
    app.isCluster = true;
    const serverPort = process.env.VUE_APP_DOCHUB_BACKEND_PORT || 3030;
    startClusterWorker(app, serverPort, cache);
    initControllers(app);

    process.on('message', async(message) => {
        switch (message.type) {
            case 'manifest': {
                invalidateManifestHolderCache();
                app.isReady = true;
                break;
            }
            case 'readyz':
                app.readyz = message.data;
                break;
            default:
                logger.warn(() => `Unknown message type ${message.type}`);
        }
    });


    logger.info(() => `Worker ${process.pid} started`);
    process.send({ type: WORKER_STATUS_MESSAGE_TYPE, status: WORKER_STATUS.READY });
}
