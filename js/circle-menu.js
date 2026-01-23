// js/circle-menu.js
class CircleMenu {
    constructor(containerId = 'circle-menu-container') {
        this.container = document.getElementById(containerId);
        this.items = this.getMenuItems();
        this.activeItem = null;
        this.init();
    }
    
    getMenuItems() {
        return [
            { id: 'helmet', label: 'Шлем', icon: '🪖', color: '#3b82f6' },
            { id: 'shoulders', label: 'Плечи', icon: '🛡️', color: '#10b981' },
            { id: 'chest', label: 'Нагрудник', icon: '👕', color: '#8b5cf6' },
            { id: 'gloves', label: 'Перчатки', icon: '🧤', color: '#f59e0b' },
            { id: 'weapon', label: 'Оружие', icon: '⚔️', color: '#ef4444' },
            { id: 'belt', label: 'Пояс', icon: '🎗️', color: '#06b6d4' },
            { id: 'legs', label: 'Поножи', icon: '👖', color: '#84cc16' },
            { id: 'boots', label: 'Сапоги', icon: '👢', color: '#f97316' }
        ];
    }
    
    init() {
        if (!this.container) {
            console.error('Контейнер кругового меню не найден!');
            return;
        }
        
        this.render();
        this.attachEvents();
    }
    
    render() {
        const size = 320;
        const center = size / 2;
        const radius = 120;
        
        let html = `
            <div class="circle-menu-wrapper" style="
                width: ${size}px;
                height: ${size}px;
                margin: 40px auto;
                position: relative;
            ">
        `;
        
        // Рендерим элементы по кругу
        this.items.forEach((item, index) => {
            const angle = (index * 45) * Math.PI / 180;
            const x = center + radius * Math.cos(angle) - 30;
            const y = center + radius * Math.sin(angle) - 30;
            
            html += `
                <div class="circle-item" 
                     data-id="${item.id}"
                     style="
                        position: absolute;
                        left: ${x}px;
                        top: ${y}px;
                        width: 60px;
                        height: 60px;
                        background: #1a1d26;
                        border: 2px solid #374151;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        font-size: 24px;
                        z-index: 2;
                     "
                     title="${item.label}">
                    ${item.icon}
                </div>
            `;
        });
        
        // Центральный круг
        html += `
            <div class="circle-center" style="
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 100px;
                height: 100px;
                background: #1a1d26;
                border: 3px solid #10b981;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 32px;
                box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
                z-index: 1;
            ">
                ⚔️
            </div>
        `;
        
        html += `</div>`;
        
        this.container.innerHTML = html;
    }
    
