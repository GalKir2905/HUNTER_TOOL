/**
 * Точка входа приложения
 * Инициализирует все сервисы и запускает приложение
 */

import './styles/main.css';
import { App } from './app.js';

// Инициализация приложения
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Инициализация приложения...');
    
    try {
        const app = new App();
        await app.init();
    } catch (error) {
        console.error('Ошибка при инициализации приложения:', error);
    }
});
