import env from '@front/helpers/env';
import requests from '@front/helpers/requests';
import { buildUserMenu } from '../../global/manifest/services/menu-builder.mjs';
import logger from '../../global/logger/logger.mjs';
import queryDriver from '@front/manifest/query.js';

export async function getUserMenu(manifest) {
    if (env.isBackendMode()) { 
        const url = 'backend://user-menu';
        const result = (await requests.request(url)).data;
        return result;
    } else {
        return await buildUserMenu(manifest, queryDriver, logger);
    }
}
