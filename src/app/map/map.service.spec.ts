import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import rueCler from '../../../public/maps/rue-cler.json';
import { TiledMap } from './map.model';
import { MapService, RESTAURANT_DOOR, RUE_CLER_MAP_URL } from './map.service';

function tiledFixture(): TiledMap {
  return {
    width: 10,
    height: 5,
    tilewidth: 20,
    tileheight: 20,
    properties: [{ name: 'name', type: 'string', value: 'Test' }],
    layers: [
      {
        name: 'collisions',
        type: 'objectgroup',
        objects: [
          { id: 1, name: 'facade', type: 'building', x: 0, y: 0, width: 200, height: 40, properties: [{ name: 'side', value: 'top' }] },
          { id: 2, name: 'mur', type: 'wall', x: 0, y: 0, width: 5, height: 100 },
          { id: 3, name: 'seine', class: 'seine', x: 0, y: 80, width: 200, height: 20 },
        ],
      },
      {
        name: 'portes',
        type: 'objectgroup',
        objects: [{ id: 4, name: 'porte-restaurant', type: 'door', x: 50, y: 38, width: 20, height: 10 }],
      },
      {
        name: 'commerces',
        type: 'objectgroup',
        objects: [
          { id: 5, name: 'Restaurant', type: 'shopfront', x: 40, y: 20, width: 40, height: 20, properties: [{ name: 'kind', value: 'restaurant' }] },
        ],
      },
    ],
  };
}

describe('MapService', () => {
  let service: MapService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MapService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should load the Rue Cler JSON file and read its zones', async () => {
    const loaded = service.load();
    http.expectOne(RUE_CLER_MAP_URL).flush(tiledFixture());
    const map = await loaded;

    expect(map.width).toBe(200);
    expect(map.height).toBe(100);
    expect(map.collisions.length).toBe(3);
    expect(map.doors.length).toBe(1);
  });

  it('should read the collision zones with their kind, position and size', () => {
    const map = service.parse(tiledFixture());

    expect(map.collisions).toEqual([
      { id: 1, name: 'facade', kind: 'building', x: 0, y: 0, width: 200, height: 40, properties: { side: 'top' } },
      { id: 2, name: 'mur', kind: 'wall', x: 0, y: 0, width: 5, height: 100, properties: {} },
      { id: 3, name: 'seine', kind: 'seine', x: 0, y: 80, width: 200, height: 20, properties: {} },
    ]);
  });

  it('should read the restaurant door zone', () => {
    const map = service.parse(tiledFixture());

    expect(service.findDoor(map, RESTAURANT_DOOR)).toEqual({
      id: 4,
      name: 'porte-restaurant',
      kind: 'door',
      x: 50,
      y: 38,
      width: 20,
      height: 10,
      properties: {},
    });
  });

  it('should read shopfronts and their properties', () => {
    const map = service.parse(tiledFixture());
    expect(map.shopfronts[0].properties['kind']).toBe('restaurant');
  });

  it('should fail when the collision layer is missing', () => {
    const tiled = tiledFixture();
    tiled.layers = tiled.layers.filter((l) => l.name !== 'collisions');
    expect(() => service.parse(tiled)).toThrowError(/collisions/);
  });

  it('should fail when the restaurant door is missing', () => {
    const tiled = tiledFixture();
    tiled.layers.find((l) => l.name === 'portes')!.objects = [];
    expect(() => service.parse(tiled)).toThrowError(/porte-restaurant/);
  });

  describe('the real Rue Cler map', () => {
    const map = () => service.parse(rueCler as TiledMap);

    it('should have building, wall and Seine collision zones', () => {
      const kinds = new Set(map().collisions.map((z) => z.kind));
      expect(kinds).toEqual(new Set(['building', 'wall', 'seine']));
    });

    it('should have a bakery and a single restaurant, on the facade side', () => {
      const shops = map().shopfronts;
      const restaurants = shops.filter((s) => s.properties['kind'] === 'restaurant');
      expect(shops.some((s) => s.properties['kind'] === 'bakery')).toBe(true);
      expect(restaurants.length).toBe(1);
      expect(restaurants[0].properties['side']).toBe('top');
    });

    it('should put the Seine north of Rue Cler, past Rue de Grenelle', () => {
      const m = map();
      const seine = m.collisions.find((z) => z.kind === 'seine')!;
      const grenelle = m.streets.find((s) => s.name === 'Rue de Grenelle')!;
      const motte = m.streets.find((s) => s.name === 'Avenue de La Motte-Picquet')!;
      expect(motte.x).toBeLessThan(grenelle.x);
      expect(seine.x).toBeGreaterThanOrEqual(grenelle.x + grenelle.width);
    });

    it('should put the restaurant door in front of the restaurant, on the walkable sidewalk', () => {
      const m = map();
      const door = service.findDoor(m, RESTAURANT_DOOR);
      const restaurant = m.shopfronts.find((s) => s.properties['kind'] === 'restaurant')!;
      expect(door.x).toBeGreaterThanOrEqual(restaurant.x);
      expect(door.x + door.width).toBeLessThanOrEqual(restaurant.x + restaurant.width);
      const facade = m.collisions.find((z) => z.kind === 'building' && z.x <= door.x && door.x < z.x + z.width)!;
      // The door touches the facade and reaches out onto the sidewalk.
      expect(door.y).toBeLessThan(facade.y + facade.height);
      expect(door.y + door.height).toBeGreaterThan(facade.y + facade.height);
    });

    it('should keep every zone inside the map', () => {
      const m = map();
      for (const z of [...m.collisions, ...m.doors, ...m.shopfronts, ...m.streets]) {
        expect(z.x).toBeGreaterThanOrEqual(0);
        expect(z.y).toBeGreaterThanOrEqual(0);
        expect(z.x + z.width).toBeLessThanOrEqual(m.width);
        expect(z.y + z.height).toBeLessThanOrEqual(m.height);
      }
    });

    it('should credit OpenStreetMap', () => {
      expect(map().properties['source']).toContain('© OpenStreetMap contributors');
    });
  });
});
