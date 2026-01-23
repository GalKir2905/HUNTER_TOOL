/**
 * Tabs - простой компонент вкладок.
 *
 * Использование:
 *  const tabs = new Tabs(rootEl, [
 *    { id: 'equipment', label: 'Экипировка' },
 *    ...
 *  ], (id) => { ... });
 */

export class Tabs {
  /**
   * @param {HTMLElement} rootEl - контейнер вкладок
   * @param {Array<{id:string,label:string}>} items - описание вкладок
   * @param {(id:string) => void} onChange - колбек при смене вкладки
   */
  constructor(rootEl, items, onChange) {
    this.rootEl = rootEl;
    this.items = items;
    this.onChange = onChange;
    this.activeId = items?.[0]?.id ?? null;

    this.handleClick = this.handleClick.bind(this);
  }

  init() {
    if (!this.rootEl || !Array.isArray(this.items)) return;
    this.render();
  }

  render() {
    const tabsHtml = this.items
      .map(
        (item) => {
          const isActive = item.id === this.activeId;
          return `
        <button
          class="tabs__tab ${isActive ? 'tabs__tab--active' : ''}"
          data-tab-id="${item.id}"
          type="button"
          role="tab"
          aria-selected="${isActive ? 'true' : 'false'}"
          aria-controls="tabpanel-${item.id}"
          id="tab-${item.id}"
          tabindex="${isActive ? '0' : '-1'}"
        >
          ${item.label}
        </button>
      `;
        }
      )
      .join('');

    this.rootEl.innerHTML = `
      <div class="tabs">
        <div class="tabs__list" role="tablist" aria-label="Навигация по вкладкам">
          ${tabsHtml}
        </div>
      </div>
    `;

    this.rootEl.querySelectorAll('.tabs__tab').forEach((btn) => {
      btn.addEventListener('click', this.handleClick);
    });
  }

  handleClick(event) {
    const btn = event.currentTarget;
    const id = btn.getAttribute('data-tab-id');
    if (!id || id === this.activeId) return;

    this.setActive(id);
    if (typeof this.onChange === 'function') {
      this.onChange(id);
    }
  }

  setActive(id) {
    this.activeId = id;
    this.rootEl.querySelectorAll('.tabs__tab').forEach((btn) => {
      const btnId = btn.getAttribute('data-tab-id');
      if (btnId === id) {
        btn.classList.add('tabs__tab--active');
        btn.setAttribute('aria-selected', 'true');
        btn.setAttribute('tabindex', '0');
      } else {
        btn.classList.remove('tabs__tab--active');
        btn.setAttribute('aria-selected', 'false');
        btn.setAttribute('tabindex', '-1');
      }
    });
  }
}

