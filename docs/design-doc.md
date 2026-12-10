# Settlers of the Archipelago design doc

2026-12-10 · Benjamin

## Overview

Settlers of the Archipelago is an original hex-tile trading and building game for 4 to 10 players, each on their own PC in a web browser. It keeps the familiar core loop (roll dice, collect resources, trade, build toward victory points) and adds height, water, armies and slow construction to make a larger, more tactical map.

Design goals:

- **4 to 10 players** in one game, playable online with no install. Target session length 90 to 150 minutes.
- **Less downtime.** With 10 players, waiting is the biggest risk, so trading, planning and knight moves can happen off-turn (see Turn structure).
- **Original identity.** Our own name, art, card text and rules. No assets or text from the published board game.
- **Win condition (proposed):** first to 14 victory points (to be revisited after playtests).

## Board layout

Maps are selectable in the lobby. Map 1 ships first, and there will be more than one map by playtesting. Map 1 comes in two sizes that the lobby picks from the player count: a compact board for 6 to 8 players and a larger one for 9 to 10 players that gives the main island its extra land back. Drawings and data are in the repository under `docs/maps/map-1`. Smaller maps for 4 and 5 players come later.

| Area | 6 to 8 players | 9 to 10 players | How you reach it | Character |
| --- | --- | --- | --- | --- |
| Main island | 50 hexes | 72 hexes | Starting area | Compact and cramped at the small size. 3 height levels scattered across the island, rivers, the raider start tile |
| Near island and island B | 24 | 24 | Bridge across a 1-hex channel, possible at any point along it | One curved island 2 hexes wide that hugs the east and south-east of the main island, with highland patches |
| Far island A | 17 | 17 | Boat only | Highland patches, the sea monster's cove |
| Small islands (4) | 12 | 12 | Boat only | 3 hexes each, some with highland |
| Total land | 103 hexes | 125 hexes | | |

**Heights.** Terrain levels are scattered across the main island like real terrain: several peak areas, highland ridges and low valleys, not neat rings. Level 1 is lowland, level 2 highland, level 3 peak. The other islands have lowland with some highland patches. Every level can hold any resource.

**Rivers** start on high ground and run along hex edges downhill to the sea, splitting the main island into regions. Rivers are the borders between hexes, and crossing one needs a bridge (see Rivers, bridges and boats).

**Channel.** The near island and island B are one curved island separated from the main island by a single hex of water along its whole length, so a bridge can be built at many points. Boats are only needed for far island A and the small islands.

**Raider start.** One main-island hex has no yield and is where the land raider starts.

**Starting positions.** Each player starts with 2 settlements, 2 roads and 1 settler unit. The settlements go on lowlands or highlands of the main island, each with a road beside it. Peaks and the other islands must be expanded into.

**Number tokens.** Every yielding hex has a dice number from 2 to 12, never 7. The mix follows the original game's flat spread, scaled to each board: for example 5 each of 2 and 12 and 11 or 12 each of 3 to 11 on the 6 to 8 player board (102 tokens). 6 and 8 are printed red. The generator balances every board: no two red tokens touch, no number touches itself, each resource gets nearly the same total chance of being rolled, no corner adds up to more than 12 out of 36, and no corner touches three hexes of one resource.

**Harbours.** Harbours sit on sea hexes along the coast, like in the base game, and each touches two coast corners. A settlement on one of those corners trades at 3:1 (any resource) or 2:1 (one named resource). Every island gets its own: 3 on each small island, 8 each on the near island with island B and on far island A, and 10 on the 6 to 8 player main island (14 on the larger one). That is 38 harbours at the small size and 42 at the large size. 18 are 2:1, three for each of the six resources, and the rest are 3:1. Harbours never sit in the 1-hex channel between the main island and the near island, so bridges stay free.

Boards are generated from a template with shuffled resource tiles, so every game differs while islands, levels and rivers stay in their designed places. Map 1 is the fixed example layout.

