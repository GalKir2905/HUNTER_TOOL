/**
 * HunterSelectorView - UI для выбора текущего охотника.
 *
 * Обязанности:
 *  - отрисовать выпадающий список с 22 охотниками
 *  - показывать текущего выбранного охотника
 *  - по изменению select вызывать HunterManager.switchHunter()
 *  - слушать EventBus ('hunter:switched') и обновлять UI
 */

import { hunterManager } from '../managers/HunterManager.js';
import { eventBus } from '../utils/eventBus.js';

export class HunterSelectorView {
  /**
   * @param {HTMLElement} rootEl - контейнер для селектора
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.selectEl = null;
    this.labelEl = null;

    this.handleSelectChange = this.handleSelectChange.bind(this);
    this.handleHunterSwitched = this.handleHunterSwitched.bind(this);
  }

  init() {
    if (!this.rootEl) return;

    this.render();
    this.attachEvents();
  }

  render() {
    const currentId = hunterManager.getCurrentHunterId();
    const optionsHtml = Array.from({ length: 22 }, (_, idx) => {
      const id = `hunter${idx + 1}`;
      const hunter = hunterManager.getHunter(id);
      const name = hunter?.name ?? `Охотник ${idx + 1}`;
      const selected = id === currentId ? 'selected' : '';
      return `<option value="${id}" ${selected}>${name}</option>`;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="hunter-selector">
        <label class="hunter-selector__label" for="hunter-select">
          Текущий охотник:
        </label>
        <select 
          id="hunter-select" 
          class="hunter-selector__select"
          aria-label="Выбор охотника"
        >
          ${optionsHtml}
        </select>
      </div>
    `;

    this.selectEl = this.rootEl.querySelector('#hunter-select');
    this.labelEl = this.rootEl.querySelector('.hunter-selector__label');
  }

  attachEvents() {
    if (this.selectEl) {
      this.selectEl.addEventListener('change', this.handleSelectChange);
    }

    eventBus.on('hunter:switched', this.handleHunterSwitched);
  }

  handleSelectChange(event) {
    const newId = event.target.value;
    if (!newId) return;

    hunterManager.switchHunter(newId);
    // HunterManager сам эмитит 'hunter:switched', EventBus оповестит всех слушателей
  }

  handleHunterSwitched(hunterId) {
    if (!this.selectEl) return;

    if (this.selectEl.value !== hunterId) {
      this.selectEl.value = hunterId;
    }

    const hunter = hunterManager.getHunter(hunterId);
    if (this.labelEl && hunter?.name) {
      this.labelEl.textContent = `Текущий охотник: ${hunter.name}`;
    }
  }
}

