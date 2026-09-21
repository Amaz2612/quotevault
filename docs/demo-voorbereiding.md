# Demo-voorbereiding (stap 10)

## Demo-script (± 7 minuten)
1. **Pagina openen** via Live Server. Laat de quote van vandaag zien, herlaad: zelfde quote.
2. **Ontdekken**: klik 2x "Nieuwe quote".
3. **Zoeken**: typ een auteur, laat het aantal resultaten zien, blader naar pagina 2.
4. **Favoriet bewaren** vanuit de lijst en vanuit "Ontdekken". Wijs op de gele markering en de teller.
5. **Notitie** opslaan, pagina herladen: alles staat er nog.
6. **DevTools → Application → Local Storage**: laat de drie sleutels en de JSON zien.
7. **DevTools → Network → Offline**, herladen: waarschuwing + quotes uit de reservekopie. Dit is je sterkste moment; vertel dat Quotable uitviel en dat je daarom een fallback hebt gebouwd.
8. **Code**: open `app.js` (compositie), dan `QuoteModel.js` (observer), dan `Favorite.js` (overerving), dan `BaseView.js` (abstract).
9. **UML**: laat het klassendiagram zien en wijs dezelfde klassen aan.
10. **Git-log**: `git log --oneline` om de opbouw te laten zien.

## Vragen die je kunt verwachten
Oefen deze hardop in je eigen woorden. Kun je er één niet beantwoorden, zoek het dan op in de code tot je het wél kunt.

**Wat is MVC en waar zie ik dat in jouw code?**
Model = data en regels (map `models`), View = wat de gebruiker ziet (map `views`), Controller = de lijm (`AppController`). Het model bevat geen `document`, de views geen `fetch` of `localStorage`.

**Hoe weet de view dat de data veranderd is?**
Observer-patroon. De controller abonneert zich met `model.subscribe('favorites', ...)`. Het model roept `#emit()` aan na een wijziging, en de controller laat dan de juiste view renderen.

**Waarom privé velden met `#`?**
Encapsulatie. Niemand kan van buitenaf `quote.id = 5` doen. De notitie kan alleen via de setter, en die controleert de lengte.

**Waar zit overerving? Waarom daar?**
`Favorite extends Quote`: een favoriet is een quote met extra gegevens. Alle views `extends BaseView`, zodat de quote-kaart en het koppelen van de favorietknop maar één keer geschreven hoeven te worden.

**Wat doet `super`?**
In een constructor roept het de constructor van de ouderklasse aan (moet vóór `this`). In een methode, zoals `super.toJSON()`, roept het de methode van de ouderklasse aan.

**Waarom kan ik geen `new BaseView()` doen?**
Het is een abstracte klasse; `new.target === BaseView` gooit een fout. Alleen subklassen mogen, en die moeten `render()` implementeren.

**Wat gebeurt er als de API niet werkt?**
`QuoteApi` gooit een fout, `QuoteModel` vangt die op in `catch`, leest de reservekopie uit LocalStorage en stuurt een waarschuwing. Geen kopie? Dan een foutmelding.

**Waarom controleer je `response.ok`?**
`fetch` gooit alleen een fout bij netwerkproblemen, niet bij een 404 of 500. Zonder die controle zou je een foutpagina als data proberen te lezen.

**Waarom `textContent` en niet `innerHTML`?**
Met `innerHTML` zou HTML of een script in een quote uitgevoerd worden (XSS). `textContent` toont het altijd als gewone tekst.

**Wat is event delegation?**
Eén listener op het ouderelement in plaats van op elke knop. Met `event.target.closest(...)` kijk je welke knop geklikt is. Werkt ook voor knoppen die later opnieuw getekend worden.

**Wat is debounce?**
Wachten tot de gebruiker 300 ms stopt met typen voordat je filtert. Scheelt onnodig rekenen en tekenen.

**Waarom `async/await`?**
Een API-request duurt even. Met `await` wacht de functie op het antwoord zonder de hele pagina te blokkeren, en kun je fouten opvangen met `try/catch`.

**Waarom werkt de app niet als ik `index.html` dubbelklik?**
ES-modules (`type="module"`) worden via `file://` geblokkeerd door de browser. Je hebt een lokale server nodig, zoals Live Server.

**Waarom `JSON.stringify` bij LocalStorage?**
LocalStorage slaat alleen tekst op. `JSON.stringify` roept automatisch `toJSON()` aan op mijn objecten; bij het lezen maak ik er met `Favorite.fromStorage()` weer echte objecten van.

**Wat is dependency injection en waarom?**
`QuoteModel` maakt zijn API en opslag niet zelf aan, maar krijgt ze mee in `app.js`. Daardoor kun je ze makkelijk vervangen, bijvoorbeeld door een andere API of een nep-opslag om te testen.

**Wat zou je verbeteren?**
Bijvoorbeeld: een animatie bij het bewaren, favorieten exporteren, of een tweede API (vertaling) om quotes in het Nederlands te tonen.
