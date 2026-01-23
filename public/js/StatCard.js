// Минимальная версия карточки статов
class StatCard {
    constructor(containerId, options) {
        this.container = document.getElementById(containerId);
        this.options = options;
        this.init();
    }
    
    init() {
        if (!this.container) return;
        
        const statsHtml = this.options.stats.map(stat => `
            <div class="stat-item fade-in">
                <div class="stat-label">${stat.label}</div>
                <div class="stat-value">${stat.value}</div>
            </div>
        `).join('');
        
        this.container.innerHTML = `
            <div class="stat-card">
                <div class="card-header">
                    <h3>${this.options.title}</h3>
                </div>
                <div class="stats-grid cols-${this.options.columns || 2}">
                    ${statsHtml}
                </div>
            </div>
        `;
    }
}

// Создаем карточки для ваших данных
document.addEventListener('DOMContentLoaded', () => {
    // Итоговые статы
    new StatCard('final-stats', {
        title: '🎯 Итоговые статы',
        columns: 3,
        stats: [
            { label: 'ОЗ', value: '0' },
            { label: 'Сытость', value: '0' },
            { label: 'Настроение', value: '0' },
            { label: 'Выносливость', value: '0' },
            { label: 'Атака', value: '0' },
            { label: 'Защита', value: '0' },
            { label: 'Крит', value: '0,0%' },
            { label: 'Скорость атаки', value: '0,00с ⚠' },
            { label: 'Уклонение', value: '0,0%' },
            { label: 'УРН', value: '0,0' }
        ]
    });
    
    // Слабые места
    new StatCard('weak-spots', {
        title: '⚠️ Слабые места',
        columns: 2,
        stats: [
            { label: 'Крит', value: '0,0%' },
            { label: 'Уклонение', value: '0,0%' }
        ]
    });
    
    // Уровни базовых статов - Основные
    new StatCard('basic-stats-main', {
        title: '📈 Основные статы',
        columns: 3,
        stats: [
            { label: 'ОЗ', value: '0' },
            { label: 'Атака', value: '0' },
            { label: 'Защита', value: '0' },
            { label: 'Сытость', value: '0' },
            { label: 'Настроение', value: '0' },
            { label: 'Выносливость', value: '0' }
        ]
    });
    
    // Уровни базовых статов - Специальные
    new StatCard('basic-stats-special', {
        title: '🎯 Специальные статы',
        columns: 3,
        stats: [
            { label: 'Крит', value: '0,0%' },
            { label: 'Скорость атаки', value: '0,00с' },
            { label: 'Уклонение', value: '0,0%' }
        ]
    });
});
