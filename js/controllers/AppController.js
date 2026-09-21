/**
 * AppController
 * -------------
 * De Controller in MVC. Hij verbindt Model en Views, maar bevat zelf
 * zo min mogelijk logica:
 *
 *   Gebruiker klikt/typt  ->  View  ->  Controller  ->  Model (data aanpassen)
 *   Model verandert       ->  event ->  Controller  ->  View (opnieuw tekenen)
 *
 * Model en Views kennen elkaar dus niet; alleen de controller kent beide.
 */
export default class AppController {
  #model;
  #views;

  /**
   * @param {import('../models/QuoteModel.js').default} model
   * @param {{status: any, daily: any, random: any, list: any, favorites: any}} views
   */
  constructor(model, views) {
    this.#model = model;
    this.#views = views;
  }

  /** Start de applicatie. */
  async init() {
    this.#bindViewEvents();
    this.#subscribeToModel();

    // Favorieten staan al in LocalStorage, die kunnen we meteen tonen.
    this.#views.favorites.render(this.#model.getFavorites());

    // Eerst alle quotes (nodig voor de quote van de dag en de fallback),
    // daarna de quote van de dag en een willekeurige quote.
    await this.#model.loadAllQuotes();
    this.#model.loadDailyQuote();
    await this.#model.loadRandomQuote();
  }

  /* ---------- Gebruikersacties (View -> Controller -> Model) ---------- */

  #bindViewEvents() {
    const { daily, random, list, favorites } = this.#views;
    const toggle = (id) => this.#model.toggleFavorite(id);

    // Dezelfde handler voor elke view met een favorietknop.
    daily.bindToggleFavorite(toggle);
    random.bindToggleFavorite(toggle);
    list.bindToggleFavorite(toggle);

    random.bindNewQuote(() => {
      random.setLoading();
      this.#model.loadRandomQuote();
    });

    list.bindSearch((term) => this.#model.setSearchTerm(term));
    list.bindPageChange((page) => this.#model.setPage(page));

    favorites.bindSaveNote((id, note) => this.#model.updateNote(id, note));
    favorites.bindRemove((id) => this.#model.removeFavorite(id));
  }

  /* ---------- Modelwijzigingen (Model -> Controller -> View) ---------- */

  #subscribeToModel() {
    const { status, daily, random, list, favorites } = this.#views;
    const ids = () => this.#model.getFavoriteIds();

    this.#model.subscribe('status', (data) => status.render(data));

    this.#model.subscribe('quotes', (pageData) => list.render(pageData, ids()));

    this.#model.subscribe('daily', (quote) => daily.render(quote, quote ? ids().has(quote.id) : false));

    this.#model.subscribe('random', (quote) => random.render(quote, quote ? ids().has(quote.id) : false));

    // Als favorieten veranderen, moet elke plek met een favorietknop opnieuw
    // getekend worden, zodat de ster overal klopt.
    this.#model.subscribe('favorites', (favs) => {
      favorites.render(favs);
      list.render(this.#model.getPageData(), ids());

      const { dailyQuote, randomQuote } = this.#model;
      daily.render(dailyQuote, dailyQuote ? ids().has(dailyQuote.id) : false);
      random.render(randomQuote, randomQuote ? ids().has(randomQuote.id) : false);
    });
  }
}
