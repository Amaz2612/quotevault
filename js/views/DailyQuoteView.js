import BaseView from './BaseView.js';

/**
 * DailyQuoteView
 * --------------
 * Toont de quote van de dag, groot bovenaan de pagina.
 */
export default class DailyQuoteView extends BaseView {
  constructor() {
    super('#daily-quote');
  }

  /**
   * @param {import('../models/Quote.js').default|null} quote
   * @param {boolean} isFavorite
   */
  render(quote, isFavorite) {
    this.root.replaceChildren(); // oude inhoud weghalen

    if (!quote) {
      this.root.append(this.createElement('p', 'empty', 'De quote van vandaag kon niet worden geladen.'));
      return;
    }

    this.root.append(this.createQuoteCard(quote, isFavorite, 'quote--hero'));
  }
}
