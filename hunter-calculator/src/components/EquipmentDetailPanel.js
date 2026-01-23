/**
 * EquipmentDetailPanel - панель деталей предмета (модальное окно).
 *
 * Поля:
 *  - Качество (select)
 *  - Руна: тип (select), значение (number)
 *  - Статы: динамический список (тип, положительный/отрицательный, значение)
 *
 * Интеграция:
 *  - слушает eventBus 'equipment:slot:click' и открывает панель
 *  - при сохранении обновляет HunterManager и эмитит 'equipment:changed'
 */

import { eventBus } from '../utils/eventBus.js';
import { hunterManager } from '../managers/HunterManager.js';

const QUALITY_OPTIONS = [
  { value: '', label: '—' },
  { value: 'common', label: 'Обычное' },
  { value: 'rare', label: 'Редкое' },
  { value: 'epic', label: 'Эпическое' },
  { value: 'legendary', label: 'Легендарное' }
];

const RUNE_TYPES = [
  'ОЗ',
  'Атака',
  'Защита',
  'Крит',
  'Скорость атаки',
  'Уклонение'
];

const STAT_TYPES = [
  'ОЗ%',
  'Атака%',
  'Защита%',
  'Шанс крита%',
  'Скорость атаки%',
  'Уклонение%',
  'Крит урон%',
  'Вампиризм%',
  'Доп урон%'
];