## Resources and terrain levels

There are six resources: Sheep, Wheat, Clay, Stone, Lumber and **Iron**. Iron is the new one. Nothing is rare: every resource appears on every terrain level and on every island, in equal shares. Iron is required for knights, bridges, boats and fortresses, so everyone needs it, and the fight is over who holds the hexes that roll it.

| Resource | Terrain | Where it appears | Main uses |
| --- | --- | --- | --- |
| Sheep | Pasture | All levels, all islands | Settlements, knights, action cards |
| Wheat | Fields | All levels, all islands | Settlements, cities, knights, knight upkeep, action cards |
| Clay | Hills | All levels, all islands | Roads, settlements, bridges, fortresses |
| Stone | Mountains | All levels, all islands | Cities, fortresses, action cards |
| Iron (new) | Mine | All levels, all islands | Knights, bridges, boats, fortresses |
| Lumber | Forest | All levels, all islands | Roads, boats, bridges |

Tiles are dealt so each resource appears about equally on each level and island. Dice numbers are spread so no single hex group controls all the Iron.

**How levels change play:**

- **Building uphill.** A road that climbs a level costs 1 extra Clay and takes 1 extra build turn.
- **Better yields up high.** A settlement on level 3 collects 1 extra resource when its hex rolls a 6 or 8.
- **Archer height.** Archers shoot better from higher ground (see Archers). Knights get no height bonus.

## Turn structure and multi-turn building

A turn has four phases. Phases 1 to 3 belong to the active player; trading offers and knight orders can be prepared by everyone at any time to cut waiting.

1. **Roll.** Two dice; every player with a building on a matching hex collects. A 7 triggers the land raider (see below).
2. **Trade.** With other players, the bank (4:1) or harbours (3:1 or 2:1).
3. **Build and act.** Start construction projects, move knights, play up to 3 action cards, launch boats.
4. **Progress.** Every construction project you own advances by 1. Finished ones go live immediately.

**Construction times.** You pay the full cost up front. The piece goes on the board as a scaffold and produces nothing until done. Scaffolds can be raided, so knights matter.

| Build | Cost | Turns to finish | Notes |
| --- | --- | --- | --- |
| Road | 1 Lumber, 1 Clay | 1 | +1 turn and +1 Clay per level climbed |
| Boat | 1 Lumber, 1 Sheep, 1 Iron | 1 | Carries 1 settler and up to 2 military units (knights or archers) |
| Settlement | 1 Lumber, 1 Clay, 1 Sheep, 1 Wheat | 2 | 1 VP |
| Settler | 1 Wheat, 1 Sheep | 1 (proposed) | A unit used to colonize islands. See Settlers |
| Knight | 1 Iron, 1 Wheat, 1 Sheep | 1 | Trained at a city or fortress |
| River bridge | 2 Lumber, 1 Clay, 1 Iron | 2 | Crosses one river border between two land hexes |
| Sea bridge | 2 Lumber, 2 Stone, 1 Iron | 2 | Crosses the 1-hex sea channel to the near island / island B |
| City (upgrade) | 3 Stone, 2 Wheat | 2 | 2 VP, double yield |
| Archer | 1 Sheep, 1 Wheat, 1 Lumber | 1 | Available from the start of the game, needs no city or fortress. See Archers |
| Fortress (upgrade) | 2 Stone, 2 Iron, 2 Clay | 3 | 3 VP (1 more than a city), trains knights, protects 1 chosen hex from the raider |

There is no limit on projects in progress, so you can always spend a large hand before a 7. Build times are what balance this: slow pieces tie up resources for turns before they pay off.

**Out-of-turn trading.** Any player can post a trade offer at any time through an in-game Offer panel, so there is no shouting across voice chat. An offer names what you give, what you want and optionally who may accept. Everyone sees offers in one shared list; the first to accept wins it, and the offerer can cancel until then. Players can trade any resource or action card.

