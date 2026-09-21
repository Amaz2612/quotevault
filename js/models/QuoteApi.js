import Quote from './Quote.js';

/**
 * QuoteApi
 * --------
 * Verantwoordelijk voor ALLE communicatie met de externe API (DummyJSON Quotes).
 * Geen andere klasse gebruikt fetch(). Moet de API ooit vervangen worden,
 * dan hoef je alleen deze klasse aan te passen.
 *
 * Documentatie: https://dummyjson.com/docs/quotes
 * Gebruikte endpoints:
 *   GET /quotes?limit=0   -> alle quotes in één keer
 *   GET /quotes/random    -> één willekeurige quote
 */
export default class QuoteApi {
  #baseUrl;
  #timeoutMs;

  constructor(baseUrl = 'https://dummyjson.com/quotes', timeoutMs = 8000) {
    this.#baseUrl = baseUrl;
    this.#timeoutMs = timeoutMs;
  }

  /**
   * Privé hulpmethode die een GET-request doet en de JSON teruggeeft.
   * - Breekt af na #timeoutMs (anders blijft de app eeuwig "laden").
   * - Gooit een fout bij een HTTP-status buiten 200-299 (fetch doet dat zelf niet!).
   * @param {string} path  Deel achter de base-URL, bijv. "/random"
   */
  async #request(path) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.#timeoutMs);

    try {
      const response = await fetch(`${this.#baseUrl}${path}`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`De API gaf status ${response.status} terug.`);
      }

      return await response.json();
    } finally {
      // Timer altijd opruimen, ook als er een fout was.
      clearTimeout(timer);
    }
  }

  /**
   * Haalt alle quotes op.
   * @returns {Promise<Quote[]>}
   */
  async fetchAll() {
    const data = await this.#request('?limit=0');
    // De API geeft { quotes: [...], total, skip, limit } terug.
    return data.quotes.map((item) => Quote.fromApi(item));
  }

  /**
   * Haalt één willekeurige quote op.
   * @returns {Promise<Quote>}
   */
  async fetchRandom() {
    const data = await this.#request('/random');
    return Quote.fromApi(data);
  }
}
