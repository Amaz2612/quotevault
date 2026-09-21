/**
 * Quote
 * -----
 * Stelt één citaat voor. Dit is de kleinste bouwsteen van de Model-laag.
 *
 * OOP-principes in deze klasse:
 * - Encapsulatie: de velden zijn privé (#). Van buitenaf kun je ze alleen
 *   lezen via getters, niet zomaar overschrijven.
 * - Static factory method: Quote.fromApi() zet ruwe API-data om naar een object.
 */
export default class Quote {
  // Privé velden: alleen code binnen deze klasse kan hier direct bij.
  #id;
  #text;
  #author;

  /**
   * @param {number} id      Uniek id uit de API
   * @param {string} text    De tekst van het citaat
   * @param {string} author  Naam van de auteur
   */
  constructor(id, text, author) {
    // Validatie: een quote zonder tekst of id is onbruikbaar.
    if (!Number.isInteger(id) || id < 1) {
      throw new Error(`Ongeldig quote-id: ${id}`);
    }
    if (typeof text !== 'string' || text.trim() === '') {
      throw new Error('Een quote moet tekst hebben.');
    }

    this.#id = id;
    this.#text = text.trim();
    // Onbekende auteur? Dan tonen we een nette standaardwaarde.
    this.#author = author?.trim() || 'Onbekend';
  }

  // Getters: alleen-lezen toegang tot de privé velden.
  get id() {
    return this.#id;
  }

  get text() {
    return this.#text;
  }

  get author() {
    return this.#author;
  }

  /**
   * Controleert of deze quote past bij een zoekterm.
   * Er wordt gezocht in de tekst én in de auteursnaam, hoofdletterongevoelig.
   * @param {string} term
   * @returns {boolean}
   */
  matches(term) {
    const search = term.trim().toLowerCase();
    if (search === '') return true; // lege zoekterm = alles tonen

    return (
      this.#text.toLowerCase().includes(search) ||
      this.#author.toLowerCase().includes(search)
    );
  }

  /**
   * Zet het object om naar een gewoon object, zodat JSON.stringify() werkt.
   * We gebruiken bewust dezelfde veldnamen als de API (quote, author),
   * zodat opgeslagen data en API-data met dezelfde code ingelezen kunnen worden.
   */
  toJSON() {
    return {
      id: this.#id,
      quote: this.#text,
      author: this.#author,
    };
  }

  /**
   * Factory method: maakt een Quote van een object uit de API of LocalStorage.
   * Voorbeeld API-object: { id: 1, quote: "...", author: "Kevin Kruse" }
   * @param {{id: number, quote: string, author: string}} data
   * @returns {Quote}
   */
  static fromApi(data) {
    return new Quote(data.id, data.quote, data.author);
  }
}
