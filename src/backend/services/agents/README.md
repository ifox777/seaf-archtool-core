# Backend Predefined Agents

Система predefined агентов для портального режима DocHub с GigaChat интеграцией.

## 🏗️ Архитектура

### Структура проекта
```
src/backend/services/agents/
├── types/
│   ├── PredefinedAgentInterface.ts    # Интерфейсы и типы
│   └── RAGApiClient.ts                # ✨ Клиент для RAG API
├── utils/
│   └── ConfigLoader.ts                # ✨ Загрузчик YAML конфигурации
├── config/
│   └── kb-agent-prompts.yaml          # ✨ Fallback конфигурация промптов
├── BasePredefinedAgent.ts             # Базовый класс для агентов
├── KnowledgeBaseAgent.ts              # ✨ Полноценный KB агент с LangGraph и GigaChat
├── PredefinedAgentRegistry.ts         # Реестр и управление агентами
├── index.ts                           # Экспорты
└── README.md                          # Эта документация
```

### Компоненты системы

1. **IPredefinedAgent** - интерфейс для всех predefined агентов
2. **BasePredefinedAgent** - абстрактный базовый класс с общей функциональностью
3. **PredefinedAgentRegistry** - синглтон для управления агентами
4. **Конкретные агенты** - реализации для специфичных задач

## 🤖 Доступные агенты

### KB Agent (полноценный RAG) ⭐
- **Ключ**: `kb`  
- **Класс**: `KnowledgeBaseAgent`
- **Описание**: Полноценный агент с LangGraph и RAG поиском
- **Технологии**: LangChain, LangGraph, GigaChat, RAG API

#### Возможности Knowledge Base Agent:
- 🔍 **RAG поиск** - интеграция с внешней системой поиска документов
- 📊 **Классификация категорий** - автоматическое определение категории запроса через LLM
- 🤖 **LangGraph workflow** - структурированный граф обработки с этапами:
  1. Загрузка категорий и подкатегорий
  2. Классификация запроса пользователя
  3. Оптимизация поискового запроса  
  4. Поиск релевантных документов
  5. Генерация финального ответа
- 💭 **История диалога** - сохранение контекста беседы
- ⚙️ **Настраиваемые промпты** - все промпты вынесены в YAML конфигурацию
- 🔄 **Thinking процесс** - отправка промежуточных обновлений пользователю

#### Примеры запросов
```
"Какие есть корпоративные политики безопасности?"
"Как настроить API аутентификацию JWT?"
"Найди информацию про архитектуру микросервисов"
"Покажи документацию по REST API эндпоинтам"
"Какие процедуры разработки ПО используются?"
```

#### Процесс работы
1. Пользователь задает вопрос
2. Агент определяет подходящую категорию документов
3. Оптимизирует поисковый запрос для RAG API
4. Находит релевантные документы
5. Формирует ответ на основе найденной информации

## 🔧 Как добавить нового агента

### 1. Создайте класс агента

```typescript
// MyAgent.ts
import { BasePredefinedAgent } from './BasePredefinedAgent';
import { 
  PredefinedAgentInstance, 
  PredefinedAgentContext, 
  PredefinedAgentResponse 
} from './types/PredefinedAgentInterface';

export class MyAgent extends BasePredefinedAgent {
  readonly key = 'my-agent';
  readonly displayName = 'Мой Агент';
  readonly description = 'Описание возможностей агента';
  readonly version = '1.0.0';

  protected async processQuery(
    query: string,
    instance: PredefinedAgentInstance,
    context: PredefinedAgentContext
  ): Promise<PredefinedAgentResponse> {
    // Логика обработки запроса
    return {
      content: `Ответ на запрос: ${query}`,
      metadata: {
        processingTime: Date.now() - startTime
      }
    };
  }
}
```

### 2. Зарегистрируйте агента

```typescript
// PredefinedAgentRegistry.ts
private registerBuiltInAgents(): void {
  this.registerAgent(new KBAgent());
  this.registerAgent(new MyAgent()); // ← Добавьте сюда
}
```

