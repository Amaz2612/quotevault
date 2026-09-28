// Hulpklasse voor localStorage: regelt JSON en zet een prefix voor elke sleutel
export default class LocalStore {
  #prefix;

  constructor(prefix = 'quotekluis') {
    this.#prefix = prefix;
  }

  get(name, fallback = null) {
    const raw = localStorage.getItem(`${this.#prefix}:${name}`);
    if (raw === null) return fallback;

    try {
      return JSON.parse(raw);
    } catch {
      console.warn(`Ongeldige JSON onder "${name}"`);
      return fallback;
    }
  }

  set(name, value) {
    try {
      localStorage.setItem(`${this.#prefix}:${name}`, JSON.stringify(value));
    } catch (error) {
      console.error(`Opslaan van "${name}" mislukt`, error); // bv. opslag vol
    }
  }
}
