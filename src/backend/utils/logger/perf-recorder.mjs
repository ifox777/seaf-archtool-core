import { recorder } from '../../../global/logger/perf-recorder.mjs';
import perfLogger from './profile-logger.mjs';
import logger from './logger.mjs';

const object = {};
const INTERVAL = process.env.VUE_APP_DOCHUB_PERF_INTERVAL || 30000;

const INIT_NUMBERS = {
	scavenge: 0,
	markCompact: 0,
	markSweep: 0
};

const INIT_DURATION = {
	scavenge: 0,
	markCompact: 0,
	markSweep: 0
};

const currentDatasets = new Map();

let accumNum = {...INIT_NUMBERS};
let accumDur = {...INIT_DURATION};

const KIND_LIST = {
	1: 'scavenge',
	4: 'markCompact',
	8: 'markSweep'
};

export default Object.assign(object, recorder, {
	observer: new PerformanceObserver((list) => {
		for (const entry of list.getEntries()) {
			object.reportGc(entry.detail.kind, entry.duration);
		}
	}),
	perfLogger,
	logger: logger,
	reportGc(kind, duration) {
		const ops = KIND_LIST[kind];
		accumNum[ops]++;
		accumDur[ops] += duration;
	},
	addDataset(dataset) {
		currentDatasets.set(dataset, currentDatasets.has(dataset) ? currentDatasets.get(dataset) + 1 : 1);
	},
	removeDataset(dataset) {
		const newValue = currentDatasets.get(dataset) - 1;
		if (newValue === 0) currentDatasets.delete(dataset);
		else currentDatasets.set(dataset, newValue);
	},
	reportJsonataStart(funcId) {
		this.logger.log(`Jsonata function ${funcId} is invoked`, 'jsonata-perf', 'debug');
	},
	reportJsonataEnd(funcId) {
		this.logger.log(`Jsonata function ${funcId} is finished`, 'jsonata-perf', 'debug');
	},
    start() {
        if (!this.observer) return;
        this.observer.observe({ entryTypes: ['gc'] });
        setInterval(() => {
            const mem = process.memoryUsage();
            this.perfLogger.log(`Scavenge: ${accumNum.scavenge} ops, ${accumDur.scavenge.toFixed(2)} ms`, 'gc', 'debug');
            this.perfLogger.log(`MarkCompact: ${accumNum.markCompact} ops, ${accumDur.markCompact.toFixed(2)} ms`, 'gc', 'debug');
            this.perfLogger.log(`MarkSweep: ${accumNum.markSweep} ops, ${accumDur.markSweep.toFixed(2)} ms`, 'gc', 'debug');
            for (const funcId in this.jsonataStore) {
                this.perfLogger.log(`${funcId} called ${this.jsonataStore[funcId].count} times, took ${this.jsonataStore[funcId].duration.toFixed(2)} ms`, 'jsonata', 'debug');
                delete this.jsonataStore[funcId];
            }
			if (currentDatasets.size) {
				let data = '';
				currentDatasets.forEach((value, key) => {
					data += `${key}: ${value}; `;
				});
				this.perfLogger.log(`Current datasets: ${data}`, 'datasets', 'debug');
			}
            this.perfLogger.log(`RSS: ${(mem.rss / 1024 / 1024).toFixed(2)} MB`, 'memory', 'debug');
            this.perfLogger.log(`Used heap: ${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`, 'memory', 'debug');
            accumNum = {...INIT_NUMBERS};
            accumDur = {...INIT_DURATION};
        }, INTERVAL);
    }
});
