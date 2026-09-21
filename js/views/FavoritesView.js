import BaseView from './BaseView.js';
import Favorite from '../models/Favorite.js';

/**
 * FavoritesView
 * -------------
 * Toont de bewaarde quotes met per quote een notitieveld,
 * een knop om de notitie op te slaan en een knop om te verwijderen.
 */
export default class FavoritesView extends BaseView {
  #list;
  #count;

  constructor() {
    super('#favorites');
    this.#list = this.root.querySelector('#favorites-list');
    this.#count = document.querySelector('#fav-count');
  }

  /** @param {import('../models/Favorite.js').default[]} favorites */
  render(favorites) {
    this.#count.textContent = favorites.length;
    this.#list.replaceChildren();

    if (favorites.length === 0) {
      this.#list.append(this.createElement(
        'p', 'empty',
        'Nog geen favorieten. Klik bij een quote op "☆ Bewaar" en hij verschijnt hier.'
      ));
      return;
    }

    favorites.forEach((favorite) => {
      this.#list.append(this.createQuoteCard(favorite, true));
    });
  }

  /**
   * Override van BaseView.createQuoteCard():
   * we laten de ouderklasse de basiskaart bouwen (super), en vervangen daarna
   * de favorietknop door een notitieveld en een verwijderknop.
   * @param {import('../models/Favorite.js').default} favorite
   */
  createQuoteCard(favorite, isFavorite) {
    const card = super.createQuoteCard(favorite, isFavorite, 'quote--favorite');
    card.querySelector('.fav-btn').remove();

    const noteId = `note-${favorite.id}`;

    const label = this.createElement('label', 'note__label', 'Jouw notitie');
    label.htmlFor = noteId;

    const textarea = this.createElement('textarea', 'note__input');
    textarea.id = noteId;
    textarea.rows = 2;
    textarea.maxLength = Favorite.MAX_NOTE_LENGTH;
    textarea.placeholder = 'Waarom spreekt deze quote je aan?';
    textarea.value = favorite.note;

    const saveBtn = this.createElement('button', 'btn btn--small', 'Notitie opslaan');
    saveBtn.type = 'button';
    saveBtn.dataset.action = 'save-note';
    saveBtn.dataset.id = favorite.id;

    const removeBtn = this.createElement('button', 'btn btn--small btn--quiet', 'Verwijderen');
    removeBtn.type = 'button';
    removeBtn.dataset.action = 'remove-fav';
    removeBtn.dataset.id = favorite.id;

    const actions = this.createElement('div', 'note__actions');
    actions.append(saveBtn, removeBtn);

    const note = this.createElement('div', 'note');
    note.append(label, textarea, actions);

    card.append(note);
    return card;
  }

  /** @param {(id: number, note: string) => void} handler */
  bindSaveNote(handler) {
    this.#list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action="save-note"]');
      if (!button) return;
      const textarea = this.#list.querySelector(`#note-${button.dataset.id}`);
      handler(Number(button.dataset.id), textarea.value);
    });
  }

  /** @param {(id: number) => void} handler */
  bindRemove(handler) {
    this.#list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action="remove-fav"]');
      if (button) handler(Number(button.dataset.id));
    });
  }
}
