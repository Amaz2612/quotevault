import BaseView from './BaseView.js';

// Willekeurige quote met knop voor een nieuwe
export default class RandomQuoteView extends BaseView {
  #button;

  constructor() {
    super('#random-quote');
    this.#button = document.querySelector('#btn-random');
  }

  render(quote, isFavorite) {
    this.root.replaceChildren();
    this.#button.disabled = false;

    if (!quote) {
      this.root.append(this.createElement('p', 'empty', 'Er is nog geen quote geladen. Klik op "Nieuwe quote".'));
      return;
    }
    this.root.append(this.createQuoteCard(quote, isFavorite));
  }

  // knop uit tijdens laden, zodat je niet dubbel klikt
  setLoading() {
    this.#button.disabled = true;
  }

  bindNewQuote(handler) {
    this.#button.addEventListener('click', handler);
  }
}