**Auctions.** An offer can instead be posted as an auction. The offerer puts up a resource and others bid with resources of their own. Bids are held in escrow and each bid must beat the current best. An auction runs 1 minute by default and every valid bid adds 10 seconds. The highest bid wins when time runs out, and the offerer may accept a bid sooner. You cannot bid on your own auction, only other players can. The offerer may set a minimum bid and may withdraw before the first bid. An auction with no accepted bid can be cancelled only after 1 minute, so people have time to bid. Auctions and bids can only start after the turn's dice roll, so a 7 can still hit the resources involved.

**Turn timer.** Each turn has 2 minutes. The clock shows 90 seconds. When it runs out, a hidden extra 30 seconds is revealed and counts down in a different colour. If that also runs out, the turn ends automatically and any unfinished build choice is cancelled.

## Knights, the land raider and the sea monster

Knights become physical pieces on the map, the robber becomes a land raider that knights can fight, and a sea monster threatens boats and coasts.

**Knights**

- A knight is a piece placed on a hex (not a card). It defends every building of yours touching that hex.
- Strength 1 each, with no height or fortress bonuses. Max 2 of your knights per hex.
- A knight moves up to 2 hexes per turn along your roads, or 1 hex off-road. Crossing a river needs a bridge; crossing sea needs a boat.
- **Upkeep:** at the start of your turn, pay 1 Wheat per 3 knights or one knight goes home.
- **Combat:** knights never fight other players. A knight can attack the land raider or the sea monster when next to it (see the combat dice below). Rival scaffolds can only be destroyed with the Sabotage action card.
- **Largest army:** the player with the most knights on the board holds a 2 VP bonus card.

**Land raider (replaces the robber)**

- On a 7, the roller moves either the land raider to any land hex or the sea monster to any sea hex (see below). That hex stops producing and the roller steals 1 card from a player there.
- **Knights block it:** the raider cannot enter a hex holding 2 or more knights, and buildings guarded by any knight cannot be stolen from.
- **Fortress:** a fortress protects 1 chosen hex touching it from the raider (the raider cannot be placed there). You may change the chosen hex at the start of your turn.
- Players with more than 9 cards discard half on a 7 (higher than the usual limit because of 6 resources).

**Sea monster (new)**

- Starts in its cove on far island A.
- **Movement:** moves like the raider. On a 7 the roller moves either the raider or the sea monster, and may place the sea monster on any sea hex.
- **Blocking:** every hex adjacent to the sea monster, land hexes included, produces nothing, exactly like the raider's hex. The roller may steal 1 card from a player with a building on a blocked hex.
- **Boats:** a boat that is in the monster's hex is sunk (cargo lost), unless an archer defending it hits. Every archer defending the boat shoots, and the boat sinks only if all of them miss, or if none defend it. Harbours next to it stop trading.
- It can be pushed back to its cove by a Harpoon action card or by knights on a boat that win the combat below.

**Settlers**

- A settler is a unit that costs 1 Wheat and 1 Sheep. Build time is 1 turn (proposed).
- Settlers colonize islands. To build a settlement on an island where you have no settlement yet, a settler must first travel there from one of your existing settlements, by boat or over a sea bridge. Only then can the settlement be built, on the normal 2-turn timer, and the settler is used up.
- All units (settlers, knights and archers) can travel along friendly roads and can be moved between your settlements.

**Archers**