export class EquipmentDetailPanel {
  /**
   * @param {HTMLElement} rootEl - контейнер для модалки
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.slotId = null;
    this.currentItem = null;

    this.handleBackgroundClick = this.handleBackgroundClick.bind(this);
    this.handleCancel = this.handleCancel.bind(this);
    this.handleSave = this.handleSave.bind(this);
    this.handleAddStat = this.handleAddStat.bind(this);

    eventBus.on('equipment:slot:click', ({ slotId }) => {
      this.open(slotId);
    });
  }

  open(slotId) {
    this.slotId = slotId;
    const hunter = hunterManager.getCurrentHunter();
    this.currentItem = hunter?.equipment?.[slotId] || {
      quality: '',
      base: 0,
      attackSpeed: 0,
      rune: { type: '', value: 0 },
      stats: []
    };

    this.render();
  }

  close() {
    if (this.rootEl) {
      this.rootEl.innerHTML = '';
    }
    this.slotId = null;
    this.currentItem = null;
  }

  render() {
    if (!this.rootEl || !this.slotId) return;

    const qualityOptionsHtml = QUALITY_OPTIONS.map(
      (q) => `<option value="${q.value}" ${q.value === this.currentItem.quality ? 'selected' : ''}>${q.label}</option>`
    ).join('');

    const runeOptionsHtml = ['—', ...RUNE_TYPES].map((t) => {
      const value = t === '—' ? '' : t;
      return `<option value="${value}" ${value === (this.currentItem.rune?.type || '') ? 'selected' : ''}>${t}</option>`;
    }).join('');

    const statsHtml = (this.currentItem.stats || []).map((s, index) => {
      const negative = s.negative === true;
      return `
        <div class="equip-panel__stat-row" data-index="${index}">
          <select class="equip-panel__stat-type">
            ${STAT_TYPES.map(
              (name) => `<option value="${name}" ${name === s.stat ? 'selected' : ''}>${name}</option>`
            ).join('')}
          </select>
          <select class="equip-panel__stat-sign">
            <option value="positive" ${!negative ? 'selected' : ''}>Положительный</option>
            <option value="negative" ${negative ? 'selected' : ''}>Отрицательный</option>
          </select>
          <input class="equip-panel__stat-value" type="number" step="0.1" value="${s.value ?? 0}" />
          <button type="button" class="equip-panel__stat-remove">✕</button>
        </div>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="equip-panel-backdrop">
        <div class="equip-panel" role="dialog" aria-modal="true">
          <h3 class="equip-panel__title">Слот: ${this.slotId}</h3>

          <div class="equip-panel__section">
            <label class="equip-panel__field">
              <span class="equip-panel__label">Качество</span>
              <select class="equip-panel__quality">
                ${qualityOptionsHtml}
              </select>
            </label>
          </div>

          <div class="equip-panel__section">
            <div class="equip-panel__section-title">Руна</div>
            <div class="equip-panel__row">
              <label class="equip-panel__field">
                <span class="equip-panel__label">Тип</span>
                <select class="equip-panel__rune-type">
                  ${runeOptionsHtml}
                </select>
              </label>
              <label class="equip-panel__field">
                <span class="equip-panel__label">Значение</span>
                <input class="equip-panel__rune-value" type="number" step="0.1" value="${this.currentItem.rune?.value ?? 0}" />
              </label>
            </div>
          </div>

          <div class="equip-panel__section">
            <div class="equip-panel__section-title">Статы предмета</div>
            <div class="equip-panel__stats">
              ${statsHtml}
            </div>
            <button type="button" class="equip-panel__add-stat">+ Добавить стат</button>
          </div>

          <div class="equip-panel__actions">
            <button type="button" class="equip-panel__btn equip-panel__btn--secondary equip-panel__cancel">Отменить</button>
            <button type="button" class="equip-panel__btn equip-panel__btn--primary equip-panel__save">Сохранить</button>
          </div>
        </div>
      </div>
    `;

    // События
    const backdrop = this.rootEl.querySelector('.equip-panel-backdrop');
    const cancelBtn = this.rootEl.querySelector('.equip-panel__cancel');
    const saveBtn = this.rootEl.querySelector('.equip-panel__save');
    const addStatBtn = this.rootEl.querySelector('.equip-panel__add-stat');

    if (backdrop) backdrop.addEventListener('click', this.handleBackgroundClick);
    if (cancelBtn) cancelBtn.addEventListener('click', this.handleCancel);
    if (saveBtn) saveBtn.addEventListener('click', this.handleSave);
    if (addStatBtn) addStatBtn.addEventListener('click', this.handleAddStat);

    this.rootEl.querySelectorAll('.equip-panel__stat-remove').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const row = e.currentTarget.closest('.equip-panel__stat-row');
        if (row && row.parentNode) {
          row.parentNode.removeChild(row);
        }
      });
    });
  }

  handleBackgroundClick(event) {
    if (event.target.classList.contains('equip-panel-backdrop')) {
      this.close();
    }
  }

  handleCancel() {
    this.close();
  }

  handleAddStat() {
    const container = this.rootEl.querySelector('.equip-panel__stats');
    if (!container) return;

    const index = container.querySelectorAll('.equip-panel__stat-row').length;
    const rowHtml = `
      <div class="equip-panel__stat-row" data-index="${index}">
        <select class="equip-panel__stat-type">
          ${STAT_TYPES.map((name) => `<option value="${name}">${name}</option>`).join('')}
        </select>
        <select class="equip-panel__stat-sign">
          <option value="positive" selected>Положительный</option>
          <option value="negative">Отрицательный</option>
        </select>
        <input class="equip-panel__stat-value" type="number" step="0.1" value="0" />
        <button type="button" class="equip-panel__stat-remove">✕</button>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', rowHtml);

    const newRow = container.lastElementChild;
    const removeBtn = newRow.querySelector('.equip-panel__stat-remove');
    if (removeBtn) {
      removeBtn.addEventListener('click', (e) => {
        const row = e.currentTarget.closest('.equip-panel__stat-row');
        if (row && row.parentNode) {
          row.parentNode.removeChild(row);
        }
      });
    }
  }

  handleSave() {
    const root = this.rootEl;
    if (!root || !this.slotId) return;

    const quality = root.querySelector('.equip-panel__quality')?.value || '';
    const runeType = root.querySelector('.equip-panel__rune-type')?.value || '';
    const runeValue = Number(root.querySelector('.equip-panel__rune-value')?.value || 0);

    const stats = [];
    root.querySelectorAll('.equip-panel__stat-row').forEach((row) => {
      const statType = row.querySelector('.equip-panel__stat-type')?.value;
      const sign = row.querySelector('.equip-panel__stat-sign')?.value;
      const value = Number(row.querySelector('.equip-panel__stat-value')?.value || 0);
      if (!statType || Number.isNaN(value)) return;
      stats.push({
        stat: statType,
        value,
        negative: sign === 'negative'
      });
    });

    const hunterId = hunterManager.getCurrentHunterId();
    const hunter = hunterManager.getCurrentHunter();
    const equipment = hunter?.equipment ? { ...hunter.equipment } : {};

    equipment[this.slotId] = {
      ...(equipment[this.slotId] || {}),
      quality,
      rune: {
        type: runeType,
        value: runeValue
      },
      stats
    };

    hunterManager.updateHunter(hunterId, { equipment });
    eventBus.emit('equipment:changed', { hunterId, slotId: this.slotId, item: equipment[this.slotId] });

    this.close();
  }
}

