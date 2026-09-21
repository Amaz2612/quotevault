import BaseView from './BaseView.js';

/**
 * RandomQuoteView
 * ---------------
 * Toont één willekeurige quote met een knop om een nieuwe op te halen.
 * De knop staat vast in de HTML; de quote zelf wordt steeds opnieuw getekend.
 */
export default class RandomQuoteView extends BaseView {
  #button;

  constructor() {
    super('#random-quote');
    this.#button = document.querySelector('#btn-random');
  }

  /**
   * @param {import('../models/Quote.js').default|null} quote
   * @param {boolean} isFavorite
   */
  render(quote, isFavorite) {
    this.root.replaceChildren();
    this.#button.disabled = false;

    if (!quote) {
      this.root.append(this.createElement('p', 'empty', 'Er is nog geen quote geladen. Klik op "Nieuwe quote".'));
      return;
    }

    this.root.append(this.createQuoteCard(quote, isFavorite));
  }

  /** Knop tijdelijk uitschakelen tijdens het laden (voorkomt dubbel klikken). */
  setLoading() {
    this.#button.disabled = true;
  }

  /** @param {() => void} handler */
  bindNewQuote(handler) {
    this.#button.addEventListener('click', handler);
  }
}
