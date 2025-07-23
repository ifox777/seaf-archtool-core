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
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber - 2024
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
*/

import { logger } from '../utils/logger/index.mjs';
import request from '../helpers/request.mjs';
import {getRoles} from '../helpers/jwt.mjs';
import {getCurrentRuleId, getCurrentRules} from '../utils/rules.mjs';

const LOG_TAG = 'controller-storage';

export default (app) => {
    // Проксирует запрос к хранилищу
    app.get('/core/storage/:hash/*', async function(req, res) {

        const roles = getRoles(req.headers);
        const currentRules = await getCurrentRules(roles);
        const id = await getCurrentRuleId(roles);
        app.storage = {...app.storage, roles: [...currentRules], roleId: id};

        const hash = req.params.hash || '$unknown$';
        const url = req.originalUrl.slice(`/core/storage/${hash}/`.length).replace(/\%E2\%86\%90/g, '..');
        //const url = decodeURIComponent(req.params.url);
        const uri = url.split('?')[0];
        const baseURL = app.storage?.md5Map[hash];
        logger.log(`Request to storage ${req.originalUrl}`, LOG_TAG, 'debug');
        if (req.query?.inlineContent && !uri && baseURL) { //в запросе есть флаг, что контент вложенный и не передан uri, используем только baseURL
            request(baseURL, null, res)
                .catch((e) => res.status(500).json({
                    message: e.message,
                    error: e
                }));
        } else if (!baseURL || !uri) { // иначе если нет одно из путей, то не сможем обработать запрос, возвращаем ошибку
            res.status(403).json({
                error: 'Access denied'
            });
        } else {
            request(uri, baseURL, res)
                .catch((e) => res.status(500).json({
                    message: e.message,
                    error: e
                }));
        }
    });
};
