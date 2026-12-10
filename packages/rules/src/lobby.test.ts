import { describe, expect, it } from "vitest";
import {
  PLAYER_COLORS, applySettings, canTakeColor, checkStart, defaultSettings, firstFreeColor, freeColors,
  validateSettings, type LobbyPlayer,
} from "./index.js";

const mk = (n: number, ready = true): LobbyPlayer[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, color: PLAYER_COLORS[i].id, ready }));

describe("lobby settings", () => {
  it("defaults to a valid setup with flat dice", () => {
    const s = defaultSettings();
    expect(validateSettings(s)).toBeNull();
    expect(s.tokenMix).toBe("flat");
  });
  it("switches map when the player size moves to the other board", () => {
    const s = applySettings(defaultSettings(), { playerSize: 10 });
    expect(s.mapId).toBe("map-1-9-10");
    expect(applySettings(s, { playerSize: 6 }).mapId).toBe("map-1-6-8");
  });
  it("rejects a map that does not fit the player size and sizes outside 6 to 10", () => {
    expect(validateSettings({ ...defaultSettings(), playerSize: 10, mapId: "map-1-6-8" })).not.toBeNull();
    expect(validateSettings({ ...defaultSettings(), playerSize: 5 })).not.toBeNull();
    expect(validateSettings({ ...defaultSettings(), playerSize: 11 })).not.toBeNull();
    expect(validateSettings({ ...defaultSettings(), mapId: "nope" })).not.toBeNull();
  });
});

describe("colours", () => {
  it("offers 10 colours, one per possible player", () => {
    expect(PLAYER_COLORS).toHaveLength(10);
  });
  it("never hands out a colour that is taken", () => {
    const players = mk(3);
    expect(freeColors(players)).not.toContain("red");
    expect(canTakeColor(players, "p0", "red")).toBe(true);
    expect(canTakeColor(players, "p1", "red")).toBe(false);
    expect(canTakeColor(players, "p1", "not-a-colour")).toBe(false);
    expect(firstFreeColor(players)).toBe(PLAYER_COLORS[3].id);
  });
});

describe("ready check", () => {
  const settings = { ...defaultSettings(), playerSize: 8 };
  it("starts only when the table is full and everyone is ready", () => {
    expect(checkStart(mk(8), settings)).toEqual({ ok: true });
  });
  it("waits for missing players", () => {
    const r = checkStart(mk(7), settings);
    expect(r.ok).toBe(false);
  });
  it("waits for anyone not ready and names them", () => {
    const players = mk(8);
    players[2].ready = false;
    const r = checkStart(players, settings);
    expect(r).toEqual({ ok: false, reason: "Waiting for P2 to be ready" });
  });
  it("needs a colour for everyone", () => {
    const players = mk(8);
    players[0].color = "";
    expect(checkStart(players, settings).ok).toBe(false);
  });
});
