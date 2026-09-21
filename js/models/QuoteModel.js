import Quote from './Quote.js';

/**
 * QuoteModel
 * ----------
 * Het centrale Model in MVC. Het beheert alle data en regels van de app:
 * - alle quotes (uit de API, of uit de cache als de API niet bereikbaar is)
 * - de zoekterm en paginering
 * - de willekeurige quote en de quote van de dag
 * - de favorieten (via FavoritesStore)
 *
 * Het Model weet NIETS van HTML of de DOM. Als er iets verandert, stuurt het
 * een event uit (observer-patroon). De Controller luistert daarnaar en laat
 * de juiste View opnieuw renderen.
 *
 * Events die dit model uitstuurt:
 *   'quotes'    -> lijst, zoekterm of pagina is veranderd
 *   'random'    -> er is een nieuwe willekeurige quote
 *   'daily'     -> de quote van de dag is bepaald
 *   'favorites' -> favorieten zijn toegevoegd/verwijderd/aangepast
 *   'status'    -> melding voor de gebruiker (laden, waarschuwing, fout)
 */
export default class QuoteModel {
  static PAGE_SIZE = 10;
  static CACHE_KEY = 'quotes-cache';
  static DAILY_KEY = 'daily-quote';

  #api;
  #store;
  #favorites;

  #quotes = [];              // alle quotes als Quote-objecten
  #quotesById = new Map();   // snel opzoeken op id
  #searchTerm = '';
  #page = 1;
  #randomQuote = null;
  #dailyQuote = null;
  #listeners = {};           // { eventNaam: [callback, callback, ...] }

  /**
   * Dependency injection: het model maakt zijn hulpklassen niet zelf aan,
   * maar krijgt ze mee. Dat maakt de code losser gekoppeld en beter testbaar.
   * @param {import('./QuoteApi.js').default} api
   * @param {import('./LocalStore.js').default} store
   * @param {import('./FavoritesStore.js').default} favorites
   */
  constructor(api, store, favorites) {
    this.#api = api;
    this.#store = store;
    this.#favorites = favorites;
  }

  /* ------------------------------------------------------------------
   * Observer-patroon
   * ------------------------------------------------------------------ */

  /**
   * Registreer een functie die wordt aangeroepen als een event plaatsvindt.
   * @param {string} event
   * @param {Function} callback
   */
  subscribe(event, callback) {
    this.#listeners[event] ??= [];
    this.#listeners[event].push(callback);
  }

  // Roept alle luisteraars van een event aan.
  #emit(event, payload) {
    (this.#listeners[event] ?? []).forEach((callback) => callback(payload));
  }

