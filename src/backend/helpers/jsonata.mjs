import JSONataDriver from '../../global/jsonata/driver.mjs';
import { makeJSONataQueryResponse } from './jsonata-query.mjs';
import { jsonataPerformanceLogger, jsonataLogger } from '../utils/logger/index.mjs';

export default Object.assign(
    {},
    JSONataDriver,
    { logger: jsonataLogger, performanceLogger: jsonataPerformanceLogger },
    { makeJSONataQueryResponse }
);
