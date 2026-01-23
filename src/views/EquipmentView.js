/**
 * EquipmentView - вкладка «Экипировка» с круговым меню слотов.
 */

import { eventBus } from '../utils/eventBus.js';
import { EquipmentDetailPanel } from '../components/EquipmentDetailPanel.js';
import { ExtraSlotPanel } from '../components/ExtraSlotPanel.js';
import { StatsPanel } from '../components/StatsPanel.js';
import { WeakPointsPanel } from '../components/WeakPointsPanel.js';
import { BaseLevelsPanel } from '../components/BaseLevelsPanel.js';
import { DPSPanel } from '../components/DPSPanel.js';
import { CircleMenu } from '../components/CircleMenu.js';
import { hunterManager } from '../managers/HunterManager.js';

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

const EXTRA_SLOTS_CONFIG = [
  { id: 'weaponCostume', label: 'Костюм оружия', icon: '⚔️' },
  { id: 'clothingCostume', label: 'Костюм одежды', icon: '👕' },
  { id: 'wings', label: 'Крылья', icon: '🦋' },
  { id: 'medal', label: 'Медаль', icon: '🏅' },
  { id: 'pet', label: 'Питомец', icon: '🐾' }
];

export class EquipmentView {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.handleSlotClick = this.handleSlotClick.bind(this);
    this.handleExtraSlotClick = this.handleExtraSlotClick.bind(this);
    this.handleHunterSwitched = this.handleHunterSwitched.bind(this);
    this.detailPanel = null;
    this.extraSlotPanel = null;
    this.statsPanel = null;
    this.weakPointsPanel = null;
    this.baseLevelsPanel = null;
    this.dpsPanel = null;
    this.circleMenu = null;

