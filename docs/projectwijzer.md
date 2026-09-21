# Projectwijzer: Quotekluis

| | |
|---|---|
| Project | JS OOP en MVC (Front-End) |
| Naam | Zakaria [achternaam] |
| Klas / studentnummer | [invullen] |
| Docent | [invullen] |
| Uitvoering | Individueel |
| Versie / datum | 0.1 / [datum] |
| Repository | [link naar GitHub-repo] |

> Let op: hoofdstukindeling kan afwijken van het schooltemplate. Zet de inhoud per hoofdstuk over naar de juiste plek in het officiële template.

---

## Hoofdstuk 1. Inleiding

### 1.1 Aanleiding
Voor het project "JS OOP en MVC" bouw ik een front-end webapplicatie in JavaScript. De opdracht stelt de volgende eisen: de applicatie leest een externe API uit, slaat gegevens op in LocalStorage, en is opgebouwd volgens objectgeoriënteerd programmeren (OOP) en het Model-View-Controller-patroon (MVC). Het project volgt op het UML-blok, dus het ontwerp wordt vooraf vastgelegd in UML-diagrammen.

### 1.2 Doel
Het doel is een webapplicatie, **Quotekluis**, waarmee een gebruiker quotes kan ontdekken, doorzoeken en bewaren. De gebruiker krijgt elke dag een vaste "quote van vandaag", kan willekeurige quotes ophalen, alle quotes doorzoeken op woord of auteur, en favorieten bewaren met een persoonlijke notitie.

Leerdoel voor mij: aantonen dat ik
- klassen kan ontwerpen met encapsulatie, overerving, abstractie en polymorfisme;
- een applicatie kan opdelen in Model, View en Controller met een duidelijke taakverdeling;
- asynchroon kan werken met een API (fetch, async/await, foutafhandeling);
- data blijvend kan opslaan in LocalStorage;
- met Git werk in kleine, logische stappen vastleg.

### 1.3 Doelgroep
Mensen die dagelijks een korte dosis inspiratie of motivatie zoeken, zoals studenten en werkenden, en die quotes willen verzamelen die hen aanspreken. De app moet zonder uitleg te gebruiken zijn, op zowel laptop als telefoon.

### 1.4 Context en afbakening
De applicatie draait volledig in de browser. Er is geen eigen server of database; alle opgeslagen gegevens (favorieten, notities, cache) staan in de LocalStorage van de browser van de gebruiker. Frameworks (React, Vue e.d.) worden niet gebruikt: alles is geschreven in vanilla JavaScript met ES-modules.

**Buiten scope:** inloggen of accounts, synchroniseren tussen apparaten, eigen quotes toevoegen, quotes delen op social media, vertalen van quotes (de API levert Engelstalige quotes).

---

## Hoofdstuk 2. Onderzoek en keuze API

### 2.1 Onderzochte API's (stap 1 en 2)
Criteria: gratis, geen API-key nodig (of eenvoudig), bereikbaar vanuit de browser (CORS), stabiel, en interessante data voor een app met zoek- en opslagfuncties.

> Pas deze shortlist aan met de API's die je zelf hebt gevonden en vul de testkolom in met je eigen testdatum.

| API | Onderwerp | Key nodig | Pluspunten | Minpunten | Zelf getest |
|---|---|---|---|---|---|
| Quotable (api.quotable.io) | Quotes | Nee | Tags, auteurs, zoekfunctie | Niet bereikbaar bij test; lange geschiedenis van storingen (verlopen certificaten, DNS-problemen) in de GitHub-issues | Nee, werkte niet ([datum]) |
| DummyJSON Quotes (dummyjson.com/quotes) | Quotes | Nee | Stabiel, simpele JSON, endpoint voor willekeurige quote én alle quotes in één keer | Geen tags/categorieën | [datum] |
| PokéAPI | Pokémon | Nee | Zeer uitgebreid | Veel gebruikt in schoolprojecten, veel geneste data | [datum] |
| REST Countries | Landen | Nee | Rijke data (vlaggen, talen, valuta) | Minder geschikt voor "verzamelen" | [datum] |
| Open-Meteo | Weer | Nee | Actuele data | Weinig om op te slaan als favoriet | [datum] |

### 2.2 Keuze en motivatie (stap 3)
Mijn eerste keuze was Quotable, omdat die tags en auteurs biedt. Bij het testen bleek de API niet bereikbaar, en de GitHub-repository van Quotable laat zien dat dit vaker is voorgekomen. Een API die tijdens de demonstratie kan uitvallen is een te groot risico.

