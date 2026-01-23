/**
 * NewItemsView - вкладка «Новые шмотки».
 *
 * Позволяет:
 * - Добавить новый предмет через форму
 * - Выбрать слот для сравнения
 * - Сравнить с текущим предметом
 * - Получить рекомендацию
 * - Применить замену
 */

import { EquipmentDetailPanel } from '../components/EquipmentDetailPanel.js';
import { ItemComparison } from '../components/ItemComparison.js';
import { hunterManager } from '../managers/HunterManager.js';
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

export class NewItemsView {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.newItem = {
      quality: '',
      base: 0,
      attackSpeed: 0,
      rune: { type: '', value: 0 },
      stats: []
    };
    this.selectedSlot = '';

    this.handleSlotChange = this.handleSlotChange.bind(this);
    this.handleCompare = this.handleCompare.bind(this);
    this.handleAddStat = this.handleAddStat.bind(this);
    this.handleRemoveStat = this.handleRemoveStat.bind(this);
    this.comparison = null;
  }

  handleSlotChange(event) {
    this.selectedSlot = event.target.value;
    this.render();
  }

  handleCompare() {
    if (!this.selectedSlot) {
      alert('Выберите слот для сравнения');
      return;
    }

    if (!this.comparison) {
      const comparisonRoot = this.rootEl.querySelector('.item-comparison-root');
      if (comparisonRoot) {
        this.comparison = new ItemComparison(comparisonRoot);
      }
    }

    if (this.comparison) {
      this.comparison.open(this.selectedSlot, { ...this.newItem });
    }
  }

  handleAddStat() {
    this.newItem.stats = this.newItem.stats || [];
    this.newItem.stats.push({
      stat: STAT_TYPES[0],
      value: 0,
      negative: false
    });
    this.render();
  }

  handleRemoveStat(index) {
    this.newItem.stats = this.newItem.stats || [];
    this.newItem.stats.splice(index, 1);
    this.render();
  }

  render() {
    if (!this.rootEl) return;

    const qualityOptionsHtml = QUALITY_OPTIONS.map(
      (q) => `<option value="${q.value}" ${q.value === this.newItem.quality ? 'selected' : ''}>${q.label}</option>`
    ).join('');

    const slotOptionsHtml = SLOT_CONFIG.map(
      (slot) => `<option value="${slot.id}" ${slot.id === this.selectedSlot ? 'selected' : ''}>${slot.label}</option>`
    ).join('');

    const runeOptionsHtml = ['—', ...RUNE_TYPES].map((t) => {
      const value = t === '—' ? '' : t;
      return `<option value="${value}" ${value === (this.newItem.rune?.type || '') ? 'selected' : ''}>${t}</option>`;
    }).join('');

    const statsHtml = (this.newItem.stats || []).map((s, index) => {
      const negative = s.negative === true;
      return `
        <div class="new-item-stat-row">
          <select class="new-item-stat-type" data-index="${index}">
            ${STAT_TYPES.map(
              (name) => `<option value="${name}" ${name === s.stat ? 'selected' : ''}>${name}</option>`
            ).join('')}
          </select>
          <select class="new-item-stat-sign" data-index="${index}">
            <option value="positive" ${!negative ? 'selected' : ''}>Положительный</option>
            <option value="negative" ${negative ? 'selected' : ''}>Отрицательный</option>
          </select>
          <input class="new-item-stat-value" type="number" step="0.1" value="${s.value ?? 0}" data-index="${index}" />
          <button type="button" class="new-item-stat-remove" data-index="${index}">✕</button>
        </div>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="view view--new-items">
        <h3 class="view__title">🎁 Новые шмотки</h3>
        <div class="new-items-layout">
          <div class="new-items-form-section">
            <h4 class="new-items-section__title">Новый предмет</h4>
            <form class="new-items-form">
              <div class="new-items-form__field">
                <label class="new-items-form__label">Слот для сравнения</label>
                <select class="new-items-form__select" data-slot>
                  <option value="">— Выберите слот —</option>
                  ${slotOptionsHtml}
                </select>
              </div>

              <div class="new-items-form__field">
                <label class="new-items-form__label">Качество</label>
                <select class="new-items-form__select" data-quality>
                  ${qualityOptionsHtml}
                </select>
              </div>

              <div class="new-items-form__field">
                <label class="new-items-form__label">Базовое значение</label>
                <input class="new-items-form__input" type="number" step="1" value="${this.newItem.base || 0}" data-base />
              </div>

              <div class="new-items-form__field">
                <label class="new-items-form__label">Скорость атаки (только для оружия)</label>
                <input class="new-items-form__input" type="number" step="0.01" value="${this.newItem.attackSpeed || 0}" data-attack-speed />
              </div>

              <div class="new-items-form__field">
                <label class="new-items-form__label">Руна: Тип</label>
                <select class="new-items-form__select" data-rune-type>
                  ${runeOptionsHtml}
                </select>
              </div>

              <div class="new-items-form__field">
                <label class="new-items-form__label">Руна: Значение</label>
                <input class="new-items-form__input" type="number" step="0.1" value="${this.newItem.rune?.value || 0}" data-rune-value />
              </div>

              <div class="new-items-form__field">
                <label class="new-items-form__label">Статы предмета</label>
                <div class="new-items-stats">
                  ${statsHtml}
                </div>
                <button type="button" class="new-items-add-stat">+ Добавить стат</button>
              </div>

              <button type="button" class="new-items-compare-button" data-compare>
                Сравнить
              </button>
            </form>
          </div>

          <div class="new-items-comparison-section">
            <div class="item-comparison-root"></div>
          </div>
        </div>
      </div>
    `;

    // Обработчики
    const slotSelect = this.rootEl.querySelector('[data-slot]');
    const qualitySelect = this.rootEl.querySelector('[data-quality]');
    const baseInput = this.rootEl.querySelector('[data-base]');
    const attackSpeedInput = this.rootEl.querySelector('[data-attack-speed]');
    const runeTypeSelect = this.rootEl.querySelector('[data-rune-type]');
    const runeValueInput = this.rootEl.querySelector('[data-rune-value]');
    const compareBtn = this.rootEl.querySelector('[data-compare]');
    const addStatBtn = this.rootEl.querySelector('.new-items-add-stat');

    if (slotSelect) {
      slotSelect.addEventListener('change', this.handleSlotChange);
      slotSelect.addEventListener('change', (e) => {
        this.selectedSlot = e.target.value;
      });
    }

    if (qualitySelect) {
      qualitySelect.addEventListener('change', (e) => {
        this.newItem.quality = e.target.value;
      });
    }

    if (baseInput) {
      baseInput.addEventListener('input', (e) => {
        this.newItem.base = Number(e.target.value) || 0;
      });
    }

    if (attackSpeedInput) {
      attackSpeedInput.addEventListener('input', (e) => {
        this.newItem.attackSpeed = Number(e.target.value) || 0;
      });
    }

    if (runeTypeSelect) {
      runeTypeSelect.addEventListener('change', (e) => {
        this.newItem.rune = this.newItem.rune || { type: '', value: 0 };
        this.newItem.rune.type = e.target.value;
      });
    }

    if (runeValueInput) {
      runeValueInput.addEventListener('input', (e) => {
        this.newItem.rune = this.newItem.rune || { type: '', value: 0 };
        this.newItem.rune.value = Number(e.target.value) || 0;
      });
    }

    // Обработчики для статов
    this.rootEl.querySelectorAll('.new-item-stat-type').forEach(select => {
      select.addEventListener('change', (e) => {
        const index = Number(e.target.getAttribute('data-index'));
        if (this.newItem.stats[index]) {
          this.newItem.stats[index].stat = e.target.value;
        }
      });
    });

    this.rootEl.querySelectorAll('.new-item-stat-sign').forEach(select => {
      select.addEventListener('change', (e) => {
        const index = Number(e.target.getAttribute('data-index'));
        if (this.newItem.stats[index]) {
          this.newItem.stats[index].negative = e.target.value === 'negative';
        }
      });
    });

    this.rootEl.querySelectorAll('.new-item-stat-value').forEach(input => {
      input.addEventListener('input', (e) => {
        const index = Number(e.target.getAttribute('data-index'));
        if (this.newItem.stats[index]) {
          this.newItem.stats[index].value = Number(e.target.value) || 0;
        }
      });
    });

    this.rootEl.querySelectorAll('.new-item-stat-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = Number(e.target.getAttribute('data-index'));
        this.handleRemoveStat(index);
      });
    });

    if (addStatBtn) {
      addStatBtn.addEventListener('click', this.handleAddStat);
    }

    if (compareBtn) {
      compareBtn.addEventListener('click', this.handleCompare);
    }

    // Инициализация компонента сравнения
    const comparisonRoot = this.rootEl.querySelector('.item-comparison-root');
    if (comparisonRoot && !this.comparison) {
      this.comparison = new ItemComparison(comparisonRoot);
    }
  }
}
