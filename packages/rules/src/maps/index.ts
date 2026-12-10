import { MAP_1 } from "./map1.js";
import type { MapDef } from "./types.js";

export type { MapDef, MapHex, MapPort, Level } from "./types.js";

/** All selectable maps. Add new maps here; the lobby lists them by id and name. */
export const MAPS: readonly MapDef[] = [MAP_1];

export function getMap(id: string): MapDef | undefined {
  return MAPS.find((m) => m.id === id);
}

export function mapsForPlayerCount(players: number): MapDef[] {
  return MAPS.filter((m) => players >= m.players.min && players <= m.players.max);
}
