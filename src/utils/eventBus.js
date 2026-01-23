/**
 * EventBus - система событий для связи компонентов
 * Поддерживает множественные подписчики на одно событие
 */

export class EventBus {
    constructor() {
        /**
         * Хранилище подписчиков
         * Структура: { eventName: [callback1, callback2, ...] }
         */
        this.listeners = new Map();
    }

    /**
     * Подписка на событие
     * @param {string} event - Имя события
     * @param {Function} callback - Функция-обработчик
     * @returns {Function} Функция для отписки
     */
    on(event, callback) {
        if (typeof callback !== 'function') {
            console.warn(`EventBus.on: callback должен быть функцией для события "${event}"`);
            return () => {};
        }

        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }

        this.listeners.get(event).push(callback);

        // Возвращаем функцию для отписки
        return () => this.off(event, callback);
    }

    /**
     * Отписка от события
     * @param {string} event - Имя события
     * @param {Function} callback - Функция-обработчик для удаления
     */
    off(event, callback) {
        if (!this.listeners.has(event)) {
            return;
        }

        const callbacks = this.listeners.get(event);
        const index = callbacks.indexOf(callback);

        if (index > -1) {
            callbacks.splice(index, 1);
        }

        // Удаляем событие, если подписчиков не осталось
        if (callbacks.length === 0) {
            this.listeners.delete(event);
        }
    }

    /**
     * Эмит события (вызов всех подписчиков)
     * @param {string} event - Имя события
     * @param {*} data - Данные для передачи подписчикам
     */
    emit(event, data = null) {
        if (!this.listeners.has(event)) {
            return;
        }

        const callbacks = this.listeners.get(event);
        
        // Вызываем все подписчики
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`EventBus.emit: Ошибка в обработчике события "${event}":`, error);
            }
        });
    }

    /**
     * Одноразовая подписка на событие
     * @param {string} event - Имя события
     * @param {Function} callback - Функция-обработчик (вызовется только один раз)
     * @returns {Function} Функция для отписки
     */
    once(event, callback) {
        const wrapper = (data) => {
            callback(data);
            this.off(event, wrapper);
        };

        return this.on(event, wrapper);
    }

    /**
     * Очистка всех подписчиков для события
     * @param {string} event - Имя события (если не указано, очищаются все)
     */
    clear(event = null) {
        if (event) {
            this.listeners.delete(event);
        } else {
            this.listeners.clear();
        }
    }

    /**
     * Получить количество подписчиков на событие
     * @param {string} event - Имя события
     * @returns {number} Количество подписчиков
     */
    listenerCount(event) {
        if (!this.listeners.has(event)) {
            return 0;
        }
        return this.listeners.get(event).length;
    }

    /**
     * Получить список всех событий с подписчиками
     * @returns {string[]} Массив имен событий
     */
    getEvents() {
        return Array.from(this.listeners.keys());
    }
}

// Создаем и экспортируем единственный экземпляр EventBus (Singleton)
export const eventBus = new EventBus();