    // Подписываемся на переключение охотника для обновления UI
    eventBus.on('hunter:switched', this.handleHunterSwitched);
  }

  handleHunterSwitched() {
    // Перерисовываем только секцию дополнительных слотов
    const extraSlotsSection = this.rootEl?.querySelector('.extra-slots-section');
    if (extraSlotsSection) {
      const hunter = hunterManager.getCurrentHunter();
      const extraSlots = hunter?.extraSlots || {};

      const extraSlotsHtml = EXTRA_SLOTS_CONFIG.map((slot) => {
        const value = extraSlots[slot.id] || '';
        const hasValue = value !== '';
        return `
          <button
            class="extra-slot ${hasValue ? 'extra-slot--active' : ''}"
            data-slot-id="${slot.id}"
            type="button"
            title="${slot.label}"
          >
            <span class="extra-slot__icon">${slot.icon}</span>
            <span class="extra-slot__label">${slot.label}</span>
            ${hasValue ? '<span class="extra-slot__indicator">✓</span>' : ''}
          </button>
        `;
      }).join('');

      const grid = extraSlotsSection.querySelector('.extra-slots-grid');
      if (grid) {
        grid.innerHTML = extraSlotsHtml;
        grid.querySelectorAll('.extra-slot').forEach((btn) => {
          btn.addEventListener('click', this.handleExtraSlotClick);
        });
      }
    }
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

    const hunter = hunterManager.getCurrentHunter();
    const extraSlots = hunter?.extraSlots || {};

    const extraSlotsHtml = EXTRA_SLOTS_CONFIG.map((slot) => {
      const value = extraSlots[slot.id] || '';
      const hasValue = value !== '';
      return `
        <button
          class="extra-slot ${hasValue ? 'extra-slot--active' : ''}"
          data-slot-id="${slot.id}"
          type="button"
          title="${slot.label}"
        >
          <span class="extra-slot__icon">${slot.icon}</span>
          <span class="extra-slot__label">${slot.label}</span>
          ${hasValue ? '<span class="extra-slot__indicator">✓</span>' : ''}
        </button>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="view view--equipment">
        <h3 class="view__title">🛡️ Экипировка</h3>
        <div class="equipment-layout">
          <div class="equipment-layout__circle">
            <div id="circle-menu-container-equipment"></div>
          </div>
          <div class="equipment-layout__stats">
            <div class="stats-panel-root"></div>
            <div class="weak-points-panel-root"></div>
            <div class="dps-panel-root"></div>
          </div>
        </div>
        <div class="base-levels-section">
          <div class="base-levels-panel-root"></div>
        </div>
        <div class="extra-slots-section">
          <h4 class="extra-slots-section__title">Дополнительные слоты</h4>
          <div class="extra-slots-grid">
            ${extraSlotsHtml}
          </div>
        </div>
        <div class="equip-panel-root"></div>
        <div class="extra-slot-panel-root"></div>
      </div>
    `;

    this.rootEl.querySelectorAll('.extra-slot').forEach((btn) => {
      btn.addEventListener('click', this.handleExtraSlotClick);
    });
    
    // Инициализация кругового меню
    const circleMenuContainer = this.rootEl.querySelector('#circle-menu-container-equipment');
    if (circleMenuContainer) {
      // Преобразуем SLOT_CONFIG в формат для CircleMenu
      const menuItems = SLOT_CONFIG.map(slot => ({
        id: slot.id,
        label: slot.label,
        icon: this.getSlotIcon(slot.id),
        equipped: null
      }));
      
      this.circleMenu = new CircleMenu(circleMenuContainer, {
        items: menuItems,
        onItemSelect: (itemId, item) => {
          // Эмитим событие для открытия панели деталей
          eventBus.emit('equipment:slot:click', { slotId: itemId });
        },
        onEquipmentChange: (slotId, equipment) => {
          // Обработка изменения экипировки
          this.handleEquipmentChanged(slotId, equipment);
        }
      });
    }

    const panelRoot = this.rootEl.querySelector('.equip-panel-root');
    if (panelRoot) {
      this.detailPanel = new EquipmentDetailPanel(panelRoot);
    }

    const extraSlotPanelRoot = this.rootEl.querySelector('.extra-slot-panel-root');
    if (extraSlotPanelRoot) {
      this.extraSlotPanel = new ExtraSlotPanel(extraSlotPanelRoot);
    }

    const statsRoot = this.rootEl.querySelector('.stats-panel-root');
    if (statsRoot) {
      this.statsPanel = new StatsPanel(statsRoot);
      this.statsPanel.render();
    }

    const weakPointsRoot = this.rootEl.querySelector('.weak-points-panel-root');
    if (weakPointsRoot) {
      this.weakPointsPanel = new WeakPointsPanel(weakPointsRoot);
      this.weakPointsPanel.render();
    }

    const dpsRoot = this.rootEl.querySelector('.dps-panel-root');
    if (dpsRoot) {
      this.dpsPanel = new DPSPanel(dpsRoot);
      this.dpsPanel.render();
    }

    const baseLevelsRoot = this.rootEl.querySelector('.base-levels-panel-root');
    if (baseLevelsRoot) {
      this.baseLevelsPanel = new BaseLevelsPanel(baseLevelsRoot);
      this.baseLevelsPanel.render();
    }
  }

  handleExtraSlotClick(event) {
    const btn = event.currentTarget;
    const slotId = btn.getAttribute('data-slot-id');
    if (!slotId) return;

    eventBus.emit('extra-slot:click', { slotId });
  }

  handleSlotClick(event) {
    const btn = event.currentTarget;
    const slotId = btn.getAttribute('data-slot-id');
    if (!slotId) return;

    // Эмитим событие, которое на Шаге 11 откроет панель деталей предмета
    eventBus.emit('equipment:slot:click', { slotId });
  }
  
  handleEquipmentChanged(slotId, equipment) {
    // Обработка изменения экипировки через круговое меню
    const hunter = hunterManager.getCurrentHunter();
    if (hunter) {
      // Здесь можно обновить данные охотника
      console.log(`Equipment changed for ${slotId}:`, equipment);
      
      // Эмитим событие для обновления статов
      eventBus.emit('equipment:changed', { slotId, equipment });
    }
  }
  
  getSlotIcon(slotId) {
    const icons = {
      'helmet': '🪖',
      'armor': '🎽',
      'gloves': '🧤',
      'boots': '👢',
      'belt': '🎗️',
      'ring': '💍',
      'weapon': '⚔️',
      'necklace': '📿'
    };
    return icons[slotId] || '📦';
  }
}

