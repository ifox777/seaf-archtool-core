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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2024
	  R.Piontik <r.piontik@mail.ru> - 2024
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2023
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2024
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber - 2024
*/

import { KJUR } from 'jsrsasign';
import { logger } from '../utils/logger/index.mjs';

export function getRoles(headers) {
    logger.log(`headers: ${JSON.stringify(headers)}`, 'JWT', 'debug');
    const jwt = headers?.authorization?.slice(7);

    if (!!jwt && typeof jwt === 'string' && !jwt.includes('undefined')) {
        try {
            logger.log(`headers.authorization: ${JSON.stringify(jwt)}`, 'JWT', 'debug');
            logger.log(`KJUR.jws.JWS.parse(jwt): ${JSON.stringify(KJUR.jws.JWS.parse(jwt))}`, 'JWT', 'debug');
            if(KJUR.jws.JWS.verifyJWT(jwt, process.env.VUE_APP_DOCHUB_AUTH_PUBLIC_KEY, {alg: ['RS256']})) {
                return KJUR.jws.JWS.parse(jwt)?.payloadObj?.realm_access?.roles || [];
            } else {
                logger.log(`Verification error: jwt: ${JSON.stringify(jwt)}`, 'JWT', 'warn');
            }
        } catch (e) {
            logger.error(`Error getting user groups! ${JSON.stringify(e)}`, 'JWT', 'error');
            return [];
        }
    }
    return [];
}

export function getUserName(headers) {
    const jwt = headers?.authorization?.slice(7);

    if (!!jwt && typeof jwt === 'string' && !jwt.includes('undefined')) {
        try {
            if(KJUR.jws.JWS.verifyJWT(jwt, process.env.VUE_APP_DOCHUB_AUTH_PUBLIC_KEY, {alg: ['RS256']})) {
                return KJUR.jws.JWS.parse(jwt)?.payloadObj.preferred_username || undefined;
            } else {
                logger.log(`Verification error: jwt: ${JSON.stringify(jwt)}`, 'JWT', 'warn');
            }
        } catch (e) {
            logger.error(`Error getting user name! ${JSON.stringify(e)}`, 'JWT', 'error');
            return undefined;
        }
    }
    return undefined;
}

