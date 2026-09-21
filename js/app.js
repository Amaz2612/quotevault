/**
 * app.js
 * ------
 * Startpunt van de applicatie. Hier worden alle objecten aangemaakt en
 * aan elkaar gekoppeld (de "compositie"). Er staat verder geen logica in.
 */
import LocalStore from './models/LocalStore.js';
import QuoteApi from './models/QuoteApi.js';
import FavoritesStore from './models/FavoritesStore.js';
import QuoteModel from './models/QuoteModel.js';

import StatusView from './views/StatusView.js';
import DailyQuoteView from './views/DailyQuoteView.js';
import RandomQuoteView from './views/RandomQuoteView.js';
import QuoteListView from './views/QuoteListView.js';
import FavoritesView from './views/FavoritesView.js';

import AppController from './controllers/AppController.js';

// Model-laag
const store = new LocalStore('quotekluis');
const api = new QuoteApi();
const favorites = new FavoritesStore(store);
const model = new QuoteModel(api, store, favorites);

// View-laag
const views = {
  status: new StatusView(),
  daily: new DailyQuoteView(),
  random: new RandomQuoteView(),
  list: new QuoteListView(),
  favorites: new FavoritesView(),
};

// Controller verbindt alles en start de app
const app = new AppController(model, views);
app.init();
