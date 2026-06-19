# Van Appiah Admin Dashboard

Dit dashboard is een lichte statische admin-app voor de Google Apps Script Web App:

```txt
https://script.google.com/macros/s/AKfycbxjN8mHsT_OJnGHuxzErclU25OGyfxG7DnbSxUYbfGphSrHUY2zKIh7gfBRnmiis8Xl/exec
```

## Starten

Gebruik een lokale static server vanuit deze map:

```powershell
node .\server.js
```

Open daarna:

```txt
http://127.0.0.1:5188/
```

## Bestanden

| Bestand | Doel |
| --- | --- |
| `index.html` | Entry voor het dashboard |
| `src/main.js` | UI, navigatie, tabellen, modals en acties |
| `src/styles.css` | Responsive luxe admin-styling |
| `src/lib/api.js` | Runtime API-koppeling met live Apps Script data |
| `src/lib/api.ts` | TypeScript interfaces en API-contract |
| `Code.gs` | Apps Script backend om in Google Apps Script te plakken |
| `Code.gs.js` | Zelfde backend als `.js`-kopie voor lokale syntaxchecks |

## Admincode

De admincode wordt tijdelijk opgeslagen in `localStorage`. Alle admin-acties sturen deze mee als `adminCode`.

Het dashboard toont alleen live data uit Apps Script. Als de API niet bereikbaar is of de admincode niet klopt, verschijnt er een foutmelding en worden er geen demogegevens getoond.

Deze `Code.gs` gebruikt standaard `verander-mij` als admincode wanneer er nog geen `ADMIN_CODE` in Script Properties staat.
