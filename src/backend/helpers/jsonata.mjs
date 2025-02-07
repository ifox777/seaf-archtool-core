import JSONataDriver from '../../global/jsonata/driver.mjs';
import { makeJSONataQueryResponse } from './jsonata-query.mjs';
import { jsonataPerformanceLogger, jsonataLogger } from '../utils/logger/index.mjs';

import datasets from './datasets.mjs';
import { app } from '../main.mjs';

export default Object.assign(
    {},
    JSONataDriver,
    { logger: jsonataLogger, performanceLogger: jsonataPerformanceLogger },
    { makeJSONataQueryResponse },
    { getDatasetDriver: () => datasets(app) }
);
