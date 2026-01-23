/**
 * EquipmentView - вкладка «Экипировка» с круговым меню слотов.
 */

import { eventBus } from '../utils/eventBus.js';

const SLOT_CONFIG = [
  { id: 'helmet', label: 'Шлем' },
  { id: 'armor', label: 'Броня' },
  { id: 'gloves', label: 'Перчатки' },
  { id: 'boots', label: 'Ботинки' },
  { id: 'belt', label: 'Пояс' },
  { id: 'ring', label: 'Кольцо' },
  { id: 'weapon', label: 'Оружие' },
  { id: 'necklace', label: 'Ожерелье' }
];

export class EquipmentView {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.handleSlotClick = this.handleSlotClick.bind(this);
  }

  render() {
    if (!this.rootEl) return;

    const slotsHtml = SLOT_CONFIG.map((slot, index) => {
      return `
        <button
          class="equipment-slot equipment-slot--${slot.id}"
          data-slot-id="${slot.id}"
          type="button"
        >
          <span class="equipment-slot__label">${slot.label}</span>
        </button>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="view view--equipment">
        <h3 class="view__title">🛡️ Экипировка</h3>
        <div class="equipment-circle">
          <div class="equipment-circle__center">
            <div class="equipment-circle__avatar">
              <span class="equipment-circle__avatar-icon">🎯</span>
              <span class="equipment-circle__avatar-label">Охотник</span>
            </div>
          </div>
          <div class="equipment-circle__slots">
            ${slotsHtml}
          </div>
        </div>
      </div>
    `;

    this.rootEl.querySelectorAll('.equipment-slot').forEach((btn) => {
      btn.addEventListener('click', this.handleSlotClick);
    });
  }

  handleSlotClick(event) {
    const btn = event.currentTarget;
    const slotId = btn.getAttribute('data-slot-id');
    if (!slotId) return;

    // Эмитим событие, которое на Шаге 11 откроет панель деталей предмета
    eventBus.emit('equipment:slot:click', { slotId });
  }
}

