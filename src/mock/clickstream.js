/**
 * Заглушка для приема событий кликстрима.
 * Запускается командой [node src/mock/clickstream.js]
 */

const express = require('express');
const app = express();

const PORT = 3000;

// Middleware для обработки всех CORS-запросов вручную
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); // Разрешаем запросы от любых источников
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS'); // Разрешённые методы
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); // Разрешённые заголовки
  res.setHeader('Access-Control-Allow-Credentials', 'true'); // Разрешаем отправку cookie (если нужно)
  next();
});

// Обработка preflight-запросов (OPTIONS)
app.options('*', (req, res) => {
  res.sendStatus(200);
});

// Middleware для парсинга тела запроса
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Обработка всех остальных запросов
app.all('*', (req, res) => {
  console.log('--- Новый запрос ---');
  console.log('Метод:', req.method);
  console.log('Путь:', req.path);
  console.log('Заголовки:', req.headers);
  console.log('Параметры URL:', req.query);
  console.log('Тело запроса:', JSON.stringify(req.body, null, 2));
  console.log('--------------------');

  res.status(200).send('OK');
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