### 3. Добавьте экспорт

```typescript
// index.ts
export { MyAgent } from './MyAgent';
```

### 4. Настройте в YAML

```yaml
scenarios:
  predefined:
    kb: "База знаний"
    my-agent: "Мой Агент"  # ← Добавьте здесь
```

## 🔄 Интеграция

### Backend режим (портал)
```typescript
// ChatServiceConfigurer.ts
const service = new ChatServiceImpl(sessionManager, gigachatOptions, ['simple', 'react', 'predefined']);
service.registerAgent(new PredefinedChatAgent(sessionManager, predefinedAgentRegistry));
```

### Frontend режим (плагин)
- Predefined агенты **НЕ доступны** в режиме плагина
- Работают только `simple` агенты через прокси

## 📊 API Реестра агентов

### Основные методы
```typescript
// Получить список агентов
const agents = registry.getAgentsList();

// Создать экземпляр агента
const instance = await registry.createAgentInstance('kb', config, sessionId);

// Выполнить запрос
const agent = registry.getAgent('kb');
const response = await agent.executeQuery(query, instance, context);

// Очистить сессию
await registry.destroySessionInstances(sessionId);
```

### Статистика
```typescript
const stats = registry.getUsageStatistics();
// { totalAgents: 1, totalInstances: 3, sessionCount: 2 }
```

## 🛡️ Обработка ошибок

### В агенте
```typescript
protected formatErrorMessage(error: Error): string {
  if (error.message.includes('GigaChat')) {
    return 'Временные проблемы с сервисом ИИ. Попробуйте позже.';
  }
  return 'Произошла ошибка при обработке запроса.';
}
```

### В реестре
- Автоматическое логирование ошибок
- Graceful degradation при недоступности агентов
- Cleanup экземпляров при ошибках

## 🔍 Отладка

### Включите отладочные логи
```bash
export VUE_APP_DEBUG=true
```

### Логи агентов
```
[PredefinedAgent:kb] Creating instance for session abc123
[PredefinedAgent:kb] Processing KB query: Какие есть политики...
[PredefinedAgentRegistry] Created instance of 'kb' for session 'abc123'
```

## ⚡ Производительность

### Оптимизации
- Переиспользование экземпляров агентов в рамках сессии
- Ленивая инициализация
- Автоматическая очистка неактивных сессий

### Мониторинг
- Метрики времени обработки в `response.metadata`
- Статистика использования через реестр
- Логирование производительности

## 🚀 Развертывание

### 1. Backend сборка
```bash
npm run build:backend
```

### 2. Проверка регистрации
- При запуске должен появиться лог: `Built-in agents registered successfully`
- KB агент должен быть доступен в `/new/chat/agents`

### 3. Тестирование
```bash
curl http://localhost:3030/new/chat/agents
# Должен вернуть список с predefined агентами
```

## 📚 Документация

### Полное руководство по KB агенту

**[📖 Читать полную документацию](../../../docs/kb-agent-guide.md)**

Полное руководство включает:
- 🏗️ Архитектура и технологии
- ⚙️ Настройка для разработки и продакшена
- 🚀 Развертывание в production
- 🔧 Управление конфигурацией
- 📊 Мониторинг и troubleshooting
- 🎯 Примеры кастомизации

### Примеры конфигураций

- **[configs/kb-agent-prompts.yaml](../../../configs/kb-agent-prompts.yaml)** - пример внешней конфигурации
- **[docs/examples/kb-agent-config.yaml](../../../docs/examples/kb-agent-config.yaml)** - пример использования в YAML
- **[docs/kb-agent-env-example.txt](../../../docs/kb-agent-env-example.txt)** - пример переменных окружения

## 🆘 Поддержка

При возникновении проблем:
1. Проверьте [полную документацию](../../../docs/kb-agent-guide.md#-troubleshooting)
2. Проверьте логи backend сервера
3. Убедитесь что режим работы = портальный
4. Проверьте конфигурацию YAML