    attachEvents() {
        const items = this.container.querySelectorAll('.circle-item');
        
        items.forEach(item => {
            item.addEventListener('mouseenter', (e) => {
                e.target.style.transform = 'scale(1.2)';
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 15px rgba(59, 130, 246, 0.5)';
                
                // Обновляем центр
                const center = this.container.querySelector('.circle-center');
                const itemId = e.target.dataset.id;
                const menuItem = this.items.find(i => i.id === itemId);
                if (center && menuItem) {
                    center.innerHTML = menuItem.icon;
                    center.style.borderColor = menuItem.color;
                }
            });
            
            item.addEventListener('mouseleave', (e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.borderColor = '#374151';
                e.target.style.boxShadow = 'none';
                
                // Возвращаем центр в исходное состояние
                const center = this.container.querySelector('.circle-center');
                if (center) {
                    center.innerHTML = '⚔️';
                    center.style.borderColor = '#10b981';
                }
            });
            
            item.addEventListener('click', (e) => {
                const itemId = e.currentTarget.dataset.id;
                const menuItem = this.items.find(i => i.id === itemId);
                
                if (menuItem) {
                    // Показываем панель выбора экипировки
                    this.showEquipmentPanel(menuItem);
                    
                    // Анимация выбора
                    items.forEach(i => {
                        i.style.borderColor = '#374151';
                        i.style.boxShadow = 'none';
                    });
                    e.currentTarget.style.borderColor = '#10b981';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.5)';
                    
                    this.activeItem = menuItem;
                }
            });
        });
    }
    
    showEquipmentPanel(item) {
        // Создаем или обновляем панель
        let panel = document.getElementById('equipment-panel');
        
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'equipment-panel';
            panel.style.cssText = `
                position: fixed;
                top: 50%;
                right: 40px;
                transform: translateY(-50%);
                width: 300px;
                background: #1a1d26;
                border: 1px solid #374151;
                border-radius: 12px;
                padding: 20px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
                z-index: 1000;
                display: none;
            `;
            document.body.appendChild(panel);
        }
        
        panel.innerHTML = `
            <div style="margin-bottom: 20px;">
                <h3 style="color: #f9fafb; margin-bottom: 10px; display: flex; align-items: center; gap: 10px;">
                    ${item.icon} ${item.label}
                </h3>
                <div style="color: #9ca3af; font-size: 14px;">
                    Выберите экипировку для этого слота
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 20px;">
                ${this.getEquipmentOptions(item.id).map(eq => `
                    <div class="equipment-option" 
                         style="
                            background: #252a36;
                            border: 1px solid #374151;
                            border-radius: 8px;
                            padding: 12px;
                            cursor: pointer;
                            transition: all 0.2s;
                         "
                         onmouseover="this.style.borderColor='#3b82f6'"
                         onmouseout="this.style.borderColor='#374151'"
                         onclick="alert('Экипировка выбрана: ${eq.name}')">
                        <div style="font-size: 24px; margin-bottom: 8px;">${eq.icon}</div>
                        <div style="color: #f9fafb; font-size: 14px; margin-bottom: 4px;">${eq.name}</div>
                        <div style="color: ${eq.rarity === 'epic' ? '#a855f7' : eq.rarity === 'rare' ? '#3b82f6' : '#10b981'}; 
                             font-size: 12px;">${eq.rarity}</div>
                    </div>
                `).join('')}
            </div>
            
            <button onclick="document.getElementById('equipment-panel').style.display='none'"
                    style="
                        width: 100%;
                        padding: 10px;
                        background: transparent;
                        border: 1px solid #374151;
                        border-radius: 8px;
                        color: #d1d5db;
                        cursor: pointer;
                        transition: all 0.2s;
                     "
                     onmouseover="this.style.background='rgba(255,255,255,0.05)'">
                Закрыть
            </button>
        `;
        
        panel.style.display = 'block';
    }
    
    getEquipmentOptions(slotType) {
        const options = {
            helmet: [
                { name: 'Шлем новичка', icon: '🪖', rarity: 'common' },
                { name: 'Шлем воина', icon: '🪖', rarity: 'uncommon' },
                { name: 'Шлем дракона', icon: '🐉', rarity: 'epic' },
                { name: 'Шлем ярости', icon: '😠', rarity: 'rare' }
            ],
            weapon: [
                { name: 'Меч новичка', icon: '⚔️', rarity: 'common' },
                { name: 'Меч воина', icon: '⚔️', rarity: 'uncommon' },
                { name: 'Меч рассвета', icon: '⚔️', rarity: 'epic' },
                { name: 'Меч тьмы', icon: '🗡️', rarity: 'legendary' }
            ],
            chest: [
                { name: 'Кираса новичка', icon: '👕', rarity: 'common' },
                { name: 'Кираса стража', icon: '👕', rarity: 'rare' },
                { name: 'Кираса дракона', icon: '🐉', rarity: 'epic' }
            ]
        };
        
        return options[slotType] || [
            { name: 'Предмет 1', icon: '📦', rarity: 'common' },
            { name: 'Предмет 2', icon: '📦', rarity: 'uncommon' }
        ];
    }
}

// Автоматическая инициализация
document.addEventListener('DOMContentLoaded', () => {
    new CircleMenu();
});