- An archer costs 1 Sheep, 1 Wheat and 1 Lumber and needs no city or fortress, so you can have one early. Build time is 1 turn.
- An archer has a range of 2 hexes on land, but only 1 hex while on water. Archers can be carried on boats. Only archers in range can fire. It defends buildings on every hex, and boats, within 2 hexes of it. When the land raider or sea monster is moved so that it would rob or sink something the archer defends, the archer shoots first.
- The archer rolls one die with advantage (roll twice, keep the higher). A 4 or more is a hit, with a high ground bonus when shooting at a target on lower terrain: an archer on level 2 (midland) hits on 3 or more, and an archer on level 3 (high ground) hits on 2 or more, so only a 1 misses. A fortress counts as +1 to the land height of archers on hexes touching it (up to level 3), so it raises the archer's level for this bonus and gives no extra advantage on the roll. At equal terrain, or from a boat, a hit always needs 4 or more. A hit prevents the following: Against the raider, the roller cannot rob you and must choose another player on that hex; the hex is still blocked. Against the sea monster, your boat is not sunk (one hit is enough, so with several archers it sinks only if all of them miss), but the hexes next to it are still blocked. A roll below the hit number is a miss and the action happens regardless.
- **Risk.** On a miss the archer dies if it stands on lowland, on a boat, on the coast or on a sea bridge. An archer at least 1 hex inland that shot at a target more than 1 hex away survives a miss.
- Archers do not fight in the combat dice below and are not knights. Build time of 1 turn is confirmed.

**Combat dice (Risk-style)**

- The attacker rolls 1 to 3 dice (1 per knight, max 3). The defender rolls 1 or 2. Compare highest to highest, then second to second. The higher die wins that pairing; ties go to the defender. Each lost pairing removes one knight.
- **Knights versus the raider or sea monster:** the monster is sneaky. In round 1 it has advantage (rolls each die twice and keeps the higher). In round 2, and round 3 if the fight is still undecided, the defender has advantage instead.
- A fight lasts at most 3 rounds. If still undecided, the monster stays put.

## Rivers, bridges and boats

Rivers and sea split the map into regions that you open up with bridges and boats.

**Rivers are hex borders.** A river runs along the shared edge between two land hexes, from high ground down to the coast, so it is a wall between neighbouring hexes. Every river edge sits between two land hexes (never on a coastline) and each river ends at the sea, so it always splits the island into banks. Map data stores each river as an ordered list of border edges (hex A, hex B, direction).

- **Roads and buildings.** A road cannot be laid on a river edge. A road can only continue past a river through a bridge on that border.
- **Road connection at a corner.** Two roads that meet at a corner are connected only if they touch a common land hex, or one of them is a bridge. So at a river mouth, roads on opposite banks do not connect until someone bridges. No settlement can be placed on the corner where a river starts (its spring). Roads may use that corner as normal, and the river edge there can still be bridged.
- **Knights and raider.** A knight cannot step between two hexes separated by a river edge unless a bridge stands on that edge. Sea crossings need a boat or a sea bridge.
- **Settlements** can sit on a river bank corner as normal.

**Two kinds of bridge**

- **River bridge** (2 Lumber, 1 Clay, 1 Iron, 2 turns) is built on a river edge and links the two hexes it separates.
- **Sea bridge** (2 Lumber, 2 Stone, 1 Iron) is built across the 1-hex channel to the near island and island B. The channel can be bridged at many points. Build time is 2 turns until you say otherwise.
- **Every bridge counts as a road segment** for the Longest Road bonus, whichever kind it is.

**Longest Road.** The first player with a continuous road of at least 10 segments (bridges included) takes the Longest Road card, worth 2 VP. Another player takes it, and the VP, by building a strictly longer road, for example 11 segments against a holder's 10.

- Anyone may use any bridge for knight movement, but only the owner (or an ally they allow) can extend roads from it.
- The owner earns 1 VP for the first sea bridge.
- Bridges cannot be destroyed by Sabotage.

**Boats** are pieces that start at a coastal settlement or harbour.

- A boat moves up to 3 sea hexes per turn and carries 1 settler (to found a settlement on a new coast) and up to 2 military units (knights or archers).
- A settler that lands builds a settlement there on the normal 2-turn timer.
- Boats are the only way to reach far islands A and B. The sea monster can sink them.

## Action cards

Action cards replace the old development cards. A card costs 1 Stone, 1 Sheep and 1 Wheat, you may play up to 3 per turn, but not on the turn you bought them. Proposed starting deck of 50 cards:

