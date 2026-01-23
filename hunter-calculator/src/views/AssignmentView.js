/**
 * AssignmentView - заглушка для вкладки «Распределение охотников».
 */

export class AssignmentView {
  constructor(rootEl) {
    this.rootEl = rootEl;
  }

  render() {
    if (!this.rootEl) return;
    this.rootEl.innerHTML = `
      <div class="view view--assignment">
        <h3 class="view__title">🎯 Распределение охотников</h3>
        <p class="view__placeholder">Здесь позже появится распределение охотников по типам монстров.</p>
      </div>
    `;
  }
}

