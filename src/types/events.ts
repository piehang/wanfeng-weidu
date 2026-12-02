import type {
  EndingId,
  GestureType,
  JudgeResult,
  PhotoTarget,
} from './resources';

export interface EventMap {
  'audio:unlocked': void;
  'audio:voice_rms': { rms: number; speaker: string };
  'anchor:armed': { word: string; gesture: GestureType; node: string; anchorAudioTime: number };
  'anchor:judged': { node: string; result: JudgeResult; deltaMs: number; gesture?: GestureType };
  'anchor:cleared': void;
  'gesture:input': { gesture: GestureType; audioTime: number };
  'timer:tick': { remaining: number; total: number; progress: number };
  'timer:hesitate_show': { node: string };
  'timer:expired': { node: string };
  'phone:toast': { from: string; text: string };
  'clue:unlocked': { id: string; title: string };
  'photo:unlocked': { id: string; title: string };
  'viewfinder:captured': { target: PhotoTarget | 'cloud' };
  'ending:reached': { ending: EndingId };
  'ui:toast': { text: string; tone?: 'info' | 'warm' | 'clue' };
}
