import { describe, expect, it } from "vitest";
import { MAPS, getMap, mapsForPlayerCount } from "./index.js";
import { hexKey, neighbors } from "../hex.js";

const EDGE_DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

describe("map registry", () => {
  it("offers Map 1 in a size for every player count from 6 to 10 and nothing outside that", () => {
    for (const n of [6, 7, 8]) expect(mapsForPlayerCount(n).map((m) => m.id)).toEqual(["map-1-6-8"]);
    for (const n of [9, 10]) expect(mapsForPlayerCount(n).map((m) => m.id)).toEqual(["map-1-9-10"]);
    for (const n of [3, 4, 5, 11]) expect(mapsForPlayerCount(n)).toHaveLength(0);
    expect(MAPS.map((m) => m.family)).toEqual(["map-1", "map-1"]);
  });
  it("makes the 9 to 10 player main island about a third larger than the 6 to 8 one", () => {
    const main = (id: string) => getMap(id)!.hexes.filter((h) => h.island === "main").length;
    expect(main("map-1-6-8")).toBeLessThanOrEqual(50);
    expect(main("map-1-9-10")).toBeGreaterThanOrEqual(main("map-1-6-8") * 1.3);
  });
});

describe.each([
  { id: "map-1-6-8", mainMax: 50, mainPorts: 10 },
  { id: "map-1-9-10", mainMax: 80, mainPorts: 14 },
])("$id", ({ id, mainMax, mainPorts }) => {
  const map = getMap(id)!;
  const yielding = map.hexes.filter((h) => h.resource !== null);
  const byKey = new Map(map.hexes.map((h) => [hexKey(h), h]));
  const count = (island: string) => map.hexes.filter((h) => h.island === island).length;

  describe("layout", () => {
    it("has unique land hexes matching landHexes and one barren raider start on the main island", () => {
      expect(map.hexes).toHaveLength(map.landHexes);
      expect(new Set(map.hexes.map((h) => hexKey(h))).size).toBe(map.landHexes);
      const barren = map.hexes.filter((h) => h.resource === null);
      expect(barren).toHaveLength(1);
      expect(barren[0].raiderStart).toBe(true);
      expect(barren[0].island).toBe("main");
    });
    it("has a main island within its size limit and all three levels", () => {
      const main = map.hexes.filter((h) => h.island === "main");
      expect(main.length).toBeLessThanOrEqual(mainMax);
      expect(new Set(main.map((h) => h.level))).toEqual(new Set([1, 2, 3]));
    });
    it("has the planned islands", () => {
      expect(count("A")).toBeGreaterThanOrEqual(12);
      for (const s of ["s1", "s2", "s3", "s4"]) expect(count(s)).toBe(3);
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
      expect(byKey.get(hexKey(map.monsterCove))?.island).toBe("A");
    });
  });

  describe("number tokens", () => {
    const PIPS: Record<number, number> = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
    const hot = (n: number | null) => n === 6 || n === 8;
    it("gives every yielding hex a number from 2 to 12 except 7, and the raider tile none", () => {
      for (const h of yielding) expect(h.number !== null && h.number >= 2 && h.number <= 12 && h.number !== 7).toBe(true);
      expect(map.hexes.find((h) => h.raiderStart)!.number).toBeNull();
    });
    it("follows the original game's flat mix: 2 and 12 about half as common as 3 to 11", () => {
      const c: Record<number, number> = {};
      for (const h of yielding) c[h.number!] = (c[h.number!] ?? 0) + 1;
      expect(Math.abs(c[2] - c[12])).toBeLessThanOrEqual(1);
      const mid = [3, 4, 5, 6, 8, 9, 10, 11].map((n) => c[n]);
      expect(Math.max(...mid) - Math.min(...mid)).toBeLessThanOrEqual(1);
      expect(c[2] * 2).toBeGreaterThanOrEqual(Math.min(...mid) - 2);
      expect(c[2] * 2).toBeLessThanOrEqual(Math.min(...mid) + 2);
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

  describe("harbours", () => {
    const portsOn = (island: string) => map.ports.filter((p) => p.island === island);
    it("has the planned number per island", () => {
      expect(portsOn("main")).toHaveLength(mainPorts);
      expect(portsOn("E")).toHaveLength(8);
      expect(portsOn("A")).toHaveLength(8);
      for (const s of ["s1", "s2", "s3", "s4"]) expect(portsOn(s)).toHaveLength(3);
    });
    it("has 3:1 and 2:1 harbours, three 2:1 harbours for each of the six resources", () => {
      const spec = map.ports.filter((p) => p.ratio === 2);
      const generic = map.ports.filter((p) => p.ratio === 3);
      expect(spec.every((p) => p.resource !== null)).toBe(true);
      expect(generic.every((p) => p.resource === null)).toBe(true);
      const per: Record<string, number> = {};
      for (const p of spec) per[p.resource!] = (per[p.resource!] ?? 0) + 1;
      expect(Object.keys(per)).toHaveLength(6);
      for (const n of Object.values(per)) expect(n).toBe(3);
    });
    it("sits every harbour on its own sea hex touching its island's coast", () => {
      const seen = new Set<string>();
      for (const p of map.ports) {
        const key = hexKey(p.sea);
        expect(byKey.has(key)).toBe(false);
        expect(seen.has(key)).toBe(false);
        seen.add(key);
        const d = EDGE_DIRS[p.edge];
        const land = byKey.get(hexKey(p.land))!;
        expect(land.island).toBe(p.island);
        expect({ q: land.q + d[0], r: land.r + d[1] }).toEqual(p.sea);
      }
    });
    it("keeps harbours off the channel between the main island and the near island", () => {
      for (const p of map.ports) {
        const touching = new Set(neighbors(p.sea).map((n) => byKey.get(hexKey(n))?.island).filter(Boolean));
        expect(touching.size).toBe(1);
      }
    });
  });
});
