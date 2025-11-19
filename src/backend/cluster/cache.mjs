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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024
*/

import redis from '../drivers/redis.mjs';
import postgres from '../drivers/postgres.mjs';
import { PostgresCacheDriver } from '../drivers/postgres.mjs';
import {CLUSTER_COMMAND_REFRESH_TIMESTAMP, CLUSTER_MANIFEST, CLUSTER_MASTER_INFO, NodeStatus} from './constants.mjs';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const LOG_TAG = 'cluster-cache';
const logger = getLoggerWithTag(LOG_TAG);

const CLUSTER_MASTER_COMMAND = 'SEAF.master.command';
const CLUSTER_MASTER_COMMAND_STATE = 'SEAF.master.state';
const CLUSTER_CACHE_PREFIX = 'SEAF.cache.';

const CLUSTER_MASTER_TIMEOUT = 60000;
const MASTER_SET_CHECK = 2;
const CLEAR_CACHE_DELAY = 60000;

const datalakeCacheMode = process.env.VUE_APP_DOCHUB_DATALAKE_CACHE;
let cacheDriver = null;

export class ClusterCache {

    async updateCommandState(state) {
        try {
            await cacheDriver.set(CLUSTER_MASTER_COMMAND_STATE, state);
        } catch (error) {
            logger.error(() => `Update command state ${state} in cache failed. Error ${error}`);
        }
    }

    async getCommandState() {
        try {
            return await cacheDriver.get(CLUSTER_MASTER_COMMAND_STATE);
        } catch (error) {
            logger.warn(() => `Get command state from cache failed. Error ${error}`);
        }
        return undefined;
    }

    async setCommand(command) {
        try {
            await cacheDriver.set(CLUSTER_MASTER_COMMAND, command);
            logger.debug(() => `Set command ${command} to cache`);
            if (command === 'manifest_reload') {
                this.clearCacheAbortController?.abort();
            }
        } catch (error) {
            logger.warn(() => `Set command ${command} to cache failed. Error ${error}`);
        }
    }
    async status(nodeId) {
        try {
            let info = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO) || '{}');

