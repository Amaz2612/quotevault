import Quote from './Quote.js';

// Een favoriet is een quote met een notitie en een datum van opslaan
export default class Favorite extends Quote {
  static MAX_NOTE_LENGTH = 200;

  #note;
  #savedAt;

  constructor(id, text, author, note = '', savedAt = Date.now()) {
    super(id, text, author);
    this.note = note; // via de setter, dus ook gecontroleerd
    this.#savedAt = savedAt;
  }

  get note() {
    return this.#note;
  }

  set note(value) {
    const clean = String(value ?? '').trim();
    if (clean.length > Favorite.MAX_NOTE_LENGTH) {
      throw new Error(`Een notitie mag maximaal ${Favorite.MAX_NOTE_LENGTH} tekens zijn.`);
    }
    this.#note = clean;
  }

  get savedAt() {
    return this.#savedAt;
  }

  // toJSON van Quote uitbreiden met de extra velden
  toJSON() {
    return { ...super.toJSON(), note: this.#note, savedAt: this.#savedAt };
  }

  static fromQuote(quote) {
    return new Favorite(quote.id, quote.text, quote.author);
  }

  static fromStorage(data) {
    return new Favorite(data.id, data.quote, data.author, data.note, data.savedAt);
  }
}
