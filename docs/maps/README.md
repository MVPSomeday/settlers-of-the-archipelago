# Maps

Selectable maps. Each map has a drawing, data for the game, and notes here.

| Map | Players | Land hexes | Drawing | Data |
| --- | --- | --- | --- | --- |
| Map 1: Archipelago | 6 to 10 | 125 | [board.svg](map-1/board.svg) | `packages/rules/src/maps/map1.ts` (also `map-1/map-1.json`) |

To add a map: design it in `tools/map-generator/board-gen.mjs`, export it, register it in `packages/rules/src/maps/index.ts`, and add a row above.
