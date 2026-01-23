/**
 * ExtraSlotPanel - модальное окно для дополнительных слотов экипировки.
 *
 * Поддерживает разные типы слотов:
 * - Костюм оружия: Оружие / Нет
 * - Костюм одежды: Одежда / Нет
 * - Крылья: Крылья / Нет
 * - Медаль: Лучшая / Высокая / Нет
 * - Питомец: Питомец / Нет
 */

import { eventBus } from '../utils/eventBus.js';
import { hunterManager } from '../managers/HunterManager.js';

const SLOT_CONFIGS = {
  weaponCostume: {
    label: 'Костюм оружия',
    options: [
      { value: '', label: 'Нет' },
      { value: 'weapon', label: 'Оружие' }
    ]
  },
  clothingCostume: {
    label: 'Костюм одежды',
    options: [
      { value: '', label: 'Нет' },
      { value: 'clothing', label: 'Одежда' }
    ]
  },
  wings: {
    label: 'Крылья',
    options: [
      { value: '', label: 'Нет' },
      { value: 'wings', label: 'Крылья' }
    ]
  },
  medal: {
    label: 'Медаль',
    options: [
      { value: '', label: 'Нет' },
      { value: 'high', label: 'Высокая' },
      { value: 'best', label: 'Лучшая' }
    ]
  },
  pet: {
    label: 'Питомец',
    options: [
      { value: '', label: 'Нет' },
      { value: 'pet', label: 'Питомец' }
    ]
  }
};

export class ExtraSlotPanel {
  /**
   * @param {HTMLElement} rootEl - контейнер для модалки
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.slotId = null;
    this.currentValue = '';

    this.handleBackgroundClick = this.handleBackgroundClick.bind(this);
    this.handleCancel = this.handleCancel.bind(this);
    this.handleSave = this.handleSave.bind(this);

    eventBus.on('extra-slot:click', ({ slotId }) => {
      this.open(slotId);
    });
  }

  open(slotId) {
    this.slotId = slotId;
    const hunter = hunterManager.getCurrentHunter();
    this.currentValue = hunter?.extraSlots?.[slotId] || '';

    this.render();
  }

  close() {
    if (this.rootEl) {
      this.rootEl.innerHTML = '';
    }
    this.slotId = null;
    this.currentValue = '';
  }

  render() {
    if (!this.rootEl || !this.slotId) return;

    const config = SLOT_CONFIGS[this.slotId];
    if (!config) {
      console.warn(`Неизвестный слот: ${this.slotId}`);
      return;
    }

    const optionsHtml = config.options.map(
      (opt) => `<option value="${opt.value}" ${opt.value === this.currentValue ? 'selected' : ''}>${opt.label}</option>`
    ).join('');

    this.rootEl.innerHTML = `
      <div class="equip-panel-backdrop">
        <div class="equip-panel" role="dialog" aria-modal="true">
          <h3 class="equip-panel__title">${config.label}</h3>

          <div class="equip-panel__section">
            <label class="equip-panel__field">
              <span class="equip-panel__label">Выбор</span>
              <select class="extra-slot-panel__select">
                ${optionsHtml}
              </select>
            </label>
          </div>

          <div class="equip-panel__actions">
            <button type="button" class="equip-panel__btn equip-panel__btn--secondary extra-slot-panel__cancel">Отменить</button>
            <button type="button" class="equip-panel__btn equip-panel__btn--primary extra-slot-panel__save">Сохранить</button>
          </div>
        </div>
      </div>
    `;

    const backdrop = this.rootEl.querySelector('.equip-panel-backdrop');
    const cancelBtn = this.rootEl.querySelector('.extra-slot-panel__cancel');
    const saveBtn = this.rootEl.querySelector('.extra-slot-panel__save');

    if (backdrop) backdrop.addEventListener('click', this.handleBackgroundClick);
    if (cancelBtn) cancelBtn.addEventListener('click', this.handleCancel);
    if (saveBtn) saveBtn.addEventListener('click', this.handleSave);
  }

  handleBackgroundClick(event) {
    if (event.target.classList.contains('equip-panel-backdrop')) {
      this.close();
    }
  }

  handleCancel() {
    this.close();
  }

  handleSave() {
    const root = this.rootEl;
    if (!root || !this.slotId) return;

    const select = root.querySelector('.extra-slot-panel__select');
    const newValue = select?.value || '';

    const hunterId = hunterManager.getCurrentHunterId();
    const hunter = hunterManager.getCurrentHunter();
    const extraSlots = hunter?.extraSlots ? { ...hunter.extraSlots } : {};

    extraSlots[this.slotId] = newValue;

    hunterManager.updateHunter(hunterId, { extraSlots });
    eventBus.emit('equipment:changed', { hunterId, slotId: this.slotId });

    this.close();
  }
}
