const express = require('express');
const router = express.Router();



// Экспортируем роутер, чтобы подключить его в index.js
module.exports = router;


// Импортируем контроллеры
const paintingController = require('../controllers/paintingController');

// Подключаем контроллеры к маршрутам
router.get('/', paintingController.getPaintings);
router.get('/:id', paintingController.getPaintingById);
router.get('/info/gallery', paintingController.getGalleryInfo);




// Импортируем методы контроллера
const {
    getPaintings,
    getPaintingById,
    getFeaturedPaintings,
    getPaintingsByGenre,
    getGalleryInfo
} = require('../controllers/paintingController');

// GET /api/paintings — все картины, с опциональной фильтрацией по ?featured=true
router.get('/', getPaintings);

// GET /api/paintings/:id — получение картины по ID
router.get('/:id', getPaintingById);

// GET /api/paintings/featured — только избранные картины
router.get('/featured', getFeaturedPaintings);

// GET /api/paintings/genre/:genre — картины по жанру
router.get('/genre/:genre', getPaintingsByGenre);

router.get('/info/gallery', getGalleryInfo);      // GET /api/paintings/info/gallery


// Импортируем методы контроллера
const validateQueryParams = require('../middleware/validateQueryParams');

// GET /api/paintings — все картины, с опциональной фильтрацией по ?featured=true
router.get('/', validateQueryParams, getPaintings);