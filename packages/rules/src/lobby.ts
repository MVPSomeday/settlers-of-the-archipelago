import { getMap, mapsForPlayerCount } from "./maps/index.js";

/** Smallest and largest player size the lobby offers. Only 6 to 10 player boards exist for now. */
export const LOBBY_MIN_PLAYERS = 6;
export const LOBBY_MAX_PLAYERS = 10;

export const PLAYER_COLORS = [
  { id: "red", label: "Red", hex: "#d64545" },
  { id: "blue", label: "Blue", hex: "#3b6fd4" },
  { id: "green", label: "Green", hex: "#3f9f5a" },
  { id: "orange", label: "Orange", hex: "#e08a2b" },
  { id: "purple", label: "Purple", hex: "#8a55c7" },
  { id: "yellow", label: "Yellow", hex: "#d9bf2e" },
  { id: "teal", label: "Teal", hex: "#2aa5a0" },
  { id: "pink", label: "Pink", hex: "#d96aa7" },
  { id: "brown", label: "Brown", hex: "#8a5a3a" },
  { id: "white", label: "White", hex: "#e8e8e8" },
] as const;

export type ColorId = (typeof PLAYER_COLORS)[number]["id"];

/** "flat" is the original game's spread. "weighted" follows roll odds and is not generated yet. */
export type TokenMix = "flat" | "weighted";

export interface LobbySettings {
  /** how many players the host is waiting for */
  playerSize: number;
  mapId: string;
  tokenMix: TokenMix;
}

export interface LobbyPlayer {
  id: string;
  name: string;
  color: ColorId | "";
  ready: boolean;
}

export function defaultSettings(): LobbySettings {
  return { playerSize: 8, mapId: mapsForPlayerCount(8)[0].id, tokenMix: "flat" };
}

export function isColorId(c: string): c is ColorId {
  return PLAYER_COLORS.some((p) => p.id === c);
}

/** Colours not taken by anyone else. `exceptPlayer` lets a player keep their own. */
export function freeColors(players: readonly LobbyPlayer[], exceptPlayer?: string): ColorId[] {
  const taken = new Set(players.filter((p) => p.id !== exceptPlayer).map((p) => p.color));
  return PLAYER_COLORS.map((c) => c.id).filter((c) => !taken.has(c));
}

export function firstFreeColor(players: readonly LobbyPlayer[]): ColorId {
  const free = freeColors(players);
  if (free.length === 0) throw new Error("no free colours");
  return free[0];
}

export function canTakeColor(players: readonly LobbyPlayer[], playerId: string, color: string): boolean {
  return isColorId(color) && freeColors(players, playerId).includes(color);
}

/** Returns an error message for invalid settings, or null. */
export function validateSettings(s: LobbySettings): string | null {
  if (!Number.isInteger(s.playerSize) || s.playerSize < LOBBY_MIN_PLAYERS || s.playerSize > LOBBY_MAX_PLAYERS)
    return `Player size must be ${LOBBY_MIN_PLAYERS} to ${LOBBY_MAX_PLAYERS}`;
  const map = getMap(s.mapId);
  if (!map) return "Unknown map";
  if (s.playerSize < map.players.min || s.playerSize > map.players.max)
    return `${map.name} is for ${map.players.min} to ${map.players.max} players`;
  if (s.tokenMix !== "flat" && s.tokenMix !== "weighted") return "Unknown dice mix";
  return null;
}

/** Applies a change to the settings and keeps the map valid for the new player size. */
export function applySettings(current: LobbySettings, change: Partial<LobbySettings>): LobbySettings {
  const next = { ...current, ...change };
  if (change.playerSize !== undefined && change.mapId === undefined) {
    const options = mapsForPlayerCount(next.playerSize);
    if (!options.some((m) => m.id === next.mapId) && options.length > 0) next.mapId = options[0].id;
  }
  return next;
}

export type StartCheck = { ok: true } | { ok: false; reason: string };

/** The ready check: everyone present has a colour, is ready, and the table is full. */
export function checkStart(players: readonly LobbyPlayer[], settings: LobbySettings): StartCheck {
  const bad = validateSettings(settings);
  if (bad) return { ok: false, reason: bad };
  if (players.length !== settings.playerSize)
    return { ok: false, reason: `Waiting for players: ${players.length} of ${settings.playerSize} joined` };
  if (players.some((p) => !p.color)) return { ok: false, reason: "Every player needs a colour" };
  const notReady = players.filter((p) => !p.ready);
  if (notReady.length > 0)
    return { ok: false, reason: `Waiting for ${notReady.map((p) => p.name).join(", ")} to be ready` };
  return { ok: true };
}
