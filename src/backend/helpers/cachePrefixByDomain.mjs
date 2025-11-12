import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const logger = getLoggerWithTag('/b/h/cachePrefixByDomain.mjs');

export function getCachePrefixWithDomain(storage) {
    let cachePrefixReal = storage.hash;
    if (storage.domain) {
        cachePrefixReal = `${cachePrefixReal}.${storage.domain}`;
    }
    logger.debug(() => `cache prefix is ${cachePrefixReal}`);
    return cachePrefixReal;
}
