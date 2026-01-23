/**
 * Компонент навигации с табами
 * Верхняя панель с табами для переключения между разделами
 */

export class NavigationTabs {
    constructor(options = {}) {
        this.tabs = options.tabs || this.getDefaultTabs();
        this.activeTab = options.activeTab || this.tabs[0]?.id || null;
        this.onTabChange = options.onTabChange || null;
        this.showLogo = options.showLogo !== false;
        this.showActions = options.showActions !== false;
        this.container = null;
    }
    
    getDefaultTabs() {
        return [
            { id: 'equipment', label: 'Экипировка', icon: '🛡️', badge: null },
            { id: 'buffs', label: 'Баффы', icon: '⚡', badge: null },
            { id: 'game-stats', label: 'Статы с игры', icon: '🎮', badge: null },
            { id: 'new-items', label: 'Новые шмотки', icon: '🎁', badge: null },
            { id: 'assignment', label: 'Распределение', icon: '🎯', badge: null }
        ];
    }
    
    /**
     * Инициализация компонента
     */
    init() {
        this.render();
        this.attachEvents();
    }
    
    /**
     * Рендеринг компонента
     */
    render() {
        if (!this.container) {
            // Создаем контейнер, если его нет
            const app = document.getElementById('app');
            if (app) {
                this.container = document.createElement('nav');
                this.container.className = 'navigation-tabs';
                app.insertBefore(this.container, app.firstChild);
            } else {
                console.error('Container #app not found');
                return;
            }
        }
        
        this.container.innerHTML = `
            <div class="container">
                ${this.showLogo ? this.renderLogo() : ''}
                
                <div class="tabs-container">
                    ${this.tabs.map(tab => this.renderTab(tab)).join('')}
                </div>
                
                ${this.showActions ? this.renderActions() : ''}
            </div>
        `;
    }
    
    /**
     * Рендеринг логотипа
     */
    renderLogo() {
        return `
            <div class="nav-brand">
                <div class="nav-logo">⚔️</div>
                <h1 class="nav-title">Калькулятор статов</h1>
            </div>
        `;
    }
    
    /**
     * Рендеринг таба
     */
    renderTab(tab) {
        const activeClass = tab.id === this.activeTab ? 'active' : '';
        const badge = tab.badge ? `<span class="tab-badge">${tab.badge}</span>` : '';
        
        return `
            <div class="tab ${activeClass}" data-tab-id="${tab.id}">
                <span class="tab-icon">${tab.icon}</span>
                <span class="tab-label">${tab.label}</span>
                ${badge}
            </div>
        `;
    }
    
    /**
     * Рендеринг действий
     */
    renderActions() {
        return `
            <div class="nav-actions">
                <button class="btn-icon" title="Экспорт" data-action="export">
                    📥
                </button>
                <button class="btn-icon" title="Настройки" data-action="settings">
                    ⚙️
                </button>
            </div>
        `;
    }
    
    /**
     * Привязка событий
     */
    attachEvents() {
        if (!this.container) return;
        
        // Обработка кликов по табам
        this.container.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabId = e.currentTarget.dataset.tabId;
                this.setActiveTab(tabId);
            });
        });
        
        // Обработка действий
        this.container.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleAction(action);
            });
        });
    }
    
    /**
     * Установка активного таба
     */
    setActiveTab(tabId) {
        if (this.activeTab === tabId) return;
        
        // Обновление визуального состояния
        this.container.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tabId === tabId) {
                tab.classList.add('active');
            }
        });
        
        this.activeTab = tabId;
        
        // Вызов callback
        if (this.onTabChange) {
            this.onTabChange(tabId);
        }
    }
    
    /**
     * Обработка действий
     */
    handleAction(action) {
        const actions = {
            export: () => {
                console.log('Экспорт данных');
                // Реализация экспорта
            },
            settings: () => {
                console.log('Открыть настройки');
                // Открытие настроек
            }
        };
        
        if (actions[action]) {
            actions[action]();
        }
    }
    
    /**
     * Обновление бейджа таба
     */
    updateTabBadge(tabId, badge) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.badge = badge;
            
            // Обновление DOM
            const tabElement = this.container?.querySelector(`[data-tab-id="${tabId}"]`);
            if (tabElement) {
                const badgeElement = tabElement.querySelector('.tab-badge');
                if (badge) {
                    if (badgeElement) {
                        badgeElement.textContent = badge;
                    } else {
                        const badgeSpan = document.createElement('span');
                        badgeSpan.className = 'tab-badge';
                        badgeSpan.textContent = badge;
                        tabElement.appendChild(badgeSpan);
                    }
                } else if (badgeElement) {
                    badgeElement.remove();
                }
            }
        }
    }
    
    /**
     * Получение активного таба
     */
    getActiveTab() {
        return this.activeTab;
    }
    
    /**
     * Получение всех табов
     */
    getTabs() {
        return this.tabs;
    }
}
