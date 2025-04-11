import './helpers/env.mjs';
import { logger } from './utils/logger/index.mjs';
import storeManager from './storage/manager.mjs';
import express from 'express';
import middlewareCompression from './middlewares/compression.mjs';
import controllerStatic from './controllers/static.mjs';
import controllerCore from './controllers/core.mjs';
import controllerStorage from './controllers/storage.mjs';
import controllerEntity from './controllers/entity.mjs';
import controllerSmartants from './controllers/smartants.mjs';
import controllerLogger from './controllers/logger.mjs';
import controllerProbes from './controllers/probes.mjs';
import middlewareAccess from './middlewares/access.mjs';
import manifestMutator from './controllers/manifestMutator.mjs';
import recorder from './utils/logger/perf-recorder.mjs';
import controllerNewChat from './controllers/newChat.mjs';
import { setupIndexingOnStartup } from './services/embeddings/index-on-startup.mjs';

const LOG_TAG = 'server';

if (global.$logger.profileEnable) recorder.start();

//const express = require('express');
const app = express();
const serverPort = process.env.VUE_APP_DOCHUB_BACKEND_PORT || 3030;
const loggerEnabled = process.env.VUE_APP_DOCHUB_LOGGER_ENABLE?.toLowerCase() === 'on';

// Актуальный манифест
app.storage = null;

// Подключаем контроль доступа
middlewareAccess(app);

// Подключаем контролер доступности
controllerProbes(app);

// Подключаем контроллер чата
controllerNewChat(app);

// Основной цикл приложения
const mainLoop = async function() {
    // Загружаем манифест
    const server = app.listen(serverPort, function(){
        logger.log(`DocHub server running on ${serverPort}`, LOG_TAG, 'info');
    });

    server.setTimeout(500000);

     storeManager.reloadManifest(app)
         .then(async(storage) => {
             await storeManager.applyManifest(app, storage);

             // Подключаем сжатие контента
             middlewareCompression(app);

             // API ядра
             controllerCore(app);

             // API сущностей
             controllerEntity(app);

             // Smartants
             controllerSmartants(app);

             // Контроллер доступа к файлам в хранилище
             controllerStorage(app);

             // Контроллер логирования
             if (loggerEnabled) {
                 controllerLogger(app);
             }

             // Мутатор манифеста
             if (process.env.MANIFEST_MUTATION === 'y') {
                manifestMutator(app);
             }

             // Статические ресурсы
             controllerStatic(app);

             app.isReady = true;
         }).catch(err => {
             app.isReady = false;
             app.errorMessage = err.message;
         });
};

mainLoop();

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.error(LOG_TAG, 'Uncaught Exception:', error);
    // Keep the process running despite the error
});

// Global handler for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger.error(LOG_TAG, 'Unhandled Rejection at:', promise, 'reason:', reason);
    // Keep the process running despite the rejection
});