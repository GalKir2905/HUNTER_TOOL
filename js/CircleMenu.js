// Минимальная версия кругового меню
class CircleMenu {
    constructor() {
        this.items = [
            { id: 'helmet', label: 'Шлем', icon: '🪖' },
            { id: 'shoulders', label: 'Плечи', icon: '🛡️' },
            { id: 'chest', label: 'Нагрудник', icon: '👕' },
            { id: 'gloves', label: 'Перчатки', icon: '🧤' },
            { id: 'weapon', label: 'Оружие', icon: '⚔️' },
            { id: 'belt', label: 'Пояс', icon: '🎗️' },
            { id: 'legs', label: 'Поножи', icon: '👖' },
            { id: 'boots', label: 'Сапоги', icon: '👢' }
        ];
        this.init();
    }
    
    init() {
        const container = document.getElementById('circle-menu-container');
        if (!container) return;
        
        container.innerHTML = `
            <div style="
                width: 300px;
                height: 300px;
                margin: 0 auto;
                position: relative;
                border: 2px solid #374151;
                border-radius: 50%;
                background: #1a1d26;
            ">
                ${this.items.map((item, i) => {
                    const angle = (i * 45) * Math.PI / 180;
                    const x = 150 + 120 * Math.cos(angle) - 25;
                    const y = 150 + 120 * Math.sin(angle) - 25;
                    
                    return `
                        <div style="
                            position: absolute;
                            left: ${x}px;
                            top: ${y}px;
                            width: 50px;
                            height: 50px;
                            background: #252a36;
                            border: 2px solid #374151;
                            border-radius: 50%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            cursor: pointer;
                            transition: all 0.3s;
                            font-size: 20px;
                        "
                        onmouseover="this.style.borderColor='#3b82f6'; this.style.transform='scale(1.1)'"
                        onmouseout="this.style.borderColor='#374151'; this.style.transform='scale(1)'"
                        onclick="alert('Выбрано: ${item.label}')"
                        title="${item.label}">
                            ${item.icon}
                        </div>
                    `;
                }).join('')}
                
                <div style="
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 80px;
                    height: 80px;
                    background: #1a1d26;
                    border: 3px solid #4b5563;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 30px;
                ">
                    ⚔️
                </div>
            </div>
        `;
    }
}

// Автоматическая инициализация
document.addEventListener('DOMContentLoaded', () => {
    new CircleMenu();
});
