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
*/

import datasets from '../helpers/datasets.mjs';
import recalculateDatasets from '@back/helpers/recalculate-datasets.mjs';
import {isRolesMode} from '@back/utils/roles.mjs';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import md5 from 'md5';

const LOG_TAG = 'datasets-warmup';
const UPDATER_PREFIX = 'tmp-dataset-updater-prefix';
const logger = getLoggerWithTag(LOG_TAG);

export default async function(app, cache, isCluster, oldMasterRecord) {
    logger.info(() => 'Datasets cache warm up started');
    let oldManifestHash = oldMasterRecord?.manifest;
    let oldDatasetHash = oldMasterRecord?.datasetHash;
    let oldChecksums;
    if (oldDatasetHash) oldChecksums = await cache.pullFromDataCache(oldManifestHash, oldDatasetHash);

    async function copyDatasetFromOldCache(key) {
        const cacheKey = `{"path":"/datasets/${key}"}`;
        await cache.updateInDataCache(UPDATER_PREFIX, cacheKey, async() => {
            await cache.pullFromDataCache(oldManifestHash, cacheKey);
        }).then(() => {
            logger.debug(() => `Копирование датасета ${key} из старого кеша завершено`);
        });
    }

    const datasetUpdater = datasets(app, null, UPDATER_PREFIX);
    const { problems, checksums } = await recalculateDatasets(
        isRolesMode() ? app.storage.manifests.origin : app.storage.manifest,
        datasetUpdater,
        oldChecksums,
        copyDatasetFromOldCache
    );

    const datasetHash = md5(JSON.stringify(checksums));
    app.storage.hash = md5(app.storage.manifestHash + datasetHash);
    
    if (!isCluster || oldManifestHash !== app.storage.hash) {
        oldManifestHash && logger.debug(() => 'Зафиксировано изменение в манифесте или датасетах.');
        const promises = [];
        for (const key of Object.keys(checksums)) {
            const cacheKey = `{"path":"/datasets/${key}"}`;
            promises.push(cache.moveInDataCache(UPDATER_PREFIX, cacheKey, app.storage.hash, cacheKey));
        }
        Promise.allSettled(promises).then(() => {
            cache.clearCache(UPDATER_PREFIX);
        });
        cache.updateInDataCache(app.storage.hash, datasetHash, () => checksums);
    } else {
        logger.debug(() => 'Не зафиксировано изменений в манифесте или датасетах.');
    }

    if (problems.items.length > 0) app.storage.problems.push(problems);

    logger.info(() => 'Datasets cache warm up finished');
    
    return { checksums, datasetHash };
}
