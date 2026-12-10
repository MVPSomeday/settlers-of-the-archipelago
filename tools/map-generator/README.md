# Map generator

`board-gen.mjs` draws the example board SVG and exports map data for Map 1.

```
node tools/map-generator/board-gen.mjs <output-folder>
```

It is seeded, so it always produces the same Map 1. Change the config at the bottom of the file to design another map. The published page (`index.html`) was built with a companion script that is not part of the game.

Outputs: `board-6-10-players.svg`, `map-1.json`, `stats.json`.
