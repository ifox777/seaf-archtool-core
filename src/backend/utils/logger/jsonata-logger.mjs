import { createLogger, format, transports } from 'winston';
import '../../helpers/env.mjs';

const loggingLevels = {
	levels: {
        error: 0,
		verbose: 1,
		debug: 2
	}
};

const loggingTransports = [
	new transports.Console({ level: 'error' })
];

if (global.$logger.jsonataLogfile) {
	loggingTransports.push(new transports.File({ filename: global.$logger.jsonataLogfile }));
}

const loggingFormat = format.printf(({ level, message, timestamp }) => {
	return `${timestamp}: [${level}] ${message}`;
});

export const jsonataLogger = createLogger({
	levels: loggingLevels.levels,
	level: 'debug',
	format: format.combine(
		format.timestamp(),
		loggingFormat
	),
	transports: loggingTransports
});

export default {
	log(text, tag = '', level = 'verbose') {
		jsonataLogger.log(level, `${tag}:${text}`);
	},
	traceJsonataFunction(functionId, stats) {
        this.log(`JSONata function: ${functionId}`, 'jsonata-perf', 'debug');
		this.log(`Execution time: ${(stats.endTime - stats.startTime).toFixed(2)} ms`, 'jsonata-perf', 'debug');
		this.log(`Heap usage change: ${((stats.endMemory - stats.startMemory) / 1024).toFixed(2)} KB`, 'jsonata-perf', 'debug');
		this.log(`Current heap usage: ${((stats.endMemory / 1024 / 1024).toFixed(2))} MB`, 'jsonata-perf', 'debug');
	},
	jsonataError(err, expression) {
		this.error(`JSONata error: ${JSON.stringify(err)}; expression: ${expression}`, 'jsonata-trace-error');
	},
	error(text, tag = '') {
		jsonataLogger.error(`${tag}:${text}`);
	}
};

