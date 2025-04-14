import queries from '../../global/jsonata/queries.mjs';
import datasets from '../helpers/datasets.mjs';
import logger from '../utils/logger/logger.mjs';
import { isRolesMode, retrieveRolesManifest } from '../utils/rules.mjs';

const LOG_TAG =  'menu-warmup';

export default async function(app, cache) {
    logger.log('User menu cache warm up started', LOG_TAG, 'debug');
    const query = `(${queries.QUERIES[queries.IDS.USER_MENU]})`;
    if (!isRolesMode()) {
        await cache.pullFromCache(app.storage.hash, JSON.stringify({ query }), async() => {
            return await datasets(app).parseSource(
              app.storage.manifest,
              query
            );
        }).catch(() => {
            logger.log('User menu warm up failed', LOG_TAG, 'error');
        });
    } else {
        const roleManifest = retrieveRolesManifest();
        for(const role in roleManifest?.roles) {
            await cache.pullFromCache(app.storage.hash, JSON.stringify({ query, ruleId: role }), async() => {
                return await datasets(app).parseSource(
                  app.storage.manifest[role],
                  query
                );
            }).catch(() => {
                logger.log('User menu warm up failed', LOG_TAG, 'error');
            });
        }
    }
    logger.log('User menu cache warm up finished', LOG_TAG, 'debug');
}
