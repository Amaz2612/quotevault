// Basisklasse voor alle views. Is abstract: elke view moet zelf render() hebben.
export default class BaseView {
  constructor(selector) {
    if (new.target === BaseView) {
      throw new Error('BaseView is abstract, maak een subklasse.');
    }

    this.root = document.querySelector(selector);
    if (!this.root) {
      throw new Error(`Element "${selector}" niet gevonden.`);
    }
  }

  render() {
    throw new Error(`${this.constructor.name} moet render() hebben.`);
  }

  // textContent i.p.v. innerHTML, zo kan tekst uit de API geen HTML uitvoeren
  createElement(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  // kaartje voor één quote, wordt door meerdere views gebruikt
  createQuoteCard(quote, isFavorite, variant = '') {
    const card = this.createElement('article', `quote ${variant}`.trim());
    card.classList.toggle('is-saved', isFavorite);
    card.dataset.id = quote.id;

    const text = this.createElement('blockquote', 'quote__text');
    text.append(this.createElement('span', 'quote__mark', quote.text));

    const author = this.createElement('p', 'quote__author', quote.author);

    const button = this.createElement('button', 'fav-btn', isFavorite ? '★ Bewaard' : '☆ Bewaar');
    button.type = 'button';
    button.dataset.action = 'toggle-fav';
    button.dataset.id = quote.id;
    button.setAttribute('aria-pressed', String(isFavorite));
    button.setAttribute('aria-label', isFavorite
      ? `Verwijder quote van ${quote.author} uit favorieten`
      : `Bewaar quote van ${quote.author} als favoriet`);

    card.append(text, author, button);
    return card;
  }

  // één click-listener op de root voor alle favorietknoppen (event delegation)
  bindToggleFavorite(handler) {
    this.root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action="toggle-fav"]');
      if (button) handler(Number(button.dataset.id));
    });
  }
}
