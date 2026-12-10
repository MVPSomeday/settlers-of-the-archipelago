import { describe, expect, it } from "vitest";
import { BUILDS, distance, neighbors, roadSpec, RESOURCES } from "./index.js";

describe("hex math", () => {
  it("has 6 neighbours at distance 1", () => {
    const n = neighbors({ q: 0, r: 0 });
    expect(n).toHaveLength(6);
    for (const h of n) expect(distance({ q: 0, r: 0 }, h)).toBe(1);
  });
});

describe("build table", () => {
  it("matches the design doc build times", () => {
    expect(BUILDS.settlement.turns).toBe(2);
    expect(BUILDS.fortress.turns).toBe(3);
    expect(BUILDS.fortress.cost).toEqual({ stone: 2, iron: 2, clay: 2 });
    expect(BUILDS.road.turns).toBe(1);
  });
  it("adds clay and turns for uphill roads", () => {
    expect(roadSpec(1)).toEqual({ cost: { lumber: 1, clay: 2 }, turns: 2 });
  });
  it("uses six resources including iron and lumber", () => {
    expect(RESOURCES).toContain("iron");
    expect(RESOURCES).toContain("lumber");
  });
});

describe("archer", () => {
  it("costs sheep, wheat and lumber", () => {
    expect(BUILDS.archer.cost).toEqual({ lumber: 1, sheep: 1, wheat: 1 });
  });
});

describe("bridge categories", () => {
  it("prices river and sea bridges separately", () => {
    expect(BUILDS.riverBridge.cost).toEqual({ lumber: 2, clay: 1, iron: 1 });
    expect(BUILDS.seaBridge.cost).toEqual({ lumber: 2, stone: 2, iron: 1 });
  });
});
