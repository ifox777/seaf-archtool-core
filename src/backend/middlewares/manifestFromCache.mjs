import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import storeManager from '@back/storage/manager.mjs';
import {checkAllKeys, fullObjByKey, pushManifest} from '@global/manifestHolder.mjs';
const LOG_TAG = '/b/m/manifestFromCache';
const logger = getLoggerWithTag(LOG_TAG);
import axios from 'axios';

export default (app, cache, version) => {
    async function uploadManifestFromCache(rights) {
        for (const right of rights) {
            const getManifest = await cache.getManifest(right);
            logger.debug(() => `getManifest = ${JSON.stringify(getManifest)}`);
            pushManifest(right, getManifest);
        }
    }

    app.use(async(req, res, next) => {
        if (!app.isCluster || version === 'v1') {
            req.storage = app.storage;
        } else {
            const rightResponse = await axios.get('http://localhost:9090/rights');
            let rights = rightResponse.data;
            logger.debug(() => `rightResponse = ${rights}`);
            if (!Array.isArray(rights) || rights.length === 0) {
                logger.debug(() => `no manifest for rights ${rights}`);
                res.status(400).json({error: `no manifest for rights ${rights}`});
            }
            const notExistRights = checkAllKeys(rights);
            await uploadManifestFromCache(notExistRights);
            let manifest = fullObjByKey(rights);
            if (!manifest) {
                logger.debug(() => `no manifest for rights ${rights}`);
                res.status(400).json({error: `no manifest for rights ${rights}`});
            } else {
                req.storage = await storeManager.applyManifest(manifest, true, false);
                delete req.storage.parser;
                logger.debug(() => `apply manifest by hash ${manifest.hash}`);
            }
        }
        if (req.storage) {
            next();
        }
    });
};
