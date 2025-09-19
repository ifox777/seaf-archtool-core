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
import { logger } from '../utils/logger/index.mjs';
import { parentPort } from 'node:worker_threads';
import { CLUSTER_MANIFEST } from './constants.mjs';

const LOG_TAG = 'manifest_loader';

logger.log(`Manifest loader process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`, LOG_TAG, 'info');

storeManager.reloadManifest(null).then(async(result) => {
    logger.log('Loading manifest in manifest loader is finished', LOG_TAG, 'info');
    const app = {};
    result.isCluster = true;
    await storeManager.applyManifest(app, result, true, true);
    logger.log('Manifest loader successfully applied manifest', LOG_TAG, 'verbose');
    app.storage.parser = app.storage.parser.getSourceData();
    const cacheDriver = await (new ClusterCache()).getClusterCache();
    await cacheDriver.set(CLUSTER_MANIFEST + app.storage.hash, JSON.stringify(app.storage));
    logger.log(`Manifest loader successfully set manifest to cache: ${app.storage.hash}`, LOG_TAG, 'verbose');
    parentPort.postMessage({ manifestHash: app.storage.hash });
    process.exit(0);
}).catch((error) => {
    logger.log(`Manifest loader failed to set manifest. Error ${error}`, LOG_TAG, 'error');
    parentPort.postMessage({ error });
    process.exit(2);
});
