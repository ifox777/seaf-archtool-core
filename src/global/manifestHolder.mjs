import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import objectHash from "object-hash";

let manifestByDomain = {};
const logger = getLoggerWithTag('manifestHolder.js');

export function pushManifest(domain, manifest) {
    // logger.debug(() => [
    //     `push manifest with domain ${domain}`,
    //     {title: 'manifest', obj: manifest}
    // ]);
    manifestByDomain[domain] = manifest;
}

export function getManifest(domain) {
    return manifestByDomain[domain];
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
    if (!keys || keys.length < 1 ) {
        for (const key in manifestByDomain) {
            const manifestByDomainElement = manifestByDomain[key]?.manifest;
            if (manifest) {
                mergeDeep(manifest, [manifestByDomainElement]);
            } else {
                manifest = manifestByDomainElement;
            }
        }
    } else {
        for (const key of keys) {
            const manifestByDomainElement = manifestByDomain[key]?.manifest;
            if (manifestByDomainElement) {
                if (manifest) {
                    mergeDeep(manifest, [manifestByDomainElement]);
                } else {
                    manifest = manifestByDomainElement;
                }
            }
        }
    }

    // logger.debug(() => [
    //     `get manifest by keys ${keys}`,
    //     {title: 'manifest', obj: manifest}
    // ]);
    return manifest;
}

export function fullObjByKey(keys) {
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
        logger.debug(() => `merge ${countMerge+1} manifests by keys ${keys} new hash = ${manifestHash} and delete domain`);
        manifest.domain = `manifest_joins_${countMerge}`;
    }

    // logger.debug(() => [
    //     `get full obj by keys ${keys}`,
    //     {title: 'manifest', obj: manifest}
    // ]);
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

export function mergeMapByKey(key) {
    let mergeMap;
    if (!key) {
        for (const key in manifestByDomain) {
            const manifestByDomainElement = manifestByDomain[key]?.mergeMap;
            if (mergeMap) {
                mergeDeep(mergeMap, [manifestByDomainElement]);
            } else {
                mergeMap = manifestByDomainElement;
            }
        }
        return mergeMap;
    }
    return manifestByDomain[key]?.mergeMap;
}
