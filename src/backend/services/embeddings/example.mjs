/**
 * Пример использования сервиса эмбеддингов (отключен)
 */
console.log('Пример использования сервиса эмбеддингов не будет работать, так как сервис отключен');

// Заглушка для createStructuredEmbeddingService если кто-то пытается импортировать из этого файла
export const createStructuredEmbeddingService = () => {
    console.warn('Сервис эмбеддингов отключен');
    return null;
};

import { JsonataService } from '../jsonataService.mjs';

// Функция для запуска примера
async function runExample() {
    try {
        console.log('Инициализация сервиса структурированных эмбеддингов...');
        
        // Создаем экземпляр сервиса
        const embeddingService = createStructuredEmbeddingService({
            debug: true
        });
        
        // Инициализируем сервис
        await embeddingService.init();
        
        // Создаем экземпляр JsonataService для запросов
        const jsonataService = new JsonataService();
        
        // Пример: Индексирование систем
        console.log('\n--- Индексирование систем ---');
        
        // Получаем все системы из хранилища
        const systemsQuery = `$[type='system']`;
        const systems = await jsonataService.executeQuery(systemsQuery);
        
        // Тренируем процессоры для типа 'systems'
        await embeddingService.trainProcessors('systems', systems);
        
        // Индексируем системы
        await embeddingService.indexAllEntities('systems', systems);
        
        // Поиск систем по запросу
        console.log('\n--- Поиск систем ---');
        const systemSearchResults = await embeddingService.search('CRM система', {
            entityType: 'systems',
            limit: 3
        });
        
        console.log('Результаты поиска для запроса "CRM система":');
        systemSearchResults.forEach(result => {
            console.log(`- ${result.title} (Score: ${result.score})`);
        });
        
        // Пример: Индексирование интеграций
        console.log('\n--- Индексирование интеграций ---');
        
        // Получаем все интеграции из хранилища
        const integrationsQuery = `$[type='integration']`;
        const integrations = await jsonataService.executeQuery(integrationsQuery);
        
        // Тренируем процессоры для типа 'integrations'
        await embeddingService.trainProcessors('integrations', integrations);
        
        // Индексируем интеграции
        await embeddingService.indexAllEntities('integrations', integrations);
        
        // Поиск интеграций по запросу
        console.log('\n--- Поиск интеграций ---');
        const integrationSearchResults = await embeddingService.search('обмен данными', {
            entityType: 'integrations',
            limit: 3
        });
        
        console.log('Результаты поиска для запроса "обмен данными":');
        integrationSearchResults.forEach(result => {
            console.log(`- ${result.title} (Score: ${result.score})`);
        });
        
        console.log('\nПример успешно выполнен!');
    } catch (error) {
        console.error('Ошибка при выполнении примера:', error);
    }
}

// Запускаем пример
runExample(); 