# Settlers of the Archipelago

A browser-based hex trading and building game for 4 to 10 players, with terrain levels, rivers, bridges, boats, deployable knights, a land raider and a sea monster. Full rules and plans are in [docs/design-doc.md](docs/design-doc.md).

## Layout

- `packages/rules`: shared game rules (pure TypeScript, tested with Vitest)
- `apps/server`: realtime game server (Node.js + Colyseus)
- `apps/client`: browser client (React + Vite; PixiJS board comes later)
- `docs/`: design doc

## Getting started

Needs Node 20 or newer.

```
npm install
npm test
npm run dev:server   # ws://localhost:2567
npm run dev:client   # http://localhost:5173
```

## Status

Scaffold only: shared constants and build table, a lobby room skeleton, and a placeholder page. Next milestone: lobby, generated board, rolling and building.

## Running the lobby locally

```
npm install
npm run build -w @archipelago/rules
npm run dev:server   # ws://localhost:2567
npm run dev:client   # http://localhost:5173 (set VITE_SERVER_URL to point at another server)
```

One player creates a game and shares the room code. The host picks player size (6 to 10), map and dice mix. Everyone picks a colour and presses Ready, then the host starts the game.
