// Компонент навигационных табов
class NavigationTabs {
    constructor(options = {}) {
        this.containerId = options.containerId || 'navigation-tabs';
        this.tabs = options.tabs || this.getDefaultTabs();
        this.activeTab = options.activeTab || this.tabs[0].id;
        this.onTabChange = options.onTabChange || null;
        this.showLogo = options.showLogo !== false;
        this.showActions = options.showActions !== false;
        
        this.container = null;
        this.init();
    }
    
    getDefaultTabs() {
        return [
            { id: 'hunter', label: 'Охотник', icon: '👤', badge: null },
            { id: 'equipment', label: 'Экипировка', icon: '🛡️', badge: null },
            { id: 'buffs', label: 'Баффы', icon: '⚡', badge: null },
            { id: 'calculations', label: 'Расчеты', icon: '🧮', badge: null },
            { id: 'compare', label: 'Сравнение', icon: '🔄', badge: null },
            { id: 'settings', label: 'Настройки', icon: '⚙️', badge: null }
        ];
    }
    
    init() {
        this.render();
        this.attachEvents();
    }
    
    render() {
        // Создаем или находим контейнер
        let navElement = document.getElementById(this.containerId);
        if (!navElement) {
            navElement = document.createElement('nav');
            navElement.id = this.containerId;
            navElement.className = 'navigation-tabs';
            document.body.insertBefore(navElement, document.body.firstChild);
        }
        
        this.container = navElement;
        
        this.container.innerHTML = `
            <div class="container">
                <div class="nav-container">
                    ${this.showLogo ? this.renderLogo() : ''}
                    
                    <div class="tabs-container" id="tabs-container">
                        ${this.tabs.map(tab => this.renderTab(tab)).join('')}
                    </div>
                    
                    ${this.showActions ? this.renderActions() : ''}
                </div>
            </div>
        `;
    }
    
    renderLogo() {
        return `
            <div class="nav-brand">
                <div class="nav-logo">⚔️</div>
                <h1 class="nav-title">Калькулятор статов</h1>
            </div>
        `;
    }
    
    renderTab(tab) {
        const activeClass = tab.id === this.activeTab ? 'active' : '';
        const badge = tab.badge ? `<span class="tab-badge">${tab.badge}</span>` : '';
        
        return `
            <button class="tab ${activeClass}" 
                    data-tab-id="${tab.id}"
                    type="button"
                    aria-label="${tab.label}"
                    ${tab.disabled ? 'disabled' : ''}>
                <span class="tab-icon" aria-hidden="true">${tab.icon}</span>
                <span class="tab-label">${tab.label}</span>
                ${badge}
            </button>
        `;
    }
    
    renderActions() {
        return `
            <div class="nav-actions">
                <button class="btn-icon" title="Экспорт данных" data-action="export" type="button">
                    📥
                </button>
                <button class="btn-icon" title="Настройки" data-action="settings" type="button">
                    ⚙️
                </button>
            </div>
        `;
    }
    
    attachEvents() {
        if (!this.container) return;
        
        // Обработка кликов по табам
        this.container.addEventListener('click', (e) => {
            const tab = e.target.closest('.tab');
            if (tab && !tab.disabled) {
                const tabId = tab.dataset.tabId;
                this.setActiveTab(tabId);
                return;
            }
            
            // Обработка действий
            const actionBtn = e.target.closest('[data-action]');
            if (actionBtn) {
                const action = actionBtn.dataset.action;
                this.handleAction(action);
            }
        });
    }
    
    setActiveTab(tabId) {
        if (this.activeTab === tabId) return;
        
        // Находим табы
        const oldTab = this.container.querySelector(`.tab[data-tab-id="${this.activeTab}"]`);
        const newTab = this.container.querySelector(`.tab[data-tab-id="${tabId}"]`);
        
        if (!newTab || newTab.disabled) return;
        
        // Обновление визуального состояния
        if (oldTab) oldTab.classList.remove('active');
        newTab.classList.add('active');
        
        this.activeTab = tabId;
        
        // Вызов callback
        if (this.onTabChange) {
            this.onTabChange(tabId);
        }
    }
    
    handleAction(action) {
        console.log('Action:', action);
    }
    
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
                        badgeSpan.className = 'tab-badge');
                        badgeSpan.textContent = badge;
                        tabElement.appendChild(badgeSpan);
                    }
                } else if (badgeElement) {
                    badgeElement.remove();
                }
            }
        }
    }
}

// Экспорт
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NavigationTabs;
} else {
    window.NavigationTabs = NavigationTabs;
}
