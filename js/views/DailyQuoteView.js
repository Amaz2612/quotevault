import BaseView from './BaseView.js';

// Quote van de dag bovenaan
export default class DailyQuoteView extends BaseView {
  constructor() {
    super('#daily-quote');
  }

  render(quote, isFavorite) {
    this.root.replaceChildren();

    if (!quote) {
      this.root.append(this.createElement('p', 'empty', 'De quote van vandaag kon niet worden geladen.'));
      return;
    }
    this.root.append(this.createQuoteCard(quote, isFavorite, 'quote--hero'));
  }
}
