import { useEffect, useState } from "react";
import { Client, Room } from "colyseus.js";
import {
  LOBBY_MAX_PLAYERS, LOBBY_MIN_PLAYERS, MAPS, PLAYER_COLORS, checkStart, mapsForPlayerCount,
  type LobbyPlayer, type LobbySettings, type TokenMix,
} from "@archipelago/rules";

const SERVER_URL =
  (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_SERVER_URL ??
  `ws://${location.hostname}:2567`;

interface SeatState { name: string; color: string; ready: boolean; isHost: boolean }

const colorHex = (id: string) => PLAYER_COLORS.find((c) => c.id === id)?.hex ?? "#999";

export function LobbyApp() {
  const [name, setName] = useState(localStorage.getItem("archipelago.name") ?? "");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function connect(action: () => Promise<Room>) {
    setBusy(true);
    setError("");
    try {
      const r = await action();
      localStorage.setItem("archipelago.name", name);
      if (name.trim()) r.send("setName", name.trim());
      r.onLeave(() => setRoom(null));
      setRoom(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not connect");
    } finally {
      setBusy(false);
    }
  }

  if (room) return <Lobby room={room} onLeave={() => { room.leave(); setRoom(null); }} />;

  const client = new Client(SERVER_URL);
  return (
    <div style={{ maxWidth: 420 }}>
      <label>
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} style={{ display: "block", width: "100%" }} />
      </label>
      <p>
        <button disabled={busy} onClick={() => connect(() => client.create("game"))}>Create game</button>
      </p>
      <p>
        <input placeholder="Room code" value={code} onChange={(e) => setCode(e.target.value.trim())} />{" "}
        <button disabled={busy || !code} onClick={() => connect(() => client.joinById(code))}>Join game</button>
      </p>
      {error && <p style={{ color: "#b00" }}>{error}</p>}
    </div>
  );
}

function Lobby({ room, onLeave }: { room: Room; onLeave: () => void }) {
  const [, tick] = useState(0);
  const [error, setError] = useState("");
  const [started, setStarted] = useState<LobbySettings | null>(null);

  useEffect(() => {
    room.onStateChange(() => tick((n) => n + 1));
    room.onMessage("error", (m: string) => { setError(m); setTimeout(() => setError(""), 4000); });
    room.onMessage("gameStarting", (s: LobbySettings) => setStarted(s));
  }, [room]);

  const state = room.state as {
    players: Map<string, SeatState> & { forEach: (f: (p: SeatState, id: string) => void) => void };
    playerSize: number; mapId: string; tokenMix: string; phase: string;
  };
  const seats: (SeatState & { id: string })[] = [];
  state.players?.forEach((p, id) => seats.push({ ...p, id }));
  const me = seats.find((s) => s.id === room.sessionId);
  const isHost = !!me?.isHost;
  const settings: LobbySettings = { playerSize: state.playerSize, mapId: state.mapId, tokenMix: state.tokenMix as TokenMix };
  const lobbyPlayers: LobbyPlayer[] = seats.map((s) => ({ id: s.id, name: s.name, color: s.color as LobbyPlayer["color"], ready: s.ready }));
  const check = checkStart(lobbyPlayers, settings);
  const taken = new Set(seats.filter((s) => s.id !== room.sessionId).map((s) => s.color));
  const mapOptions = mapsForPlayerCount(settings.playerSize);
  const map = MAPS.find((m) => m.id === settings.mapId);
  const change = (c: Partial<LobbySettings>) => room.send("setSettings", c);

  if (started || state.phase === "loading") {
    return <p>Loading into the game on {map?.name}. The board screen is the next milestone.</p>;
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <h2>Lobby</h2>
      <p>
        Room code: <code style={{ fontSize: 18 }}>{room.roomId}</code> (share it with your friends)
      </p>

      <fieldset disabled={!isHost}>
        <legend>Game settings {isHost ? "" : "(host only)"}</legend>
        <p>
          Players:{" "}
          <select value={settings.playerSize} onChange={(e) => change({ playerSize: Number(e.target.value) })}>
            {Array.from({ length: LOBBY_MAX_PLAYERS - LOBBY_MIN_PLAYERS + 1 }, (_, i) => LOBBY_MIN_PLAYERS + i).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </p>
        <p>
          Map:{" "}
          <select value={settings.mapId} onChange={(e) => change({ mapId: e.target.value })}>
            {mapOptions.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
          </select>
          {map && <small> {map.landHexes} land hexes</small>}
        </p>
        <p>
          Dice numbers:{" "}
          <label><input type="radio" checked={settings.tokenMix === "flat"} onChange={() => change({ tokenMix: "flat" })} /> Flat (original spread)</label>{" "}
          <label><input type="radio" checked={settings.tokenMix === "weighted"} onChange={() => change({ tokenMix: "weighted" })} /> Weighted by roll odds</label>
          {settings.tokenMix === "weighted" && <small> (weighted boards are not generated yet; this game will use the flat map)</small>}
        </p>
      </fieldset>

      <h3>Players ({seats.length} of {settings.playerSize})</h3>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <tbody>
          {seats.map((s) => (
            <tr key={s.id}>
              <td style={{ width: 24 }}><span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 8, background: colorHex(s.color), border: "1px solid #555" }} /></td>
              <td>{s.name}{s.isHost ? " (host)" : ""}{s.id === room.sessionId ? " (you)" : ""}</td>
              <td>{s.ready ? "Ready" : "Not ready"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>
        Your colour:{" "}
        {PLAYER_COLORS.map((c) => (
          <button
            key={c.id}
            title={c.label}
            disabled={taken.has(c.id)}
            onClick={() => room.send("setColor", c.id)}
            style={{ width: 28, height: 28, margin: 2, borderRadius: 14, background: c.hex, opacity: taken.has(c.id) ? 0.25 : 1, border: me?.color === c.id ? "3px solid #000" : "1px solid #555" }}
          />
        ))}
      </p>

      <p>
        <button onClick={() => room.send("setReady", !me?.ready)}>{me?.ready ? "Not ready" : "Ready"}</button>{" "}
        {isHost && <button disabled={!check.ok} onClick={() => room.send("start")}>Start game</button>}{" "}
        <button onClick={onLeave}>Leave</button>
      </p>
      {!check.ok && <p style={{ color: "#555" }}>{check.reason}</p>}
      {error && <p style={{ color: "#b00" }}>{error}</p>}
    </div>
  );
}