  // Korte hulpfunctie voor statusmeldingen.
  #status(type, message) {
    this.#emit('status', { type, message });
  }

  /* ------------------------------------------------------------------
   * Quotes laden (API + cache)
   * ------------------------------------------------------------------ */

  /**
   * Laadt alle quotes. Eerst via de API; lukt dat niet, dan uit de cache
   * in LocalStorage. Is er ook geen cache, dan een foutmelding.
   */
  async loadAllQuotes() {
    this.#status('loading', 'Quotes worden geladen...');

    try {
      const quotes = await this.#api.fetchAll();
      this.#setQuotes(quotes);

      // Cache bijwerken, met tijdstip, zodat we later kunnen tonen hoe oud hij is.
      this.#store.set(QuoteModel.CACHE_KEY, {
        savedAt: Date.now(),
        quotes: quotes.map((q) => q.toJSON()),
      });

      this.#status('clear', '');
    } catch (error) {
      console.error('API-fout bij laden van quotes:', error);
      this.#loadFromCache();
    }

    this.#emit('quotes', this.getPageData());
  }

  // Fallback: quotes uit LocalStorage halen als de API faalt.
  #loadFromCache() {
    const cache = this.#store.get(QuoteModel.CACHE_KEY);

    if (!cache || !Array.isArray(cache.quotes) || cache.quotes.length === 0) {
      this.#status('error', 'De quotes konden niet worden geladen. Controleer je internetverbinding en herlaad de pagina.');
      return;
    }

    this.#setQuotes(cache.quotes.map((item) => Quote.fromApi(item)));
    const date = new Date(cache.savedAt).toLocaleString('nl-NL');
    this.#status('warning', `De API is niet bereikbaar. Je ziet opgeslagen quotes van ${date}.`);
  }

  // Zet de quotelijst en bouwt de opzoektabel opnieuw op.
  #setQuotes(quotes) {
    this.#quotes = quotes;
    this.#quotesById = new Map(quotes.map((q) => [q.id, q]));
  }

  /**
   * Haalt een nieuwe willekeurige quote op via de API.
   * Faalt de API, dan kiezen we er zelf een uit de geladen lijst.
   */
  async loadRandomQuote() {
    try {
      this.#randomQuote = await this.#api.fetchRandom();
      // Ook deze quote opzoekbaar maken (nodig voor favorieten).
      this.#quotesById.set(this.#randomQuote.id, this.#randomQuote);
    } catch (error) {
      console.error('API-fout bij willekeurige quote:', error);
      this.#randomQuote = this.#pickRandomFromList();
    }

    this.#emit('random', this.#randomQuote);
  }

  // Kiest een willekeurige quote uit de lijst die al geladen is.
  #pickRandomFromList() {
    if (this.#quotes.length === 0) return null;
    const index = Math.floor(Math.random() * this.#quotes.length);
    return this.#quotes[index];
  }

  /**
   * Bepaalt de quote van de dag.
   * Regel: elke dag één vaste quote. We slaan { date, quote } op in LocalStorage.
   * Is de opgeslagen datum vandaag, dan tonen we dezelfde quote opnieuw.
   * Anders kiezen we een nieuwe en slaan die op.
   */
  loadDailyQuote() {
    const today = QuoteModel.todayString();
    const saved = this.#store.get(QuoteModel.DAILY_KEY);

    if (saved?.date === today && saved.quote) {
      this.#dailyQuote = Quote.fromApi(saved.quote);
    } else {
      this.#dailyQuote = this.#pickRandomFromList();
      if (this.#dailyQuote) {
        this.#store.set(QuoteModel.DAILY_KEY, {
          date: today,
          quote: this.#dailyQuote.toJSON(),
        });
      }
    }

    if (this.#dailyQuote) {
      this.#quotesById.set(this.#dailyQuote.id, this.#dailyQuote);
    }
    this.#emit('daily', this.#dailyQuote);
  }

  /** Datum van vandaag als "JJJJ-MM-DD" in lokale tijd. */
  static todayString(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /* ------------------------------------------------------------------
   * Zoeken en paginering
   * ------------------------------------------------------------------ */

  /** Stelt een nieuwe zoekterm in en springt terug naar pagina 1. */
  setSearchTerm(term) {
    this.#searchTerm = term;
    this.#page = 1;
    this.#emit('quotes', this.getPageData());
  }

  /** Gaat naar een andere pagina (wordt begrensd tussen 1 en het maximum). */
  setPage(page) {
    const { totalPages } = this.getPageData();
    this.#page = Math.min(Math.max(1, page), Math.max(1, totalPages));
    this.#emit('quotes', this.getPageData());
  }

  /**
   * Geeft precies de data die de lijst-view nodig heeft.
   * @returns {{quotes: Quote[], page: number, totalPages: number, totalResults: number, searchTerm: string}}
   */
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

  /* ------------------------------------------------------------------
   * Favorieten
   * ------------------------------------------------------------------ */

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

  /** Voegt toe als het nog geen favoriet is, verwijdert als het dat wel is. */
  toggleFavorite(id) {
    if (this.#favorites.has(id)) {
      this.#favorites.remove(id);
    } else {
      const quote = this.#quotesById.get(id);
      if (!quote) return; // onbekend id: niets doen
      this.#favorites.add(quote);
    }
    this.#emit('favorites', this.getFavorites());
  }

  removeFavorite(id) {
    this.#favorites.remove(id);
    this.#emit('favorites', this.getFavorites());
  }

  /** Slaat een notitie op. Te lang? Dan een foutmelding via het status-event. */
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
