import Quote from './Quote.js';

/**
 * Favorite
 * --------
 * Een favoriet is een Quote met extra informatie: een persoonlijke notitie
 * en het moment waarop de gebruiker hem heeft opgeslagen.
 *
 * OOP-principes in deze klasse:
 * - Overerving: Favorite "is een" Quote (extends). Alle getters en matches()
 *   van Quote werken hier automatisch ook.
 * - Method overriding: toJSON() wordt uitgebreid met de extra velden.
 * - Encapsulatie met validatie: de notitie kan alleen via de setter worden
 *   aangepast, en die controleert de lengte.
 */
export default class Favorite extends Quote {
  // Maximale lengte van een notitie. Static = hoort bij de klasse, niet bij één object.
  static MAX_NOTE_LENGTH = 200;

  #note;
  #savedAt;

  /**
   * @param {number} id
   * @param {string} text
   * @param {string} author
   * @param {string} note     Persoonlijke notitie (mag leeg zijn)
   * @param {number} savedAt  Tijdstip van opslaan (milliseconden sinds 1970)
   */
  constructor(id, text, author, note = '', savedAt = Date.now()) {
    // super() roept de constructor van Quote aan. Dit moet als eerste gebeuren.
    super(id, text, author);
    this.note = note; // gebruikt de setter hieronder, dus ook hier wordt gevalideerd
    this.#savedAt = savedAt;
  }

  get note() {
    return this.#note;
  }

  /**
   * Setter met validatie: witruimte eraf en maximaal 200 tekens.
   * @param {string} value
   */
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

  /**
   * Override van Quote.toJSON(): eerst de velden van de ouderklasse ophalen
   * met super.toJSON(), daarna de eigen velden toevoegen.
   */
  toJSON() {
    return {
      ...super.toJSON(),
      note: this.#note,
      savedAt: this.#savedAt,
    };
  }

  /**
   * Maakt een nieuwe favoriet van een bestaande Quote (zonder notitie).
   * @param {Quote} quote
   * @returns {Favorite}
   */
  static fromQuote(quote) {
    return new Favorite(quote.id, quote.text, quote.author);
  }

  /**
   * Maakt een favoriet van data uit LocalStorage.
   * @param {{id:number, quote:string, author:string, note:string, savedAt:number}} data
   * @returns {Favorite}
   */
  static fromStorage(data) {
    return new Favorite(data.id, data.quote, data.author, data.note, data.savedAt);
  }
}
