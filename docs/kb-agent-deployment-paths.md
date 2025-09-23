# 📂 KB Agent - Управление путями конфигурации

## 🎯 Краткий ответ на вопрос

**Да, собранная система сможет получить содержимое файла `KB_AGENT_CONFIG_PATH=./configs/kb-agent-prompts.yaml`** ✅

## 🔍 Как это работает

### 1. Логика резолвинга путей:

```typescript
// В ConfigLoader.ts
if (path.isAbsolute(externalConfigPath)) {
  this.configPath = externalConfigPath;  // Абсолютный путь используется как есть
} else {
  this.configPath = path.resolve(process.cwd(), externalConfigPath);  // Относительный от CWD
}
```

### 2. Process.cwd() в разных окружениях:

| Окружение | process.cwd() | Результат для `./configs/kb-agent-prompts.yaml` |
|-----------|---------------|--------------------------------------------------|
| **Разработка** | `/Users/user/project` | `/Users/user/project/configs/kb-agent-prompts.yaml` |
| **Docker** | `/app` | `/app/configs/kb-agent-prompts.yaml` |
| **Продакшен** | `/opt/dochub` | `/opt/dochub/configs/kb-agent-prompts.yaml` |
| **PM2/Node** | Папка запуска | `{папка_запуска}/configs/kb-agent-prompts.yaml` |

## ⚙️ Рекомендованные настройки

### 🔧 Для разработки:
```bash
# .env
KB_AGENT_CONFIG_PATH=./configs/kb-agent-prompts.yaml
```

### 🐳 Для Docker:
```dockerfile
# Dockerfile
COPY configs /app/configs
ENV KB_AGENT_CONFIG_PATH=/app/configs/kb-agent-prompts.yaml
```

### 🚀 Для продакшена:
```bash
# .env или системные переменные
KB_AGENT_CONFIG_PATH=/opt/dochub/configs/kb-agent-prompts.yaml
```

## 🔧 Troubleshooting

### Если файл не найден:

1. **Проверьте логи:**
   ```
   [ConfigLoader] Failed to load KB agent configuration from {path}
   [ConfigLoader] Process CWD: {current_working_directory}
   [ConfigLoader] Environment KB_AGENT_CONFIG_PATH: {value}
   ```

2. **Проверьте существование файла:**
   ```bash
   # В контейнере/сервере
   ls -la /app/configs/kb-agent-prompts.yaml
   
   # Проверьте права доступа
   stat /app/configs/kb-agent-prompts.yaml
   ```

3. **Альтернативы:**
   - Используйте абсолютные пути для надежности
   - Убедитесь что файл копируется в Docker образ
   - Проверьте что рабочая директория правильная

## 🛡️ Failsafe механизм

Если внешний файл не найден, система автоматически использует встроенную конфигурацию:
```
src/backend/services/agents/config/kb-agent-prompts.yaml
```

## ✅ Итог

**Система корректно работает с относительными путями**, но для продакшена рекомендуется использовать **абсолютные пути** для избежания проблем с рабочими директориями.
