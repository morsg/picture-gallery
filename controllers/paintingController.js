// Информация о галерее, кол-во картин
const getGalleryInfo = (req, res) => {
    const galleryInfo = {
        totalPaintings: paintings.length,
        message: `Количество картин: ${paintings.length}`,
    };
    
    res.json(galleryInfo);
};


// Импортируем наши данные
const paintings = require('../data/paintingsData');



// Переработка системы ошибок для Получения картины по id, для получения картины по жанру и для получения избранных картин
const getPaintingById = (req, res) => {
    try {
        const paintingId = parseInt(req.params.id);
        const painting = paintings.find(p => p.id === paintingId);
        if (!painting) {
            return sendError(res, ERROR_TYPES.NOT_FOUND, `Картина с ID ${paintingId} не найдена`);
        }
        res.json({
            success: true,
            data: painting
        });
    } catch (error) {
        console.error('Ошибка в getPaintingById:', error);
        sendError(res, ERROR_TYPES.SERVER_ERROR, 'Не удалось получить данные картины');
    }
};


const getPaintingsByGenre = (req, res) => {
    try {
        const genre = req.params.genre.toLowerCase();
        const filteredPaintings = paintings.filter(painting => painting.genre.some(g => g.toLowerCase().includes(genre))
        );
        if (filteredPaintings.length === 0) {
            return sendError(res, ERROR_TYPES.NOT_FOUND, `Картины в жанре '${genre}' не найдены`);
        }
        res.json({
            success: true,
            count: filteredPaintings.length,
            genre: genre,
            data: filteredPaintings
        });
    } catch (error) {
        console.error('Ошибка в getPaintingsByGenre:', error);
        sendError(res, ERROR_TYPES.SERVER_ERROR, 'Не удалось отфильтровать картины по жанру');
    }
};


const getFeaturedPaintings = (req, res) => {
    try {
        const featuredPaintings = paintings.filter(painting => painting.isFeatured);
        if (featuredPaintings.length === 0) {
            return sendError(res, ERROR_TYPES.NOT_FOUND, 'Нет featured картин в галерее');
        }
        res.json({
            success: true,
            count: featuredPaintings.length,
            data: featuredPaintings
        });
        } catch (error) {
            console.error('Ошибка в getFeaturedPaintings:', error);
            sendError(res, ERROR_TYPES.SERVER_ERROR, 'Не удалось получить featured картины');
        }
};



const { ERROR_TYPES, sendError } = require('../utils/errors');

const {
    applySearch,
    applyFilters,
    applySorting,
    applyPagination
} = require('../utils/paintingUtils');

// Получить все картины с поддержкой фильтрации, поиска и пагинации
const getPaintings = (req, res) => {
    try {
        // Извлекаем параметры запроса со значениями по умолчанию
        const {
            page = 1, // Номер страницы (по умолчанию 1)
            limit = 10, // Количество записей на страницу (по умолчанию 10)
            search, // Текстовый поиск по названию, художнику, описанию
            genre,
            artist,
            minYear,
            maxYear,
            minPrice,
            maxPrice,
            featured,
            sortBy = 'id',
            sortOrder = 'asc'
        } = req.query;

       // Последовательно применяем обработку данных
        let result = paintings;

        // 1. Поиск по тексту
         result = applySearch(paintings, search?.toLowerCase());

        // 2. Фильтрация 
        result = applyFilters(result, { 
            genre, 
            artist, 
            minYear, 
            maxYear, 
            minPrice, 
            maxPrice, 
            featured 
        });

        // 3. Сортировка
        result = applySorting(result, sortBy, sortOrder);

        // 3. Пагинация
        const {data, pagination} = applyPagination(result, page, limit);
        // Метаинформация о доступных фильтрах
        const availableFilters = {
            genres: [...new Set(paintings.flatMap(p => p.genre))], // Уникальные жанры
            artists: [...new Set(paintings.map(p => p.artist))], // Уникальные художники
            years: {
                min: Math.min(...paintings.map(p => p.year)), // Минимальный год
                max: Math.max(...paintings.map(p => p.year)) // Максимальный год
            },
            prices: {
                min: Math.min(...paintings.map(p => p.price).filter(p => p > 0)), // Минимальная цена (исключая 0)
                max: Math.max(...paintings.map(p => p.price)) // Максимальная цена
            },
             featured: ['true', 'false'],
            sortableFields: [
                'id', 'title', 'artist', 'year', 'price',
                'dimensions.width', 'dimensions.height'
            ]
        };

        // Формируем ответ
        const response = {
            success: true,
            pagination, // Данные о пагинации
            filters: {
                applied: Object.keys(req.query).length > 0 ? req.query : null, // Применённые фильтры
                available: availableFilters // Доступные значения для фильтров
            },
            data // Отфильтрованные картины
        };

            res.json(response);
    // Новая система ошибок
    } catch (error) {
        console.error('Ошибка в getPaintings:', error);
        sendError(res, ERROR_TYPES.SERVER_ERROR, 'Не удалось получить список картин');
    }
};

module.exports = {
  getPaintings,
  getPaintingById,
  getGalleryInfo,
  getFeaturedPaintings,    
  getPaintingsByGenre    
};