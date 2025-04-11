import { createStructuredEmbeddingService } from './index.mjs';
import { JsonataService } from '../jsonataService.mjs';

/**
 * Скрипт для индексации данных (отключен)
 */
console.log('Модуль индексации данных не будет работать, так как сервис эмбеддингов отключен');

/**
 * Заглушка для индексирования данных
 * @returns {Promise<object>} - результат
 */
export async function indexAllData() {
    console.warn('Индексация данных отключена. Сервис эмбеддингов удален из решения.');
    
    return {
        success: false,
        disabled: true,
        message: 'Индексация данных отключена. Сервис эмбеддингов удален из решения.'
    };
}

/**
 * Скрипт для индексации данных в векторной базе
 * Запускать отдельно от основного сервера: node src/backend/services/embeddings/index-data.mjs
 */
async function indexData() {
    console.log('🚀 Начало индексации данных...');
    
    try {
        console.log('⚙️ Инициализация сервиса эмбеддингов...');
        const embeddingService = createStructuredEmbeddingService({
            debug: true
        });
        
        // Инициализируем сервис
        try {
            await embeddingService.init();
            console.log('✅ Сервис эмбеддингов успешно инициализирован');
        } catch (error) {
            console.error('❌ Ошибка при инициализации сервиса эмбеддингов:', error.message);
            console.error('🛑 Индексация не может быть выполнена - векторная база недоступна');
            process.exit(1);
        }
        
        // Создаем экземпляр JsonataService для запросов
        const jsonataService = new JsonataService();
        
        // Индексирование систем
        console.log('\n📦 Индексирование систем...');
        try {
            // Получаем все системы из хранилища
            const systemsQuery = `$[type='system']`;
            const systems = await jsonataService.executeQuery(systemsQuery);
            
            if (!systems || systems.length === 0) {
                console.warn('⚠️ Нет данных систем для индексации');
            } else {
                console.log(`📊 Найдено ${systems.length} систем для индексации`);
                
                // Тренируем процессоры для типа 'systems'
                await embeddingService.trainProcessors('systems', systems);
                
                // Индексируем системы
                const systemsCount = await embeddingService.indexAllEntities('systems', systems);
                console.log(`✅ Проиндексировано ${systemsCount} систем`);
            }
        } catch (error) {
            console.error('❌ Ошибка при индексации систем:', error.message);
        }
        
        // Индексирование интеграций
        console.log('\n📦 Индексирование интеграций...');
        try {
            // Получаем все интеграции из хранилища
            const integrationsQuery = `$[type='integration']`;
            const integrations = await jsonataService.executeQuery(integrationsQuery);
            
            if (!integrations || integrations.length === 0) {
                console.warn('⚠️ Нет данных интеграций для индексации');
            } else {
                console.log(`📊 Найдено ${integrations.length} интеграций для индексации`);
                
                // Тренируем процессоры для типа 'integrations'
                await embeddingService.trainProcessors('integrations', integrations);
                
                // Индексируем интеграции
                const integrationsCount = await embeddingService.indexAllEntities('integrations', integrations);
                console.log(`✅ Проиндексировано ${integrationsCount} интеграций`);
            }
        } catch (error) {
            console.error('❌ Ошибка при индексации интеграций:', error.message);
        }
        
        console.log('\n🏁 Индексация данных завершена!');
    } catch (error) {
        console.error('❌ Непредвиденная ошибка при индексации данных:', error);
    }
}

// Начинаем индексацию
indexData().catch(error => {
    console.error('🔴 Критическая ошибка:', error);
    process.exit(1);
}); 