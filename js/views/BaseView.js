/**
 * BaseView
 * --------
 * Abstracte basisklasse voor alle views. Een view is verantwoordelijk voor
 * één deel van de pagina: HTML opbouwen en klikken/typen doorgeven.
 * Een view bevat GEEN logica over data; die zit in het Model.
 *
 * OOP-principes:
 * - Abstractie: van BaseView zelf mag geen object gemaakt worden.
 *   Elke subklasse MOET render() zelf implementeren.
 * - Overerving: gedeelde code (elementen maken, quote-kaart bouwen,
 *   favorietknop koppelen) staat hier één keer en wordt door alle views gebruikt.
 * - Polymorfisme: de controller roept overal render() aan; elke view doet
 *   daar iets anders mee.
 */
export default class BaseView {
  /** @param {string} selector CSS-selector van het element waarin deze view tekent */
  constructor(selector) {
    // new.target is de klasse waarmee "new" werd aangeroepen.
    if (new.target === BaseView) {
      throw new Error('BaseView is abstract; maak een subklasse.');
    }

    this.root = document.querySelector(selector);
    if (!this.root) {
      throw new Error(`Element "${selector}" niet gevonden in de HTML.`);
    }
  }

  /** Moet door elke subklasse worden overschreven. */
  render() {
    throw new Error(`${this.constructor.name} moet render() implementeren.`);
  }

  /**
   * Maakt een HTML-element aan.
   * We gebruiken bewust textContent en niet innerHTML: tekst uit een API
   * wordt dan nooit als HTML uitgevoerd (bescherming tegen XSS).
   * @param {string} tag
   * @param {string} [className]
   * @param {string} [text]
   * @returns {HTMLElement}
   */
  createElement(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  /**
   * Bouwt de kaart voor één quote. Wordt door meerdere views hergebruikt.
   * Een bewaarde quote krijgt de klasse "is-saved" (gele markering in CSS).
   * @param {import('../models/Quote.js').default} quote
   * @param {boolean} isFavorite
   * @param {string} [variant] Extra CSS-klasse, bijv. "quote--large"
   */
  createQuoteCard(quote, isFavorite, variant = '') {
    const card = this.createElement('article', `quote ${variant}`.trim());
    card.classList.toggle('is-saved', isFavorite);
    card.dataset.id = quote.id;

    const text = this.createElement('blockquote', 'quote__text');
    // Een <span> binnen de blockquote, zodat de markering per regel meeloopt.
    text.append(this.createElement('span', 'quote__mark', quote.text));

    const author = this.createElement('p', 'quote__author', quote.author);

    const button = this.createElement('button', 'fav-btn', isFavorite ? '★ Bewaard' : '☆ Bewaar');
    button.type = 'button';
    button.dataset.action = 'toggle-fav';
    button.dataset.id = quote.id;
    // aria-pressed vertelt schermlezers of de knop "aan" staat.
    button.setAttribute('aria-pressed', String(isFavorite));
    button.setAttribute('aria-label', isFavorite
      ? `Verwijder quote van ${quote.author} uit favorieten`
      : `Bewaar quote van ${quote.author} als favoriet`);

    card.append(text, author, button);
    return card;
  }

  /**
   * Koppelt klikken op favorietknoppen aan een handler van de controller.
   * Event delegation: één listener op de root in plaats van één per knop.
   * Dat werkt ook voor knoppen die later opnieuw gerenderd worden.
   * @param {(id: number) => void} handler
   */
  bindToggleFavorite(handler) {
    this.root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action="toggle-fav"]');
      if (button) handler(Number(button.dataset.id));
    });
  }
}
