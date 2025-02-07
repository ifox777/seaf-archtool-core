/* eslint-disable no-console */
export default {
    log(text, tag = '', level = 'info') {
        console.log(`${new Date().toISOString()} [${level}]:${tag}:${text}`);
    },
    info(text, tag = '') {
        console.info(`${new Date().toISOString()} [info]:${tag}:${text}`);
    },
    error(text, tag = '') {
        console.error(`${new Date().toISOString()} [error]:${tag}:${text}`);
    },
    jsonataTrace(obj, result) {
        console.groupCollapsed(`JSONata tracer expression (${obj.trace.exposition / 1000} seconds):`);
        console.info('Statistics:', obj.trace);
        console.info('Query:', obj.expression);
        if (result !== undefined) console.info('Result:', result);
        console.groupEnd();
    },
    jsonataError(err, expression) {
        console.group(`${new Date().toISOString()} \x1B[31mJSONata error:`);
        console.error(`Error: ${err.message}`, err);
        console.log(expression.slice(0, err.position) + '%c' + expression.slice(err.position), 'color:red');
        console.groupEnd();
    },
	traceJsonataFunction(functionId, stats, params, result) {
        console.groupCollapsed(`${new Date().toISOString()} \x1B[36mJSONata function: ${functionId}`);
        console.log('Parameters:', params);
        console.log('Result:', result);
		console.log(`Execution time: ${(stats.endTime - stats.startTime).toFixed(2)} ms`);
		console.log(`Heap usage change: ${((stats.endMemory - stats.startMemory) / 1024).toFixed(2)} KB`);
		console.log(`Current heap usage: ${((stats.endMemory / 1024 / 1024).toFixed(2))} MB`);
        console.groupEnd();
	},
    groupCollapsed(text, tag = '', level = 'info') {
        console.groupCollapsed(`${new Date().toISOString()} [${level}]:${tag}:${text}`);
    },
    groupEnd: console.groupEnd
};
