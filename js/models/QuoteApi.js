import Quote from './Quote.js';

// Alle fetch-calls naar de DummyJSON Quotes API (https://dummyjson.com/docs/quotes)
export default class QuoteApi {
  #baseUrl = 'https://dummyjson.com/quotes';

  async #request(path) {
    const response = await fetch(this.#baseUrl + path);
    // fetch geeft zelf geen fout bij 404/500, dus zelf controleren
    if (!response.ok) {
      throw new Error(`De API gaf status ${response.status} terug.`);
    }
    return response.json();
  }

  async fetchAll() {
    const data = await this.#request('?limit=0');
    return data.quotes.map((item) => Quote.fromApi(item));
  }

  async fetchRandom() {
    const data = await this.#request('/random');
    return Quote.fromApi(data);
  }
}
