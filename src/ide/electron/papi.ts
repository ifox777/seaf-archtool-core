import {papiSettingUpdated} from '@ide/papiLifeCycle';
import {v4 as uuidv4} from 'uuid';
import axios from 'axios';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import YAML from "yaml";
import xml from "@global/helpers/xmlparser.mjs";
import {Buffer} from "buffer";
const javaMessageLimit = 15000000; // лимит размера сообщения в логе для отправки в java код

const logger = getLoggerWithTag('i/e/papi');

function createPapi(pluginSettings) {
    return {
        isDebug: false,
        // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-empty-function
        middleware: null,
        settings: {},
        cefQuery: null,
        async request(params) {
            let url;
            if (typeof params.url === 'string') {
                url = params.url;
            } else {
                url = params.url.toString();
            }
            if (!url.startsWith('http')) {
                url = pluginSettings.settings.backendUrl + url;
            }
            const result = await axios.post(url, params.body);
            return result;
        },
        renderPlantUML(uml) {
            return this.request({url: '/electron/plantuml/svg', body: uml });
        },
        initProject(mode) {
            return this.request({url: '/electron/initproject', body: mode});
        },
        reload() {
            this.request({url: '/electron/reload'});
        },
        showDebugger() {
            this.request({url: '/electron/debugger/show'});
        },
        goto(source, entity, id) {
            this.request({url: '/electron/goto',body: {source, entity, id}});
        },
        download(content, title, description, extension) {
            this.request({url: '/electron/gateway/download', body: {content, title, description, extension}});
        },
        upload() {
            this.request({url: '/electron/gateway/upload'});
        },
        applyEntitiesSchema(schema) {
            this.request({url: '/electron/entities/applyschema', body: {schema}});
        },
        copyToClipboard(data) {
            this.request({url: '/electron/clipboard/copy', body: {data}});
        },
        // Событие вызывается при необходимости актуализировать конфигурацию DoсHub.
        onReloadSetting() {
            papiSettingUpdated();
        },
        getSettings() {
            return this.request({url: '/electron/settings/get'});
        },
        // Сохраняет файл в проекте
        pushFile(source, content) {
            return this.request({url: '/electron/code/push/file', body: {source, content}});
        },
        // TBD
        pushCode(code, metadata) {
            return this.request({url: '/electron/code/push/code', body: {code, metadata}});
        },
        invalidateCache() {
            this.request({url: '/electron/cache/invalidate'});
        },
        sendLog(logRow) {
            // принимающий java код имеет ограничение
            // JsonMappingException: String value length (20054016) exceeds the maximum allowed (20000000
            if (logRow.message.length > javaMessageLimit) {
                this._sendLogByPart(logRow);
            } else {
                this.request({url: '/electron/logs/send', body: {logRow}});
            }
        },
        sendJsonataLog(logRow) {
            // принимающий java код имеет ограничение
            // JsonMappingException: String value length (20054016) exceeds the maximum allowed (20000000
            if (logRow.message.length > javaMessageLimit) {
                this._sendLogByPart(logRow);
            } else {
                this.request({url: '/electron/logs/jsonata/send', body: {logRow}});
            }
        },
        async pullFromCache(key, resolver, args) {
            const result = await this.request({url: '/electron/cache/pull', body: {key}});
            if (!result.data) {
                const dataset = await resolver(args);
                if (dataset) this.updateCache(key, dataset);
                return dataset;
            }
            return result.data ?? null;
        },
        updateCache(key, data) {
            this.request({url: '/electron/cache/update', body: {key, data: JSON.stringify(data)}});
        },
        // Запрос к IDE: GET - запрос
        getMetaIntegrationData(url) {
            return this.request({url: '/electron/meta/data/request', body: {guid: url}});
        },
        // Запрос к IDE: POST - запрос
        postDataInMeta(guid, postURL, data) {
            return this.request({url: '/electron/meta/data/post', body: {guid, postURL, data}});
        },
        // Запрос к IDE: проверка аутинтификации
        checkIsAuth(backlink) {
            return this.request({url: '/electron/meta/auth', body: {backlink}});
        },
        // Запрос к IDE: запуск прокси сервера для библиотеки Гигачат
        startGigachatProxy() {
            return this.request({url: '/electron/proxy/start'});
        },
        // Запрос файла из бб проксируемый через idea
        downloadBitBucket(path) {
            return this.request({url: '/electron/bitbucket/download', body: {path}});
        },
        // Clickstream: сохранить данные по ключу
        setClickstreamData(name, value, ms) {
            return this.request({url: '/electron/clickstream/set', body: {name, value, ms}});
        },
        // Clickstream: сохранить данные по ключу
        getClickstreamData(name) {
            return this.request({url: '/electron/clickstream/get', body: {name}});
        },
        // Clickstream: сохранить данные по ключу
        deleteClickstreamData(name) {
            return this.request({url: '/electron/clickstream/delete', body: {name}});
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
                this.request({url: '/electron/logs/send', partLog});
            }
            const partLog = {
                level: logRow.level,
                tag: logRow.tag,
                message: undefined,
                errorStack: logRow.errorStack
            };
            this.request({url: '/electron/logs/send', partLog});
        },

        updateResponse(response, params) {
            let type = response.contentType;
            switch (type) {
                case 'yaml': response.data = YAML.parse(response.data); break;
                case 'json': response.data = JSON.parse(response.data); break;
                case 'xml': !params?.raw && (response.data = xml.parse(response.data)); break;
                case 'jpg':
                    type = 'jpeg';
                // eslint-disable-next-line no-fallthrough
                case 'jpeg':
                case 'png':
                case 'svg':
                    if (type === 'svg') type = 'svg+xml';
                    response.data = Buffer.from(response.data, 'base64');
                    response.headers = Object.assign(response.headers || {}, {
                        'content-type': `image/${type}`
                    });
                    break;
            }
            return response;
        }
    };
}

export async function initElectronPapi() {
    const settings = await window.DocHubElectronCodeExt2.getServerInfo();
    logger.info(() => [{ title: 'electron settings', obj: settings}]);
    window.DocHubElectronCodeExt = settings;
    window.$PAPI = createPapi(settings);
}
