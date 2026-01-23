/**
 * Главный класс приложения
 * Управляет инициализацией и жизненным циклом приложения
 */

import { eventBus } from './utils/eventBus.js';
import { storageService } from './services/StorageService.js';
import { loggerService } from './services/LoggerService.js';
import { configService } from './services/ConfigService.js';
import { versionManager } from './services/VersionManager.js';
import { HunterSelectorView } from './views/HunterSelectorView.js';
import { NavigationTabs } from './components/NavigationTabs.js';
import { EquipmentView } from './views/EquipmentView.js';
import { BuffsView } from './views/BuffsView.js';
import { GameStatsView } from './views/GameStatsView.js';
import { NewItemsView } from './views/NewItemsView.js';
import { AssignmentView } from './views/AssignmentView.js';

export class App {
    constructor() {
        this.initialized = false;
        this.eventBus = eventBus;
        this.storageService = storageService;
        this.loggerService = loggerService;
        this.configService = configService;
        this.versionManager = versionManager;
        this.hunterSelectorView = null;
        this.tabs = null;
        this.currentViewId = 'equipment';
        this.views = {};
    }

    /**
     * Инициализация приложения
     */
    async init() {
        if (this.initialized) {
            console.warn('Приложение уже инициализировано');
            return;
        }

        // Загружаем конфигурацию пользователя
        this.configService.load();
        this.loggerService.setLogLevel(this.configService.get('logLevel', 'INFO'));

        this.loggerService.info('Инициализация App...', {
            appVersion: this.versionManager.getCurrentVersion(),
            dataVersion: this.versionManager.getCurrentDataVersion(),
            config: this.configService.export()
        }, 'app');
        
        // Подписываемся на события
        this.setupEventListeners();
        
        // Тестируем сервисы
        await this.testServices();
        
        // Обновляем UI
        this.updateUI();
        
        // Эмитим событие инициализации
        this.eventBus.emit('app:initialized');
        
        this.initialized = true;
        this.loggerService.info('Приложение успешно инициализировано', null, 'app');
    }

    /**
     * Настройка слушателей событий
     */
    setupEventListeners() {
        // Пример подписки на событие
        this.eventBus.on('app:test', (data) => {
            this.loggerService.debug('EventBus работает! Получены данные:', data, 'app');
        });
    }

    /**
     * Тестирование сервисов
     */
    async testServices() {
        // Тест StorageService
        const testData = { test: 'data', timestamp: Date.now() };
        this.storageService.save('test_key', testData);
        const loaded = this.storageService.load('test_key');
        this.loggerService.debug('StorageService тест', { saved: testData, loaded }, 'app');
        
        // Тест LoggerService
        this.loggerService.debug('Тестовое сообщение DEBUG', { test: true }, 'app');
        this.loggerService.info('Тестовое сообщение INFO', { test: true }, 'app');
        this.loggerService.warn('Тестовое сообщение WARN', { test: true }, 'app');

        // Тест ConfigService (read/write)
        this.configService.set('lastLaunchAt', Date.now());

        // Тест VersionManager (needsMigration)
        const sample = { dataVersion: '0.0.0', foo: 'bar' };
        const needs = this.versionManager.needsMigration(sample);
        const migrated = needs ? this.versionManager.migrate(sample) : sample;
        this.loggerService.debug('VersionManager тест', { needsMigration: needs, migrated }, 'app');
    }

    /**
     * Обновление пользовательского интерфейса
     */
    updateUI() {
        // Инициализация новой навигации
        this.initNavigation();
        
        // Инициализация основного контента
        const mainContent = document.querySelector('.main-content .container .content');
        if (mainContent) {
            mainContent.innerHTML = `
                <div class="hunter-selector-container"></div>
                <div class="view-container"></div>
            `;

            const selectorRoot = mainContent.querySelector('.hunter-selector-container');
            if (selectorRoot) {
                this.hunterSelectorView = new HunterSelectorView(selectorRoot);
                this.hunterSelectorView.init();
            }

            const viewRoot = mainContent.querySelector('.view-container');
            if (viewRoot) {
                this.views = {
                    equipment: new EquipmentView(viewRoot),
                    buffs: new BuffsView(viewRoot),
                    'game-stats': new GameStatsView(viewRoot),
                    'new-items': new NewItemsView(viewRoot),
                    assignment: new AssignmentView(viewRoot)
                };

                this.renderCurrentView(viewRoot);
            }
        } else {
            // Fallback для старой структуры
            const content = document.querySelector('.content');
            if (content) {
                content.innerHTML = `
                    <div class="welcome-message">
                        <h2>Добро пожаловать!</h2>
                        <p>Калькулятор статов охотников готов к работе.</p>
                        <div class="app-status" style="margin-top: 20px; font-size: 0.9rem; color: var(--color-text-muted);">
                            <p>✓ EventBus и базовые утилиты инициализированы</p>
                            <p>✓ StorageService инициализирован (localStorage + IndexedDB)</p>
                            <p>✓ LoggerService инициализирован (логи в IndexedDB)</p>
                        </div>
                        <div class="hunter-selector-container"></div>
                        <div class="view-container"></div>
                    </div>
                `;

                const selectorRoot = content.querySelector('.hunter-selector-container');
                if (selectorRoot) {
                    this.hunterSelectorView = new HunterSelectorView(selectorRoot);
                    this.hunterSelectorView.init();
                }

                const viewRoot = content.querySelector('.view-container');
                if (viewRoot) {
                    this.views = {
                        equipment: new EquipmentView(viewRoot),
                        buffs: new BuffsView(viewRoot),
                        'game-stats': new GameStatsView(viewRoot),
                        'new-items': new NewItemsView(viewRoot),
                        assignment: new AssignmentView(viewRoot)
                    };

                    this.renderCurrentView(viewRoot);
                }
            }
        }
    }
    
    /**
     * Инициализация навигации
     */
    initNavigation() {
        const tabs = [
            { id: 'equipment', label: 'Экипировка', icon: '🛡️', badge: null },
            { id: 'buffs', label: 'Баффы', icon: '⚡', badge: null },
            { id: 'game-stats', label: 'Статы с игры', icon: '🎮', badge: null },
            { id: 'new-items', label: 'Новые шмотки', icon: '🎁', badge: null },
            { id: 'assignment', label: 'Распределение', icon: '🎯', badge: null }
        ];
        
        this.navigationTabs = new NavigationTabs({
            tabs: tabs,
            activeTab: this.currentViewId,
            onTabChange: (tabId) => {
                this.currentViewId = tabId;
                const viewRoot = document.querySelector('.view-container') || 
                                document.querySelector('.main-content .container .content .view-container');
                if (viewRoot) {
                    this.renderCurrentView(viewRoot);
                }
            }
        });
        this.navigationTabs.init();
    }

    renderCurrentView(viewRoot) {
        const view = this.views[this.currentViewId];
        if (view && typeof view.render === 'function') {
            view.render();
        }
    }
}
