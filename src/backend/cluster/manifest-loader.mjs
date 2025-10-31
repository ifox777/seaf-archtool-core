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
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024, 2025
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
*/

import { ClusterCache } from './cache.mjs';
import storeManager from '../storage/manager.mjs';
import { parentPort } from 'node:worker_threads';
import { CLUSTER_MANIFEST, CLUSTER_MASTER_INFO } from './constants.mjs';
import {changeLoggerImpl, getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import {mainLogger} from '@back/utils/logger/constLoggers.mjs';

changeLoggerImpl(mainLogger);

const LOG_TAG = 'manifest_loader';
const logger = getLoggerWithTag(LOG_TAG);

logger.info(() => `Manifest loader process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`);

storeManager.reloadManifest(null).then(async(result) => {
    logger.info(() => 'Loading manifest in manifest loader is finished');
    const app = {};
    result.isCluster = true;
    const clusterCache = new ClusterCache();
    const cacheDriver = await clusterCache.getClusterCache();
    const currentMasterRecord = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO));
    await storeManager.applyManifest(app, result, true, true, currentMasterRecord);
    logger.debug(() => 'Manifest loader successfully applied manifest');
    app.storage.parser = app.storage.parser.getSourceData();
    await cacheDriver.set(CLUSTER_MANIFEST + app.storage.hash, JSON.stringify(app.storage));
    logger.debug(() => `Manifest loader successfully set manifest to cache: ${app.storage.hash}`);
    logger.debug(() => `send post message with hash ${app.storage.hash}`);
    parentPort.postMessage({ manifestHash: app.storage.hash, datasetHash: app.storage.datasetHash, datasetMeta: app.storage.datasetMeta });
    await clusterCache.close();
    logger.debug(() => 'Connection to cache closed after load manifest');
    process.exitCode = 0;
}).catch((error) => {
    logger.error(() => 'Manifest loader failed to set manifest.', error);
    parentPort.postMessage({ error });
    process.exitCode = 2;
});
