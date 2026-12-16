import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GameMap, MapZone, TiledMap, TiledObject, TiledProperty } from './map.model';

export const RUE_CLER_MAP_URL = 'maps/rue-cler.json';
export const RESTAURANT_DOOR = 'porte-restaurant';

export const LAYER = {
  streets: 'rues',
  collisions: 'collisions',
  doors: 'portes',
  shopfronts: 'commerces',
} as const;

@Injectable({ providedIn: 'root' })
export class MapService {
  private readonly http = inject(HttpClient);

  async load(url: string = RUE_CLER_MAP_URL): Promise<GameMap> {
    return this.parse(await firstValueFrom(this.http.get<TiledMap>(url)));
  }

  /** Converts a Tiled JSON map into zones. Collision and door layers are mandatory. */
  parse(tiled: TiledMap): GameMap {
    const map: GameMap = {
      width: tiled.width * tiled.tilewidth,
      height: tiled.height * tiled.tileheight,
      properties: toRecord(tiled.properties),
      streets: this.zones(tiled, LAYER.streets),
      collisions: this.zones(tiled, LAYER.collisions, true),
      doors: this.zones(tiled, LAYER.doors, true),
      shopfronts: this.zones(tiled, LAYER.shopfronts),
    };
    this.findDoor(map, RESTAURANT_DOOR);
    return map;
  }

  /** Returns the door with the given name, or throws if the map doesn't have it. */
  findDoor(map: GameMap, name: string): MapZone {
    const door = map.doors.find((d) => d.name === name);
    if (!door) throw new Error(`Map has no door named "${name}"`);
    return door;
  }

  private zones(tiled: TiledMap, layerName: string, required = false): MapZone[] {
    const layer = tiled.layers.find((l) => l.name === layerName && l.type === 'objectgroup');
    if (!layer) {
      if (required) throw new Error(`Map has no "${layerName}" object layer`);
      return [];
    }
    return (layer.objects ?? []).map(toZone);
  }
}

function toZone(o: TiledObject): MapZone {
  return {
    id: o.id,
    name: o.name,
    kind: o.class ?? o.type ?? '',
    x: o.x,
    y: o.y,
    width: o.width,
    height: o.height,
    properties: toRecord(o.properties),
  };
}

function toRecord(properties: TiledProperty[] = []): Record<string, string> {
  return Object.fromEntries(properties.map((p) => [p.name, String(p.value)]));
}
