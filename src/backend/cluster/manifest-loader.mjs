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
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
*/

import { ClusterCache } from './cache.mjs';
import storeManager from '../storage/manager.mjs';
import { parentPort } from 'node:worker_threads';
import {
    CLUSTER_MANIFEST,
    CLUSTER_MANIFEST_PARSER,
    CLUSTER_MASTER_INFO,
    DEFAULT_DOMAIN_WITHOUT_ROLE_MODEL_V2
} from './constants.mjs';
import {changeLoggerImpl, getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import {mainLogger} from '@back/utils/logger/constLoggers.mjs';
import {makeURIByBaseURI} from '@global/manifest/tools/uri.mjs';
import storageCache from '@back/storage/cache.mjs';
import {addFileProtocolIfNoProtocol} from '@back/helpers/uri.mjs';
import {validateRootManifest} from '@back/helpers/rootManifestVersionCheck.mjs';
import {ROLES_MODE_V2_ENABLED, ROLES_MODE_V2_VALUE} from '@back/helpers/env.mjs';

changeLoggerImpl(mainLogger);

const LOG_TAG = 'manifest_loader';
const logger = getLoggerWithTag(LOG_TAG);

logger.info(() => `Manifest loader process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`);

const clusterCache = new ClusterCache();

let parentFile = process.env.VUE_APP_DOCHUB_ROOT_MANIFEST;
parentFile = addFileProtocolIfNoProtocol(parentFile);
const rootDataRaw = await storageCache.request(parentFile);
const rootData = rootDataRaw.data;
validateRootManifest(rootData);


const cacheDriver = await clusterCache.getClusterCache();
throwIfDomainDuplicates(rootData);

const countImportsInRoot = rootData.imports.length;
const isV2RolesEnabled = ROLES_MODE_V2_ENABLED;
logger.info(() => `in root manifest found ${countImportsInRoot} imports and isV2RolesEnabled ${isV2RolesEnabled}`);

if (countImportsInRoot > 1) {
    if (!isV2RolesEnabled) {
        // Если ролевая модель v2 выключена, то мы можем работать только с 1 доменом доступным всем
        throw new Error('If the role model is disabled, the root manifest cannot contain more than 1 domain.' +
            `Value of VUE_APP_DOCHUB_ROLES_MODEL_V2=${ROLES_MODE_V2_VALUE}, count domains = ${countImportsInRoot}`);
    }
    for (let _import of rootData.imports) {
        try {
            await uploadImport({
                _import: _import, cacheDriver: cacheDriver
            });
            process.exitCode = 0;
        } catch (error) {
            logger.error(() => 'Manifest loader failed to set manifest.', error);
            parentPort.postMessage({status: 'error', error: error});
            process.exitCode = 2;
        }
    }
} else if (countImportsInRoot === 1) {
    const _import = rootData.imports[0];
    await uploadImport({
        _import: _import, domain: DEFAULT_DOMAIN_WITHOUT_ROLE_MODEL_V2, cacheDriver: cacheDriver
    });
}
const endLoadTime = Date.now();
logger.debug(() => `send success post message with endLoadTime ${endLoadTime}`);
parentPort.postMessage({ status: 'success', endLoadTime: endLoadTime });
await clusterCache.close();
logger.debug(() => 'Connection to cache closed after load manifest');

/**
 * Проверяем, что в манифесте нет дубликатов доменов. Если дубликаты есть, то кидаем ошибку
 */
function throwIfDomainDuplicates(rootData) {
    let sourceDomainsArray = rootData.imports.map(el => el.domain);
    const counts = {};
    for (const item of sourceDomainsArray) {
        counts[item] = (counts[item] || 0) + 1;
    }
    const duplicateOfDomain= Object.keys(counts).filter(key => counts[key] > 1);
    if (duplicateOfDomain.length > 0) {
        throw Error(`The root manifest contains a list of imports with duplicate domains (${duplicateOfDomain}). The duplicate must be removed.`);
    }
}

async function uploadImport({_import, domain = _import.domain, cacheDriver}) {
    logger.info(() => [
        `Loading manifest start with domain ${domain}`,
        {title: 'import element', obj: _import}
    ]);
    const foolRootFilePath = makeURIByBaseURI(_import.root, parentFile);
    const result = await storeManager.reloadManifest(foolRootFilePath);
    result.domain = domain;
    result.warmupNeeded = _import.warmupNeeded || false;
    logger.info(() => 'Loading manifest in manifest loader is finished');
    const currentMasterRecord = JSON.parse(await cacheDriver.get(CLUSTER_MASTER_INFO));
    const storage = await storeManager.applyManifest(result, true, true, currentMasterRecord);
    logger.debug(() => 'Manifest loader successfully applied manifest');
    const parser = storage.parser;
    delete parser.manifest;
    delete storage.parser;
    await cacheDriver.set(CLUSTER_MANIFEST_PARSER + `${domain}`, JSON.stringify(parser));
    await cacheDriver.set(CLUSTER_MANIFEST + `${domain}`, JSON.stringify(storage));
    logger.debug(() => `Manifest loader successfully set manifest to cache: ${domain}`);
}

