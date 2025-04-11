const { MilvusClient } = require('@zilliz/milvus2-sdk-node');

async function resetMilvus() {
  try {
    console.log('Подключение к Milvus...');
    const milvusClient = new MilvusClient({
      address: 'localhost:19530',
    });

    // 1. Проверим существование коллекции
    const collectionName = 'architecture_embeddings';
    console.log(`Проверка коллекции ${collectionName}...`);
    const collectionsResponse = await milvusClient.listCollections();
    
    if (collectionsResponse.collection_names.includes(collectionName)) {
      console.log(`Коллекция ${collectionName} существует, удаляем...`);
      
      // 2. Сначала очищаем данные из коллекции
      try {
        console.log(`Очистка данных из коллекции ${collectionName}...`);
        await milvusClient.delete({
          collection_name: collectionName,
          expr: "id != ''"  // Удалить все записи
        });
        console.log('Данные успешно удалены');
      } catch (err) {
        console.error('Ошибка при удалении данных:', err);
      }
      
      // 3. Удаляем коллекцию
      try {
        console.log(`Удаление коллекции ${collectionName}...`);
        await milvusClient.dropCollection({
          collection_name: collectionName
        });
        console.log(`Коллекция ${collectionName} успешно удалена`);
      } catch (err) {
        console.error('Ошибка при удалении коллекции:', err);
      }
    } else {
      console.log(`Коллекция ${collectionName} не существует`);
    }
    
    console.log('Сброс Milvus завершен. Теперь можно запустить индексацию заново.');
    console.log('Запустите: node src/embeddings/example.js');
    
  } catch (error) {
    console.error('Ошибка при сбросе Milvus:', error);
  }
}

resetMilvus().catch(console.error); 