Ik heb daarom gekozen voor **DummyJSON Quotes**. Het onderwerp blijft hetzelfde, en de API is eenvoudig en stabiel.

Gebruikte endpoints:

| Endpoint | Doel |
|---|---|
| `GET https://dummyjson.com/quotes?limit=0` | Alle quotes in één keer ophalen (voor zoeken, bladeren, quote van de dag) |
| `GET https://dummyjson.com/quotes/random` | Eén willekeurige quote |

Voorbeeldantwoord `/quotes/random`:
```json
{ "id": 62, "quote": "If you want to lift yourself up, lift up someone else.", "author": "Booker T. Washington" }
```

Gevolg van deze keuze: omdat DummyJSON geen tags heeft, filtert de app op **woord en auteur** in plaats van op categorie. Om niet volledig afhankelijk te zijn van de API, bewaart de app de laatst geladen quotes in LocalStorage als reservekopie (cache).

---

## Hoofdstuk 3. Eisen

### 3.1 User stories (stap 4)
Prioriteit volgens MoSCoW: **M**ust have, **S**hould have, **C**ould have, **W**on't have.

| Nr | User story | Prio |
|---|---|---|
| US1 | Als gebruiker wil ik elke dag een vaste quote van vandaag zien, zodat ik mijn dag met inspiratie begin. | M |
| US2 | Als gebruiker wil ik met één klik een willekeurige quote ophalen, zodat ik nieuwe quotes ontdek. | M |
| US3 | Als gebruiker wil ik zoeken op een woord of auteur, zodat ik snel quotes vind over een onderwerp of van een persoon. | M |
| US4 | Als gebruiker wil ik door alle quotes bladeren per pagina, zodat de lijst overzichtelijk blijft. | S |
| US5 | Als gebruiker wil ik een quote als favoriet bewaren, zodat ik hem later terugvind, ook na het sluiten van de browser. | M |
| US6 | Als gebruiker wil ik mijn favorieten bekijken en verwijderen, zodat ik mijn verzameling kan beheren. | M |
| US7 | Als gebruiker wil ik een persoonlijke notitie bij een favoriet opslaan, zodat ik weet waarom die quote mij aansprak. | S |
| US8 | Als gebruiker wil ik een duidelijke melding zien tijdens het laden of als er iets misgaat, zodat ik weet wat er gebeurt. | M |
| US9 | Als gebruiker wil ik eerder geladen quotes blijven zien als de API niet bereikbaar is, zodat de app blijft werken. | S |
| US10 | Als gebruiker wil ik een quote kunnen delen op social media. | W |
| US11 | Als gebruiker wil ik een account, zodat mijn favorieten op al mijn apparaten staan. | W |

### 3.2 Acceptatiecriteria

**US1 Quote van vandaag**
- Bij het openen staat bovenaan één grote quote met auteur.
- Na herladen op dezelfde dag is het dezelfde quote.
- Op een nieuwe dag verschijnt een andere quote.

**US2 Willekeurige quote**
- Er is een knop "Nieuwe quote". Na klikken verschijnt een quote uit de API.
- Tijdens het laden is de knop uitgeschakeld (geen dubbele requests).

**US3 Zoeken**
- Er is een zoekveld. De lijst toont alleen quotes waarvan de tekst of de auteur de zoekterm bevat (hoofdletterongevoelig).
- Het aantal resultaten staat boven de lijst.
- Bij geen resultaten verschijnt een melding met een tip.

**US4 Bladeren**
- Er staan maximaal 10 quotes per pagina, met knoppen "Vorige" en "Volgende" en de tekst "Pagina x van y".
- Een nieuwe zoekopdracht begint weer op pagina 1.

**US5 Favoriet bewaren**
- Elke quote heeft een knop "☆ Bewaar". Na klikken wordt dit "★ Bewaard" en krijgt de quote een gele markering.
- Opnieuw klikken haalt de quote weer uit de favorieten.
- Na herladen van de pagina zijn de favorieten er nog (LocalStorage).
- Een quote kan niet twee keer in de favorieten staan.

**US6 Favorieten beheren**
- In het blok "Favorieten" staan alle bewaarde quotes, nieuwste bovenaan.
- In het menu staat het aantal favorieten.
- Met "Verwijderen" verdwijnt de quote uit de lijst en uit LocalStorage.

**US7 Notitie**
- Elke favoriet heeft een tekstveld en een knop "Notitie opslaan".
- Een notitie is maximaal 200 tekens.
- Na opslaan verschijnt "Notitie opgeslagen." en na herladen staat de notitie er nog.

