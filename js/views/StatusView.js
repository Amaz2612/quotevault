import BaseView from './BaseView.js';

// Meldingen voor de gebruiker. Succesmeldingen verdwijnen na 3 seconden.
export default class StatusView extends BaseView {
  #timer = null;

  constructor() {
    super('#status');
  }

  render({ type, message }) {
    clearTimeout(this.#timer);

    if (type === 'clear' || !message) {
      this.root.hidden = true;
      this.root.textContent = '';
      return;
    }

    this.root.hidden = false;
    this.root.className = `status status--${type}`;
    this.root.textContent = message;

    if (type === 'success') {
      this.#timer = setTimeout(() => this.render({ type: 'clear' }), 3000);
    }
  }
}
