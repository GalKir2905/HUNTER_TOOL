/**
 * Конфигурация по умолчанию
 * Содержит все настройки приложения
 */

export const defaultConfig = {
    // Уровни логирования
    logLevel: 'INFO', // DEBUG | INFO | WARN | ERROR
    
    // Интервалы автосохранения
    autoSaveInterval: 5000, // 5 секунд (в миллисекундах)
    backupInterval: 300000, // 5 минут (в миллисекундах)
    
    // Дебаунсинг расчетов
    calculationDebounce: 300, // 300ms
    
    // Настройки ДПС
    dpsTestCount: 10,
    dpsTestDuration: 180, // секунды
    
    // Логирование
    maxLogs: 10000,
    logRetentionDays: 7,
    
    // Кэширование
    cacheSize: 100, // Максимальное количество записей в кэше
    
    // Версия данных
    dataVersion: '1.0.0',
    
    // Количество охотников
    maxHunters: 22
};