| Card | Copies | Effect |
| --- | --- | --- |
| Rally | 6 | Place 1 free knight at your city or fortress (still pays upkeep) |
| Forced March | 5 | Move all your knights up to 2 extra hexes this turn |
| Master Builders | 5 | Advance one of your projects by 2 turns |
| Harpoon | 3 | Move the sea monster up to 5 sea hexes, or drive it back to its cove |
| Lure the Beast | 3 | Move the sea monster up to 3 sea hexes toward a rival boat or coast |
| Sabotage | 3 | Destroy a rival scaffold (a building under construction). Never bridges, finished pieces or units (knights, archers) |
| Bandit Tip-off | 4 | Move the land raider now, without stealing |
| Monopoly Market | 3 | Name a resource; each player gives you 1 of it |
| Bountiful Harvest | 4 | Take any 2 resources from the bank |
| Surveyor | 4 | Build 2 roads for free, ignoring level costs (still takes build turns) |
| Tidewind | 3 | All your boats move 2 extra hexes this turn |
| Market Manipulation | 3 | Change the number token on a hex you have a building on to any number you choose except 7 (permanent) |
| Landmark | 4 | 1 hidden VP, revealed when you win |

Counts are a first guess and will be tuned in playtests.

## Tech stack and architecture

Recommended: TypeScript everywhere, a React + PixiJS browser client, and a small Node.js server running [Colyseus](https://colyseus.io/framework) for realtime game rooms. The server owns the game state and checks every move, so nobody can cheat by editing the browser.

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | One language for client, server and shared rules; easy for a friend to join |
| Shared rules | `packages/rules`, pure functions | Same code validates moves on the server and previews them in the browser; easy to unit test |
| Realtime server | Node.js + Colyseus | Rooms, lobbies, state sync and reconnects built in; actively maintained ([npm](https://npmjs.com/package/colyseus)) |
| Board rendering | PixiJS (WebGL canvas) | Smooth hex map with 70+ tiles, zoom and pan, layered heights |
| UI around the board | React + Vite | Hands, trade dialogs, chat, lobby |
| Persistence | SQLite to start | Save and resume games across nights; swap to Postgres if needed |
| Hosting | One small cloud VM or container (Fly.io, Render or Railway) | 10 players need very little; about $5 to $15 a month, or free tiers for testing |
| Tests | Vitest | Rules engine tested headless, including bot-vs-bot games |

**How a move flows:** a player clicks in the browser, the client sends an intent (for example "build road on edge 42"), the server runs it through the shared rules, updates the room state, and Colyseus pushes the change to all 10 browsers within about 100 ms.

**Alternative:** [boardgame.io](https://github.com/boardgameio/boardgame.io) is built for turn-based board games but has seen little release activity lately, so Colyseus is the safer long-term pick.

**Proposed repo layout:** a monorepo with `apps/client`, `apps/server`, `packages/rules` and `docs/` (this design doc).

## Open questions for Benjamin

Settled: 4 to 10 players, 14 VP, current build times, Lumber stays as the sixth resource, the roller chooses the raider or sea monster on a 7, combat is only knights against the raider or sea monster, the sea monster sinks boats in its hex, the map shrinks for fewer players, and the 2-minute timer. Still open:

- [ ] **Small islands:** how many and how big at each player count? The proposal above is a starting point to tune in playtests.
- [ ] **Friend access:** invite `evanhinetech` to the repo (needs doing by you, see Next steps).

## Next steps

1. Benjamin answers the remaining questions above.
2. The PC is connected and this design doc is saved in the project folder on Benjamin's computer.
3. The private repo `MVPSomeday/settlers-of-the-archipelago` exists and is empty. Invite `evanhinetech` under Settings > Collaborators on GitHub. Next, scaffold the monorepo (client, server, rules, docs) once Benjamin says go.
4. First playable milestone: a 4 to 10 player lobby, the generated board, rolling, building, out-of-turn trades and the turn timer, before layering in knights and the sea monster.
