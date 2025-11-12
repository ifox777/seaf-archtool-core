/*
  Copyright (C) 2025 Sber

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
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber

  Contributors:
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
*/

import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import objectHash from 'object-hash';

let manifestByDomain = {};
const logger = getLoggerWithTag('manifestHolder.js');

export function pushManifest(domain, manifest) {
    manifestByDomain[domain] = manifest;
}

function mergeDeep(target, sources) {
    function isObject(item) {
        return (item && typeof item === 'object' && !Array.isArray(item));
    }

    if (!sources.length) return target;
    const source = sources.shift();

    if (isObject(target) && isObject(source)) {
        for (const key in source) {
            if (isObject(source[key])) {
                if (!target[key]) Object.assign(target, { [key]: {} });
                mergeDeep(target[key], [source[key]]);
            } else {
                Object.assign(target, { [key]: source[key] });
            }
        }
    }
    return mergeDeep(target, sources);
}

export function manifestByKey(keys) {
    let manifest;
    let countMerge = 0;
    if (!keys || keys.length < 1 ) {
        keys = Object.keys(manifestByDomain);
    }

    if (keys.length === 1) {
        return manifestByDomain[keys[0]];
    }

    for (const key of keys) {
        const manifestByDomainElement = manifestByDomain[key];
        logger.debug(() => `fullObjByKey with key ${key} exist? = ${Boolean(manifestByDomainElement)}`);
        if (manifestByDomainElement) {
            if (manifest) {
                countMerge++;
                logger.debug(() => `merge ${key} into manifest, countMerge = ${countMerge}`);
                mergeDeep(manifest, [manifestByDomainElement]);
            } else {
                manifest = mergeDeep({}, [manifestByDomainElement]);
            }
        }
    }

    logger.debug(() => `countMerger after merge all manifest = ${countMerge}`);

    if (countMerge > 0) {
        let manifestHash = objectHash(manifest.manifest);
        manifest.manifestHash = manifestHash;
        manifest.hash = manifestHash;
        manifest._joinManifest = true;
        logger.debug(() => `merge ${countMerge+1} manifests by keys ${keys} new hash = ${manifestHash} and delete domain`);
        manifest.domain = `__manifest_joins_${countMerge}`;
    }
    return manifest;
}

export function checkAllKeys(keys) {
    if (!keys) {
        return [];
    }
    let knownKeys = Object.keys(manifestByDomain);
    return keys.filter(item => knownKeys.indexOf(item) === -1);
}

export function invalidateManifestHolderCache() {
    logger.debug(() => 'invalidate ManifestHolder cache');
    manifestByDomain = {};
}
