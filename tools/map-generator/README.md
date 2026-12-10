# Map generator

`board-gen.mjs` draws the example board SVGs and exports map data for Map 1 in both sizes (6 to 8 and 9 to 10 players).

```
node tools/map-generator/board-gen.mjs <output-folder>
```

It is seeded, so it always produces the same Map 1. Change the config at the bottom of the file to design another map. The published page (`index.html`) was built with a companion script that is not part of the game.

Outputs per size: `board-<size>-players.svg`, `map-1-<size>.json`, `stats-<size>.json`.