**US8 Meldingen**
- Tijdens het laden staat "Quotes worden geladen...".
- Als de API niet bereikbaar is en er is geen reservekopie, staat er een foutmelding met wat de gebruiker kan doen.

**US9 Werken zonder API**
- Als de API faalt maar er is een reservekopie, toont de app die quotes met een waarschuwing en de datum van de kopie.

### 3.3 Niet-functionele eisen
- Geschreven in vanilla JavaScript (ES6+), zonder frameworks, met ES-modules (`import`/`export`).
- Toepassing van OOP: klassen, privé velden (`#`), getters/setters, overerving, abstracte basisklasse, static methods.
- Toepassing van MVC: Model bevat geen DOM-code, Views bevatten geen data-logica, Controller verbindt ze.
- Alle code voorzien van commentaar (JSDoc-stijl bij klassen en methodes).
- Responsive: bruikbaar vanaf 360 px schermbreedte.
- Toegankelijk: labels bij invoervelden, zichtbare focus, knoppen met `aria-pressed`, meldingen via `aria-live`.
- Veilig: tekst uit de API wordt nooit als HTML ingevoegd (`textContent` in plaats van `innerHTML`).
- Versiebeheer met Git: kleine commits met duidelijke berichten.

---

## Hoofdstuk 4. Ontwerp

### 4.1 Architectuur: MVC
```
Gebruiker klikt/typt ─► View ─► Controller ─► Model (data aanpassen, API, LocalStorage)
                                                   │
View opnieuw tekenen ◄─ Controller ◄─ event ◄──────┘
```

| Laag | Klassen | Verantwoordelijkheid |
|---|---|---|
| Model | `Quote`, `Favorite`, `LocalStore`, `QuoteApi`, `FavoritesStore`, `QuoteModel` | Data, regels, API-communicatie, opslag. Geen HTML. |
| View | `BaseView` (abstract), `StatusView`, `DailyQuoteView`, `RandomQuoteView`, `QuoteListView`, `FavoritesView` | HTML opbouwen, gebruikersacties doorgeven. Geen data-logica. |
| Controller | `AppController` | Koppelt acties uit views aan het model, en modelwijzigingen aan views. |

Het Model laat wijzigingen weten via het **observer-patroon**: views of de controller kunnen zich abonneren (`subscribe`) op events als `quotes`, `random`, `daily`, `favorites` en `status`. Zo hoeft het model de views niet te kennen.

### 4.2 UML-klassendiagram
Zie `docs/uml-klassendiagram.png` (bron: `uml-klassendiagram.mermaid`).

Belangrijkste relaties:
- `Favorite` erft van `Quote` (een favoriet is een quote met notitie en opslagdatum).
- Alle views erven van de abstracte `BaseView`.
- `QuoteModel` krijgt `QuoteApi`, `LocalStore` en `FavoritesStore` mee via de constructor (aggregatie / dependency injection).
- `FavoritesStore` bevat 0..* `Favorite`-objecten; `QuoteModel` bevat 0..* `Quote`-objecten (compositie).
- `AppController` kent het model en alle views.

### 4.3 UML-sequentiediagrammen
- `docs/uml-sequentie-opstarten.png`: opstarten en quotes laden, inclusief de alternatieven "API faalt, cache aanwezig" en "API faalt, geen cache".
- `docs/uml-sequentie-favoriet.png`: een quote als favoriet bewaren.

### 4.4 Datastructuur LocalStorage
Alle sleutels beginnen met `quotekluis:` om botsingen met andere apps te voorkomen.

| Sleutel | Inhoud | Voorbeeld |
|---|---|---|
| `quotekluis:favorites` | Array met favorieten | `[{"id":7,"quote":"...","author":"Seneca","note":"Mooi","savedAt":1757489370000}]` |
| `quotekluis:daily-quote` | Quote van vandaag + datum | `{"date":"2026-09-10","quote":{"id":3,"quote":"...","author":"..."}}` |
| `quotekluis:quotes-cache` | Reservekopie van alle quotes | `{"savedAt":1757489370000,"quotes":[...]}` |

