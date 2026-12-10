import type { Resource } from "./constants.js";

export type BuildKind =
  | "road" | "boat" | "settlement" | "knight" | "archer" | "settler" | "riverBridge" | "seaBridge" | "city" | "fortress";

export interface BuildSpec {
  cost: Partial<Record<Resource, number>>;
  turns: number;
}

/** Costs and build times from docs/design-doc.md. Roads add +1 turn and +1 clay per level climbed. */
export const BUILDS: Record<BuildKind, BuildSpec> = {
  road: { cost: { lumber: 1, clay: 1 }, turns: 1 },
  boat: { cost: { lumber: 1, sheep: 1, iron: 1 }, turns: 1 },
  settlement: { cost: { lumber: 1, clay: 1, sheep: 1, wheat: 1 }, turns: 2 },
  settler: { cost: { wheat: 1, sheep: 1 }, turns: 1 },
  archer: { cost: { lumber: 1, sheep: 1, wheat: 1 }, turns: 1 },
  knight: { cost: { iron: 1, wheat: 1, sheep: 1 }, turns: 1 },
  /** crosses a river border between two land hexes */
  riverBridge: { cost: { lumber: 2, clay: 1, iron: 1 }, turns: 2 },
  /** crosses the 1-hex sea channel to the near island / island B */
  seaBridge: { cost: { lumber: 2, stone: 2, iron: 1 }, turns: 2 },
  city: { cost: { stone: 3, wheat: 2 }, turns: 2 },
  fortress: { cost: { stone: 2, iron: 2, clay: 2 }, turns: 3 },
};

export function roadSpec(levelsClimbed: number): BuildSpec {
  const base = BUILDS.road;
  return {
    cost: { ...base.cost, clay: (base.cost.clay ?? 0) + levelsClimbed },
    turns: base.turns + levelsClimbed,
  };
}
