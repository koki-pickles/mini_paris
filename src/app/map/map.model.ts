/** A rectangle on the map, in pixels, read from a Tiled object layer. */
export interface MapZone {
  id: number;
  name: string;
  kind: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties: Record<string, string>;
}

export interface GameMap {
  width: number;
  height: number;
  properties: Record<string, string>;
  streets: MapZone[];
  /** Invisible obstacles: buildings, walls, the Seine. */
  collisions: MapZone[];
  doors: MapZone[];
  shopfronts: MapZone[];
}

/** Minimal subset of the Tiled JSON map format we rely on. */
export interface TiledProperty {
  name: string;
  type?: string;
  value: string | number | boolean;
}

export interface TiledObject {
  id: number;
  name: string;
  type?: string;
  class?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties?: TiledProperty[];
}

export interface TiledLayer {
  name: string;
  type: string;
  objects?: TiledObject[];
}

export interface TiledMap {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  properties?: TiledProperty[];
  layers: TiledLayer[];
}
