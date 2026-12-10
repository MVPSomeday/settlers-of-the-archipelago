/** Core numbers from docs/design-doc.md. Tune in playtests. */
export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 10;
export const WIN_VP = 14;
export const TURN_SECONDS_VISIBLE = 90;
export const TURN_SECONDS_HIDDEN = 30;
export const MAX_PROJECTS_PER_PLAYER = 2;
export const HAND_LIMIT = 9;

export const RESOURCES = ["sheep", "wheat", "clay", "stone", "lumber", "iron"] as const;
export type Resource = (typeof RESOURCES)[number];

export type TerrainLevel = 1 | 2 | 3;
