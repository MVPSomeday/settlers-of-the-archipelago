import { describe, expect, it } from "vitest";
import { MAPS, getMap, mapsForPlayerCount } from "./index.js";
import { hexKey, neighbors } from "../hex.js";

describe("Map 1", () => {
  const map = getMap("map-1")!;
  it("is registered for 6 to 10 players", () => {
    expect(MAPS.length).toBeGreaterThanOrEqual(1);
    expect(mapsForPlayerCount(8).map((m) => m.id)).toContain("map-1");
    expect(mapsForPlayerCount(4)).toHaveLength(0);
  });
  it("has 125 unique land hexes and one barren raider start on the main island", () => {
    expect(map.hexes).toHaveLength(125);
    expect(new Set(map.hexes.map((h) => hexKey(h))).size).toBe(125);
    const barren = map.hexes.filter((h) => h.resource === null);
    expect(barren).toHaveLength(1);
    expect(barren[0].raiderStart).toBe(true);
    expect(barren[0].island).toBe("main");
  });
  it("has a main island of 72 hexes with all three levels", () => {
    const main = map.hexes.filter((h) => h.island === "main");
    expect(main).toHaveLength(72);
    expect(new Set(main.map((h) => h.level))).toEqual(new Set([1, 2, 3]));
  });
  it("keeps each bridge spot across exactly one sea hex", () => {
    const land = new Set(map.hexes.map(hexKey));
    expect(map.bridgeSpots.length).toBeGreaterThan(1);
    for (const b of map.bridgeSpots) {
      const between = neighbors(b.from).filter((n) => neighbors(b.to).some((m) => hexKey(m) === hexKey(n)));
      expect(between.some((h) => !land.has(hexKey(h)))).toBe(true);
    }
  });
  it("puts the monster cove on far island A", () => {
    const cove = map.hexes.find((h) => h.q === map.monsterCove.q && h.r === map.monsterCove.r);
    expect(cove?.island).toBe("A");
  });

  describe("number tokens", () => {
    const yielding = map.hexes.filter((h) => h.resource !== null);
    const PIPS: Record<number, number> = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
    const byKey = new Map(map.hexes.map((h) => [hexKey(h), h]));
    const hot = (n: number | null) => n === 6 || n === 8;
    it("gives every yielding hex a number from 2 to 12 except 7, and the raider tile none", () => {
      expect(yielding).toHaveLength(124);
      for (const h of yielding) expect(h.number !== null && h.number >= 2 && h.number <= 12 && h.number !== 7).toBe(true);
      expect(map.hexes.find((h) => h.raiderStart)!.number).toBeNull();
    });
    it("uses the planned token mix", () => {
      const c: Record<number, number> = {};
      for (const h of yielding) c[h.number!] = (c[h.number!] ?? 0) + 1;
      expect(c[2]).toBe(6);
      expect(c[12]).toBe(6);
      for (const n of [3, 4, 5, 6, 8, 9, 10, 11]) expect(c[n]).toBe(14);
    });
    it("never puts two red tokens, or two equal numbers, side by side", () => {
      for (const h of yielding) {
        for (const n of neighbors(h)) {
          const o = byKey.get(hexKey(n));
          if (!o || o.number === null) continue;
          expect(hot(h.number) && hot(o.number)).toBe(false);
          expect(h.number === o.number).toBe(false);
        }
      }
    });
    it("gives every resource nearly the same total chance of being rolled", () => {
      const totals: Record<string, number> = {};
      for (const h of yielding) totals[h.resource!] = (totals[h.resource!] ?? 0) + PIPS[h.number!];
      const v = Object.values(totals);
      expect(v).toHaveLength(6);
      expect(Math.max(...v) - Math.min(...v)).toBeLessThanOrEqual(2);
    });
  });
});
