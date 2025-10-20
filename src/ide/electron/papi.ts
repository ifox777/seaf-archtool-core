import {papiSettingUpdated} from '@ide/papiLifeCycle';
import {v4 as uuidv4} from 'uuid';
import axios from 'axios';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
const javaMessageLimit = 15000000; // лимит размера сообщения в логе для отправки в java код

const logger = getLoggerWithTag('i/e/papi');

function createPapi(settings: any) {
    return {
        isDebug: false,
        // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-empty-function
        middleware: null,
        settings: {},
        cefQuery: null,
        async request(url, body) {
            return await axios.post(settings.settings.backendUrl + url, body);
        },
        renderPlantUML(uml) {
            return this.request('/electron/plantuml/svg', uml);
        },
        initProject(mode) {
            return this.request('/electron/initproject', mode);
        },
        reload() {
            this.request('/electron/reload');
        },
        showDebugger() {
            this.request('/electron/debugger/show');
        },
        goto(source, entity, id) {
            this.request('/electron/goto', {source, entity, id});
        },
        download(content, title, description, extension) {
            this.request('/electron/gateway/download', {content, title, description, extension});
        },
        upload() {
            this.request('/electron/gateway/upload');
        },
        applyEntitiesSchema(schema) {
            this.request('/electron/entities/applyschema', {schema});
        },
        copyToClipboard(data) {
            this.request('/electron/clipboard/copy', {data});
        },
        // Событие вызывается при необходимости актуализировать конфигурацию DoсHub.
        onReloadSetting() {
            papiSettingUpdated();
        },
        getSettings() {
            return this.request('/electron/settings/get');
        },
        // Сохраняет файл в проекте
        pushFile(source, content) {
            return this.request('/electron/code/push/file', {source, content});
        },
        // TBD
        pushCode(code, metadata) {
            return this.request('/electron/code/push/code', {code, metadata});
        },
        invalidateCache() {
            this.request('/electron/cache/invalidate');
        },
        sendLog(logRow) {
            // принимающий java код имеет ограничение
            // JsonMappingException: String value length (20054016) exceeds the maximum allowed (20000000
            if (logRow.message.length > javaMessageLimit) {
                this._sendLogByPart(logRow);
            } else {
                this.request('/electron/logs/send', {logRow});
            }
        },
        sendJsonataLog(logRow) {
            // принимающий java код имеет ограничение
            // JsonMappingException: String value length (20054016) exceeds the maximum allowed (20000000
            if (logRow.message.length > javaMessageLimit) {
                this._sendLogByPart(logRow);
            } else {
                this.request('/electron/logs/jsonata/send', {logRow});
            }
        },
        async pullFromCache(key, resolver, args) {
            const result = await this.request('/electron/cache/pull', {key});
            if (!result.data) {
                const dataset = await resolver(args);
                if (dataset) this.updateCache(key, dataset);
                return dataset;
            }
            return result.data ?? null;
        },
        updateCache(key, data) {
            this.request('/electron/cache/update', {key, data: JSON.stringify(data)});
        },
        // Запрос к IDE: GET - запрос
        getMetaIntegrationData(url) {
            return this.request('/electron/meta/data/request', {guid: url});
        },
        // Запрос к IDE: POST - запрос
        postDataInMeta(guid, postURL, data) {
            return this.request('/electron/meta/data/post', {guid, postURL, data});
        },
        // Запрос к IDE: проверка аутинтификации
        checkIsAuth(backlink) {
            return this.request('/electron/meta/auth', {backlink});
        },
        // Запрос к IDE: запуск прокси сервера для библиотеки Гигачат
        startGigachatProxy() {
            return this.request('/electron/proxy/start');
        },
        // Запрос файла из бб проксируемый через idea
        downloadBitBucket(path) {
            return this.request('/electron/bitbucket/download', {path});
        },
        // Clickstream: сохранить данные по ключу
        setClickstreamData(name, value, ms) {
            return this.request('/electron/clickstream/set', {name, value, ms});
        },
        // Clickstream: сохранить данные по ключу
        getClickstreamData(name) {
            return this.request('/electron/clickstream/get', {name});
        },
        // Clickstream: сохранить данные по ключу
        deleteClickstreamData(name) {
            return this.request('/electron/clickstream/delete', {name});
        },
        /**
         * Отправка лога частями, если его размер превышает максимальный лимит со стороны java кода
         * @param logRow - строка лога, которая будет разбта на части
         * @private
         */
        _sendLogByPart(logRow) {
            const logId = uuidv4();
            for (let i = 0; i < logRow.message.length; i += javaMessageLimit) {
                const partLog = {
                    level: logRow.level,
                    tag: logRow.tag,
                    message: `part_${logId}: ${logRow.message.slice(i, i + javaMessageLimit)}`,
                    errorStack: undefined
                };
                this.request('/electron/logs/send', partLog);
            }
            const partLog = {
                level: logRow.level,
                tag: logRow.tag,
                message: undefined,
                errorStack: logRow.errorStack
            };
            this.request('/electron/logs/send', partLog);
        }
    };
}

export async function initElectronPapi() {
    const settings = await window.DocHubElectronCodeExt2.getServerInfo();
    logger.info(() => [{ title: 'electron settings', obj: settings}]);
    window.DocHubElectronCodeExt = settings;
    window.$PAPI = createPapi(settings);
}
