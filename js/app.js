// Startpunt: alle objecten aanmaken en aan elkaar koppelen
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

// model
const store = new LocalStore('quotekluis');
const favorites = new FavoritesStore(store);
const model = new QuoteModel(new QuoteApi(), store, favorites);

// views
const views = {
  status: new StatusView(),
  daily: new DailyQuoteView(),
  random: new RandomQuoteView(),
  list: new QuoteListView(),
  favorites: new FavoritesView(),
};

// controller
const app = new AppController(model, views);
app.init();
