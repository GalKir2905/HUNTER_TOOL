/**
 * AssignmentView - вкладка «Распределение охотников».
 *
 * Показывает:
 * - Три типа монстров: 🐒 Примат, 💀 Нежить, 👹 Демон
 * - Для каждого типа: количество охотников, общий урон
 * - Таблицу рекомендаций для каждого охотника
 */

import { hunterManager } from '../managers/HunterManager.js';
import { calculationService } from '../services/CalculationService.js';
import { formatNumber } from '../utils/helpers.js';
import { eventBus } from '../utils/eventBus.js';

const MONSTER_TYPES = [
  { id: 'primate', label: '🐒 Примат', icon: '🐒' },
  { id: 'undead', label: '💀 Нежить', icon: '💀' },
  { id: 'demon', label: '👹 Демон', icon: '👹' }
];

export class AssignmentView {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.assignments = {}; // hunterId -> monsterType
    this.dpsResults = {}; // hunterId -> { [monsterType]: dps }

    this.handleHunterSwitched = this.handleHunterSwitched.bind(this);
    this.handleAssign = this.handleAssign.bind(this);

    eventBus.on('hunter:switched', this.handleHunterSwitched);
  }

  handleHunterSwitched() {
    this.calculateAllDPS();
    this.render();
  }

  handleAssign(hunterId, monsterType) {
    this.assignments[hunterId] = monsterType;
    this.render();
  }

  /**
   * Расчет ДПС для всех охотников (с учетом баффов по типам монстров)
   */
  calculateAllDPS() {
    this.dpsResults = {};

    const hunters = hunterManager.exportAll();

    for (const [hunterId, hunter] of Object.entries(hunters)) {
      if (!hunter.includeInAnalysis) continue;

      this.dpsResults[hunterId] = {};

      // Рассчитываем базовый ДПС
      try {
        const baseDPS = calculationService.calculateDPS(hunterId, {
          testCount: 10,
          testDuration: 180
        });

        // Для каждого типа монстра применяем баффы (пока упрощенно - одинаковый ДПС)
        // В будущем здесь можно добавить логику баффов по типам монстров
        for (const monsterType of MONSTER_TYPES) {
          this.dpsResults[hunterId][monsterType.id] = {
            ...baseDPS,
            // Здесь можно добавить модификаторы баффов по типам монстров
          };
        }
      } catch (error) {
        console.error(`Ошибка расчета ДПС для ${hunterId}:`, error);
        for (const monsterType of MONSTER_TYPES) {
          this.dpsResults[hunterId][monsterType.id] = { average: 0, min: 0, max: 0 };
        }
      }
    }
  }

  /**
   * Получить лучшее поле для охотника
   */
  getBestField(hunterId) {
    const dps = this.dpsResults[hunterId];
    if (!dps) return null;

    let bestType = null;
    let bestDPS = 0;

    for (const monsterType of MONSTER_TYPES) {
      const avgDPS = dps[monsterType.id]?.average || 0;
      if (avgDPS > bestDPS) {
        bestDPS = avgDPS;
        bestType = monsterType.id;
      }
    }

    return bestType;
  }

  /**
   * Подсчет охотников по типам монстров
   */
  countHuntersByType() {
    const counts = {
      primate: 0,
      undead: 0,
      demon: 0
    };

    for (const [hunterId, monsterType] of Object.entries(this.assignments)) {
      if (monsterType && counts.hasOwnProperty(monsterType)) {
        counts[monsterType]++;
      }
    }

    return counts;
  }

  /**
   * Подсчет общего урона по типам монстров
   */
  calculateTotalDamageByType() {
    const totals = {
      primate: 0,
      undead: 0,
      demon: 0
    };

    for (const [hunterId, monsterType] of Object.entries(this.assignments)) {
      if (monsterType && totals.hasOwnProperty(monsterType)) {
        const dps = this.dpsResults[hunterId]?.[monsterType]?.average || 0;
        totals[monsterType] += dps;
      }
    }

    return totals;
  }

  render() {
    if (!this.rootEl) return;

    // Пересчитываем ДПС при рендере
    this.calculateAllDPS();

    const hunters = hunterManager.exportAll();
    const counts = this.countHuntersByType();
    const totals = this.calculateTotalDamageByType();

    const monsterTypesHtml = MONSTER_TYPES.map(type => {
      const count = counts[type.id] || 0;
      const totalDamage = totals[type.id] || 0;

      return `
        <div class="monster-type-card">
          <div class="monster-type-card__header">
            <span class="monster-type-card__icon">${type.icon}</span>
            <span class="monster-type-card__label">${type.label}</span>
          </div>
          <div class="monster-type-card__stats">
            <div class="monster-type-card__stat">
              <span class="monster-type-card__stat-label">Охотников:</span>
              <span class="monster-type-card__stat-value">${count}</span>
            </div>
            <div class="monster-type-card__stat">
              <span class="monster-type-card__stat-label">Общий урон:</span>
              <span class="monster-type-card__stat-value">${formatNumber(totalDamage, 1)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Таблица рекомендаций
    const recommendationsRows = Object.entries(hunters)
      .filter(([hunterId, hunter]) => hunter.includeInAnalysis)
      .map(([hunterId, hunter]) => {
        const bestField = this.getBestField(hunterId);
        const bestFieldLabel = MONSTER_TYPES.find(t => t.id === bestField)?.label || '—';
        const currentAssignment = this.assignments[hunterId] || '';

        const dpsByType = MONSTER_TYPES.map(type => {
          const dps = this.dpsResults[hunterId]?.[type.id]?.average || 0;
          return {
            type: type.id,
            label: type.label,
            dps
          };
        }).sort((a, b) => b.dps - a.dps);

        const dpsCells = dpsByType.map(({ type, label, dps }) => {
          const isBest = type === bestField;
          return `
            <td class="recommendation-dps ${isBest ? 'recommendation-dps--best' : ''}" data-hunter="${hunterId}" data-type="${type}">
              ${formatNumber(dps, 1)}
            </td>
          `;
        }).join('');

        return `
          <tr class="recommendation-row">
            <td class="recommendation-row__hunter">${hunter.name}</td>
            ${dpsCells}
            <td class="recommendation-row__best">${bestFieldLabel}</td>
            <td class="recommendation-row__assign">
              <select class="recommendation-assign-select" data-hunter="${hunterId}">
                <option value="">—</option>
                ${MONSTER_TYPES.map(t => 
                  `<option value="${t.id}" ${currentAssignment === t.id ? 'selected' : ''}>${t.label}</option>`
                ).join('')}
              </select>
            </td>
          </tr>
        `;
      }).join('');

    this.rootEl.innerHTML = `
      <div class="view view--assignment">
        <h3 class="view__title">🎯 Распределение охотников</h3>
        
        <div class="monster-types-grid">
          ${monsterTypesHtml}
        </div>

        <div class="recommendations-section">
          <h4 class="recommendations-section__title">Рекомендации</h4>
          <div class="recommendations-table-wrapper">
            <table class="recommendations-table">
              <thead>
                <tr>
                  <th>Охотник</th>
                  ${MONSTER_TYPES.map(t => `<th>${t.label}</th>`).join('')}
                  <th>Лучшее поле</th>
                  <th>Назначить</th>
                </tr>
              </thead>
              <tbody>
                ${recommendationsRows}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Обработчики для назначения
    this.rootEl.querySelectorAll('.recommendation-assign-select').forEach(select => {
      select.addEventListener('change', (e) => {
        const hunterId = e.target.getAttribute('data-hunter');
        const monsterType = e.target.value || null;
        this.handleAssign(hunterId, monsterType);
      });
    });

    // Обработчики для клика по ДПС (быстрое назначение)
    this.rootEl.querySelectorAll('.recommendation-dps').forEach(cell => {
      cell.addEventListener('click', (e) => {
        const hunterId = e.target.getAttribute('data-hunter');
        const monsterType = e.target.getAttribute('data-type');
        if (hunterId && monsterType) {
          this.handleAssign(hunterId, monsterType);
          // Обновляем select
          const select = this.rootEl.querySelector(`[data-hunter="${hunterId}"]`);
          if (select) select.value = monsterType;
        }
      });
    });
  }
}
