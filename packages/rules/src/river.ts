import { type Hex, hexKey, distance } from "./hex.js";
import type { MapDef } from "./maps/types.js";

/** Order-independent key for the border between two adjacent hexes. */
export function borderKey(a: Hex, b: Hex): string {
  const ka = hexKey(a);
  const kb = hexKey(b);
  return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
}

/** Every hex border that carries a river. Roads cannot be built on these; bridges can. */
export function riverBorders(map: MapDef): Set<string> {
  const out = new Set<string>();
  for (const river of map.rivers) for (const e of river.edges) out.add(borderKey(e.a, e.b));
  return out;
}

export function isRiverBorder(map: MapDef, a: Hex, b: Hex): boolean {
  return riverBorders(map).has(borderKey(a, b));
}

/**
 * Can a unit step from one land hex to an adjacent one? Both must be land,
 * and a river border between them needs a bridge on it.
 */
export function canKnightStep(map: MapDef, from: Hex, to: Hex, bridges: ReadonlySet<string> = new Set()): boolean {
  if (distance(from, to) !== 1) return false;
  const land = new Set(map.hexes.map(hexKey));
  if (!land.has(hexKey(from)) || !land.has(hexKey(to))) return false;
  const key = borderKey(from, to);
  return !riverBorders(map).has(key) || bridges.has(key);
}
