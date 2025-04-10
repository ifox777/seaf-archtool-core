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
