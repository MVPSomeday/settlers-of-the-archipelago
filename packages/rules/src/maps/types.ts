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

export interface MapDef {
  id: string;
  name: string;
  players: { min: number; max: number };
  landHexes: number;
  /** island id -> display name */
  islands: Record<string, string>;
  hexes: MapHex[];
  /** example 1-hex bridge crossings over the sea channel */
  bridgeSpots: { from: { q: number; r: number }; to: { q: number; r: number } }[];
  monsterCove: { q: number; r: number };
  /** river polylines in drawing units, see riversNote */
  rivers: number[][][];
  riversNote: string;
}
