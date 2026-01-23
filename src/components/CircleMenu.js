/**
 * Компонент кругового меню экипировки
 * Интерактивное круговое меню для выбора слотов экипировки
 */

export class CircleMenu {
    constructor(containerId, options = {}) {
        this.container = typeof containerId === 'string' 
            ? document.getElementById(containerId) 
            : containerId;
        this.items = options.items || this.getDefaultItems();
        this.activeItem = null;
        this.rotation = 0;
        this.angleStep = 360 / this.items.length;
        this.onItemSelect = options.onItemSelect || null;
        this.onEquipmentChange = options.onEquipmentChange || null;
        
        if (!this.container) {
            console.error(`Container with id "${containerId}" not found`);
            return;
        }
        
        this.init();
    }
    
    getDefaultItems() {
        return [
            { id: 'helmet', label: 'Шлем', icon: '🪖', equipped: null },
            { id: 'shoulders', label: 'Плечи', icon: '🛡️', equipped: null },
            { id: 'chest', label: 'Нагрудник', icon: '🎽', equipped: null },
            { id: 'gloves', label: 'Перчатки', icon: '🧤', equipped: null },
            { id: 'weapon', label: 'Оружие', icon: '⚔️', equipped: null },
            { id: 'belt', label: 'Пояс', icon: '🎗️', equipped: null },
            { id: 'legs', label: 'Поножи', icon: '👖', equipped: null },
            { id: 'boots', label: 'Сапоги', icon: '👢', equipped: null }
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
        this.container.innerHTML = `
            <div class="circle-menu-container">
                <div class="circle-menu" id="circle-menu">
                    ${this.items.map((item, index) => this.renderItem(item, index)).join('')}
                    <div class="circle-center" id="circle-center">
                        <div class="center-content">
                            <div class="center-icon" id="center-icon">🎯</div>
                            <div class="center-label" id="center-label">Выберите слот</div>
                        </div>
                    </div>
                </div>
                
                <div class="equipment-panel" id="equipment-panel" style="display: none;">
                    <div class="panel-header">
                        <h3 id="panel-title">Экипировка</h3>
                        <button class="btn-close" id="close-panel">×</button>
                    </div>
                    <div class="panel-content" id="panel-content">
                        <!-- Динамически заполняется -->
                    </div>
                </div>
            </div>
        `;
        
        this.circleMenu = document.getElementById('circle-menu');
        this.centerIcon = document.getElementById('center-icon');
        this.centerLabel = document.getElementById('center-label');
        this.equipmentPanel = document.getElementById('equipment-panel');
        this.panelTitle = document.getElementById('panel-title');
        this.panelContent = document.getElementById('panel-content');
    }
    
    /**
     * Рендеринг элемента круга
     */
    renderItem(item, index) {
        const angle = index * this.angleStep;
        const rotation = -angle;
        const equippedClass = item.equipped ? 'has-equipment' : '';
        
        return `
            <div class="circle-item ${equippedClass}" 
                 data-id="${item.id}"
                 style="transform: rotate(${angle}deg) translate(0, -160px) rotate(${rotation}deg);">
                <div class="circle-item-icon">${item.icon}</div>
                <div class="circle-item-label">${item.label}</div>
            </div>
        `;
    }
    
    /**
     * Привязка событий
     */
    attachEvents() {
        if (!this.container) return;
        
        // Клик по элементам круга
        this.container.addEventListener('click', (e) => {
            const circleItem = e.target.closest('.circle-item');
            if (circleItem) {
                const itemId = circleItem.dataset.id;
                this.selectItem(itemId);
            }
            
            // Закрытие панели
            if (e.target.id === 'close-panel' || e.target.closest('#close-panel')) {
                this.closePanel();
            }
            
            // Выбор предмета из списка
            const equipmentItem = e.target.closest('.equipment-item');
            if (equipmentItem) {
                const itemId = equipmentItem.dataset.itemId;
                this.selectEquipmentItem(itemId);
            }
            
            // Применение/снятие экипировки
            if (e.target.id === 'apply-equipment' || e.target.closest('#apply-equipment')) {
                this.applyEquipment();
            }
            
            if (e.target.id === 'remove-equipment' || e.target.closest('#remove-equipment')) {
                this.removeEquipment();
            }
        });
        
        // Hover эффекты
        this.container.addEventListener('mouseover', (e) => {
            const circleItem = e.target.closest('.circle-item');
            if (circleItem && !circleItem.classList.contains('active')) {
                // Эффект уже обрабатывается CSS
            }
        });
    }
    
    /**
     * Выбор элемента
     */
    selectItem(itemId) {
        // Сброс предыдущего активного элемента
        this.container.querySelectorAll('.circle-item.active').forEach(el => {
            el.classList.remove('active');
        });
        
        // Установка нового активного элемента
        const item = this.items.find(i => i.id === itemId);
        const itemElement = this.container.querySelector(`[data-id="${itemId}"]`);
        
        if (itemElement && item) {
            itemElement.classList.add('active');
            this.activeItem = item;
            
            // Обновление центра круга
            if (this.centerIcon) this.centerIcon.textContent = item.icon;
            if (this.centerLabel) this.centerLabel.textContent = item.label;
            
            // Показ панели экипировки
            this.showEquipmentPanel(item);
            
            // Плавный поворот круга для центрирования выбранного элемента
            const index = this.items.findIndex(i => i.id === itemId);
            this.rotation = -index * this.angleStep;
            if (this.circleMenu) {
                this.circleMenu.style.transform = `rotate(${this.rotation}deg)`;
            }
            
            // Вызов callback
            if (this.onItemSelect) {
                this.onItemSelect(itemId, item);
            }
        }
    }
    
    /**
     * Показ панели экипировки
     */
    showEquipmentPanel(item) {
        if (!this.panelTitle || !this.panelContent || !this.equipmentPanel) return;
        
        this.panelTitle.textContent = item.label;
        this.panelContent.innerHTML = this.renderEquipmentContent(item);
        this.equipmentPanel.style.display = 'block';
    }
    
    /**
     * Рендеринг содержимого панели экипировки
     */
    renderEquipmentContent(item) {
        return `
            <div class="current-equipment" ${!item.equipped ? 'style="display: none;"' : ''}>
                <h4>Текущая экипировка</h4>
                <div class="equipment-card">
                    <div class="equipment-icon">${item.equipped?.icon || '📦'}</div>
                    <div class="equipment-info">
                        <div class="equipment-name">${item.equipped?.name || 'Нет'}</div>
                        <div class="equipment-stats">
                            ${item.equipped ? this.renderStats(item.equipped.stats) : ''}
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="available-equipment">
                <h4>Доступные предметы</h4>
                <div class="equipment-grid" id="available-items">
                    ${this.renderAvailableItems(item.id)}
                </div>
            </div>
            
            <div class="panel-actions">
                <button class="btn-secondary" id="remove-equipment" ${!item.equipped ? 'disabled' : ''}>
                    Снять
                </button>
                <button class="btn-primary" id="apply-equipment">
                    Применить
                </button>
            </div>
        `;
    }
    
    /**
     * Рендеринг доступных предметов
     */
    renderAvailableItems(slotId) {
        // Заглушка - в реальном приложении здесь будет запрос к данным
        const availableItems = [
            { id: 'item1', name: 'Простой предмет', icon: '📦', rarity: 'common' },
            { id: 'item2', name: 'Улучшенный предмет', icon: '📦', rarity: 'uncommon' },
            { id: 'item3', name: 'Эпический предмет', icon: '📦', rarity: 'epic' },
            { id: 'item4', name: 'Легендарный предмет', icon: '📦', rarity: 'legendary' },
        ];
        
        return availableItems.map(item => `
            <div class="equipment-item" data-item-id="${item.id}">
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-rarity ${item.rarity}">${item.rarity}</div>
            </div>
        `).join('');
    }
    
    /**
     * Рендеринг статов предмета
     */
    renderStats(stats) {
        if (!stats || !Array.isArray(stats)) return '';
        return stats.map(stat => `
            <div class="stat">
                <span class="stat-name">${stat.name}:</span>
                <span class="stat-value">${stat.value}</span>
            </div>
        `).join('');
    }
    
    /**
     * Выбор предмета из списка
     */
    selectEquipmentItem(itemId) {
        // Сброс предыдущего выбора
        this.container.querySelectorAll('.equipment-item').forEach(el => {
            el.classList.remove('selected');
        });
        
        // Установка нового выбора
        const itemElement = this.container.querySelector(`[data-item-id="${itemId}"]`);
        if (itemElement) {
            itemElement.classList.add('selected');
            this.selectedEquipmentId = itemId;
        }
    }
    
    /**
     * Применение экипировки
     */
    applyEquipment() {
        if (!this.activeItem || !this.selectedEquipmentId) return;
        
        // Здесь должна быть логика получения данных предмета
        // Пока используем заглушку
        const equipment = {
            id: this.selectedEquipmentId,
            name: 'Выбранный предмет',
            icon: '📦',
            stats: [
                { name: 'Атака', value: '+50' },
                { name: 'Защита', value: '+30' }
            ]
        };
        
        this.setEquipment(this.activeItem.id, equipment);
    }
    
    /**
     * Снятие экипировки
     */
    removeEquipment() {
        if (!this.activeItem) return;
        
        this.setEquipment(this.activeItem.id, null);
    }
    
    /**
     * Закрытие панели
     */
    closePanel() {
        if (!this.equipmentPanel) return;
        
        this.equipmentPanel.style.display = 'none';
        this.activeItem = null;
        this.selectedEquipmentId = null;
        
        // Сброс активного элемента
        this.container.querySelectorAll('.circle-item.active').forEach(el => {
            el.classList.remove('active');
        });
        
        // Сброс центра круга
        if (this.centerIcon) this.centerIcon.textContent = '🎯';
        if (this.centerLabel) this.centerLabel.textContent = 'Выберите слот';
        if (this.circleMenu) {
            this.circleMenu.style.transform = 'rotate(0deg)';
        }
        this.rotation = 0;
    }
    
    /**
     * Установка экипировки для слота
     */
    setEquipment(slotId, equipment) {
        const item = this.items.find(i => i.id === slotId);
        if (item) {
            item.equipped = equipment;
            this.render();
            this.attachEvents();
            
            // Вызов callback
            if (this.onEquipmentChange) {
                this.onEquipmentChange(slotId, equipment);
            }
        }
    }
    
    /**
     * Получение экипировки слота
     */
    getEquipment(slotId) {
        const item = this.items.find(i => i.id === slotId);
        return item ? item.equipped : null;
    }
    
    /**
     * Получение всей экипировки
     */
    getAllEquipment() {
        return this.items
            .filter(item => item.equipped)
            .map(item => ({
                slot: item.id,
                equipment: item.equipped
            }));
    }
}
