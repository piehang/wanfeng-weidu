import * as PIXI from 'pixi.js';
import type { BgId, BgTime } from '../../types/resources';

const BG_FILE_MAP: Record<string, string> = {
  'rooftop:dusk': 'rooftop_dusk.webp',
  'rooftop:noon': 'rooftop_noon.webp',
  'rooftop:default': 'rooftop_dusk.webp',
  'bedroom:morning': 'bedroom_morning.webp',
  'bedroom:night': 'bedroom_night.webp',
  'bedroom:default': 'bedroom_morning.webp',
  'studio_room:morning': 'studio_room_morning.webp',
  'studio_room:cloudy': 'studio_room_cloudy.webp',
  'studio_room:default': 'studio_room_morning.webp',
  'corridor:day': 'corridor_day.webp',
  'corridor:dusk': 'corridor_dusk.webp',
  'corridor:default': 'corridor_day.webp',
  'library:afternoon': 'library_afternoon.webp',
  'library:morning': 'library_morning.webp',
  'library:noon': 'library_noon.webp',
  'library:default': 'library_afternoon.webp',
  'library_seat7:default': 'library_seat7_default.webp',
  'library_seat7:afternoon': 'library_seat7_default.webp',
  'activity_room:night': 'activity_room_night.webp',
  'activity_room:default': 'activity_room_night.webp',
  'konbini:night': 'konbini_night.webp',
  'konbini:default': 'konbini_night.webp',
  'busstop:rain': 'busstop_rain.webp',
  'busstop:default': 'busstop_rain.webp',
  'milktea:afternoon': 'milktea_afternoon.webp',
  'milktea:default': 'milktea_afternoon.webp',
  'stationery:afternoon': 'stationery_afternoon.webp',
  'stationery:day': 'stationery_afternoon.webp',
  'stationery:default': 'stationery_afternoon.webp',
  'canteen_shop:cloudy': 'canteen_shop_cloudy.webp',
  'canteen_shop:day': 'canteen_shop_cloudy.webp',
  'canteen_shop:default': 'canteen_shop_cloudy.webp',
  'auditorium:day': 'auditorium_day.webp',
  'auditorium:default': 'auditorium_day.webp',
  'station:morning': 'station_morning.webp',
  'station:default': 'station_morning.webp',
};

const texCache = new Map<string, PIXI.Texture>();

function createBlackTexture(): PIXI.Texture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#07070c';
  ctx.fillRect(0, 0, 16, 16);
  return PIXI.Texture.from(c);
}

export function getBackgroundTexture(bgId: BgId, time: BgTime): PIXI.Texture {
  if (bgId === 'black') {
    if (!texCache.has('black')) texCache.set('black', createBlackTexture());
    return texCache.get('black')!;
  }

  const key = `${bgId}:${time}`;
  const fileName = BG_FILE_MAP[key] ?? BG_FILE_MAP[`${bgId}:default`] ?? 'rooftop_dusk.webp';
  if (!texCache.has(fileName)) {
    const tex = PIXI.Texture.from(`./assets/bg/${fileName}`);
    texCache.set(fileName, tex);
  }
  return texCache.get(fileName)!;
}

/** Subtle environmental light tint applied to characters so they blend into each scene's lighting */
export function getSceneCharacterTint(bgId: BgId, time: BgTime): number {
  if (bgId === 'busstop' || time === 'rain') return 0xd2def0;
  if (time === 'night' || bgId === 'konbini' || bgId === 'activity_room') return 0xd6d9ee;
  if (time === 'dusk') return 0xffe4d4;
  if (time === 'cloudy') return 0xe6ecf2;
  if (time === 'afternoon' || bgId === 'library' || bgId === 'library_seat7') return 0xfff3e4;
  return 0xffffff;
}
