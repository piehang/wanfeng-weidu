import type {
  AmbId,
  AnyExp,
  AnyMotion,
  BgId,
  BgmId,
  BgTime,
  CgId,
  CharacterId,
  CharPosition,
  ChatTargetId,
  DiaryTone,
  EndingId,
  FateChoice,
  JiangyuSkin,
  JudgeResult,
  PhotoTarget,
  PlayerGender,
} from './resources';

export interface ActiveCharacterState {
  id: CharacterId;
  pos: CharPosition;
  exp: AnyExp;
  motion: AnyMotion;
}

export interface ChatMessage {
  id: string;
  thread: ChatTargetId;
  from: CharacterId;
  text: string;
  timestamp: string;
  recalled?: boolean;
  recalledGhostText?: string;
  remembered?: boolean;
  isPhoto?: boolean;
  photoLabel?: string;
}

export interface DiaryEntryRecord {
  page: number;
  replyText: string;
  postscriptCrossed?: boolean;
  playerText: string;
  tone: DiaryTone;
  completed: boolean;
}

export interface BacklogEntry {
  speaker: string;
  speakerId?: CharacterId;
  text: string;
  isThought?: boolean;
  judge?: JudgeResult;
  timestamp: number;
}

export interface GameState {
  // Core hidden stats (00_设计圣经.md §6)
  A: number; // 心意 0~100, init 40
  S: number; // 默契 0~100, init 0
  C: number; // 线索数 0~5
  Q: number; // 沉默契合 0~6
  diaryCount: number; // 0~5

  // Identity
  YOU_NAME: string;
  gender: PlayerGender;
  YOU_TA: string;
  skin: JiangyuSkin;
  JY_TA: string;

  // 5 Clues
  clue_konbini: boolean;
  clue_rain: boolean;
  clue_recall: boolean;
  clue_legend: boolean;
  clue_film: boolean;

  // 5 Diaries
  diary1: boolean;
  diary2: boolean;
  diary3: boolean;
  diary4: boolean;
  diary5: boolean;
  diaryTone1: DiaryTone;
  diaryTone2: DiaryTone;
  diaryTone3: DiaryTone;
  diaryTone4: DiaryTone;
  diaryTone5: DiaryTone;

  // Xiaoman side quests
  xm1: boolean;
  xm2: boolean;
  xm3: boolean;
  xmEnd: boolean;

  // Main route flags
  fateChoice: FateChoice;
  truthRoute: boolean;
  ignoredKeyMessage: boolean;
  wentToRooftop: boolean;
  finaleSpokeFirst: boolean;
  finaleHeld: boolean;
  finaleSilent: boolean;
  photoTarget: PhotoTarget;

  // Album & Diary & Chat logs
  album: string[];
  diaryEntries: Record<number, DiaryEntryRecord>;
  chatMessages: ChatMessage[];
  backlog: BacklogEntry[];

  // Scene snapshot (for deterministic save/load)
  currentChapterId: string;
  currentChapterTitle: string;
  currentBg: BgId;
  currentBgTime: BgTime;
  currentBgm: BgmId | null;
  currentBgmLayer: number;
  currentAmb: AmbId | null;
  currentAmbVol: number;
  currentCg: CgId | null;
  activeChars: Record<string, ActiveCharacterState>;

  // Meta flags reflected into Ink
  loop_unlocked: boolean;
  afterBE: boolean;
  playthrough: number;
}

export interface GameSettings {
  bgmVolume: number; // 0~1
  sfxVolume: number; // 0~1
  voiceVolume: number; // 0~1
  voiceMode: 'voicestudio' | 'synth';
  textSpeed: 'slow' | 'normal' | 'fast';
  timingAssist: boolean; // 时机辅助（提前 0.5s 预亮 + 判定窗放宽）
  silenceSpeed: 'normal' | 'slow' | 'off'; // 沉默倒计时倍率
  reducedMotion: boolean;
  quality: 'high' | 'medium' | 'low';
}

export interface GlobalMeta {
  schemaVersion: number;
  unlockedEndings: EndingId[];
  unlockedPhotos: string[];
  playthroughCount: number;
  afterBE: boolean;
  loopUnlocked: boolean;
  readLineHashes: string[];
  settings: GameSettings;
}

export interface SaveSlot {
  slotId: string; // 'auto' | 'slot_1' .. 'slot_6'
  schemaVersion: number;
  savedAt: number;
  chapterTitle: string;
  previewText: string;
  playthrough: number;
  inkStateJson: string;
  gameState: GameState;
}