### 4.5 Wireframe
```
┌──────────────────────────────────────────────┐
│ Quotekluis     Vandaag Ontdekken Zoeken Fav(2)│
├──────────────────────────────────────────────┤
│ [melding: laden / waarschuwing / fout]        │
│                                               │
│ Quote van vandaag                             │
│ "GROTE QUOTE IN SERIF LETTERTYPE ......       │
│  ......................................"     │
│ — Auteur                                      │
│ [☆ Bewaar]                                    │
├──────────────────────────────────────────────┤
│ Ontdekken                    [Nieuwe quote]   │
│ "Willekeurige quote"  — Auteur  [☆ Bewaar]    │
├──────────────────────────────────────────────┤
│ Zoeken                                        │
│ [ Zoek op woord of auteur               ]     │
│ 25 resultaten voor "succes"                   │
│ "Quote 1" — Auteur  [☆ Bewaar]                │
│ "Quote 2" — Auteur  [★ Bewaard] (geel)        │
│ [Vorige]      Pagina 1 van 3      [Volgende]  │
├──────────────────────────────────────────────┤
│ Favorieten                                    │
│ "Quote" — Auteur                              │
│ Jouw notitie: [......................]        │
│ [Notitie opslaan] [Verwijderen]               │
└──────────────────────────────────────────────┘
```

Visueel concept: een bewaarde quote krijgt een gele markeerstiftstreep, zoals je een zin in een boek aanstreept. Quotes staan in een serif-lettertype (Newsreader), de interface in een schreefloos lettertype (Public Sans).

---

## Hoofdstuk 5. Planning en versiebeheer

### 5.1 Planning
| Fase | Werk | Klaar wanneer |
|---|---|---|
| 1 | API-onderzoek, keuze, user stories | Goedkeuring docent user stories |
| 2 | Projectwijzer H1 t/m H3 | Goedkeuring docent |
| 3 | UML-ontwerp, mappenstructuur, Git-repo | Diagrammen in projectwijzer |
| 4 | Model-laag + testen in console | Quotes laden, favorieten opslaan werkt |
| 5 | Views + controller | Alle Must-user stories werken |
| 6 | Should-user stories, styling, responsive | Testplan H7 volledig groen |
| 7 | Projectwijzer afronden, demo voorbereiden | Goedkeuring docent, afspraak demo |

### 5.2 Commitplan
Elke commit is één logische stap die werkt. Voorgestelde volgorde:

1. `Initiële commit: README en .gitignore`
2. `HTML-structuur met secties voor vandaag, ontdekken, zoeken en favorieten`
3. `Quote-klasse met privé velden en fromApi()`
4. `LocalStore-wrapper voor localStorage met JSON en foutafhandeling`
5. `QuoteApi: fetchAll en fetchRandom met timeout en statuscontrole`
6. `Favorite erft van Quote, met notitie en validatie`
7. `FavoritesStore: favorieten toevoegen, verwijderen en opslaan`
8. `QuoteModel met observer-patroon en laden van quotes`
9. `Cache in LocalStorage als fallback bij API-fout`
10. `Quote van vandaag, per datum opgeslagen`
11. `Abstracte BaseView met gedeelde quote-kaart`
12. `Views voor status, quote van vandaag en willekeurige quote`
13. `AppController koppelt model en views`
14. `QuoteListView met zoeken (debounce) en paginering`
15. `FavoritesView met notities en verwijderen`
16. `Styling en responsive layout`
17. `Commentaar aangevuld en README bijgewerkt`

---

## Hoofdstuk 6. Realisatie

### 6.1 Mappenstructuur
```
quotekluis/
├── index.html
├── css/style.css
├── js/
│   ├── app.js                  startpunt, maakt alle objecten aan
│   ├── models/
│   │   ├── Quote.js
│   │   ├── Favorite.js
│   │   ├── LocalStore.js
│   │   ├── QuoteApi.js
│   │   ├── FavoritesStore.js
│   │   └── QuoteModel.js
│   ├── views/
│   │   ├── BaseView.js
│   │   ├── StatusView.js
│   │   ├── DailyQuoteView.js
│   │   ├── RandomQuoteView.js
│   │   ├── QuoteListView.js
│   │   └── FavoritesView.js
│   └── controllers/
│       └── AppController.js
└── docs/                       projectwijzer en UML
```

### 6.2 Toegepaste OOP-principes
| Principe | Waar in de code |
|---|---|
| Encapsulatie | Privé velden (`#id`, `#text`, `#note`, ...) in alle klassen; alleen toegang via getters. De notitie van een `Favorite` kan alleen via een setter met validatie (max. 200 tekens). |
| Overerving | `Favorite extends Quote`; alle views `extends BaseView`. |
| Abstractie | `BaseView` kan niet zelf worden aangemaakt (`new.target`-controle) en dwingt `render()` af. `QuoteApi` verbergt alle details van `fetch`. |
| Polymorfisme / overriding | Elke view heeft een eigen `render()`. `Favorite.toJSON()` breidt `Quote.toJSON()` uit met `super`. `FavoritesView.createQuoteCard()` gebruikt `super.createQuoteCard()` en voegt een notitieveld toe. |
| Static members | `Quote.fromApi()`, `Favorite.fromStorage()`, `Favorite.MAX_NOTE_LENGTH`, `QuoteModel.PAGE_SIZE`. |
| Compositie / dependency injection | `QuoteModel` krijgt `QuoteApi`, `LocalStore` en `FavoritesStore` mee in de constructor (in `app.js`). |

