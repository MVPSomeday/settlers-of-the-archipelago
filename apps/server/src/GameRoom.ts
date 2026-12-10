import { Room, Client } from "@colyseus/core";
import { Schema, MapSchema, type } from "@colyseus/schema";
import {
  LOBBY_MAX_PLAYERS, applySettings, canTakeColor, checkStart, defaultSettings, firstFreeColor,
  validateSettings, type LobbyPlayer, type LobbySettings, type TokenMix,
} from "@archipelago/rules";

export class Player extends Schema {
  @type("string") name = "";
  @type("string") color = "";
  @type("boolean") ready = false;
  @type("boolean") isHost = false;
}

export class GameState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  /** "lobby" until the host starts, then "loading" */
  @type("string") phase = "lobby";
  @type("number") playerSize = 8;
  @type("string") mapId = "";
  @type("string") tokenMix = "flat";
}

function settingsOf(s: GameState): LobbySettings {
  return { playerSize: s.playerSize, mapId: s.mapId, tokenMix: s.tokenMix as TokenMix };
}

function playersOf(s: GameState): LobbyPlayer[] {
  return [...s.players.entries()].map(([id, p]) => ({
    id, name: p.name, color: p.color as LobbyPlayer["color"], ready: p.ready,
  }));
}

/** Pre-game lobby: map, player size, dice mix, colours and the ready check. Game logic goes through @archipelago/rules. */
export class GameRoom extends Room<GameState> {
  maxClients = LOBBY_MAX_PLAYERS;

  onCreate() {
    this.setState(new GameState());
    const d = defaultSettings();
    this.state.playerSize = d.playerSize;
    this.state.mapId = d.mapId;
    this.state.tokenMix = d.tokenMix;
    this.maxClients = d.playerSize;

    this.onMessage("setName", (client, name: string) => {
      const p = this.inLobby(client);
      if (p) p.name = String(name).trim().slice(0, 24) || p.name;
    });

    this.onMessage("setColor", (client, color: string) => {
      const p = this.inLobby(client);
      if (!p) return;
      if (!canTakeColor(playersOf(this.state), client.sessionId, color)) return this.fail(client, "That colour is taken");
      p.color = color;
    });

    this.onMessage("setReady", (client, ready: boolean) => {
      const p = this.inLobby(client);
      if (p) p.ready = Boolean(ready);
    });

    this.onMessage("setSettings", (client, change: Partial<LobbySettings>) => {
      const p = this.inLobby(client);
      if (!p) return;
      if (!p.isHost) return this.fail(client, "Only the host can change settings");
      const next = applySettings(settingsOf(this.state), {
        ...(change.playerSize !== undefined && { playerSize: Number(change.playerSize) }),
        ...(change.mapId !== undefined && { mapId: String(change.mapId) }),
        ...(change.tokenMix !== undefined && { tokenMix: change.tokenMix }),
      });
      const bad = validateSettings(next);
      if (bad) return this.fail(client, bad);
      if (next.playerSize < this.state.players.size)
        return this.fail(client, "More players have joined than that size allows");
      this.state.playerSize = next.playerSize;
      this.state.mapId = next.mapId;
      this.state.tokenMix = next.tokenMix;
      this.maxClients = next.playerSize;
      // changing the game invalidates everyone's ready
      this.state.players.forEach((q) => (q.ready = false));
    });

    this.onMessage("start", (client) => {
      const p = this.inLobby(client);
      if (!p) return;
      if (!p.isHost) return this.fail(client, "Only the host can start the game");
      const check = checkStart(playersOf(this.state), settingsOf(this.state));
      if (!check.ok) return this.fail(client, check.reason);
      this.state.phase = "loading";
      this.lock();
      this.broadcast("gameStarting", settingsOf(this.state));
    });
  }

  onJoin(client: Client) {
    const p = new Player();
    p.name = `Player ${this.state.players.size + 1}`;
    p.color = firstFreeColor(playersOf(this.state));
    p.isHost = this.state.players.size === 0;
    this.state.players.set(client.sessionId, p);
  }

  onLeave(client: Client) {
    const was = this.state.players.get(client.sessionId);
    this.state.players.delete(client.sessionId);
    if (was?.isHost) {
      const next = this.state.players.values().next().value as Player | undefined;
      if (next) next.isHost = true;
    }
  }

  private inLobby(client: Client): Player | undefined {
    const p = this.state.players.get(client.sessionId);
    if (!p || this.state.phase !== "lobby") return undefined;
    return p;
  }

  private fail(client: Client, message: string) {
    client.send("error", message);
  }
}
