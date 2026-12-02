import type {
  AmbId,
  AnyExp,
  AnyMotion,
  BgId,
  BgmId,
  BgTime,
  BgTrans,
  CgId,
  CharacterId,
  CharPosition,
  ChatTargetId,
  ClueId,
  FxId,
  GestureType,
  SfxId,
} from './resources';

export type InkCommand =
  | { type: 'chapter'; id: string; title: string }
  | { type: 'bg'; id: BgId; time: BgTime; trans: BgTrans }
  | { type: 'bgm'; id: BgmId | 'stop'; layer: number; fade: number }
  | { type: 'amb'; id: AmbId | 'stop'; vol: number; fade: number }
  | { type: 'sfx'; id: SfxId }
  | { type: 'char'; id: CharacterId; pos: CharPosition; enter: 'fade' | 'walk' }
  | { type: 'char_out'; id: CharacterId }
  | { type: 'exp'; id: AnyExp; who?: CharacterId }
  | { type: 'motion'; id: AnyMotion; who?: CharacterId }
  | { type: 'anchor'; word: string; gesture: GestureType; node: string }
  | { type: 'timer'; seconds: number; hesitate: number; node: string }
  | { type: 'phone_open'; app: 'chat' | 'moments' | 'album'; withId?: ChatTargetId }
  | { type: 'phone_close' }
  | { type: 'phone_vibrate'; node: string }
  | { type: 'phone_long_typing'; node: string }
  | { type: 'msg'; from: CharacterId; typing: number; delay: number; thread?: ChatTargetId }
  | { type: 'recall'; seconds: number }
  | { type: 'chips'; options: string[] }
  | { type: 'diary_open'; page: number | 'auto_unread' }
  | { type: 'diary_write'; page: number }
  | { type: 'diary_close' }
  | { type: 'clue'; id: ClueId }
  | { type: 'photo'; id: string }
  | { type: 'fx'; id: FxId }
  | { type: 'cg'; id: CgId | 'close' }
  | { type: 'viewfinder'; scene: 'day2_rooftop' | 'final' }
  | { type: 'wait'; seconds: number }
  | { type: 'setup_campus_card' }
  | { type: 'ending_resolve' }
  | { type: 'unknown'; raw: string };
