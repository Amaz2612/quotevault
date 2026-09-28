import Quote from './Quote.js';

// Het model: bewaart alle data en stuurt events als er iets verandert.
// Events: 'quotes', 'random', 'daily', 'favorites', 'status'
export default class QuoteModel {
  static PAGE_SIZE = 10;

  #api;
  #store;
  #favorites;

  #quotes = [];
  #quotesById = new Map();
  #searchTerm = '';
  #page = 1;
  #randomQuote = null;
  #dailyQuote = null;
  #listeners = {};

  constructor(api, store, favorites) {
    this.#api = api;
    this.#store = store;
    this.#favorites = favorites;
  }

  // --- observer ---

  subscribe(event, callback) {
    this.#listeners[event] ??= [];
    this.#listeners[event].push(callback);
  }

  #emit(event, data) {
    (this.#listeners[event] ?? []).forEach((callback) => callback(data));
  }

  #status(type, message) {
    this.#emit('status', { type, message });
  }

  // --- quotes laden ---

  async loadAllQuotes() {
    this.#status('loading', 'Quotes worden geladen...');

    try {
      const quotes = await this.#api.fetchAll();
      this.#setQuotes(quotes);
      // reservekopie opslaan voor als de API later niet werkt
      this.#store.set('quotes-cache', { savedAt: Date.now(), quotes });
      this.#status('clear', '');
    } catch (error) {
      console.error('API-fout bij laden van quotes:', error);
      this.#loadFromCache();
    }

    this.#emit('quotes', this.getPageData());
  }

  #loadFromCache() {
    const cache = this.#store.get('quotes-cache');

    if (!cache || !Array.isArray(cache.quotes) || cache.quotes.length === 0) {
      this.#status('error', 'De quotes konden niet worden geladen. Controleer je internetverbinding en herlaad de pagina.');
      return;
    }

    this.#setQuotes(cache.quotes.map((item) => Quote.fromApi(item)));
    const date = new Date(cache.savedAt).toLocaleString('nl-NL');
    this.#status('warning', `De API is niet bereikbaar. Je ziet opgeslagen quotes van ${date}.`);
  }

  #setQuotes(quotes) {
    this.#quotes = quotes;
    this.#quotesById = new Map(quotes.map((q) => [q.id, q]));
  }

  async loadRandomQuote() {
    try {
      this.#randomQuote = await this.#api.fetchRandom();
      this.#quotesById.set(this.#randomQuote.id, this.#randomQuote);
    } catch (error) {
      console.error('API-fout bij willekeurige quote:', error);
      this.#randomQuote = this.#pickRandom(); // dan maar een uit de lijst
    }
    this.#emit('random', this.#randomQuote);
  }

  #pickRandom() {
    if (this.#quotes.length === 0) return null;
    return this.#quotes[Math.floor(Math.random() * this.#quotes.length)];
  }

  // elke dag dezelfde quote, opgeslagen met de datum erbij
  loadDailyQuote() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const today = `${now.getFullYear()}-${month}-${day}`;
    const saved = this.#store.get('daily-quote');

    if (saved?.date === today && saved.quote) {
      this.#dailyQuote = Quote.fromApi(saved.quote);
    } else {
      this.#dailyQuote = this.#pickRandom();
      if (this.#dailyQuote) {
        this.#store.set('daily-quote', { date: today, quote: this.#dailyQuote });
      }
    }

    if (this.#dailyQuote) {
      this.#quotesById.set(this.#dailyQuote.id, this.#dailyQuote);
    }
    this.#emit('daily', this.#dailyQuote);
  }

  // --- zoeken en pagina's ---

  setSearchTerm(term) {
    this.#searchTerm = term;
    this.#page = 1;
    this.#emit('quotes', this.getPageData());
  }

  setPage(page) {
    const { totalPages } = this.getPageData();
    this.#page = Math.min(Math.max(1, page), totalPages);
    this.#emit('quotes', this.getPageData());
  }

  getPageData() {
    const filtered = this.#quotes.filter((q) => q.matches(this.#searchTerm));
    const totalPages = Math.max(1, Math.ceil(filtered.length / QuoteModel.PAGE_SIZE));
    const start = (this.#page - 1) * QuoteModel.PAGE_SIZE;

    return {
      quotes: filtered.slice(start, start + QuoteModel.PAGE_SIZE),
      page: this.#page,
      totalPages,
      totalResults: filtered.length,
      searchTerm: this.#searchTerm,
    };
  }

  // --- favorieten ---

  get randomQuote() {
    return this.#randomQuote;
  }

  get dailyQuote() {
    return this.#dailyQuote;
  }

  getFavorites() {
    return this.#favorites.getAll();
  }

  getFavoriteIds() {
    return this.#favorites.getIds();
  }

  toggleFavorite(id) {
    if (this.#favorites.has(id)) {
      this.#favorites.remove(id);
    } else {
      const quote = this.#quotesById.get(id);
      if (!quote) return;
      this.#favorites.add(quote);
    }
    this.#emit('favorites', this.getFavorites());
  }

  removeFavorite(id) {
    this.#favorites.remove(id);
    this.#emit('favorites', this.getFavorites());
  }

  updateNote(id, note) {
    try {
      this.#favorites.updateNote(id, note);
      this.#status('success', 'Notitie opgeslagen.');
      this.#emit('favorites', this.getFavorites());
    } catch (error) {
      this.#status('error', error.message);
    }
  }
}
