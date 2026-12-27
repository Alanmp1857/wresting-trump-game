# WWE Ultimate Top Trumps

A complete Angular card-battle game for WWE superstars across the Golden Era, Attitude Era,
Ruthless Aggression Era, PG Era, 2005–2018 Collection, Legends and Modern WWE.

## Features

- Classic, random, legends, era and championship battle modes
- Equal-deck shuffling, tie pots, AI stat selection and persistent match history
- Searchable and sortable superstar collection with era and rarity filters
- Wrestler detail previews, source links and explicit estimate labels
- 162 live photo links sourced from Wikimedia/Wikipedia or official WWE profile pages
- The battle header shows current round wins for the player and AI
- Responsive WWE-inspired arena and collectible card designs
- Settings for player name, AI difficulty, sound and reduced motion

## Project structure

- `src/app/data/wrestlers.ts` - typed wrestler database and validation report
- `src/app/data/wrestler-media.json` - sourced wrestler photo and profile metadata
- `src/app/game/game.logic.ts` - deck, comparison and AI mechanics
- `src/app/app.ts` - application state and battle flow
- `src/app/app.html` - home, battle, collection and supporting screens
- `src/app/app.css` - premium responsive presentation

## Install

```bash
npm install
```

## Development

```bash
npm start
```

Open `http://localhost:4200`.

## Validation

```bash
npm test -- --watch=false
npm run build
```

Displayed height, weight, chest, biceps and match-count values are explicitly marked as
approximate gameplay estimates, not verified historical measurements or WWE-only records. Ranks are card-game values. Photo and
profile links appear on the wrestler detail view.
