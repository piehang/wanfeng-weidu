import { createStore } from 'zustand/vanilla';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  ActiveCharacterState,
  BacklogEntry,
  ChatMessage,
  DiaryEntryRecord,
  GameState,
} from '../types/state';
import type { ClueId, DiaryTone } from '../types/resources';
import { clamp } from '../utils/math';

export function createInitialGameState(): GameState {
  return {
    A: 40,
    S: 0,
    C: 0,
    Q: 0,
    diaryCount: 0,

    YOU_NAME: '许念',
    gender: 'x',
    YOU_TA: '',
    skin: 'A',
    JY_TA: '他',

    clue_konbini: false,
    clue_rain: false,
    clue_recall: false,
    clue_legend: false,
    clue_film: false,

    diary1: false,
    diary2: false,
    diary3: false,
    diary4: false,
    diary5: false,
    diaryTone1: '',
    diaryTone2: '',
    diaryTone3: '',
    diaryTone4: '',
    diaryTone5: '',

    xm1: false,
    xm2: false,
    xm3: false,
    xmEnd: false,

    fateChoice: '',
    truthRoute: false,
    ignoredKeyMessage: false,
    wentToRooftop: false,
    finaleSpokeFirst: false,
    finaleHeld: false,
    finaleSilent: false,
    photoTarget: null,

    album: [],
    diaryEntries: {},
    chatMessages: [],
    backlog: [],

    currentChapterId: 'p0',
    currentChapterTitle: '序章 · 第七次快门',
    currentBg: 'black',
    currentBgTime: 'default',
    currentBgm: null,
    currentBgmLayer: 1,
    currentAmb: null,
    currentAmbVol: 0,
    currentCg: null,
    activeChars: {},

    loop_unlocked: false,
    afterBE: false,
    playthrough: 1,
  };
}

export interface GameStoreActions {
  reset: (meta?: { loopUnlocked: boolean; afterBE: boolean; playthrough: number }) => void;
  patch: (partial: Partial<GameState>) => void;
  addA: (delta: number) => void;
  addS: (delta: number) => void;
  addQ: (delta: number) => void;
  unlockClue: (id: ClueId) => boolean;
  unlockPhoto: (id: string) => boolean;
  recordDiary: (page: number, tone: Exclude<DiaryTone, ''>, record: DiaryEntryRecord) => void;
  pushChatMessage: (msg: ChatMessage) => void;
  markChatRecalled: (id: string) => void;
  markChatRemembered: (id: string) => void;
  pushBacklog: (entry: BacklogEntry) => void;
  setActiveChar: (char: ActiveCharacterState) => void;
  removeActiveChar: (id: string) => void;
  replaceAll: (state: GameState) => void;
}

export type GameStore = GameState & GameStoreActions;

function countClues(s: Pick<GameState, ClueId>): number {
  return (
    (s.clue_konbini ? 1 : 0) +
    (s.clue_rain ? 1 : 0) +
    (s.clue_recall ? 1 : 0) +
    (s.clue_legend ? 1 : 0) +
    (s.clue_film ? 1 : 0)
  );
}

