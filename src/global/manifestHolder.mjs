let manifestByDomain = {};

export function pushManifest(domain, manifest) {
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
    for(const key of keys) {
        const manifestByDomainElement = manifestByDomain[key]?.manifest;
        if (manifestByDomainElement) {
            if (manifest) {
                mergeDeep(manifest, [manifestByDomainElement]);
            } else {
                manifest = manifestByDomainElement;
            }
        }
    }
    return manifest;
}

export function sourceMapByKey(key) {
   return manifestByDomain[key]?.sourceMap;
}

export function mergeMapByKey(key) {
   return manifestByDomain[key]?.mergeMap;
}
