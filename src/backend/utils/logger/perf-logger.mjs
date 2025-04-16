import { PerformanceLogger as GlobalPerformanceLogger } from '../../../global/logger/perf-logger.mjs';

export class PerformanceLogger extends GlobalPerformanceLogger {
    getMemory() {
        return process.memoryUsage().heapUsed;
    }
}
