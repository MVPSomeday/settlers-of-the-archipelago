export type Level = 1 | 2 | 3;

export interface MapHex {
  q: number;
  r: number;
  /** 1 lowland, 2 highland, 3 peak */
  level: Level;
  /** island id from MapDef.islands */
  island: string;
  /** null on the raider start tile, which yields nothing */
  resource: "sheep" | "wheat" | "clay" | "stone" | "lumber" | "iron" | null;
  /** dice number 2 to 12 (never 7); null on the raider start tile */
  number: number | null;
  raiderStart: boolean;
}

export interface MapPort {
  /** island whose coast the harbour serves */
  island: string;
  /** coast hex the harbour is attached to */
  land: { q: number; r: number };
  /** sea hex the harbour sits on */
  sea: { q: number; r: number };
  /** which edge of the land hex faces the harbour, 0 to 5 (see tools/map-generator) */
  edge: number;
  /** 2 for a 2:1 resource harbour, 3 for a 3:1 harbour */
  ratio: 2 | 3;
  /** resource traded at 2:1, null for 3:1 harbours */
  resource: "sheep" | "wheat" | "clay" | "stone" | "lumber" | "iron" | null;
}

/** One river border: the edge of hex `a` in direction `dir` (see EDGE_DIRS in the generator) is shared with hex `b`. */
export interface MapRiverEdge {
  a: { q: number; r: number };
  b: { q: number; r: number };
  dir: number;
}

export interface MapRiver {
  /** polyline in drawing units, see riversNote */
  polyline: number[][];
  /** ordered from spring to mouth; consecutive edges share a corner */
  edges: MapRiverEdge[];
}

export interface MapDef {
  id: string;
  /** maps of one design in several sizes share a family, e.g. "map-1" */
  family: string;
  name: string;
  players: { min: number; max: number };
  landHexes: number;
  /** island id -> display name */
  islands: Record<string, string>;
  hexes: MapHex[];
  /** example 1-hex bridge crossings over the sea channel */
  seaBridgeSpots: { from: { q: number; r: number }; to: { q: number; r: number } }[];
  monsterCove: { q: number; r: number };
  /** harbours on sea hexes along the coasts */
  ports: MapPort[];
  /** rivers: each runs along hex borders between two land hexes and ends at the coast */
  rivers: MapRiver[];
  riversNote: string;
}
