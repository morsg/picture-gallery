// Создаем экземпляр приложения Express
const express = require('express');

const cors = require('cors'); // Импортируем CORS

const logger = require('./middleware/logger'); // Импортируем наш logger

// Импортируем роуты
const paintingRoutes = require('./routes/paintingRoutes');

const app = express();
// process.env.PORT — для будущего деплоя на хостинге, а 5000 — для локальной разработки
const PORT = process.env.PORT || 5000;


// Это нужно, чтобы сервер мог понимать данные в формате JSON, которые приходят в теле запроса
// Middleware - ВАЖЕН ПОРЯДОК!
app.use(cors());                    // 1. CORS
app.use(express.json());            // 2. Парсинг JSON
app.use(logger);                    // 3. Логирование

// Routes
app.use('/api/paintings', paintingRoutes);

// Обработка несуществующих маршрутов
app.use('/{*splat}', (req, res) => {
 res.status(404).json({ message: 'Маршрут не найден' });
});


//В дальнейшем мы заменим это на подключение к базе данных MongoDB
let paintings = [
     { id: 1, title: 'Девочка с персиками', artist: 'Валентин Серов', year: 1887 },
     { id: 2, title: 'Черный квадрат', artist: 'Казимир Малевич', year: 1915 },
     { id: 3, title: 'Бурлаки на Волге', artist: 'Илья Репин', year: 1873 },
     { id: 4, title: 'Апофеоз войны', artist: 'Василий Верещагин', year: 1871 },
     { id: 5, title: 'Девятый вал', artist: 'Иван Айвазовский', year: 1850 },
     { id: 6, title: 'Черное море', artist: 'Иван Айвазовский', year: 1881 }

];


// GET /api/paintings — получить все картины
app.get('/api/paintings', (req, res) => {
     // Просто возвращаем массив paintings в формате JSON
     res.json(paintings);
});

// GET /api/paintings/:id — получить одну картину по ID
app.get('/api/paintings/:id', (req, res) => {
     // Находим картину в массиве по id из параметров запроса
     const painting = paintings.find(p => p.id === parseInt(req.params.id));

     // Если картина не найдена, возвращаем статус 404 и сообщение об ошибке
     if (!painting) {
     return res.status(404).json({ message: 'Картина с таким ID не найдена' });
     }

     // Если найдена — возвращаем ее
     res.json(painting);
});


// Запускаем сервер и слушаем порт
app.listen(PORT, () => {
     console.log(`Сервер запущен на порту ${PORT}`);
});


