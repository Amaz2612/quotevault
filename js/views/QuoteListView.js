import BaseView from './BaseView.js';

// Zoekveld, lijst met quotes en paginering
export default class QuoteListView extends BaseView {
  #input;
  #results;
  #summary;
  #pagination;

  constructor() {
    super('#browse');
    this.#input = this.root.querySelector('#search');
    this.#results = this.root.querySelector('#results');
    this.#summary = this.root.querySelector('#results-summary');
    this.#pagination = this.root.querySelector('#pagination');
  }

  render({ quotes, page, totalPages, totalResults, searchTerm }, favoriteIds) {
    this.#summary.textContent = searchTerm
      ? `${totalResults} resultaten voor "${searchTerm}"`
      : `${totalResults} quotes`;

    this.#results.replaceChildren();
    if (quotes.length === 0) {
      const message = searchTerm
        ? 'Geen quotes gevonden. Probeer een ander woord of een deel van een naam.'
        : 'Er zijn geen quotes geladen.';
      this.#results.append(this.createElement('p', 'empty', message));
    } else {
      quotes.forEach((quote) => {
        this.#results.append(this.createQuoteCard(quote, favoriteIds.has(quote.id)));
      });
    }

    // vorige / pagina x van y / volgende
    this.#pagination.replaceChildren();
    if (totalPages <= 1) return;

    const prev = this.#pageButton('Vorige', page - 1, page === 1);
    const label = this.createElement('span', 'page-label', `Pagina ${page} van ${totalPages}`);
    const next = this.#pageButton('Volgende', page + 1, page === totalPages);
    this.#pagination.append(prev, label, next);
  }

  #pageButton(text, page, disabled) {
    const button = this.createElement('button', 'page-btn', text);
    button.type = 'button';
    button.dataset.page = page;
    button.disabled = disabled;
    return button;
  }

  // pas zoeken als er 300 ms niet getypt is (debounce)
  bindSearch(handler) {
    let timer;
    this.#input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => handler(this.#input.value), 300);
    });
  }

  bindPageChange(handler) {
    this.#pagination.addEventListener('click', (event) => {
      const button = event.target.closest('[data-page]');
      if (!button || button.disabled) return;
      handler(Number(button.dataset.page));
      this.root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}
