
// Поиск по тексту в полях title, artist, description
const applySearch = (paintings, searchTerm) => {
    if (!searchTerm) return paintings;
    
    return paintings.filter(painting => 
        painting.title.toLowerCase().includes(searchTerm) ||
        painting.artist.toLowerCase().includes(searchTerm) ||
        painting.description.toLowerCase().includes(searchTerm)
    );
};

// Применение фильтров (обновленная версия)
const applyFilters = (paintings, filters) => {
    let filtered = [...paintings];
    
    // Фильтрация по жанру
    if (filters.genre) {
        const genreTerm = filters.genre.toLowerCase();
        filtered = filtered.filter(painting => 
            painting.genre.some(g => g.toLowerCase().includes(genreTerm))
        );
    }
    
    // Фильтрация по художнику
    if (filters.artist) {
        const artistTerm = filters.artist.toLowerCase();
        filtered = filtered.filter(painting => 
            painting.artist.toLowerCase().includes(artistTerm)
        );
    }
    
    // Фильтрация по минимальному году
    if (filters.minYear) {
        const minYear = parseInt(filters.minYear);
        if (!isNaN(minYear)) {
            filtered = filtered.filter(painting => painting.year >= minYear);
        }
    }
    
    // Фильтрация по максимальному году
    if (filters.maxYear) {
        const maxYear = parseInt(filters.maxYear);
        if (!isNaN(maxYear)) {
            filtered = filtered.filter(painting => painting.year <= maxYear);
        }
    }
    
    // Фильтрация по минимальной цене
    if (filters.minPrice) {
        const minPrice = parseInt(filters.minPrice);
        if (!isNaN(minPrice)) {
            filtered = filtered.filter(painting => painting.price >= minPrice);
        }
    }
    
    // Фильтрация по максимальной цене
    if (filters.maxPrice) {
        const maxPrice = parseInt(filters.maxPrice);
        if (!isNaN(maxPrice)) {
            filtered = filtered.filter(painting => painting.price <= maxPrice);
        }
    }
    
    // Фильтрация по статусу featured
    if (filters.featured !== undefined) {
        const featured = filters.featured === 'true';
        filtered = filtered.filter(painting => painting.isFeatured === featured);
    }
    
    return filtered;
};

// Сортировка картин
const applySorting = (paintings, sortBy = 'id', sortOrder = 'asc') => {
    if (!sortBy) return paintings;
    
    const sorted = [...paintings];
    
    return sorted.sort((a, b) => {
        let aValue, bValue;
        
        // Обработка вложенных полей (например, dimensions.width)
        if (sortBy.includes('.')) {
            const keys = sortBy.split('.');
            aValue = keys.reduce((obj, key) => obj[key], a);
            bValue = keys.reduce((obj, key) => obj[key], b);
        } else {
            aValue = a[sortBy];
            bValue = b[sortBy];
        }
        
        // Приведение к одному типу для сравнения
        if (typeof aValue === 'string' && typeof bValue === 'string') {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
        }
        
        // Сравнение
        if (aValue < bValue) {
            return sortOrder === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortOrder === 'asc' ? 1 : -1;
        }
        return 0;
    });
};

// Применение пагинации
const applyPagination = (paintings, page, limit) => {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
  
    return {
        data: paintings.slice(startIndex, endIndex), // Выборка данных для текущей страницы
        pagination: {
            currentPage: pageNum,
            totalPages: Math.ceil(paintings.length / limitNum),
            itemsPerPage: limitNum,
            totalItems: paintings.length,
            hasNextPage: pageNum < Math.ceil(paintings.length / limitNum),
            hasPrevPage: pageNum > 1
        }
    };
};

module.exports = {
    applySearch,
    applyFilters,
    applySorting,
    applyPagination
};