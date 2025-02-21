const PERFORMANCE_LOGGER_LEVEL = 'debug';
const FUNCTION_TO_TRACE = process.env.VUE_APP_DOCHUB_FUNCTION_TO_TRACE;

export class PerformanceLogger {
    constructor(logger, recorder) {
        this.logger = logger;
        this.recorder = recorder;
    }

    getTimeStamp() {
        return performance.now();
    }
    
    getMemory() {
        return performance.memory.usedJSHeapSize;
    }
    
    getDatasetLogger(dataset) {
        return new DatasetLogger(this.logger, this.getTimeStamp, this.getMemory, this.recorder, dataset);
    }

    getJsonataLogger(functionId, params) {
        return new JsonataLogger(this.logger, this.getTimeStamp, this.getMemory, this.recorder, functionId, params);
    }
    
    getRequestLogger(uri) {
        return new RequestLogger(this.logger, this.getTimeStamp, this.getMemory, uri);
    }
}

class CommonLogger {
    stats = {};
    constructor(logger, getTimeStamp, getMemory) {
        this.logger = logger;
        this.getTimeStamp = getTimeStamp;
        this.getMemory = getMemory;
    }
    
    setStart() {
        this.stats.startTime = this.getTimeStamp();
        this.stats.startMemory = this.getMemory();
    }
    
    setEnd(message, tag) {
        this.stats.endTime = this.getTimeStamp();
        this.stats.endMemory = this.getMemory();
        if (message) {
            this.logger.groupCollapsed(message, tag, PERFORMANCE_LOGGER_LEVEL);
            this.logger.log(`Execution time: ${(this.stats.endTime - this.stats.startTime).toFixed(2)} ms`, tag, PERFORMANCE_LOGGER_LEVEL);
            this.logger.log(`Heap usage change: ${((this.stats.endMemory - this.stats.startMemory) / 1024).toFixed(2)} KB`, tag, PERFORMANCE_LOGGER_LEVEL);
            this.logger.log(`Current heap usage: ${((this.stats.endMemory / 1024 / 1024).toFixed(2))} MB`, tag, PERFORMANCE_LOGGER_LEVEL);
            this.logger.groupEnd();
        }
    }
}

class RequestLogger extends CommonLogger {
    constructor(logger, getTimeStamp, getMemory, uri) {
        super(logger, getTimeStamp, getMemory);
        this.uri = uri;
    }

    setEnd() {
        super.setEnd(`URI: ${this.uri}`, 'request-perf');
    }
}

class JsonataLogger extends CommonLogger {
    constructor(logger, getTimeStamp, getMemory, recorder, functionId, params) {
        super(logger, getTimeStamp, getMemory);
        this.functionId = functionId;
        this.params = params;
        this.recorder = recorder;
    }
    
    setStart() {
        super.setStart();
        if (FUNCTION_TO_TRACE === this.functionId || !FUNCTION_TO_TRACE) {
            this.recorder.reportJsonataStart(this.functionId);           
            this.logger.log(`Jsonata function ${this.functionId} is invoked`, 'jsonata-perf', 'debug');
        } 
    }

    setEnd(result) {
        super.setEnd();
        this.logger.traceJsonataFunction(this.functionId, this.stats, this.params, result);
        if (FUNCTION_TO_TRACE === this.functionId || !FUNCTION_TO_TRACE) {
            this.recorder.reportJsonataEnd(this.functionId);
            this.logger.log(`Jsonata function ${this.functionId} is finished`, 'jsonata-perf', 'debug');
        }
        this.recorder?.reportJsonata(this.functionId, this.stats.endTime - this.stats.startTime);
    }
}

class DatasetLogger extends CommonLogger {
    constructor(logger, getTimeStamp, getMemory, recorder, dataset) {
        super(logger, getTimeStamp, getMemory);
        this.dataset = dataset;
        this.recorder = recorder;
    }

    setStart() {
        super.setStart();
        this.recorder?.addDataset(this.dataset);
        this.logger.log(`Dataset ${this.dataset} loading...`, 'datasets-perf', 'debug');
    }

    setEnd() {
        super.setEnd(`Dataset ${this.dataset} loaded`, 'datasets-perf');
        this.recorder?.removeDataset(this.dataset);
    }
}
