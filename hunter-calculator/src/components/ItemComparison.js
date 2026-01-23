/**
 * ItemComparison - компонент сравнения предметов.
 *
 * Показывает:
 * - Таблицу сравнения: текущий vs новый предмет
 * - Разницу в статах (зеленым - улучшение, красным - ухудшение)
 * - Рекомендацию: "Рекомендуется заменить" / "Не рекомендуется"
 * - Кнопку "Применить" для замены
 */

import { hunterManager } from '../managers/HunterManager.js';
import { calculationService } from '../services/CalculationService.js';
import { formatNumber, formatPercent } from '../utils/helpers.js';
import { eventBus } from '../utils/eventBus.js';

export class ItemComparison {
  /**
   * @param {HTMLElement} rootEl - контейнер для компонента
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.currentItem = null;
    this.newItem = null;
    this.slotId = null;
    this.hunterId = null;

    this.handleApply = this.handleApply.bind(this);
  }

  /**
   * Открыть сравнение
   * @param {string} slotId - слот для сравнения
   * @param {Object} newItem - новый предмет
   */
  open(slotId, newItem) {
    this.slotId = slotId;
    this.newItem = newItem;
    this.hunterId = hunterManager.getCurrentHunterId();
    const hunter = hunterManager.getCurrentHunter();
    this.currentItem = hunter?.equipment?.[slotId] || null;

    this.render();
  }

  close() {
    if (this.rootEl) {
      this.rootEl.innerHTML = '';
    }
    this.currentItem = null;
    this.newItem = null;
    this.slotId = null;
  }

  /**
   * Расчет разницы в статах
   */
  calculateDifference() {
    if (!this.currentItem || !this.newItem) return null;

    const currentStats = this._extractStats(this.currentItem);
    const newStats = this._extractStats(this.newItem);

    const diff = {};
    let totalImprovement = 0;

    for (const key of Object.keys({ ...currentStats, ...newStats })) {
      const current = currentStats[key] || 0;
      const newVal = newStats[key] || 0;
      const difference = newVal - current;
      diff[key] = difference;
      totalImprovement += difference;
    }

    return { diff, totalImprovement, currentStats, newStats };
  }

  /**
   * Извлечение статов из предмета
   */
  _extractStats(item) {
    const stats = {};

    // Базовое значение
    if (item.base) stats.base = item.base;

    // Скорость атаки (только для оружия)
    if (item.attackSpeed) stats.attackSpeed = item.attackSpeed;

    // Руна
    if (item.rune && item.rune.type && item.rune.value) {
      const runeKey = `rune_${item.rune.type}`;
      stats[runeKey] = item.rune.value;
    }

    // Статы предмета
    if (Array.isArray(item.stats)) {
      for (const stat of item.stats) {
        if (!stat || !stat.stat) continue;
        const key = stat.stat;
        const value = stat.negative ? -stat.value : stat.value;
        stats[key] = (stats[key] || 0) + value;
      }
    }

    return stats;
  }

  handleApply() {
    if (!this.slotId || !this.newItem || !this.hunterId) return;

    const hunter = hunterManager.getCurrentHunter();
    const equipment = hunter?.equipment ? { ...hunter.equipment } : {};

    equipment[this.slotId] = { ...this.newItem };

    hunterManager.updateHunter(this.hunterId, { equipment });
    eventBus.emit('equipment:changed', { hunterId: this.hunterId, slotId: this.slotId });

    this.close();
  }

  render() {
    if (!this.rootEl || !this.slotId || !this.newItem) return;

    const difference = this.calculateDifference();
    if (!difference) {
      this.rootEl.innerHTML = '<p class="view__placeholder">Нет данных для сравнения.</p>';
      return;
    }

    const { diff, totalImprovement } = difference;
    const recommendation = totalImprovement > 0 ? 'recommended' : 'not-recommended';
    const recommendationText = totalImprovement > 0
      ? '✓ Рекомендуется заменить'
      : totalImprovement < 0
        ? '✗ Не рекомендуется'
        : '= Без изменений';

    const allStats = new Set([
      ...Object.keys(difference.currentStats || {}),
      ...Object.keys(difference.newStats || {})
    ]);

    const statsRows = Array.from(allStats).map(statKey => {
      const current = difference.currentStats[statKey] || 0;
      const newVal = difference.newStats[statKey] || 0;
      const change = diff[statKey] || 0;

      const changeClass = change > 0 ? 'comparison-change--positive' : change < 0 ? 'comparison-change--negative' : '';
      const changeSign = change > 0 ? '+' : '';

      const formatValue = (val) => {
        if (statKey.includes('%') || statKey === 'crit' || statKey === 'evasion') {
          return formatPercent(val, 1);
        }
        if (statKey === 'attackSpeed') {
          return `${formatNumber(val, 2)}с`;
        }
        return formatNumber(val, 0);
      };

      return `
        <tr class="comparison-row">
          <td class="comparison-row__stat">${statKey}</td>
          <td class="comparison-row__value">${formatValue(current)}</td>
          <td class="comparison-row__value">${formatValue(newVal)}</td>
          <td class="comparison-row__change ${changeClass}">
            ${change !== 0 ? `${changeSign}${formatValue(change)}` : '—'}
          </td>
        </tr>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="item-comparison">
        <h4 class="item-comparison__title">Сравнение предметов</h4>
        <div class="item-comparison__recommendation item-comparison__recommendation--${recommendation}">
          ${recommendationText}
        </div>
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Стат</th>
              <th>Текущий</th>
              <th>Новый</th>
              <th>Разница</th>
            </tr>
          </thead>
          <tbody>
            ${statsRows}
          </tbody>
        </table>
        <div class="item-comparison__actions">
          <button type="button" class="item-comparison__button item-comparison__button--primary" data-apply>
            Применить
          </button>
          <button type="button" class="item-comparison__button item-comparison__button--secondary" data-cancel>
            Отменить
          </button>
        </div>
      </div>
    `;

    const applyBtn = this.rootEl.querySelector('[data-apply]');
    const cancelBtn = this.rootEl.querySelector('[data-cancel]');

    if (applyBtn) {
      applyBtn.addEventListener('click', this.handleApply);
    }
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.close());
    }
  }
}