export const gameStore = createStore<GameStore>()(
  subscribeWithSelector((set, get) => ({
    ...createInitialGameState(),

    reset(meta) {
      const fresh = createInitialGameState();
      if (meta) {
        fresh.loop_unlocked = meta.loopUnlocked;
        fresh.afterBE = meta.afterBE;
        fresh.playthrough = meta.playthrough;
      }
      set(fresh);
    },

    patch(partial) {
      set((state) => {
        const next = { ...state, ...partial };
        next.A = clamp(next.A, 0, 100);
        next.S = clamp(next.S, 0, 100);
        next.Q = clamp(next.Q, 0, 6);
        next.C = countClues(next);
        return next;
      });
    },

    addA(delta) {
      set((s) => ({ A: clamp(s.A + delta, 0, 100) }));
    },

    addS(delta) {
      set((s) => ({ S: clamp(s.S + delta, 0, 100) }));
    },

    addQ(delta) {
      set((s) => ({ Q: clamp(s.Q + delta, 0, 6) }));
    },

    unlockClue(id) {
      const cur = get();
      if (cur[id]) return false;
      set((s) => {
        const next = { ...s, [id]: true };
        return { [id]: true, C: countClues(next) };
      });
      return true;
    },

    unlockPhoto(id) {
      const padded = id.padStart(2, '0');
      const cur = get();
      if (cur.album.includes(padded)) return false;
      set((s) => ({ album: [...s.album, padded] }));
      return true;
    },

    recordDiary(page, tone, record) {
      set((s) => {
        const diaryKey = `diary${page}` as 'diary1' | 'diary2' | 'diary3' | 'diary4' | 'diary5';
        const toneKey = `diaryTone${page}` as
          | 'diaryTone1'
          | 'diaryTone2'
          | 'diaryTone3'
          | 'diaryTone4'
          | 'diaryTone5';
        const alreadyDone = s[diaryKey];
        const nextCount = alreadyDone ? s.diaryCount : clamp(s.diaryCount + 1, 0, 5);
        return {
          [diaryKey]: true,
          [toneKey]: tone,
          diaryCount: nextCount,
          diaryEntries: { ...s.diaryEntries, [page]: record },
        };
      });
    },

    pushChatMessage(msg) {
      set((s) => ({ chatMessages: [...s.chatMessages, msg] }));
    },

    markChatRecalled(id) {
      set((s) => ({
        chatMessages: s.chatMessages.map((m) => (m.id === id ? { ...m, recalled: true } : m)),
      }));
    },

    markChatRemembered(id) {
      set((s) => ({
        chatMessages: s.chatMessages.map((m) => (m.id === id ? { ...m, remembered: true } : m)),
      }));
    },

    pushBacklog(entry) {
      set((s) => ({
        backlog: [...s.backlog.slice(-299), entry],
      }));
    },

    setActiveChar(char) {
      set((s) => ({
        activeChars: { ...s.activeChars, [char.id]: char },
      }));
    },

    removeActiveChar(id) {
      set((s) => {
        const copy = { ...s.activeChars };
        delete copy[id];
        return { activeChars: copy };
      });
    },

    replaceAll(state) {
      set({ ...state });
    },
  })),
);

export function extractSerializableState(): GameState {
  const s = gameStore.getState();
  return {
    A: s.A,
    S: s.S,
    C: s.C,
    Q: s.Q,
    diaryCount: s.diaryCount,
    YOU_NAME: s.YOU_NAME,
    gender: s.gender,
    YOU_TA: s.YOU_TA,
    skin: s.skin,
    JY_TA: s.JY_TA,
    clue_konbini: s.clue_konbini,
    clue_rain: s.clue_rain,
    clue_recall: s.clue_recall,
    clue_legend: s.clue_legend,
    clue_film: s.clue_film,
    diary1: s.diary1,
    diary2: s.diary2,
    diary3: s.diary3,
    diary4: s.diary4,
    diary5: s.diary5,
    diaryTone1: s.diaryTone1,
    diaryTone2: s.diaryTone2,
    diaryTone3: s.diaryTone3,
    diaryTone4: s.diaryTone4,
    diaryTone5: s.diaryTone5,
    xm1: s.xm1,
    xm2: s.xm2,
    xm3: s.xm3,
    xmEnd: s.xmEnd,
    fateChoice: s.fateChoice,
    truthRoute: s.truthRoute,
    ignoredKeyMessage: s.ignoredKeyMessage,
    wentToRooftop: s.wentToRooftop,
    finaleSpokeFirst: s.finaleSpokeFirst,
    finaleHeld: s.finaleHeld,
    finaleSilent: s.finaleSilent,
    photoTarget: s.photoTarget,
    album: [...s.album],
    diaryEntries: { ...s.diaryEntries },
    chatMessages: [...s.chatMessages],
    backlog: [...s.backlog],
    currentChapterId: s.currentChapterId,
    currentChapterTitle: s.currentChapterTitle,
    currentBg: s.currentBg,
    currentBgTime: s.currentBgTime,
    currentBgm: s.currentBgm,
    currentBgmLayer: s.currentBgmLayer,
    currentAmb: s.currentAmb,
    currentAmbVol: s.currentAmbVol,
    currentCg: s.currentCg,
    activeChars: { ...s.activeChars },
    loop_unlocked: s.loop_unlocked,
    afterBE: s.afterBE,
    playthrough: s.playthrough,
  };
}