### 6.3 Belangrijke technische keuzes
- **Observer-patroon** in `QuoteModel`: het model stuurt events uit, zodat het de views niet hoeft te kennen.
- **Event delegation**: één click-listener per view in plaats van één per knop. Werkt ook voor knoppen die later opnieuw getekend worden.
- **Debounce bij zoeken**: pas 300 ms na de laatste toetsaanslag wordt gefilterd.
- **Timeout op fetch** met `AbortController` (8 seconden), zodat de app niet eindeloos blijft laden.
- **Fallback-strategie**: API → reservekopie in LocalStorage → foutmelding.
- **XSS-preventie**: API-tekst altijd via `textContent`.
- **Zoeken aan de clientkant**: alle quotes worden één keer opgehaald, zoeken en pagineren gebeuren daarna in het geheugen. Dat is snel en spaart requests.

---

## Hoofdstuk 7. Testplan

Test in Chrome (desktop) en in de mobiele weergave van DevTools. Voor de offline-tests: DevTools → Network → "Offline".

| Nr | US | Stappen | Verwacht resultaat | Resultaat |
|---|---|---|---|---|
| T1 | US1 | Pagina openen | Grote quote bovenaan met auteur | |
| T2 | US1 | Pagina 2x herladen | Steeds dezelfde quote van vandaag | |
| T3 | US1 | In DevTools → Application → LocalStorage de datum in `quotekluis:daily-quote` wijzigen naar gisteren, herladen | Nieuwe quote van vandaag | |
| T4 | US2 | Klik "Nieuwe quote" | Andere quote verschijnt, knop kort uitgeschakeld | |
| T5 | US3 | Typ "einstein" | Alleen quotes van Einstein of met dat woord, aantal klopt | |
| T6 | US3 | Typ "xyzxyz" | Melding "Geen quotes gevonden..." | |
| T7 | US4 | Klik "Volgende" | Pagina 2, "Vorige" wordt actief | |
| T8 | US4 | Op pagina 3 iets zoeken | Resultaten beginnen op pagina 1 | |
| T9 | US5 | Klik "☆ Bewaar" bij een quote | Wordt "★ Bewaard", gele markering, teller +1 | |
| T10 | US5 | Pagina herladen | Favoriet staat er nog | |
| T11 | US5 | Dezelfde quote bewaren via lijst én via "Ontdekken" | Staat maar één keer in favorieten; ster klopt overal | |
| T12 | US6 | Klik "Verwijderen" bij een favoriet | Verdwijnt uit lijst en uit LocalStorage, teller -1 | |
| T13 | US7 | Notitie typen, "Notitie opslaan", herladen | Melding "Notitie opgeslagen.", notitie blijft staan | |
| T14 | US8/9 | Eerst normaal laden, dan DevTools Offline, herladen | Waarschuwing met datum van reservekopie, quotes zichtbaar | |
| T15 | US8 | LocalStorage leegmaken, Offline, herladen | Foutmelding met advies | |
| T16 | NFE | Schermbreedte 360 px | Alles leesbaar, niets valt buiten beeld | |
| T17 | NFE | Alleen met toetsenbord (Tab/Enter) bewaren en zoeken | Alles bereikbaar, focus zichtbaar | |

---

## Hoofdstuk 8. Evaluatie
> Dit hoofdstuk schrijf je zelf, na afloop. Beantwoord in ieder geval:
- Welke user stories zijn gehaald, welke niet, en waarom?
- Wat ging goed en wat was lastig bij het toepassen van MVC?
- Wat heb je geleerd van het uitvallen van Quotable (keuze voor een reservekopie)?
- Wat zou je een volgende keer anders doen?
- Wat zou je nog toevoegen met meer tijd?

---

## Bronnen
- DummyJSON Quotes documentatie: https://dummyjson.com/docs/quotes
- Quotable GitHub-repository en issues: https://github.com/lukePeavey/quotable
- MDN Web Docs: Classes, Private class fields, Fetch API, Window.localStorage, AbortController
