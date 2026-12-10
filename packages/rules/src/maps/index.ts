import { MAP_1_6_8 } from "./map-1-6-8.js";
import { MAP_1_9_10 } from "./map-1-9-10.js";
import type { MapDef } from "./types.js";

export type { MapDef, MapHex, MapPort, Level } from "./types.js";

/**
 * All selectable maps. Add new maps here; the lobby lists them by name.
 * A design can ship in several sizes (same family, different player ranges).
 */
export const MAPS: readonly MapDef[] = [MAP_1_6_8, MAP_1_9_10];

export function getMap(id: string): MapDef | undefined {
  return MAPS.find((m) => m.id === id);
}

export function mapsForPlayerCount(players: number): MapDef[] {
  return MAPS.filter((m) => players >= m.players.min && players <= m.players.max);
}

/** Maps of one design, so the lobby can show "Map 1" and pick the size from the player count. */
export function mapsInFamily(family: string): MapDef[] {
  return MAPS.filter((m) => m.family === family);
}
