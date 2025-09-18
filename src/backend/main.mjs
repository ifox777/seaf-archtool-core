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
      Vladislav Nefedov <clay.zenx@gmail.com>, Sber - 2024
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2024
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
      Nikolay Temnyakov <temnjakovn@gmail.com>, Sber - 2024
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2025
*/

import './helpers/env.mjs';
import {logger} from './utils/logger/index.mjs';
import storeManager from './storage/manager.mjs';
import express from 'express';
import middlewareCompression from './middlewares/compression.mjs';
import controllerStatic from './controllers/static.mjs';
import controllerCore from './controllers/core.mjs';
import controllerStorage from './controllers/storage.mjs';
import controllerEntity from './controllers/entity.mjs';
import controllerSmartants from './controllers/smartants.mjs';
import controllerLogger from './controllers/logger.mjs';
import controllerProbes from './controllers/probes.mjs';
import controllerGigachat from './controllers/gigachat.ts';
import middlewareHeaders from './middlewares/headers.mjs';
import middlewareAccess from './middlewares/access.mjs';
import manifestMutator from './controllers/manifestMutator.mjs';
import recorder from './utils/logger/perf-recorder.mjs';
import {registerJsonataVersionFunction} from './helpers/jsonata/versionsFunc.mjs';

const LOG_TAG = 'server';

if (global.$logger.profileEnable) recorder.start();

const app = express();
const serverPort = process.env.VUE_APP_DOCHUB_BACKEND_PORT || 3030;
const loggerEnabled = process.env.VUE_APP_DOCHUB_LOGGER_ENABLE?.toLowerCase() === 'on';

// Актуальный манифест
app.storage = null;

// Подключаем контролер доступности
controllerProbes(app);

// Управляем заголовками
middlewareHeaders(app);

// Подключаем контроль доступа
middlewareAccess(app);

registerJsonataVersionFunction();

// Основной цикл приложения
const mainLoop = async function() {
    // Загружаем манифест
    const server = app.listen(serverPort, function() {
        logger.log(`DocHub server running on ${serverPort}`, LOG_TAG, 'info');
    });

    server.setTimeout(500000);

    await storeManager.reloadManifest(app)
        .then(async(storage) => {
            await storeManager.applyManifest(app, storage);

            // Подключаем сжатие контента
            middlewareCompression(app);

            // API ядра
            controllerCore(app);

            // API сущностей
            controllerEntity(app);

            // Smartants
            controllerSmartants(app);

            // Контроллер доступа к файлам в хранилище
            controllerStorage(app);

            // Контроллер логирования
            if (loggerEnabled) {
                controllerLogger(app);
            }

            // Мутатор манифеста
            if (process.env.MANIFEST_MUTATION === 'y') {
                manifestMutator(app);
            }

            // Gigachat API
            controllerGigachat(app);

            // Статические ресурсы
            controllerStatic(app);

            app.isReady = true;
        }).catch(err => {
            app.isReady = false;
            app.errorMessage = err.message;
        });
};

await mainLoop();
