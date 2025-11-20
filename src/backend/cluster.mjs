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
import cluster from 'node:cluster';
import {Worker} from 'node:worker_threads';
import storeManager from './storage/manager.mjs';
import { ClusterCache } from './cluster/cache.mjs';
import storageCache from './storage/cache.mjs';
import perfRecorder from './utils/logger/perf-recorder.mjs';
import { CLUSTER_MANIFEST, NodeStatus } from './cluster/constants.mjs';
import {changeLoggerImpl, getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import {mainLogger} from '@back/utils/logger/constLoggers.mjs';
import { registerJsonataVersionFunction } from './helpers/jsonata/versionsFunc.mjs';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';
import getInfoResponse from './utils/getInfoResponse.mjs';

const CHECK_CLUSTER_STATUS_INTERVAL = 5000;

const MESSAGE_TYPES = {
    WORKER_STATUS: 'worker_status',
    MANIFEST: 'manifest',
    MANIFEST_RELOAD: 'manifest_reload',
    MANIFEST_UPDATE: 'manifest_update',
    PRIMARY_ID: 'primary_id',
    READYZ: 'readyz'
};

const WORKER_STATUS = {
    LOADING: 'workerLoading',
    READY: 'workerReady'
};

changeLoggerImpl(mainLogger);
const LOG_TAG = 'cluster';
const logger = getLoggerWithTag(LOG_TAG);

if (global.$logger.profileEnable) perfRecorder.start();

const processId = `${uuidv4().split('-')[0]}@${os.hostname()}`;
let primaryProcessId;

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
        if (message.type === MESSAGE_TYPES.WORKER_STATUS) {
            workerStatusRegistry[newWorker.id] = message.data;
            if (message.data === WORKER_STATUS.READY) {
                newWorker.send({ type: MESSAGE_TYPES.PRIMARY_ID, data: processId });
                if (manifestHash) {
                    newWorker.send({ type: MESSAGE_TYPES.MANIFEST, data: manifestHash });
                }
            }
        }
    });
}

async function _checkImMaster() {
    const status = await cache.status(processId);
    const masterId = status.info?.id;
    if (masterId === processId) {
        logger.info(() => `[myId ${processId}, masterId ${masterId}]: I'm a master node`);
    } else {
        logger.info(() => `[myId ${processId}, masterId ${masterId}]: I'm NOT a master node`);
    }
}

