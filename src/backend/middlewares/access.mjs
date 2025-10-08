/*
  Copyright (C) 2021 owner Roman Piontik R.Piontik@mail.ru

  Copyright (C) 2022 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

  http://www.apache.org/licenses/LICENSE-2.0

  In any derivative products, you must retain the information of
  owner of the original code and provide clear attribution to the project

  https://dochub.info

  The use of this product or its derivatives for any purpose cannot be a secret.


  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      R.Piontik <r.piontik@mail.ru>

  Contributors:
      R.Piontik <r.piontik@mail.ru> - 2023
*/

import {getCurrentRoleId, isRolesMode} from '@back/utils/roles.mjs';
import {KJUR} from 'jsrsasign';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const LOG_TAG = 'role-access';
const logger = getLoggerWithTag(LOG_TAG);

export default (app) => {
    app.use(async(req, res, next) => {
        logger.trace(() => `Headers: ${JSON.stringify(req.headers, null, 2)}`);

        if (isRolesMode()) {
            const jwt = req.headers?.authorization?.slice('Bearer '.length);
            if (!!jwt && typeof jwt === 'string' && !jwt.includes('undefined')) {
                try {
                    if (KJUR.jws.JWS.verifyJWT(jwt, process.env.VUE_APP_DOCHUB_AUTH_PUBLIC_KEY, {alg: ['RS256']})) {
                        const parsedJWT = KJUR.jws.JWS.parse(jwt);
                        logger.trace(() => `Parsed JWT: ${JSON.stringify(parsedJWT, null, 2)}`);
                        req.userProfile = {
                            userName: parsedJWT?.payloadObj.preferred_username,
                            roleId: await getCurrentRoleId(parsedJWT?.payloadObj?.realm_access?.roles || []),
                            payload: parsedJWT?.payloadObj
                        };
                    } else {
                        logger.warn(() => `JWT signature is not verified. JWT: ${JSON.stringify(jwt)}`);
                    }
                } catch (e) {
                    logger.warn(() => `User info retrieve error: ${e.message}`);
                }
            }

            if (!req.userProfile){
                req.userProfile = {
                    userName: 'default',
                    roleId: 'default',
                    payload: {}
                };
            }
        }
        next();
    });
};
