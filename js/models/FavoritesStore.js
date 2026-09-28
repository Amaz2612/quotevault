import Favorite from './Favorite.js';

// Beheert de favorieten en slaat ze op in localStorage
export default class FavoritesStore {
  #store;
  #favorites = new Map(); // id -> Favorite

  constructor(localStore) {
    this.#store = localStore;

    for (const item of this.#store.get('favorites', [])) {
      try {
        const favorite = Favorite.fromStorage(item);
        this.#favorites.set(favorite.id, favorite);
      } catch (error) {
        console.warn('Ongeldige favoriet overgeslagen:', item, error);
      }
    }
  }

  #save() {
    this.#store.set('favorites', this.getAll());
  }

  // nieuwste eerst
  getAll() {
    return [...this.#favorites.values()].sort((a, b) => b.savedAt - a.savedAt);
  }

  getIds() {
    return new Set(this.#favorites.keys());
  }

  has(id) {
    return this.#favorites.has(id);
  }

  add(quote) {
    if (this.has(quote.id)) return;
    this.#favorites.set(quote.id, Favorite.fromQuote(quote));
    this.#save();
  }

  remove(id) {
    if (this.#favorites.delete(id)) this.#save();
  }

  updateNote(id, note) {
    const favorite = this.#favorites.get(id);
    if (!favorite) throw new Error(`Favoriet met id ${id} bestaat niet.`);
    favorite.note = note; // setter gooit een fout als de notitie te lang is
    this.#save();
  }
}
