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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber

  Contributors:
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
*/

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
        console.groupCollapsed(`${new Date().toISOString()} \x1B[31mJSONata error:`);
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
