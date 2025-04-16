import logger from './logger.mjs';

export const recorder = {
	jsonataStore: {},
    perfLogger: logger,
    observer: null,
    reportJsonata(funcId, duration) {
        if (!this.jsonataStore[funcId]) this.jsonataStore[funcId] = {};
        this.jsonataStore[funcId].duration = (this.jsonataStore[funcId].duration || 0) + duration;
        this.jsonataStore[funcId].count = (this.jsonataStore[funcId].count || 0) + 1;
    }
};
