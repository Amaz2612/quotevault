/**
 * LocalStore
 * ----------
 * Kleine wrapper rond window.localStorage.
 *
 * Waarom een eigen klasse en niet overal direct localStorage gebruiken?
 * - localStorage kan alleen tekst opslaan. Deze klasse regelt JSON.stringify
 *   en JSON.parse op één plek.
 * - Kapotte of ontbrekende data geeft geen crash, maar een standaardwaarde.
 * - Alle sleutels krijgen een prefix ("quotekluis:"), zodat we niet botsen
 *   met andere sites/apps op localhost.
 */
export default class LocalStore {
  #prefix;
  #storage;

  /**
   * @param {string} prefix   Voorvoegsel voor alle sleutels
   * @param {Storage} storage Standaard window.localStorage (in te wisselen om te testen)
   */
  constructor(prefix = 'quotekluis', storage = window.localStorage) {
    this.#prefix = prefix;
    this.#storage = storage;
  }

  // Privé hulpmethode: bouwt de volledige sleutel, bijv. "quotekluis:favorites".
  #key(name) {
    return `${this.#prefix}:${name}`;
  }

  /**
   * Leest een waarde. Bestaat hij niet of is de JSON kapot, dan krijg je fallback terug.
   * @param {string} name
   * @param {*} fallback
   */
  get(name, fallback = null) {
    const raw = this.#storage.getItem(this.#key(name));
    if (raw === null) return fallback;

    try {
      return JSON.parse(raw);
    } catch {
      // Iemand heeft de data handmatig aangepast of hij is beschadigd.
      console.warn(`LocalStore: ongeldige JSON onder "${name}", fallback gebruikt.`);
      return fallback;
    }
  }

  /**
   * Slaat een waarde op als JSON.
   * @param {string} name
   * @param {*} value
   * @returns {boolean} true als het gelukt is
   */
  set(name, value) {
    try {
      this.#storage.setItem(this.#key(name), JSON.stringify(value));
      return true;
    } catch (error) {
      // Kan gebeuren als de opslag vol is (QuotaExceededError).
      console.error(`LocalStore: opslaan van "${name}" mislukt.`, error);
      return false;
    }
  }

  /** Verwijdert een waarde. */
  remove(name) {
    this.#storage.removeItem(this.#key(name));
  }
}
