// Controller: koppelt het model aan de views
export default class AppController {
  #model;
  #views;

  constructor(model, views) {
    this.#model = model;
    this.#views = views;
  }

  async init() {
    this.#bindViewEvents();
    this.#subscribeToModel();

    // favorieten staan al in localStorage, dus die kunnen meteen getoond worden
    this.#views.favorites.render(this.#model.getFavorites());

    await this.#model.loadAllQuotes();
    this.#model.loadDailyQuote();
    await this.#model.loadRandomQuote();
  }

  // is deze quote een favoriet?
  #isFav(quote) {
    return quote ? this.#model.getFavoriteIds().has(quote.id) : false;
  }

  // acties van de gebruiker doorgeven aan het model
  #bindViewEvents() {
    const { daily, random, list, favorites } = this.#views;
    const toggle = (id) => this.#model.toggleFavorite(id);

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

  // als het model verandert de juiste view opnieuw tekenen
  #subscribeToModel() {
    const { status, daily, random, list, favorites } = this.#views;
    const ids = () => this.#model.getFavoriteIds();

    this.#model.subscribe('status', (data) => status.render(data));
    this.#model.subscribe('quotes', (data) => list.render(data, ids()));
    this.#model.subscribe('daily', (quote) => daily.render(quote, this.#isFav(quote)));
    this.#model.subscribe('random', (quote) => random.render(quote, this.#isFav(quote)));

    // bij een wijziging in favorieten alles met een ster opnieuw tekenen
    this.#model.subscribe('favorites', (favs) => {
      favorites.render(favs);
      list.render(this.#model.getPageData(), ids());
      daily.render(this.#model.dailyQuote, this.#isFav(this.#model.dailyQuote));
      random.render(this.#model.randomQuote, this.#isFav(this.#model.randomQuote));
    });
  }
}
