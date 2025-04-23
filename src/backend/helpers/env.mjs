// Подключаем переменные среды
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SMARTANTS_PATH = process.env.VUE_APP_DOCHUB_SMART_ANTS_PATH ?? 'smartants/';
const SMARTANTS_BASE = new URL(SMARTANTS_PATH, process.env.VUE_APP_DOCHUB_SMART_ANTS_ADDRESS ?? 'http://127.0.0.1');
SMARTANTS_BASE.port = process.env.VUE_APP_DOCHUB_SMART_ANTS_PORT ?? 3040;

const manifestOnBitbucket = process.env.VUE_APP_DOCHUB_ROOT_MANIFEST.startsWith('bitbucket:');
const MAX_REQUEST_ATTEMPTS = process.env.VUE_APP_DOCHUB_MAX_REQUEST_REPEAT_ATTEMPTS ?? manifestOnBitbucket ? 3 : 0;
const MAX_HTTP_SOCKETS = process.env.VUE_APP_DOCHUB_MAX_HTTP_SOCKETS ?? manifestOnBitbucket ? 100 : undefined;

global.$paths = {
    public: path.resolve(__dirname, '../../../public/'),
    dist: path.resolve(__dirname, '../../../dist/'),
    file_storage: (
        process.env.VUE_APP_DOCHUB_BACKEND_FILE_STORAGE 
        ? path.resolve(process.env.VUE_APP_DOCHUB_BACKEND_FILE_STORAGE) 
        : path.resolve(__dirname, '../../../public/')
    )
};

global.$listeners = {
    onFoundLoadingError: process.env.VUE_APP_DOCHUB_BACKEND_EVENT_LOADING_ERRORS_FOUND
};

global.$logger = {
    level: process.env.VUE_APP_DOCHUB_LOGGER_LEVEL ?? 'info',
    logfile: process.env.VUE_APP_DOCHUB_LOGGER_LOGFILE,
    jsonataLogfile: process.env.VUE_APP_DOCHUB_JSONATA_LOGFILE,
    profileEnable: process.env.VUE_APP_DOCHUB_PERF_LOGGER_ENABLE === 'on',
    perfLogfile: process.env.VUE_APP_DOCHUB_PERF_LOGFILE
};

global.$roles = {
    MODE: process.env.VUE_APP_DOCHUB_ROLES_MODEL,
    URI: process.env.VUE_APP_DOCHUB_ROLES
};

global.$smartants = {
    source: (
        process.env.VUE_APP_DOCHUB_SMART_ANTS_SOURCE
        ? path.resolve(__dirname, `../../..${process.env.VUE_APP_DOCHUB_SMART_ANTS_SOURCE}`)
        : path.resolve(__dirname, '../../assets/libs/smartants.js')
    ),
    mode: process.env.VUE_APP_DOCHUB_SMART_ANTS_MODE ?? 'frontend',
    pathUrl: SMARTANTS_PATH,
    baseUrl: SMARTANTS_BASE,
    maxWorkers: process.env.VUE_APP_DOCHUB_SMART_ANTS_MAX_THREADS ?? Math.max(os.cpus().length - 2, 1),
    workerTimeout: process.env.VUE_APP_DOCHUB_SMART_ANTS_WORKER_TIMEOUT ?? 50000
};

global.$httpRepeater = {
    maxRetries: MAX_REQUEST_ATTEMPTS,
    maxSockets: MAX_HTTP_SOCKETS
};

export default dotenv;