async function applyManifest(app, manifest) {
    if (manifest === null)
        return;

    await storageCache.clearMemoryCache();

    app.storage = await storeManager.applyManifest(manifest, true, false);

    // API ядра
    controllerCore(app);

    // API сущностей
    controllerEntity(app);

    // Контроллер доступа к файлам в хранилище
    controllerStorage(app);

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

    app.get('/health', async(req, res) => {
        const commandState = await cache?.getCommandState();
        return commandState
            ? res.status(200).json({ status: commandState })
            : res.status(503).json({ status: 'Not ready' });
    });
    
    app.get('/health/info', async(req, res) => {
        if (!primaryProcessId) return res.status(503).json({ message: 'No info, did not receive primary process id yet.' });
        const primaryState = await cache?.getInfoProbeState(primaryProcessId);
        if (!primaryState) return res.status(503).json({ message: 'Cannot read pod state info from cache.' });
        const output = {
            self: getInfoResponse(primaryState)
        };
        const status = await cache.status(processId);
        const masterId = status.info?.id;
        if (primaryProcessId !== masterId) {
            const masterState = await cache?.getInfoProbeState(masterId);
            if (!masterState) return res.status(503).json({ message: 'Cannot read master state info from cache.' });
            output.master = getInfoResponse(masterState);
        } else {
            output.master = output.self;
        }
        return res.status(200).json(output);
    });

    // Проба readiness
    app.get('/health/readyz', (req, res) => {
        if (app.readyz) {
            return res.status(app.readyz.code).json(app.readyz.message);
        }
        return app.storage == null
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
    primaryProcessId = processId;
    let livenessWorker;
    const clusterState = {
        state: {
            primaryProcessId,
            launchTimestamp: Date.now(),
            status: 'loading',
            messageCurrent: 'Cluster is loading',
            lastSuccessfulReloadTimestamp: null,
            lastReloadTimestamp: null,
            lastReloadSuccess: null
        },
        update(values = {}) {
            Object.assign(this.state, values);
            livenessWorker?.postMessage(this.state.status);
            cache.setInfoProbeState(this.state, primaryProcessId);
        }
    };

    logger.info(() => `Master node in nodeJs with pid=${process.pid} on processId=${processId} is running`);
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

    let manifestHash = null;

    const spreadManifest = function() {
        for (const id in cluster.workers) {
            cluster.workers[id].send({type: MESSAGE_TYPES.MANIFEST, data: manifestHash});
        }
        logger.debug(() => 'Spreading manifest to workers');
    };

    const updateManifest = function(hash = manifestHash, workerIdToExclude) {
        for (const id in cluster.workers) {
            if(`${id}` !== `${workerIdToExclude}`) {
                cluster.workers[id].send({type: MESSAGE_TYPES.MANIFEST_UPDATE, data: hash});
            } 
        }
        logger.debug(() => 'Spreading updated manifest to workers');
    };

    const spreadReadyz = function(status) {
        if (!noRequestsOnLoading)
            return;

        for (const id in cluster.workers) {
            cluster.workers[id].send({type: MESSAGE_TYPES.READYZ, data: status});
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
        startWorker(cluster, workerStatusRegistry, manifestHash);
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
            logger.debug(() => [{title: 'accept message from manifestLoader with data', obj: { datasetHash: result.datasetHash, manifestHash: result.manifestHash }}]);
            if (result?.manifestHash) {
                setTimeout(() => {
                    isLoading = false;
                    cache.updateCommandState('ready');
                }, CHECK_CLUSTER_STATUS_INTERVAL * 2);

                const manifestChanged = result.manifestHash !== manifestHash;
                const messageCurrent =
                    !manifestHash ?
                        'Master, initial loading, manifest received from loader' :
                        manifestChanged ?
                            'Master, reload, new manifest received from loader' :
                            'Master, reload, no changes in manifest were detected';
                manifestHash = result.manifestHash;
                const datasetHash = result.datasetHash;
                const datasetMeta = result.datasetMeta;
                cache.initializeManifest(manifestHash, datasetHash, datasetMeta);
                spreadManifest();
                const timestamp = Date.now();
                const newState = {
                    status: 'ready',
                    messageCurrent: messageCurrent,
                    lastSuccessfulReloadTimestamp: timestamp,
                    lastReloadTimestamp: timestamp,
                    lastReloadSuccess: true
                };
                if (manifestChanged) {
                    newState.lastHashChange = timestamp;
                }
                clusterState.update(newState);
                spreadReadyz();
            }
            if (result.error) {
                logger.error(() => `Error reported in manifest loader: ${result.error}`);
            }
        });
        manifestLoader.on('exit', (code) => {
            logger.info(() => `Manifest loading exited with code ${code}`);
            if (code !== 0) {
                if (manifestHash) {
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
                    logger.error(() => 'Manifest loading failed (manifestHash is undefined). Exiting.');
                    process.exit(1);
                }
            }
        });
    };

    void _checkImMaster();

    setInterval(async() => {
        const status = await cache.status(processId);
        const masterId = status.info?.id;
        switch (status.status) {
            case NodeStatus.MASTER:
                // nothing to do
                break;
            case NodeStatus.SLAVE:
                if (status.manifest && status.manifest !== manifestHash) {
                    if (!Object.keys(workerStatusRegistry).length || Object.values(workerStatusRegistry).some((value) => value !== WORKER_STATUS.READY)) {
                        logger.info( () =>
                            `[myId ${processId}, masterId ${masterId}]: Slave. Not all forks started, skipping this update, and waiting for the next one`
                        );
                        break;
                    }
                    logger.info( () => `[myId ${processId}, masterId ${masterId}]: Slave. Manifest hash updated. Sync. Hash=${status.manifest}`);
                    manifestHash = status.manifest; 
                    if (manifestHash) {
                        spreadManifest();
                        const timestamp = Date.now();
                        clusterState.update({
                            status: 'ready',
                            messageCurrent: 'Slave, manifest loaded from cache',
                            lastSuccessfulReloadTimestamp: timestamp,
                            lastReloadTimestamp: timestamp,
                            lastHashChange: timestamp,
                            lastReloadSuccess: true
                        });
                    }
                }
                break;
            case NodeStatus.WAIT:
                if (processId === masterId) {
                    logger.info(() => `[myId ${processId}, masterId ${masterId}]: Waiting for my main thread to finish working`);
                } else {
                    logger.info(() => `[myId ${processId}, masterId ${masterId}]: I'm waiting for the master server to finish its work.`);
                }
                break;
            case NodeStatus.NO_MANIFEST:
                if (manifestHash) {
                    logger.info(() => `[myId ${processId}, masterId ${masterId}]: processing 'NO_MANIFEST' node status, current manifestHash = ${manifestHash}, initialize it`);
                    cache.initializeManifest(manifestHash);
                    cache.updateCommandState('ready');
                } else {
                    logger.info(() => `[myId ${processId}, masterId ${masterId}]: processing 'NO_MANIFEST' node status, current manifestHash null, start load manifest`);
                    loadManifest();
                }
                break;
            case NodeStatus.RELOAD:
                logger.info(() => `[myId ${processId}, masterId ${masterId}]: Get node status 'RELOAD' and start reload`);
                loadManifest();
                break;
            default:
                logger.warn(() => `[myId ${processId}, masterId ${masterId}]: Unknown cache status: ${status.status}`);
        }
    }, CHECK_CLUSTER_STATUS_INTERVAL);

    // Обрабатываем команду на загрузку манифеста
    cluster.on('message', async(worker, message) => {
       if(message.type === MESSAGE_TYPES.MANIFEST_RELOAD) {
           const commandState = await cache.getCommandState();
           if (commandState === 'ready' || commandState === 'error') {
               await cache.setCommand('manifest_reload');
               clusterState.update({messageCurrent: `${MESSAGE_TYPES.MANIFEST_RELOAD} command received and set to cache at ${new Date().toISOString()}`});
           }
       } else if (message.type === 'fork_manifest_updated') {
            logger.info(() => `Master node received information about the hash change in worker ${worker.process.pid} to ${message.hash}.`);
            if(manifestHash !== message.hash) {
                cache.clearCacheAbortController?.abort();
                await cache.initializeManifest(message.hash);
                logger.info(() => `Master node switched the hash pointer from ${manifestHash} to ${message.hash}. Send the update message to workers.`);
                manifestHash = message.hash;
                updateManifest(message.hash,  worker.id);
                clusterState.update({messageCurrent: 'Manifest updated due to a change in a fork', lastHashChange: Date.now()});
            } else {
                logger.info(() => 'Master node has the same hash, nothing to do.');
            }
       }
    });

} else {

    logger.info(() => `Worker process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`);

    const app = express();
    const serverPort = process.env.VUE_APP_DOCHUB_BACKEND_PORT || 3030;

    startClusterWorker(app, serverPort, cache);

    let isHashTracked = true;
    const handleManifestHashChange = async(oldHash, newHash) => {
        logger.info(() => `Worker ${process.pid} fixed the hash change: ${oldHash} -> ${newHash}`);

        const jsonStorage = JSON.stringify({...app.storage, manifest: null});
        const cacheDriver = await cache.getClusterCache();
        const cacheId = CLUSTER_MANIFEST + newHash;
        await cacheDriver.set(cacheId, jsonStorage);
        
        logger.info(() => `Worker ${process.pid} created cache: ${cacheId}`);

        process.send({ type: 'fork_manifest_updated', hash: newHash });
    };

    const wrapStorageInManifestHashWatcher = (storage) => {
        return new Proxy(storage, { 												
            async set(target, prop, val, receiver) {
                const currentValue = target[prop];
                const result = Reflect.set(target, prop, val, receiver); 
                if(prop === 'hash' && isHashTracked && currentValue && currentValue !== val) {
                    await handleManifestHashChange(currentValue, val);
                }
                return result; 
            }
        });
    };

    process.on('message', async(message) => {
        switch (message.type) {
            case MESSAGE_TYPES.PRIMARY_ID: {
                primaryProcessId = message.data;
                break;
            }
            case MESSAGE_TYPES.MANIFEST: {
                const manifest = await cache.getManifest(message.data);
                manifest.manifest = manifest.parser.manifest;

                applyManifest(app, manifest).then(() => {
                    logger.debug(() => `Manifest hash ${message.data}; applied in cluster fork ${process.pid}`);
                    app.storage = wrapStorageInManifestHashWatcher(app.storage);
                });
                break;
            }
            case MESSAGE_TYPES.MANIFEST_UPDATE: {
                const currentHash = app?.storage?.hash;
                logger.info(() => `Worker ${process.pid} process received a message from master about the manifest change to ${message.data}`);

                if(currentHash !== message.data) {
                    isHashTracked = false;
                    const manifest = await cache.getManifest(message.data);
                    manifest.manifest = manifest.parser.manifest;
                    const parser = app.storage.parser;
                    parser.updateSourceData({...manifest.parser, manifest: manifest.manifest});
                    Object.assign(app.storage, manifest, { parser });
                    isHashTracked = true;
                    logger.info(() => `Worker ${process.pid} has successfully updated the manifest: ${currentHash} -> ${message.data}`);
                } else {
                    logger.info(() => `Worker ${process.pid} has a actual manifest.`);
                }
                break;
            }
            case MESSAGE_TYPES.READYZ:
                app.readyz = message.data;
                break;
            default:
                logger.warn(() => `Unknown message type ${message.type}`);
        }
    });


    logger.info(() => `Worker ${process.pid} started`);
    process.send({ type: MESSAGE_TYPES.WORKER_STATUS, data: WORKER_STATUS.READY });
}
