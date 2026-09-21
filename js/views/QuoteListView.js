import BaseView from './BaseView.js';

/**
 * QuoteListView
 * -------------
 * Toont de doorzoekbare lijst met alle quotes, inclusief paginering.
 * Het zoekveld en de resultaten zitten allebei in deze view.
 */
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

  /**
   * @param {{quotes: any[], page: number, totalPages: number, totalResults: number, searchTerm: string}} data
   * @param {Set<number>} favoriteIds
   */
  render(data, favoriteIds) {
    const { quotes, page, totalPages, totalResults, searchTerm } = data;

    // Samenvatting boven de lijst.
    this.#summary.textContent = searchTerm
      ? `${totalResults} resultaten voor "${searchTerm}"`
      : `${totalResults} quotes`;

    // Resultaten.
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

    this.#renderPagination(page, totalPages);
  }

  // Vorige/volgende-knoppen met "pagina x van y" ertussen.
  #renderPagination(page, totalPages) {
    this.#pagination.replaceChildren();
    if (totalPages <= 1) return;

    const prev = this.createElement('button', 'page-btn', 'Vorige');
    prev.type = 'button';
    prev.dataset.page = page - 1;
    prev.disabled = page === 1;

    const label = this.createElement('span', 'page-label', `Pagina ${page} van ${totalPages}`);

    const next = this.createElement('button', 'page-btn', 'Volgende');
    next.type = 'button';
    next.dataset.page = page + 1;
    next.disabled = page === totalPages;

    this.#pagination.append(prev, label, next);
  }

  /**
   * Geeft de zoekterm door aan de controller.
   * Debounce: we wachten 300 ms na de laatste toetsaanslag, zodat er niet
   * bij elke letter opnieuw gefilterd en getekend wordt.
   * @param {(term: string) => void} handler
   */
  bindSearch(handler) {
    let timer;
    this.#input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => handler(this.#input.value), 300);
    });
  }

  /** @param {(page: number) => void} handler */
  bindPageChange(handler) {
    this.#pagination.addEventListener('click', (event) => {
      const button = event.target.closest('[data-page]');
      if (!button || button.disabled) return;
      handler(Number(button.dataset.page));
      // Terug naar boven de lijst, zodat de gebruiker de nieuwe pagina ziet.
      this.root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}
