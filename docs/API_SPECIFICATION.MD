# RAG System API Documentation v2.0

Полная документация REST API для системы поиска и анализа документов с использованием RAG (Retrieval-Augmented Generation).

## 📋 Содержание

- [Обзор системы](#обзор-системы)
- [Базовая информация](#базовая-информация)
- [Аутентификация](#аутентификация)
- [Управление документами](#управление-документами)
- [Поиск документов](#поиск-документов)
- [Управление категориями](#управление-категориями)
- [Управление подкатегориями](#управление-подкатегориями)
- [Управление тегами](#управление-тегами)
- [Интеграция с Confluence](#интеграция-с-confluence)
- [Системная информация](#системная-информация)
- [Модели данных](#модели-данных)
- [Примеры использования](#примеры-использования)
- [Коды ошибок](#коды-ошибок)

## 🏗️ Обзор системы

RAG System v2.0 предоставляет мощную платформу для индексации, поиска и анализа документов с использованием современных технологий машинного обучения.

### Ключевые возможности

- 🧠 **Гибридный поиск**: комбинация векторного и полнотекстового поиска
- 📁 **Иерархическая организация**: категории и подкатегории документов
- 🏷️ **Гибкая система тегов**: цветовая кодировка и описания
- 🔍 **Поиск по чанкам**: детальный анализ фрагментов документов
- 🔗 **Confluence интеграция**: импорт с поддержкой различных типов аутентификации
- 🇷🇺 **BGE-M3 эмбеддинги**: современная модель для русского языка

### Архитектура

- **Backend**: FastAPI + PostgreSQL + pgvector
- **Embeddings**: Ollama + BGE-M3 (1024 dimensions)
- **Search**: Hybrid (vector + full-text) with reranking
- **Storage**: PostgreSQL с векторными индексами

## 🌐 Базовая информация

### Серверы

- **Development**: `http://localhost:8000`
- **Production**: `https://api.rag-system.com`

### Версионирование

API использует семантическое версионирование. Текущая версия: **2.0.0**

### Форматы данных

- **Request/Response**: JSON
- **Charset**: UTF-8
- **Date format**: ISO 8601 (`2024-01-15T10:30:00Z`)

## 🔐 Аутентификация

В текущей версии аутентификация не требуется. В будущих версиях планируется добавление JWT токенов.

## 📄 Управление документами

### 📋 Получить список документов

Возвращает список документов с поддержкой фильтрации и пагинации.

```http
GET /documents
```

#### Параметры запроса

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|--------------|----------|
| `limit` | integer | 50 | Количество документов (1-100) |
| `offset` | integer | 0 | Смещение от начала |
| `category_id` | integer | null | Фильтр по категории |
| `subcategory_id` | integer | null | Фильтр по подкатегории |
| `file_type` | string | null | Фильтр по типу файла |

#### Пример запроса

```bash
curl "http://localhost:8000/documents?limit=20&category_id=1&file_type=md"
```

#### Пример ответа

```json
[
  {
    "id": 1,
    "title": "API документация",
    "summary": "Документация REST API",
    "url": "https://confluence.company.com/api-docs",
    "file_type": "md",
    "file_size": 15420,
    "category_id": 1,
    "category_name": "Техническая документация",
    "subcategory_id": 2,
    "subcategory_name": "API",
    "tags": [
      {
        "id": 1,
        "name": "важно",
        "color": "#dc3545"
      }
    ],
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-20T14:45:00Z",
    "is_active": true
  }
]
```

### ➕ Создать новый документ

Создает новый документ в системе с автоматической обработкой.

```http
POST /documents
```

#### Тело запроса

```json
{
  "title": "Руководство по API",
  "content": "Это руководство описывает использование REST API...",
  "summary": "Краткое руководство по API",
  "url": "https://docs.company.com/api",
  "category_id": 1,
  "subcategory_id": 3,
  "tag_ids": [1, 2, 5],
  "file_type": "md"
}
```

#### Обязательные поля

- `title` (string): Название документа
- `content` (string): Содержимое документа

#### Опциональные поля

- `summary` (string): Краткое содержание
- `url` (string): URL оригинального документа
- `category_id` (integer): ID категории
- `subcategory_id` (integer): ID подкатегории
- `tag_ids` (array): Массив ID тегов
- `file_type` (string): Тип файла (txt, pdf, docx, md, html)

#### Пример запроса

```bash
curl -X POST "http://localhost:8000/documents" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Техническая спецификация",
    "content": "Подробная техническая спецификация системы...",
    "summary": "Спецификация архитектуры",
    "url": "https://docs.company.com/tech-spec",
    "category_id": 1,
    "subcategory_id": 3,
    "tag_ids": [1, 2, 5],
    "file_type": "pdf"
  }'
```

#### Процесс обработки

1. Сохранение метаданных в базу данных
2. Разбиение контента на чанки (размер: 1000 символов, перекрытие: 200)
3. Генерация эмбеддингов для каждого чанка
4. Создание индексов для поиска
5. Установка статуса `processed_at`

#### Пример ответа

```json
{
  "id": 42,
  "title": "Техническая спецификация",
  "content": "Подробная техническая спецификация системы...",
  "summary": "Спецификация архитектуры",
  "url": "https://docs.company.com/tech-spec",
  "file_type": "pdf",
  "file_size": 25600,
  "category": {
    "id": 1,
    "name": "Техническая документация",
    "description": "Техническая документация, руководства, спецификации"
  },
  "subcategory": {
    "id": 3,
    "name": "Архитектура",
    "category_id": 1
  },
  "tags": [
    {
      "id": 1,
      "name": "важно",
      "color": "#dc3545"
    }
  ],
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "processed_at": "2024-01-15T10:31:15Z",
  "is_active": true
}
```

### 📖 Получить документ по ID

Возвращает полную информацию о документе.

```http
GET /documents/{document_id}
```

#### Параметры пути

- `document_id` (integer): ID документа

#### Пример запроса

```bash
curl "http://localhost:8000/documents/42"
```

### ✏️ Обновить документ

Обновляет существующий документ. При изменении содержимого автоматически пересчитываются эмбеддинги.

```http
PUT /documents/{document_id}
```

#### Тело запроса

```json
{
  "title": "Обновленное название",
  "summary": "Обновленное краткое содержание",
  "category_id": 2
}
```

#### Пример запроса

```bash
curl -X PUT "http://localhost:8000/documents/42" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Обновленная спецификация",
    "summary": "Новое описание архитектуры"
  }'
```

### 🗑️ Удалить документ

Выполняет мягкое удаление документа (устанавливает `is_active = false`).

```http
DELETE /documents/{document_id}
```

#### Пример запроса

```bash
curl -X DELETE "http://localhost:8000/documents/42"
```

#### Пример ответа

```json
{
  "message": "Документ успешно удален"
}
```

## 🔍 Поиск документов

### 🎯 Гибридный поиск

Выполняет поиск по документам с комбинированием различных алгоритмов.

```http
POST /search
```

#### Тело запроса

```json
{
  "text": "API аутентификация JWT токены",
  "k": 10,
  "search_type": "hybrid",
  "category_name": "Техническая документация",
  "subcategory_name": "API",
  "similarity_threshold": 0.7,
  "text_weight": 0.3,
  "vector_weight": 0.7
}
```

#### Параметры поиска

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|--------------|----------|
| `text` | string | - | **Обязательный.** Поисковый запрос |
| `k` | integer | 10 | Количество результатов (1-100) |
| `search_type` | enum | "hybrid" | Тип поиска: hybrid, vector, fulltext |
| `category_filter` | integer | null | Фильтр по ID категории |
| `subcategory_filter` | integer | null | Фильтр по ID подкатегории |
| `category_name` | string | null | Фильтр по названию категории |
| `subcategory_name` | string | null | Фильтр по названию подкатегории |
| `tag_filters` | array | null | Массив ID тегов |
| `similarity_threshold` | float | 0.65 | Порог схожести (0.0-1.0) |
| `text_weight` | float | 0.3 | Вес полнотекстового поиска (0.0-1.0) |
| `vector_weight` | float | 0.7 | Вес векторного поиска (0.0-1.0) |

#### Типы поиска

1. **hybrid** - Комбинирует векторный и полнотекстовый поиск (рекомендуется)
2. **vector** - Только семантический поиск по эмбеддингам
3. **fulltext** - Только полнотекстовый поиск по ключевым словам

#### Примеры запросов

**Простой поиск:**
```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "API аутентификация",
    "k": 5
  }'
```

**Поиск с фильтрами:**
```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "документация REST API",
    "k": 10,
    "search_type": "hybrid",
    "category_name": "Техническая документация",
    "subcategory_name": "API",
    "similarity_threshold": 0.8
  }'
```

**Только векторный поиск:**
```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "как настроить авторизацию",
    "k": 15,
    "search_type": "vector",
    "similarity_threshold": 0.8,
    "vector_weight": 1.0,
    "text_weight": 0.0
  }'
```

#### Пример ответа

```json
[
  {
    "document_id": 1,
    "title": "API Authentication Guide",
    "summary": "Руководство по аутентификации API",
    "url": "https://docs.company.com/auth",
    "category_name": "Техническая документация",
    "subcategory_name": "API",
    "tags": ["важно", "API", "безопасность"],
    "text_score": 0.85,
    "vector_score": 0.92,
    "combined_score": 0.89,
    "match_type": "hybrid",
    "relevant_chunks": [
      {
        "chunk_id": 15,
        "content": "Для аутентификации API используются JWT токены. Токен должен передаваться в заголовке Authorization в формате Bearer {token}...",
        "chunk_index": 2,
        "text_score": 0.85,
        "vector_score": 0.92,
        "combined_score": 0.89
      },
      {
        "chunk_id": 16,
        "content": "Срок действия JWT токена составляет 24 часа. После истечения токена необходимо получить новый...",
        "chunk_index": 3,
        "text_score": 0.78,
        "vector_score": 0.84,
        "combined_score": 0.82
      }
    ]
  }
]
```

### 📑 Поиск по чанкам

Выполняет поиск непосредственно по фрагментам документов.

```http
POST /search/chunks
```

#### Параметры запроса

- `document_id` (query, integer): ID документа для поиска (опционально)

#### Тело запроса

Аналогично обычному поиску, но возвращает чанки вместо документов.

#### Пример запроса

```bash
curl -X POST "http://localhost:8000/search/chunks?document_id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "JWT токены",
    "k": 5,
    "search_type": "hybrid"
  }'
```

#### Пример ответа

```json
[
  {
    "chunk_id": 15,
    "document_id": 1,
    "document_title": "API Authentication Guide",
    "chunk_content": "Для аутентификации API используются JWT токены...",
    "chunk_index": 2,
    "text_score": 0.85,
    "vector_score": 0.92,
    "combined_score": 0.89
  }
]
```

## 🗂️ Управление категориями

Категории обеспечивают иерархическую организацию документов.

### 📋 Получить все категории

```http
GET /categories
```

#### Пример запроса

```bash
curl "http://localhost:8000/categories"
```

#### Пример ответа

```json
[
  {
    "id": 1,
    "name": "Техническая документация",
    "description": "Документация по API, архитектуре и технической поддержке",
    "created_at": "2024-01-10T09:00:00Z",
    "updated_at": "2024-01-10T09:00:00Z"
  },
  {
    "id": 2,
    "name": "Правовые документы",
    "description": "Договоры, соглашения, нормативные акты",
    "created_at": "2024-01-10T09:05:00Z",
    "updated_at": "2024-01-10T09:05:00Z"
  }
]
```

### ➕ Создать категорию

```http
POST /categories
```

#### Тело запроса

```json
{
  "name": "Техническая документация",
  "description": "Документация по API, архитектуре и технической поддержке"
}
```

#### Обязательные поля

- `name` (string): Название категории

#### Пример запроса

```bash
curl -X POST "http://localhost:8000/categories" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Образовательные материалы",
    "description": "Учебные пособия, курсы, лекции"
  }'
```

### 📖 Получить категорию по ID

```http
GET /categories/{category_id}
```

#### Пример запроса

```bash
curl "http://localhost:8000/categories/1"
```

### ✏️ Обновить категорию

```http
PUT /categories/{category_id}
```

#### Тело запроса

```json
{
  "name": "Обновленное название",
  "description": "Обновленное описание"
}
```

### 🗑️ Удалить категорию

```http
DELETE /categories/{category_id}
```

⚠️ **Важно**: При удалении категории все связанные подкатегории также удаляются. Документы остаются, но `category_id` устанавливается в `NULL`.

## 📂 Управление подкатегориями

Подкатегории обеспечивают более детальную классификацию внутри категорий.

### 📋 Получить подкатегории

```http
GET /subcategories
```

#### Параметры запроса

- `category_id` (query, integer): Фильтр по родительской категории

#### Примеры запросов

```bash
# Все подкатегории
curl "http://localhost:8000/subcategories"

# Подкатегории конкретной категории
curl "http://localhost:8000/subcategories?category_id=1"
```

### ➕ Создать подкатегорию

```http
POST /subcategories
```

#### Тело запроса

```json
{
  "name": "API документация",
  "description": "REST API, GraphQL, WebSocket документация",
  "category_id": 1
}
```

#### Обязательные поля

- `name` (string): Название подкатегории
- `category_id` (integer): ID родительской категории

#### Пример запроса

```bash
curl -X POST "http://localhost:8000/subcategories" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Архитектура",
    "description": "Архитектурные решения и диаграммы",
    "category_id": 1
  }'
```

### 📖 Получить подкатегорию по ID

```http
GET /subcategories/{subcategory_id}
```

### ✏️ Обновить подкатегорию

```http
PUT /subcategories/{subcategory_id}
```

### 🗑️ Удалить подкатегорию

```http
DELETE /subcategories/{subcategory_id}
```

## 🏷️ Управление тегами

Теги обеспечивают гибкую маркировку документов с цветовой кодировкой.

### 📋 Получить все теги

```http
GET /tags
```

#### Пример ответа

```json
[
  {
    "id": 1,
    "name": "важно",
    "description": "Важные документы",
    "color": "#dc3545",
    "created_at": "2024-01-10T09:00:00Z",
    "updated_at": "2024-01-10T09:00:00Z"
  },
  {
    "id": 2,
    "name": "срочно", 
    "description": "Срочные документы",
    "color": "#fd7e14",
    "created_at": "2024-01-10T09:05:00Z",
    "updated_at": "2024-01-10T09:05:00Z"
  }
]
```

### ➕ Создать тег

```http
POST /tags
```

#### Тело запроса

```json
{
  "name": "важно",
  "description": "Важные документы, требующие особого внимания",
  "color": "#dc3545"
}
```

#### Обязательные поля

- `name` (string): Название тега

#### Опциональные поля

- `description` (string): Описание тега
- `color` (string): Цвет в hex формате (по умолчанию: #007bff)

#### Пример запроса

```bash
curl -X POST "http://localhost:8000/tags" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "архив",
    "description": "Архивные документы",
    "color": "#6c757d"
  }'
```

### 📖 Получить тег по ID

```http
GET /tags/{tag_id}
```

### ✏️ Обновить тег

```http
PUT /tags/{tag_id}
```

### 🗑️ Удалить тег

```http
DELETE /tags/{tag_id}
```

## 🔗 Интеграция с Confluence

Система поддерживает импорт страниц из Confluence с различными типами аутентификации.

### 🔐 Типы аутентификации

#### 1. Базовая аутентификация

```json
{
  "base_url": "https://confluence.company.com",
  "auth_type": "basic",
  "username": "user@company.com",
  "password": "password123"
}
```

#### 2. mTLS аутентификация

```json
{
  "base_url": "https://confluence.company.com",
  "auth_type": "mtls",
  "client_cert": "LS0tLS1CRUdJTi...",
  "client_key": "LS0tLS1CRUdJTi...",
  "ca_cert": "LS0tLS1CRUdJTi..."
}
```

#### 3. SAML аутентификация

```json
{
  "base_url": "https://confluence.company.com",
  "auth_type": "saml",
  "saml_username": "saml_user",
  "saml_password": "saml_password"
}
```

#### 4. Комбинированная (mTLS + SAML)

```json
{
  "base_url": "https://confluence.company.com",
  "auth_type": "saml",
  "use_mtls_saml": true,
  "client_cert": "LS0tLS1CRUdJTi...",
  "client_key": "LS0tLS1CRUdJTi...",
  "ca_cert": "LS0tLS1CRUdJTi...",
  "saml_username": "saml_user",
  "saml_password": "saml_password"
}
```

### 📥 Импорт страницы

```http
POST /confluence/import
```

#### Тело запроса

```json
{
  "page_url": "https://confluence.company.com/pages/123456",
  "credentials": {
    "base_url": "https://confluence.company.com",
    "auth_type": "basic",
    "username": "user@company.com",
    "password": "password123"
  },
  "category_id": 1,
  "subcategory_id": 3,
  "tag_ids": [1, 2],
  "use_advanced_parsing": true,
  "use_markdown_tables": true,
  "recursive": false,
  "max_depth": 2
}
```

#### Основные параметры

| Параметр | Тип | Описание |
|----------|-----|----------|
| `page_url` | string | **Обязательный.** URL страницы Confluence |
| `credentials` | object | **Обязательный.** Учетные данные |
| `category_id` | integer | ID категории для нового документа |
| `subcategory_id` | integer | ID подкатегории |
| `tag_ids` | array | Массив ID тегов |
| `use_advanced_parsing` | boolean | Продвинутый парсинг HTML (по умолчанию: true) |
| `use_markdown_tables` | boolean | Конвертация таблиц в Markdown (по умолчанию: true) |
| `recursive` | boolean | Рекурсивный импорт дочерних страниц (по умолчанию: false) |
| `max_depth` | integer | Максимальная глубина рекурсии (по умолчанию: 3) |

#### Примеры запросов

**Базовый импорт:**
```bash
curl -X POST "http://localhost:8000/confluence/import" \
  -H "Content-Type: application/json" \
  -d '{
    "page_url": "https://confluence.company.com/pages/123456",
    "credentials": {
      "base_url": "https://confluence.company.com",
      "auth_type": "basic",
      "username": "user@company.com",
      "password": "password123"
    },
    "category_id": 1
  }'
```

**Рекурсивный импорт:**
```bash
curl -X POST "http://localhost:8000/confluence/import" \
  -H "Content-Type: application/json" \
  -d '{
    "page_url": "https://confluence.company.com/pages/123456",
    "credentials": {
      "base_url": "https://confluence.company.com",
      "auth_type": "basic",
      "username": "user@company.com",
      "password": "password123"
    },
    "recursive": true,
    "max_depth": 2,
    "category_id": 1,
    "tag_ids": [1, 3]
  }'
```

#### Пример ответа

```json
{
  "success": true,
  "document_id": 42,
  "document_ids": [42, 43, 44],
  "message": "Рекурсивный импорт завершен! Импортировано 3 страниц",
  "total_imported": 3,
  "errors": []
}
```

### 🔍 Поиск в Confluence

```http
POST /confluence/search
```

#### Тело запроса

```json
{
  "query": "API документация",
  "credentials": {
    "base_url": "https://confluence.company.com",
    "auth_type": "basic",
    "username": "user@company.com",
    "password": "password123"
  },
  "space_key": "DEV",
  "limit": 20
}
```

#### Пример запроса

```bash
curl -X POST "http://localhost:8000/confluence/search" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "архитектура",
    "credentials": {
      "base_url": "https://confluence.company.com",
      "auth_type": "basic",
      "username": "user@company.com", 
      "password": "password123"
    },
    "space_key": "PROJ",
    "limit": 10
  }'
```

### 🌐 Получить пространства

```http
POST /confluence/spaces
```

#### Тело запроса

```json
{
  "base_url": "https://confluence.company.com",
  "auth_type": "basic",
  "username": "user@company.com",
  "password": "password123"
}
```

### 🔧 Тестирование подключения

```http
POST /confluence/test-connection
```

#### Тело запроса

```json
{
  "base_url": "https://confluence.company.com",
  "auth_type": "basic",
  "username": "user@company.com",
  "password": "password123"
}
```

#### Пример ответа

```json
{
  "success": true,
  "message": "Подключение к Confluence успешно!",
  "user_info": {
    "username": "user@company.com",
    "displayName": "John Doe",
    "accountId": "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077"
  }
}
```

## ⚙️ Системная информация

### 🏥 Проверка состояния

```http
GET /health
```

#### Пример запроса

```bash
curl "http://localhost:8000/health"
```

#### Пример ответа

```json
{
  "status": "healthy",
  "version": "2.0.0"
}
```

### 📊 Настройки чанков

```http
GET /chunking-settings
```

#### Пример ответа

```json
{
  "chunk_size": 1000,
  "chunk_overlap": 200,
  "chunk_separators": ["\n\n", "\n", ". ", "! ", "? ", " ", ""],
  "description": {
    "chunk_size": "Размер одного чанка в символах",
    "chunk_overlap": "Количество символов перекрытия между соседними чанками",
    "chunk_separators": "Разделители по приоритету (от наиболее предпочтительных к менее предпочтительным)"
  }
}
```

## 📝 Модели данных

### DocumentCreate

```json
{
  "title": "string",           // Обязательно
  "content": "string",         // Обязательно
  "summary": "string",         // Опционально
  "url": "string",            // Опционально
  "category_id": 1,           // Опционально
  "subcategory_id": 1,        // Опционально
  "tag_ids": [1, 2, 3],       // Опционально
  "file_type": "txt"          // По умолчанию: "txt"
}
```

### SearchQuery

```json
{
  "text": "string",                    // Обязательно
  "k": 10,                          // По умолчанию: 10
  "search_type": "hybrid",          // По умолчанию: "hybrid"
  "category_filter": 1,             // Опционально
  "subcategory_filter": 1,          // Опционально
  "category_name": "string",        // Опционально
  "subcategory_name": "string",     // Опционально
  "tag_filters": [1, 2],            // Опционально
  "similarity_threshold": 0.65,     // По умолчанию: 0.65
  "text_weight": 0.3,               // По умолчанию: 0.3
  "vector_weight": 0.7              // По умолчанию: 0.7
}
```

### SearchResult

```json
{
  "document_id": 1,
  "title": "string",
  "summary": "string",
  "url": "string",
  "category_name": "string",
  "subcategory_name": "string",
  "tags": ["string"],
  "text_score": 0.85,
  "vector_score": 0.92,
  "combined_score": 0.89,
  "match_type": "hybrid",
  "relevant_chunks": [
    {
      "chunk_id": 15,
      "content": "string",
      "chunk_index": 2,
      "text_score": 0.85,
      "vector_score": 0.92,
      "combined_score": 0.89
    }
  ]
}
```

## 💡 Примеры использования

### Python с requests

```python
import requests

# Базовый URL API
BASE_URL = "http://localhost:8000"

# Создание документа
doc_data = {
    "title": "Новая документация",
    "content": "Содержимое документа...",
    "category_id": 1,
    "tag_ids": [1, 2]
}

response = requests.post(f"{BASE_URL}/documents", json=doc_data)
new_doc = response.json()
print(f"Создан документ с ID: {new_doc['id']}")

# Поиск документов
search_data = {
    "text": "API аутентификация",
    "k": 5,
    "search_type": "hybrid",
    "category_name": "Техническая документация"
}

response = requests.post(f"{BASE_URL}/search", json=search_data)
results = response.json()
print(f"Найдено {len(results)} документов")

for result in results:
    print(f"- {result['title']} (оценка: {result['combined_score']:.2f})")
```

### JavaScript/TypeScript

```javascript
const BASE_URL = 'http://localhost:8000';

// Функция для поиска
async function searchDocuments(query, filters = {}) {
  const searchData = {
    text: query,
    k: 10,
    search_type: 'hybrid',
    ...filters
  };

  const response = await fetch(`${BASE_URL}/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(searchData)
  });

  return response.json();
}

// Использование
searchDocuments('API документация', {
  category_name: 'Техническая документация',
  similarity_threshold: 0.8
}).then(results => {
  console.log(`Найдено ${results.length} документов`);
  results.forEach(result => {
    console.log(`- ${result.title} (${result.combined_score.toFixed(2)})`);
  });
});

// Создание категории
async function createCategory(name, description) {
  const response = await fetch(`${BASE_URL}/categories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name,
      description
    })
  });

  return response.json();
}
```

### Shell скрипты

```bash
#!/bin/bash

BASE_URL="http://localhost:8000"

# Функция для поиска
search_documents() {
    local query="$1"
    local category="$2"
    
    curl -s -X POST "$BASE_URL/search" \
        -H "Content-Type: application/json" \
        -d "{
            \"text\": \"$query\",
            \"k\": 5,
            \"category_name\": \"$category\"
        }" | jq '.[] | "\(.title) (\(.combined_score))"'
}

# Функция для создания документа
create_document() {
    local title="$1"
    local content="$2"
    local category_id="$3"
    
    curl -s -X POST "$BASE_URL/documents" \
        -H "Content-Type: application/json" \
        -d "{
            \"title\": \"$title\",
            \"content\": \"$content\",
            \"category_id\": $category_id
        }" | jq '.id'
}

# Использование
search_documents "API" "Техническая документация"
doc_id=$(create_document "Новый документ" "Содержимое" 1)
echo "Создан документ с ID: $doc_id"
```

## ⚠️ Коды ошибок

### HTTP статусы

- **200** - Успешный запрос
- **400** - Некорректный запрос (ошибка валидации)
- **404** - Ресурс не найден
- **500** - Внутренняя ошибка сервера

### Примеры ошибок

#### Ошибка валидации

```json
{
  "detail": "Поле 'title' обязательно для заполнения"
}
```

#### Документ не найден

```json
{
  "detail": "Документ не найден"
}
```

#### Ошибка поиска

```json
{
  "detail": "Не удалось выполнить поиск: недостаточно данных"
}
```

#### Ошибка Confluence

```json
{
  "detail": "Ошибка подключения к Confluence: Authentication failed"
}
```

## 🔗 OpenAPI спецификация

Полная OpenAPI 3.0.3 спецификация доступна по адресу:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **JSON**: http://localhost:8000/openapi.json

## 📞 Поддержка

- **Email**: support@rag-system.com
- **Documentation**: https://docs.rag-system.com
- **GitHub**: https://github.com/company/rag-system

---

*RAG System API Documentation v2.0 - Создано для эффективной работы с документами и знаниями*