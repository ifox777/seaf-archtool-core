import { MilvusClient } from '@zilliz/milvus2-sdk-node';

// Конфигурация подключения к Milvus
const milvusConfig = {
    address: 'localhost:19530',
    username: '',
    password: ''
};

// Имя коллекции для проверки
const collectionName = 'architecture_embeddings';

async function viewMilvusData() {
    try {
        console.log('Подключение к Milvus...');
        const milvusClient = new MilvusClient(milvusConfig);
        
        // Получение списка коллекций
        const collections = await milvusClient.listCollections();
        console.log(`Найдено коллекций: ${collections.data.length}`);
        console.log('Имена коллекций:', collections.data.map(c => c.name));
        
        // Проверка существования коллекции
        const hasCollection = collections.data.some(c => c.name === collectionName);
        if (!hasCollection) {
            console.log(`Коллекция "${collectionName}" не найдена`);
            return;
        }
        
        console.log(`\nПолучение информации о коллекции "${collectionName}"...`);
        
        // Получение информации о коллекции
        const collectionInfo = await milvusClient.describeCollection({
            collection_name: collectionName
        });
        console.log('Схема коллекции:');
        console.log(JSON.stringify(collectionInfo.schema, null, 2));
        
        // Получение количества записей
        const countInfo = await milvusClient.count({
            collection_name: collectionName
        });
        console.log(`\nКоличество записей: ${countInfo.data}`);
        
        // Если есть записи, получаем некоторые из них
        if (countInfo.data > 0) {
            const limit = Math.min(10, countInfo.data);
            console.log(`\nПервые ${limit} записей:`);
            
            // Запрос данных
            const queryResult = await milvusClient.query({
                collection_name: collectionName,
                output_fields: ['id', 'entityType', 'metadata'],
                limit
            });
            
            // Обработка записей
            queryResult.data.forEach((record, index) => {
                console.log(`\nЗапись #${index + 1}:`);
                console.log(`ID: ${record.id}`);
                console.log(`Тип сущности: ${record.entityType}`);
                
                try {
                    const metadata = JSON.parse(record.metadata);
                    console.log('Метаданные:', JSON.stringify(metadata, null, 2));
                } catch (error) {
                    console.log('Метаданные (не в формате JSON):', record.metadata);
                }
            });
        }
        
    } catch (error) {
        console.error('Ошибка при работе с Milvus:', error);
    }
}

// Запуск функции просмотра данных
viewMilvusData(); 