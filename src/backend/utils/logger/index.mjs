import winston from './logger.mjs';
import jsonataLogger from './jsonata-logger.mjs';
import { PerformanceLogger } from './perf-logger.mjs';
import defaultLogger from '../../../global/logger/logger.mjs';
import performanceRecorder from './perf-recorder.mjs';

const loggerEnabled = process.env.VUE_APP_DOCHUB_LOGGER_ENABLE?.toLowerCase() === 'on';
const performanceLoggerEnabled = process.env.VUE_APP_DOCHUB_PERF_LOGGER_ENABLE?.toLowerCase() === 'on';

const logger = loggerEnabled ? winston : defaultLogger;

const performanceLogger = performanceLoggerEnabled ? new PerformanceLogger(logger, performanceRecorder) : null;
const jsonataPerformanceLogger = performanceLoggerEnabled ? new PerformanceLogger(jsonataLogger, performanceRecorder) : null;

export { jsonataLogger, logger, performanceLogger, jsonataPerformanceLogger };
