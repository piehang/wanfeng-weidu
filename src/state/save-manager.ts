import type { EndingId } from '../types/resources';
import type { GameSettings, GlobalMeta, SaveSlot } from '../types/state';
import { extractSerializableState } from './game-store';

const META_KEY = 'wanfeng_weidu_meta_v1';
const SLOT_PREFIX = 'wanfeng_weidu_save_v1_';
export const MANUAL_SLOT_IDS = ['slot_1', 'slot_2', 'slot_3', 'slot_4', 'slot_5', 'slot_6'] as const;
export const AUTO_SLOT_ID = 'auto';

export function createDefaultSettings(): GameSettings {
  return {
    bgmVolume: 0.78,
    sfxVolume: 0.85,
    voiceVolume: 0.85,
    voiceMode: 'voicestudio',
    textSpeed: 'normal',
    timingAssist: false,
    silenceSpeed: 'normal',
    reducedMotion: false,
    quality: 'high',
  };
}

export function createDefaultMeta(): GlobalMeta {
  return {
    schemaVersion: 1,
    unlockedEndings: [],
    unlockedPhotos: [],
    playthroughCount: 0,
    afterBE: false,
    loopUnlocked: false,
    readLineHashes: [],
    settings: createDefaultSettings(),
  };
}

class SaveManager {
  private meta: GlobalMeta;

  constructor() {
    this.meta = this.loadMeta();
  }

  private loadMeta(): GlobalMeta {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return createDefaultMeta();
      const parsed = JSON.parse(raw) as Partial<GlobalMeta>;
      return {
        ...createDefaultMeta(),
        ...parsed,
        settings: {
          ...createDefaultSettings(),
          ...(parsed.settings ?? {}),
        },
      };
    } catch {
      return createDefaultMeta();
    }
  }

  private persistMeta(): void {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(this.meta));
    } catch (err) {
      console.warn('[SaveManager] Failed to persist meta:', err);
    }
  }

  getMeta(): GlobalMeta {
    return this.meta;
  }

  getSettings(): GameSettings {
    return this.meta.settings;
  }

  updateSettings(partial: Partial<GameSettings>): GameSettings {
    this.meta.settings = { ...this.meta.settings, ...partial };
    this.persistMeta();
    return this.meta.settings;
  }

  unlockPhotoGlobal(photoId: string): void {
    const padded = photoId.padStart(2, '0');
    if (!this.meta.unlockedPhotos.includes(padded)) {
      this.meta.unlockedPhotos.push(padded);
      this.persistMeta();
    }
  }

  recordEnding(ending: EndingId): void {
    if (!this.meta.unlockedEndings.includes(ending)) {
      this.meta.unlockedEndings.push(ending);
    }
    this.meta.playthroughCount += 1;
    this.meta.loopUnlocked = true;
    this.meta.afterBE = ending === 'BE';
    this.persistMeta();
  }

  markLineRead(hash: string): void {
    if (!this.meta.readLineHashes.includes(hash)) {
      this.meta.readLineHashes.push(hash);
      if (this.meta.readLineHashes.length > 5000) {
        this.meta.readLineHashes.shift();
      }
      this.persistMeta();
    }
  }

  isLineRead(hash: string): boolean {
    return this.meta.readLineHashes.includes(hash);
  }

  saveSlot(slotId: string, inkStateJson: string, previewText: string): SaveSlot {
    const gameState = extractSerializableState();
    const slot: SaveSlot = {
      slotId,
      schemaVersion: 1,
      savedAt: Date.now(),
      chapterTitle: gameState.currentChapterTitle || '序章 · 第七次快门',
      previewText: previewText.slice(0, 60),
      playthrough: gameState.playthrough,
      inkStateJson,
      gameState,
    };
    try {
      localStorage.setItem(SLOT_PREFIX + slotId, JSON.stringify(slot));
    } catch (err) {
      console.warn('[SaveManager] Failed to save slot:', slotId, err);
    }
    return slot;
  }

  loadSlot(slotId: string): SaveSlot | null {
    try {
      const raw = localStorage.getItem(SLOT_PREFIX + slotId);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SaveSlot;
      if (!parsed.inkStateJson || !parsed.gameState) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  deleteSlot(slotId: string): void {
    try {
      localStorage.removeItem(SLOT_PREFIX + slotId);
    } catch {
      // ignore
    }
  }

  listAllSlots(): { auto: SaveSlot | null; manual: (SaveSlot | null)[] } {
    return {
      auto: this.loadSlot(AUTO_SLOT_ID),
      manual: MANUAL_SLOT_IDS.map((id) => this.loadSlot(id)),
    };
  }

  hasAnySave(): boolean {
    if (this.loadSlot(AUTO_SLOT_ID)) return true;
    return MANUAL_SLOT_IDS.some((id) => this.loadSlot(id) !== null);
  }

  getLatestSave(): SaveSlot | null {
    const all = [this.loadSlot(AUTO_SLOT_ID), ...MANUAL_SLOT_IDS.map((id) => this.loadSlot(id))].filter(
      (s): s is SaveSlot => s !== null,
    );
    if (all.length === 0) return null;
    all.sort((a, b) => b.savedAt - a.savedAt);
    return all[0];
  }
}

export const saveManager = new SaveManager();
