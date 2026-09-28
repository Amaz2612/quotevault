// Eén quote. Velden zijn privé en alleen te lezen via getters.
export default class Quote {
  #id;
  #text;
  #author;

  constructor(id, text, author) {
    if (!Number.isInteger(id) || id < 1) {
      throw new Error('Ongeldig quote-id: ' + id);
    }
    if (typeof text !== 'string' || text.trim() === '') {
      throw new Error('Een quote moet tekst hebben.');
    }

    this.#id = id;
    this.#text = text.trim();
    this.#author = author?.trim() || 'Onbekend';
  }

  get id() {
    return this.#id;
  }

  get text() {
    return this.#text;
  }

  get author() {
    return this.#author;
  }

  // zoekt in tekst en auteur (hoofdletters maken niet uit)
  matches(term) {
    const search = term.trim().toLowerCase();
    if (search === '') return true;
    return this.#text.toLowerCase().includes(search) || this.#author.toLowerCase().includes(search);
  }

  // zelfde veldnamen als de API, zo kan fromApi() ook opgeslagen data lezen
  toJSON() {
    return { id: this.#id, quote: this.#text, author: this.#author };
  }

  static fromApi(data) {
    return new Quote(data.id, data.quote, data.author);
  }
}
