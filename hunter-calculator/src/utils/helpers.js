/**
 * Вспомогательные утилиты для работы с данными
 */

/**
 * Форматирование числа с разделителями тысяч
 * @param {number} value - Число для форматирования
 * @param {number} decimals - Количество знаков после запятой (по умолчанию 0)
 * @returns {string} Отформатированная строка
 */
export function formatNumber(value, decimals = 0) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0';
    }

    return Number(value).toLocaleString('ru-RU', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

/**
 * Форматирование процентов
 * @param {number} value - Значение в процентах
 * @param {number} decimals - Количество знаков после запятой (по умолчанию 1)
 * @returns {string} Отформатированная строка с символом %
 */
export function formatPercent(value, decimals = 1) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0%';
    }

    return `${formatNumber(value, decimals)}%`;
}

/**
 * Форматирование времени (секунды в формат MM:SS)
 * @param {number} seconds - Время в секундах
 * @returns {string} Отформатированная строка
 */
export function formatTime(seconds) {
    if (seconds === null || seconds === undefined || isNaN(seconds)) {
        return '00:00';
    }

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Ограничение значения в диапазоне
 * @param {number} value - Значение
 * @param {number} min - Минимальное значение
 * @param {number} max - Максимальное значение
 * @returns {number} Ограниченное значение
 */
export function clamp(value, min, max) {
    if (value < min) return min;
    if (value > max) return max;
    return value;
}

/**
 * Проверка, является ли значение валидным числом
 * @param {*} value - Значение для проверки
 * @returns {boolean} true, если значение валидное число
 */
export function isValidNumber(value) {
    return value !== null && 
           value !== undefined && 
           typeof value === 'number' && 
           !isNaN(value) && 
           isFinite(value);
}

/**
 * Безопасное преобразование в число
 * @param {*} value - Значение для преобразования
 * @param {number} defaultValue - Значение по умолчанию, если преобразование не удалось
 * @returns {number} Число или значение по умолчанию
 */
export function toNumber(value, defaultValue = 0) {
    if (isValidNumber(value)) {
        return value;
    }

    const parsed = parseFloat(value);
    return isValidNumber(parsed) ? parsed : defaultValue;
}

/**
 * Глубокое копирование объекта
 * @param {*} obj - Объект для копирования
 * @returns {*} Копия объекта
 */
export function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }

    if (obj instanceof Date) {
        return new Date(obj.getTime());
    }

    if (obj instanceof Array) {
        return obj.map(item => deepClone(item));
    }

    if (typeof obj === 'object') {
        const cloned = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                cloned[key] = deepClone(obj[key]);
            }
        }
        return cloned;
    }

    return obj;
}

/**
 * Сравнение двух объектов на равенство (глубокое сравнение)
 * @param {*} a - Первый объект
 * @param {*} b - Второй объект
 * @returns {boolean} true, если объекты равны
 */
export function deepEqual(a, b) {
    if (a === b) {
        return true;
    }

    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
        return false;
    }

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) {
        return false;
    }

    for (const key of keysA) {
        if (!keysB.includes(key)) {
            return false;
        }

        if (!deepEqual(a[key], b[key])) {
            return false;
        }
    }

    return true;
}

/**
 * Дебаунсинг функции
 * @param {Function} func - Функция для дебаунсинга
 * @param {number} wait - Время ожидания в миллисекундах
 * @returns {Function} Дебаунсированная функция
 */
export function debounce(func, wait) {
    let timeout = null;

    return function debounced(...args) {
        const context = this;

        const later = () => {
            timeout = null;
            func.apply(context, args);
        };

        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Троттлинг функции
 * @param {Function} func - Функция для троттлинга
 * @param {number} limit - Интервал в миллисекундах
 * @returns {Function} Троттлированная функция
 */
export function throttle(func, limit) {
    let inThrottle = false;

    return function throttled(...args) {
        const context = this;

        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
}

/**
 * Генерация уникального ID
 * @returns {string} Уникальный идентификатор
 */
export function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Проверка, является ли значение пустым
 * @param {*} value - Значение для проверки
 * @returns {boolean} true, если значение пустое
 */
export function isEmpty(value) {
    if (value === null || value === undefined) {
        return true;
    }

    if (typeof value === 'string' && value.trim() === '') {
        return true;
    }

    if (Array.isArray(value) && value.length === 0) {
        return true;
    }

    if (typeof value === 'object' && Object.keys(value).length === 0) {
        return true;
    }

    return false;
}
