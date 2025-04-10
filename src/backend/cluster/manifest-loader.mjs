import redis from '../drivers/redis.mjs';
import storeManager from '../storage/manager.mjs';
import { logger } from '../utils/logger/index.mjs';
import { parentPort } from 'node:worker_threads';
import { CLUSTER_MANIFEST } from './constants.mjs';

const LOG_TAG = 'manifest_loader';

logger.log(`Manifest loader process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`, LOG_TAG, 'info');
const redisClient = await redis();

storeManager.reloadManifest(null).then(async(result) => {
    try {
        logger.log('Loading manifest in manifest loader is finished', LOG_TAG, 'info');
        const app = {};
        result.isCluster = true;
        await storeManager.applyManifest(app, result, true, true);
        app.storage.parser = app.storage.parser.getParserData();
        await redisClient.set(CLUSTER_MANIFEST + app.storage.hash, JSON.stringify(app.storage));
        logger.log(`Manifest loader successfully set manifest to redis: ${app.storage.hash}`, LOG_TAG, 'debug');
        parentPort.postMessage({ manifestHash: app.storage.hash });
        process.exit(0);
    } catch (error) {
        logger.log(`Manifest loader failed to set manifest. Error ${error}`, LOG_TAG, 'error');
        process.exit(1);
    }
});
