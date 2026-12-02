import * as PIXI from 'pixi.js';
import type { CgId } from '../../types/resources';

const cgCache = new Map<CgId, PIXI.Texture>();

export function getCgTexture(id: CgId): PIXI.Texture {
  if (!cgCache.has(id)) {
    cgCache.set(id, PIXI.Texture.from(`./assets/cg/${id}.webp`));
  }
  return cgCache.get(id)!;
}

/**
 * Returns the static URL for each of the 15 stylized Polaroid album photos
 */
export function getPolaroidImageDataUrl(photoId: string): string {
  const padded = photoId.padStart(2, '0');
  return `./assets/polaroid/photo_${padded}.webp`;
}
