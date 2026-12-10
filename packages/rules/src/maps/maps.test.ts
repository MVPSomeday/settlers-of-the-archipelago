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
});
