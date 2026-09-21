import BaseView from './BaseView.js';

/**
 * StatusView
 * ----------
 * Toont meldingen aan de gebruiker: laden, waarschuwingen, fouten en bevestigingen.
 * Succesmeldingen verdwijnen na een paar seconden vanzelf.
 */
export default class StatusView extends BaseView {
  #hideTimer = null;

  constructor() {
    super('#status');
  }

  /**
   * @param {{type: 'loading'|'warning'|'error'|'success'|'clear', message: string}} status
   */
  render({ type, message }) {
    clearTimeout(this.#hideTimer);

    if (type === 'clear' || !message) {
      this.root.hidden = true;
      this.root.textContent = '';
      return;
    }

    this.root.hidden = false;
    this.root.className = `status status--${type}`;
    this.root.textContent = message;

    if (type === 'success') {
      this.#hideTimer = setTimeout(() => this.render({ type: 'clear' }), 3000);
    }
  }
}
