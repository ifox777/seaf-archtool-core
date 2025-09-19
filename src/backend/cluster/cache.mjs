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

import { logger } from '../utils/logger/index.mjs';
import redis from '../drivers/redis.mjs';
import postgres from '../drivers/postgres.mjs';
import { PostgresCacheDriver } from '../drivers/postgres.mjs';
import { CLUSTER_MANIFEST, NodeStatus } from './constants.mjs';

const LOG_TAG = 'cluster-cache';

const CLUSTER_MASTER_INFO = 'SEAF.master';
const CLUSTER_MASTER_COMMAND = 'SEAF.master.command';
const CLUSTER_MASTER_COMMAND_STATE = 'SEAF.master.state';
const CLUSTER_CACHE_PREFIX = 'SEAF.cache.';

const CLUSTER_MASTER_TIMEOUT = 60000;
const MASTER_SET_CHECK = 2;
const CLEAR_CACHE_DELAY = 60000;

let cacheDriver = null;

export class ClusterCache {

    async updateCommandState(state) {
        try {
            await cacheDriver.set(CLUSTER_MASTER_COMMAND_STATE, state);
        } catch (error) {
            logger.log(`Update command state ${state} in cache failed. Error ${error}`, LOG_TAG, 'error');
        }
    }

    async getCommandState() {
        try {
            return await cacheDriver.get(CLUSTER_MASTER_COMMAND_STATE);
        } catch (error) {
            logger.log(`Get command state from cache failed. Error ${error}`, LOG_TAG, 'warn');
        }
        return undefined;
    }

    async setCommand(command) {
        try {
            await cacheDriver.set(CLUSTER_MASTER_COMMAND, command);
        } catch (error) {
            logger.log(`Set command ${command} to cache failed. Error ${error}`, LOG_TAG, 'warn');
        }
    }

    async status(nodeId) {
        try {

            const info = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO) || '{}');

            if (!info.updated || Date.now() - info.updated > CLUSTER_MASTER_TIMEOUT) {
                await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify({
                    id: nodeId,
                    counter: MASTER_SET_CHECK,
                    updated: Date.now()
                }));
                await this.updateCommandState('Not ready');
                return {status: NodeStatus.WAIT};
            } else if (info.id === nodeId) {
                if (info.counter > 0 || !info.manifest) {
                    await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify({
                        id: nodeId,
                        counter: Math.max(info.counter - 1, 0),
                        updated: Date.now()
                    }));
                    return {status: info.counter <= 1 ? NodeStatus.NO_MANIFEST : NodeStatus.WAIT};
                } else {
                    info.updated = Date.now();
                    await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
                    const command = await cacheDriver.get(CLUSTER_MASTER_COMMAND);
                    if (command === 'manifest_reload') {
                        await cacheDriver.del(CLUSTER_MASTER_COMMAND);
                        return {status: NodeStatus.RELOAD};
                    }
                    return {status: NodeStatus.MASTER, manifest: info.manifest};
                }
            } else {
                return {status: info.manifest ? NodeStatus.SLAVE : NodeStatus.WAIT, manifest: info.manifest};
            }
        } catch (error) {
            logger.log(`Status communication to cache failed. Error ${error}`, LOG_TAG, 'warn');
        }
        return {status: NodeStatus.WAIT};
    }
    
    async initializeManifest(hash) {
        try {
            const info = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO));
            info.updated = Date.now();
            info.manifest = hash;
            await cacheDriver.set(CLUSTER_MASTER_INFO, JSON.stringify(info));
            setTimeout(() => this.clearCache(info.manifest), CLEAR_CACHE_DELAY);
        } catch (error) {
            logger.log(`Initialize manifest from cache failed. Error ${error}`, LOG_TAG, 'warn');
        }
    }

    async getManifest(hash) {
        try {
            return JSON.parse(await cacheDriver.get(CLUSTER_MANIFEST + hash));
        } catch (error) {
            logger.log(`Get manifest from cache failed. Error ${error}`, LOG_TAG, 'warn');
        }
        return undefined;
    }

    async clearCache(hash) {
        try {
          if (cacheDriver instanceof PostgresCacheDriver) {
            await cacheDriver.clearLikeAndNot(CLUSTER_MANIFEST, CLUSTER_MANIFEST + hash);
            await cacheDriver.clearLikeAndNot(CLUSTER_CACHE_PREFIX, CLUSTER_CACHE_PREFIX + hash);
          } else {
            let cursor = 0;
            do {
              const scanResult = await cacheDriver.scan(cursor, '*');
              const keysToDelete = scanResult.keys.filter((key) => {
                const keyStr = key.toString();
                return keyStr.startsWith(CLUSTER_MANIFEST) && !keyStr.startsWith(CLUSTER_MANIFEST + hash)
                  || keyStr.startsWith(CLUSTER_CACHE_PREFIX) && !keyStr.startsWith(CLUSTER_CACHE_PREFIX + hash);
              });
              if (keysToDelete.length > 0) {
                await cacheDriver.del(keysToDelete);
              }
              cursor = scanResult.cursor;
            } while (cursor !== 0);
          }
        } catch (error) {
            logger.log(`Clear cache failed. Error ${error}`, LOG_TAG, 'warn');
        }
    }

    async init() {
      switch (process.env.VUE_APP_DOCHUB_DATALAKE_CACHE) {
        case 'postgres':
          logger.info('PostgreSQL is used as cluster cache ', LOG_TAG);
          cacheDriver = await postgres();
          break;
        default:
          logger.info('Redis is used as cluster cache ', LOG_TAG);
          cacheDriver = await redis();
          break;
      }

      if (!cacheDriver) {
          const message = 'I can not create a cluster because connecting to cache DB is impossible';
          logger.error(message, LOG_TAG);
          throw new Error(message);
      }
    }

    async getClusterCache() {
      if (cacheDriver)
        return cacheDriver;

      await this.init();
      return cacheDriver;
    }

    constructor() {
    }
}
