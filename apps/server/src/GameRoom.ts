import { Room, Client } from "@colyseus/core";
import { Schema, MapSchema, type } from "@colyseus/schema";
import { MAX_PLAYERS } from "@archipelago/rules";

export class Player extends Schema {
  @type("string") name = "";
}

export class GameState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  @type("string") phase = "lobby";
}

/** Lobby-only skeleton. Game logic goes through @archipelago/rules. */
export class GameRoom extends Room<GameState> {
  maxClients = MAX_PLAYERS;

  onCreate() {
    this.setState(new GameState());
    this.onMessage("setName", (client, name: string) => {
      const p = this.state.players.get(client.sessionId);
      if (p) p.name = String(name).slice(0, 24);
    });
  }

  onJoin(client: Client) {
    const p = new Player();
    p.name = `Player ${this.state.players.size + 1}`;
    this.state.players.set(client.sessionId, p);
  }

  onLeave(client: Client) {
    this.state.players.delete(client.sessionId);
  }
}
