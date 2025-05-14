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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024
*/

import datasets from '../helpers/datasets.mjs';
import { logger } from '../utils/logger/index.mjs';
import generateDatasetErrorDesc from '../utils/generate-dataset-error-desc.mjs';

const LOG_TAG = 'datasets-warmup';

export default async function(app) {

    logger.log('Datasets cache warm up started', LOG_TAG, 'info');

    const datasetsForApp = datasets(app);
    const problems = {
        id: 'dochub.datasets',
        title: 'Datasets',
        items: []
    };
    const registeredProblems = new Set();

    for (const key in app.storage.manifest.datasets) {
        if (registeredProblems.has(app.storage.manifest.datasets[key].origin)) {
            registeredProblems.add(key);
            problems.items.push({
                uid: key,
                description: `Ориджин ${app.storage.manifest.datasets[key].origin} не удалось рассчитать из-за ошибки.`
            });
            continue;
        }
        await datasetsForApp.getData(app.storage.manifest, { origin: key, source: '({})' }).catch((err) => {
            if (!registeredProblems.has(key)) {
                registeredProblems.add(key);
                problems.items.push({
                    uid: key,
                    description: generateDatasetErrorDesc(key, err)
                });
            }
            logger.log(`Dataset ${key} warm up failed`, LOG_TAG, 'error');
        });
    }
    if (problems.items.length > 0) app.storage.problems.push(problems);

    logger.log('Datasets cache warm up finished', LOG_TAG, 'info');
}
