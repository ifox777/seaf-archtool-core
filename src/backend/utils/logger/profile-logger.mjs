import { createLogger, format, transports } from 'winston';

const loggingLevels = {
	levels: {
		verbose: 0,
		debug: 1
	}
};

const loggingTransports = [];

if (global.$logger.perfLogfile) {
	loggingTransports.push(new transports.File({ filename: global.$logger.perfLogfile }));
}

if (process.env.VUE_APP_DOCHUB_PERF_TO_CONSOLE === 'on') {
	loggingTransports.push(new transports.Console());
}

const loggingFormat = format.printf(({ level, message, timestamp }) => {
	return `${timestamp}: [${level}] ${message}`;
});

const perfLogger = createLogger({
	levels: loggingLevels.levels,
	level: global.$logger.level,
	format: format.combine(
		format.timestamp(),
		format.splat(),
		loggingFormat
	),
	transports: loggingTransports
});

export default {
	log(text, tag = '', level = 'debug') {
		perfLogger.log(level, `${tag}: ${text}`);
	}
};
