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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2024
	  R.Piontik <r.piontik@mail.ru> - 2023
	  Vladislav Markin <markinvy@yandex.ru>, Sber - 2025
*/

// Обеспечивает подключение к Redis
import { createClient } from 'redis';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const LOG_TAG = 'redis-driver';
const logger = getLoggerWithTag(LOG_TAG);

let client = null;

export default async function() {
    if (client) return client;
    const options = {
        url: process.env.VUE_APP_DOCHUB_REDIS_URL,
    };
    const pingInterval = parseInt(process.env.VUE_APP_DOCHUB_REDIS_PING_INTERVAL);
    const keepAlive = parseInt(process.env.VUE_APP_DOCHUB_REDIS_KEEPALIVE);
    if(!Number.isNaN(pingInterval)) {
        options.pingInterval = pingInterval;
    }
    if(!Number.isNaN(keepAlive)) {
        options.socket = {
            keepAlive
        };
    }
    client = createClient(options);
    client.on('error', err => logger.error(() => `Error of redis client: ${err.toString()}`));
    await client.connect();
    logger.info(() => 'Redis client is enabled');
    if (process.env.VUE_APP_DOCHUB_REDIS_DEL) {
      const delCommand = process.env.VUE_APP_DOCHUB_REDIS_DEL;
      client.del = async function(keys) {
        const keysArray = Array.isArray(keys) ? keys : [keys];
        await this.sendCommand([delCommand, ...keysArray]);
      };
      logger.info(() => `Redis del command is overridden by ${delCommand}.`);
    }
    return client;
}
