# Maps

Selectable maps. Each map has drawings, data for the game, and notes here. A design can ship in several sizes, chosen from the player count.

| Map | Players | Land hexes | Drawing | Data |
| --- | --- | --- | --- | --- |
| Map 1: Archipelago, compact | 6 to 8 | 103 | [board-6-8-players.svg](map-1/board-6-8-players.svg) | `packages/rules/src/maps/map-1-6-8.ts` (also `map-1/map-1-6-8.json`) |
| Map 1: Archipelago, large | 9 to 10 | 125 | [board-9-10-players.svg](map-1/board-9-10-players.svg) | `packages/rules/src/maps/map-1-9-10.ts` (also `map-1/map-1-9-10.json`) |

To add a map: design it in `tools/map-generator/board-gen.mjs`, export it, register it in `packages/rules/src/maps/index.ts`, and add a row above.
