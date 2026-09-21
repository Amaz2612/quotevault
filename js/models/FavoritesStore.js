import Favorite from './Favorite.js';

/**
 * FavoritesStore
 * --------------
 * Beheert de lijst met favorieten en bewaart die in LocalStorage.
 * Na elke wijziging wordt de lijst direct opgeslagen, zodat er na een
 * refresh of het sluiten van de browser niets verloren gaat.
 *
 * Intern gebruiken we een Map (id -> Favorite): opzoeken op id is dan snel
 * en een quote kan nooit dubbel in de lijst staan.
 */
export default class FavoritesStore {
  static STORAGE_KEY = 'favorites';

  #store;          // LocalStore-instantie (compositie: de store "heeft een" LocalStore)
  #favorites;      // Map<number, Favorite>

  /** @param {import('./LocalStore.js').default} localStore */
  constructor(localStore) {
    this.#store = localStore;
    this.#favorites = new Map();
    this.#load();
  }

  // Leest de favorieten uit LocalStorage bij het opstarten.
  #load() {
    const saved = this.#store.get(FavoritesStore.STORAGE_KEY, []);

    for (const item of saved) {
      try {
        const favorite = Favorite.fromStorage(item);
        this.#favorites.set(favorite.id, favorite);
      } catch (error) {
        // Eén beschadigd item mag niet de hele lijst breken: overslaan.
        console.warn('Ongeldige favoriet overgeslagen:', item, error);
      }
    }
  }

  // Schrijft de huidige lijst naar LocalStorage.
  #save() {
    // JSON.stringify roept automatisch toJSON() aan op elke Favorite.
    this.#store.set(FavoritesStore.STORAGE_KEY, this.getAll());
  }

  /** @returns {Favorite[]} Nieuwste favoriet bovenaan */
  getAll() {
    return [...this.#favorites.values()].sort((a, b) => b.savedAt - a.savedAt);
  }

  /** @returns {Set<number>} Alle id's, handig voor de views (is dit een favoriet?) */
  getIds() {
    return new Set(this.#favorites.keys());
  }

  has(id) {
    return this.#favorites.has(id);
  }

  get count() {
    return this.#favorites.size;
  }

  /**
   * Voegt een quote toe als favoriet. Staat hij er al in, dan gebeurt er niets.
   * @param {import('./Quote.js').default} quote
   */
  add(quote) {
    if (this.has(quote.id)) return;
    this.#favorites.set(quote.id, Favorite.fromQuote(quote));
    this.#save();
  }

  /** Verwijdert een favoriet op id. */
  remove(id) {
    if (this.#favorites.delete(id)) {
      this.#save();
    }
  }

  /**
   * Past de notitie van een favoriet aan.
   * Gooit een fout als de notitie te lang is (validatie zit in Favorite).
   */
  updateNote(id, note) {
    const favorite = this.#favorites.get(id);
    if (!favorite) {
      throw new Error(`Favoriet met id ${id} bestaat niet.`);
    }
    favorite.note = note;
    this.#save();
  }
}