            if (!info.updated || Date.now() - info.updated > CLUSTER_MASTER_TIMEOUT) {
                logger.info(() => `[myId ${nodeId}, masterId ${info.id}]: Old master died or not exist (last update timestamp ${info.updated}), now i'm a master`);
                info = {
                    id: nodeId,
                    counter: MASTER_SET_CHECK,
                    updated: Date.now()
                };
                await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
                await this.updateCommandState('Not ready');
                return {status: NodeStatus.WAIT, info: info};
            } else if (info.id === nodeId) {
                if (info.counter > 0 || !info.manifest) {
                    const newInfo = {
                        id: nodeId,
                        counter: Math.max(info.counter - 1, 0),
                        updated: Date.now()
                    };
                    await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(newInfo));
                    return {status: info.counter <= 1 ? NodeStatus.NO_MANIFEST : NodeStatus.WAIT, info: newInfo};
                } else {
                    info.updated = Date.now();
                    await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
                    const command = await cacheDriver.get(CLUSTER_MASTER_COMMAND);
                    if (command === 'manifest_reload') {
                        await cacheDriver.del(CLUSTER_MASTER_COMMAND);
                        return {status: NodeStatus.RELOAD};
                    }
                    return {status: NodeStatus.MASTER, manifest: info.manifest, info: info};
                }
            } else {
                return {status: info.manifest ? NodeStatus.SLAVE : NodeStatus.WAIT, manifest: info.manifest, info: info};
            }
        } catch (error) {
            logger.warn(() => `Status communication to cache failed. Error ${error}`);
        }
        return {status: NodeStatus.WAIT};
    }

    async statusV2(nodeId) {
        try {
            let info = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO) || '{}');

            if (!info.updated || Date.now() - info.updated > CLUSTER_MASTER_TIMEOUT) {
                logger.info(() => `[myId ${nodeId}, masterId ${info.id}]: Old master died or not exist (last update timestamp ${info.updated}), now i'm a master`);
                info = {
                    id: nodeId,
                    counter: MASTER_SET_CHECK,
                    updated: Date.now()
                };
                await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
                await this.updateCommandState('Not ready');
                return {status: NodeStatus.WAIT, info: info};
            } else if (info.id === nodeId) {
                if (info.counter > 0 || !info.endLoadTime) {
                    const newInfo = {
                        id: nodeId,
                        counter: Math.max(info.counter - 1, 0),
                        updated: Date.now()
                    };
                    await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(newInfo));
                    return {status: info.counter <= 1 ? NodeStatus.NO_MANIFEST : NodeStatus.WAIT, info: newInfo};
                } else {
                    info.updated = Date.now();
                    const refreshTimestampRaw = await cacheDriver.get(CLUSTER_COMMAND_REFRESH_TIMESTAMP);
                    const refreshTimestamp = refreshTimestampRaw && parseInt(refreshTimestampRaw);
                    if (!isNaN(refreshTimestamp) && info.endLoadTime < refreshTimestamp) {
                        logger.debug(() => `update info.endLoadTime with value ${refreshTimestamp} by value from cache (key ${CLUSTER_COMMAND_REFRESH_TIMESTAMP})`);
                        info.endLoadTime = refreshTimestamp;
                    } else if (refreshTimestampRaw) {
                        logger.debug(() => `${CLUSTER_COMMAND_REFRESH_TIMESTAMP} contains incorrect value [${refreshTimestampRaw}] (NaN or lower than info.endLoadTime [${info.endLoadTime}]), nothing to update`);
                    }
                    if (refreshTimestampRaw) {
                        await cacheDriver.del(CLUSTER_COMMAND_REFRESH_TIMESTAMP);
                    }
                    await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
                    const command = await cacheDriver.get(CLUSTER_MASTER_COMMAND);
                    if (command === 'manifest_reload') {
                        await cacheDriver.del(CLUSTER_MASTER_COMMAND);
                        return {status: NodeStatus.RELOAD};
                    }
                    return {status: NodeStatus.MASTER, manifest: info.manifest, info: info};
                }
            } else {
                return {status: info.endLoadTime ? NodeStatus.SLAVE : NodeStatus.WAIT, endLoadTime: info.endLoadTime, info: info};
            }
        } catch (error) {
            logger.warn(() => `Status communication to cache failed. Error ${error}`);
        }
        return {status: NodeStatus.WAIT};
    }

    async initializeManifest(hash, datasetHash, datasetMeta) {
        try {
            const info = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO));
            info.updated = Date.now();
            info.manifest = hash;
            info.datasetHash = datasetHash;
            await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
            await cacheDriver.set(CLUSTER_CACHE_PREFIX + hash + '.' + datasetHash, JSON.stringify(datasetMeta));
            const clearCacheTimeout = setTimeout(() => this.clearCache(info.manifest), CLEAR_CACHE_DELAY);
            this.clearCacheAbortController = new AbortController();
            this.clearCacheAbortController.signal.addEventListener('abort', () => {
                clearTimeout(clearCacheTimeout);
            });
        } catch (error) {
            logger.warn(() => `Initialize manifest from cache failed. Error ${error}`);
        }
    }

    async initializeManifestV2(endLoadTime) {
        try {
            const info = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO));
            info.endLoadTime = endLoadTime;
            await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
            this.clearCacheAbortController = new AbortController();
        } catch (error) {
            logger.warn(() => `Initialize manifest from cache failed. Error ${error}`);
        }
    }

    async getManifest(hash) {
        try {
            return JSON.parse(await cacheDriver.get(CLUSTER_MANIFEST + hash));
        } catch (error) {
            logger.warn(() => `Get manifest from cache failed. Error ${error}`);
        }
        return undefined;
    }

    async clearCache(hash) {
        logger.debug(() => `Clear cache for hash ${hash}`);
        try {
          if (cacheDriver instanceof PostgresCacheDriver) {
            await cacheDriver.retainClear(CLUSTER_MANIFEST, CLUSTER_MANIFEST + hash);
            await cacheDriver.retainClear(CLUSTER_CACHE_PREFIX, CLUSTER_CACHE_PREFIX + hash);
          } else {
            let cursor = 0;
            do {
              const scanResult = await cacheDriver.scan(cursor, '*');
              const keysToDelete = scanResult.keys.filter((key) => {
                const keyStr = key.toString();
                return keyStr.startsWith(CLUSTER_MANIFEST) && !keyStr.startsWith(CLUSTER_MANIFEST + hash)
                  || keyStr.startsWith(CLUSTER_CACHE_PREFIX) && !keyStr.startsWith(CLUSTER_CACHE_PREFIX + hash);
              });
              logger.debug(() => `Keys to delete: ${keysToDelete}`);
              if (keysToDelete.length > 0) {
                await cacheDriver.del(keysToDelete);
              }
              cursor = scanResult.cursor;
            } while (cursor !== 0);
          }
        } catch (error) {
            logger.warn(() => `Clear cache cache failed. Error ${error}`);
        }
    }

    async close() {
        if (!cacheDriver) {
            logger.debug(() => 'cacheDriver not exist. nothing to close');
        }
        try {
            switch (datalakeCacheMode) {
                case 'postgres':
                    logger.debug(() => 'close postgres connection');
                    await cacheDriver.close();
                    cacheDriver = null;
                    break;
                case 'redis':
                    logger.debug(() => 'close redis connection');
                    await cacheDriver.quit();
                    cacheDriver = null;
                    break;
                default:
                    logger.debug(() => `cache mode not postgres or redis (VUE_APP_DOCHUB_DATALAKE_CACHE = ${datalakeCacheMode}), nothing to close`);
            }
        } catch (e) {
            logger.error(() => 'error when try close cache', e);
            throw e;
        }
    }

    async init() {
      switch (datalakeCacheMode) {
        case 'postgres':
          logger.info(() => 'PostgreSQL is used as cluster cache ');
          cacheDriver = await postgres();
          break;
        default:
          logger.info(() => 'Redis is used as cluster cache ');
          cacheDriver = await redis();
          break;
      }

      if (!cacheDriver) {
          const message = 'I can not create a cluster because connecting to cache DB is impossible';
          logger.error(() => message);
          throw new Error(message);
      }
    }

    async getClusterCache() {
      if (cacheDriver)
        return cacheDriver;

      await this.init();
      return cacheDriver;
    }
}
