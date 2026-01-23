/**
 * Компонент карточки статов
 * Отображает статистику в виде карточек с различными конфигурациями
 */

export class StatCard {
    constructor(options = {}) {
        this.id = options.id || `stat-card-${Date.now()}`;
        this.title = options.title || 'Статистика';
        this.stats = options.stats || [];
        this.columns = options.columns || 2;
        this.highlight = options.highlight || false;
        this.footer = options.footer || '';
        this.onAction = options.onAction || null;
        
        this.validateOptions();
    }
    
    validateOptions() {
        if (!Array.isArray(this.stats)) {
            throw new Error('Stats must be an array');
        }
        
        if (![1, 2, 3, 4].includes(this.columns)) {
            throw new Error('Columns must be 1, 2, 3, or 4');
        }
    }
    
    /**
     * Рендеринг карточки
     */
    render() {
        const highlightClass = this.highlight ? 'highlight' : '';
        
        return `
            <div class="stat-card ${highlightClass}" id="${this.id}">
                <div class="card-header">
                    <h3>${this.title}</h3>
                    ${this.renderActions()}
                </div>
                
                <div class="card-content">
                    <div class="stats-grid cols-${this.columns}">
                        ${this.stats.map(stat => this.renderStat(stat)).join('')}
                    </div>
                </div>
                
                ${this.footer ? `
                    <div class="card-footer">
                        ${this.footer}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    /**
     * Рендеринг одного стата
     */
    renderStat(stat) {
        const trendClass = stat.trend ? `trend-${stat.trend}` : '';
        const changeClass = stat.change ? `value-change ${stat.change.type}` : '';
        
        return `
            <div class="stat-item ${trendClass}">
                <div class="stat-label">
                    <span class="label-text">${stat.label}</span>
                    ${stat.description ? this.renderTooltip(stat.description) : ''}
                </div>
                
                <div class="stat-value">
                    <span class="value-main">${stat.value}</span>
                    ${stat.change ? `
                        <span class="${changeClass}">
                            ${stat.change.type === 'positive' ? '+' : ''}${stat.change.value}
                        </span>
                    ` : ''}
                </div>
                
                ${stat.progress ? this.renderProgress(stat.progress) : ''}
            </div>
        `;
    }
    
    /**
     * Рендеринг подсказки
     */
    renderTooltip(text) {
        return `
            <span class="stat-tooltip">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="7" cy="7" r="6"/>
                    <path d="M7 5v4M7 9h0"/>
                </svg>
                <div class="tooltip-content">${text}</div>
            </span>
        `;
    }
    
    /**
     * Рендеринг прогресс-бара
     */
    renderProgress(progress) {
        const colorClass = progress.color || 'emerald';
        
        return `
            <div class="stat-progress">
                <div class="progress-bar">
                    <div class="progress-fill ${colorClass}" 
                         style="width: ${progress.percentage}%"></div>
                </div>
                <div class="progress-label">${progress.label}</div>
            </div>
        `;
    }
    
    /**
     * Рендеринг действий
     */
    renderActions() {
        if (!this.onAction) return '';
        
        return `
            <div class="card-actions">
                <button class="btn-icon-sm" title="Экспорт" data-action="export">
                    📥
                </button>
            </div>
        `;
    }
    
    /**
     * Монтирование компонента в контейнер
     */
    mount(container) {
        if (typeof container === 'string') {
            container = document.getElementById(container) || document.querySelector(container);
        }
        
        if (!container) {
            throw new Error('Container not found');
        }
        
        container.innerHTML = this.render();
        this.attachEvents();
    }
    
    /**
     * Привязка событий
     */
    attachEvents() {
        const card = document.getElementById(this.id);
        if (!card || !this.onAction) return;
        
        card.addEventListener('click', (e) => {
            const actionBtn = e.target.closest('[data-action]');
            if (actionBtn) {
                const action = actionBtn.dataset.action;
                this.onAction(action, this);
            }
        });
    }
    
    /**
     * Обновление всех статов
     */
    updateStats(newStats) {
        this.stats = newStats;
        const card = document.getElementById(this.id);
        if (card) {
            const content = card.querySelector('.card-content');
            if (content) {
                const grid = content.querySelector('.stats-grid');
                if (grid) {
                    grid.innerHTML = this.stats.map(stat => this.renderStat(stat)).join('');
                }
            }
        }
    }
    
    /**
     * Обновление одного стата
     */
    updateStat(statId, updates) {
        const statIndex = this.stats.findIndex(s => s.id === statId);
        if (statIndex !== -1) {
            this.stats[statIndex] = { ...this.stats[statIndex], ...updates };
            this.updateStats(this.stats);
        }
    }
    
    /**
     * Получение статов
     */
    getStats() {
        return this.stats;
    }
}
