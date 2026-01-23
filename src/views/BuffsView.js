/**
 * BuffsView - вкладка «Все баффы».
 *
 * Отображает все баффы из экипировки текущего охотника:
 * - Тип баффа, значение, источник (слот)
 * - Сортировка и фильтрация
 * - Группировка по типам баффов
 */

import { eventBus } from '../utils/eventBus.js';
import { hunterManager } from '../managers/HunterManager.js';
import { formatNumber, formatPercent } from '../utils/helpers.js';

const SLOT_LABELS = {
  helmet: 'Шлем',
  armor: 'Броня',
  gloves: 'Перчатки',
  boots: 'Ботинки',
  belt: 'Пояс',
  ring: 'Кольцо',
  weapon: 'Оружие',
  necklace: 'Ожерелье'
};

export class BuffsView {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.filterType = 'all';
    this.sortBy = 'type';

    this.handleEquipmentChanged = this.handleEquipmentChanged.bind(this);
    this.handleHunterSwitched = this.handleHunterSwitched.bind(this);
    this.handleFilterChange = this.handleFilterChange.bind(this);
    this.handleSortChange = this.handleSortChange.bind(this);

    eventBus.on('equipment:changed', this.handleEquipmentChanged);
    eventBus.on('hunter:switched', this.handleHunterSwitched);
  }

  handleEquipmentChanged() {
    this.render();
  }

  handleHunterSwitched() {
    this.render();
  }

  handleFilterChange(event) {
    this.filterType = event.target.value;
    this.render();
  }

  handleSortChange(event) {
    this.sortBy = event.target.value;
    this.render();
  }

  /**
   * Сбор всех баффов из экипировки с источниками
   */
  collectBuffs() {
    const hunter = hunterManager.getCurrentHunter();
    if (!hunter || !hunter.equipment) return [];

    const buffs = [];

    for (const [slotId, item] of Object.entries(hunter.equipment)) {
      if (!item) continue;

      const slotLabel = SLOT_LABELS[slotId] || slotId;

      // Базовые значения
      if (item.base && item.base > 0) {
        if (slotId === 'weapon') {
          buffs.push({
            type: 'Атака',
            value: `+${formatNumber(item.base, 0)}`,
            source: slotLabel,
            category: 'base',
            isNegative: false
          });
        } else {
          buffs.push({
            type: 'Защита',
            value: `+${formatNumber(item.base, 0)}`,
            source: slotLabel,
            category: 'base',
            isNegative: false
          });
        }
      }

      // Скорость атаки из оружия
      if (slotId === 'weapon' && item.attackSpeed && item.attackSpeed > 0) {
        buffs.push({
          type: 'Скорость атаки',
          value: `${formatNumber(item.attackSpeed, 2)}с`,
          source: slotLabel,
          category: 'base',
          isNegative: false
        });
      }

      // Руна
      if (item.rune && item.rune.type && item.rune.value) {
        const runeType = item.rune.type;
        const runeValue = item.rune.value;
        const isPercent = runeType.includes('%') || runeType.toLowerCase().includes('процент');

        buffs.push({
          type: `Руна: ${runeType}`,
          value: isPercent ? `${runeValue > 0 ? '+' : ''}${formatPercent(runeValue, 1)}` : `${runeValue > 0 ? '+' : ''}${formatNumber(runeValue, 1)}`,
          source: slotLabel,
          category: 'rune',
          isNegative: runeValue < 0
        });
      }

      // Статы предмета
      if (Array.isArray(item.stats)) {
        for (const stat of item.stats) {
          if (!stat || !stat.stat || stat.value === undefined) continue;

          const statName = stat.stat;
          const isNegative = stat.negative === true;
          const value = Number(stat.value) || 0;

          if (value === 0) continue;

          const isPercent = statName.includes('%');
          const formattedValue = isPercent
            ? `${value > 0 ? '+' : ''}${formatPercent(value, 1)}`
            : `${value > 0 ? '+' : ''}${formatNumber(value, 1)}`;

          buffs.push({
            type: statName,
            value: formattedValue,
            source: slotLabel,
            category: 'stat',
            isNegative: isNegative || value < 0
          });
        }
      }
    }

    return buffs;
  }

  render() {
    if (!this.rootEl) return;

    let buffs = this.collectBuffs();

    // Фильтрация
    if (this.filterType !== 'all') {
      buffs = buffs.filter(b => {
        if (this.filterType === 'positive') return !b.isNegative;
        if (this.filterType === 'negative') return b.isNegative;
        if (this.filterType === 'rune') return b.category === 'rune';
        if (this.filterType === 'stat') return b.category === 'stat';
        return true;
      });
    }

    // Сортировка
    buffs.sort((a, b) => {
      if (this.sortBy === 'type') {
        return a.type.localeCompare(b.type);
      }
      if (this.sortBy === 'source') {
        return a.source.localeCompare(b.source);
      }
      if (this.sortBy === 'category') {
        return a.category.localeCompare(b.category);
      }
      return 0;
    });

    // Группировка по категориям
    const grouped = {
      base: buffs.filter(b => b.category === 'base'),
      rune: buffs.filter(b => b.category === 'rune'),
      stat: buffs.filter(b => b.category === 'stat')
    };

    const renderBuffRow = (buff) => {
      const negativeClass = buff.isNegative ? 'buffs-row--negative' : '';
      return `
        <div class="buffs-row ${negativeClass}">
          <span class="buffs-row__type">${buff.type}</span>
          <span class="buffs-row__value">${buff.value}</span>
          <span class="buffs-row__source">${buff.source}</span>
        </div>
      `;
    };

    const buffsHtml = `
      ${grouped.base.length > 0 ? `
        <div class="buffs-group">
          <h4 class="buffs-group__title">Базовые значения</h4>
          <div class="buffs-group__list">
            ${grouped.base.map(renderBuffRow).join('')}
          </div>
        </div>
      ` : ''}
      ${grouped.rune.length > 0 ? `
        <div class="buffs-group">
          <h4 class="buffs-group__title">Руны</h4>
          <div class="buffs-group__list">
            ${grouped.rune.map(renderBuffRow).join('')}
          </div>
        </div>
      ` : ''}
      ${grouped.stat.length > 0 ? `
        <div class="buffs-group">
          <h4 class="buffs-group__title">Статы предметов</h4>
          <div class="buffs-group__list">
            ${grouped.stat.map(renderBuffRow).join('')}
          </div>
        </div>
      ` : ''}
    `;

    this.rootEl.innerHTML = `
      <div class="view view--buffs">
        <h3 class="view__title">📚 Все баффы</h3>
        <div class="buffs-controls">
          <label class="buffs-control">
            <span class="buffs-control__label">Фильтр:</span>
            <select class="buffs-control__select" data-filter>
              <option value="all" ${this.filterType === 'all' ? 'selected' : ''}>Все</option>
              <option value="positive" ${this.filterType === 'positive' ? 'selected' : ''}>Положительные</option>
              <option value="negative" ${this.filterType === 'negative' ? 'selected' : ''}>Отрицательные</option>
              <option value="rune" ${this.filterType === 'rune' ? 'selected' : ''}>Руны</option>
              <option value="stat" ${this.filterType === 'stat' ? 'selected' : ''}>Статы</option>
            </select>
          </label>
          <label class="buffs-control">
            <span class="buffs-control__label">Сортировка:</span>
            <select class="buffs-control__select" data-sort>
              <option value="type" ${this.sortBy === 'type' ? 'selected' : ''}>По типу</option>
              <option value="source" ${this.sortBy === 'source' ? 'selected' : ''}>По источнику</option>
              <option value="category" ${this.sortBy === 'category' ? 'selected' : ''}>По категории</option>
            </select>
          </label>
        </div>
        <div class="buffs-content">
          ${buffs.length > 0 ? buffsHtml : '<p class="view__placeholder">Нет активных баффов.</p>'}
        </div>
      </div>
    `;

    const filterSelect = this.rootEl.querySelector('[data-filter]');
    const sortSelect = this.rootEl.querySelector('[data-sort]');

    if (filterSelect) {
      filterSelect.addEventListener('change', this.handleFilterChange);
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', this.handleSortChange);
    }
  }
}
