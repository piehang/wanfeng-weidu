import { SPEAKER_NAME_TO_ID } from '../config/constants';
import type { CharacterId } from '../types/resources';
import type { GameState } from '../types/state';

export interface ParsedDialogueLine {
  speaker: string;
  speakerId?: CharacterId;
  text: string;
  isThought: boolean;
  isNarration: boolean;
}

/**
 * Fallback runtime interpolation in case any template tokens survive Ink evaluation
 */
export function interpolateText(raw: string, state: Pick<GameState, 'YOU_NAME' | 'JY_TA' | 'YOU_TA' | 'skin'>): string {
  let out = raw;
  out = out.replace(/\{YOU_NAME\}/g, state.YOU_NAME || '许念');
  out = out.replace(/\{JY_TA\}/g, state.JY_TA || (state.skin === 'A' ? '他' : '她'));
  out = out.replace(/\{YOU_TA\}/g, state.YOU_TA || state.YOU_NAME || '许念');
  return out;
}

/**
 * Splits "角色名：台词", "（内心独白）", or narration.
 */
export function parseDialogueLine(
  rawLine: string,
  playerName: string,
): ParsedDialogueLine {
  const line = rawLine.trim();

  // Check "角色名：台词" (full-width or half-width colon, speaker <= 8 chars)
  const colonMatch = line.match(/^([^：:（）()]{1,8})[：:](.+)$/);
  if (colonMatch) {
    const rawSpeaker = colonMatch[1].trim();
    const content = colonMatch[2].trim();
    const knownId = SPEAKER_NAME_TO_ID[rawSpeaker];
    const isPlayer = rawSpeaker === playerName || rawSpeaker === '我' || rawSpeaker === '你';
    if (knownId || isPlayer || rawSpeaker === '？？？' || rawSpeaker === '同学' || rawSpeaker === '广播' || rawSpeaker === '店员') {
      return {
        speaker: isPlayer ? playerName : rawSpeaker,
        speakerId: knownId ?? (isPlayer ? 'you' : undefined),
        text: content,
        isThought: false,
        isNarration: false,
      };
    }
  }

  // Check inner thought wrapped in （...） or (...)
  if ((line.startsWith('（') && line.endsWith('）')) || (line.startsWith('(') && line.endsWith(')'))) {
    return {
      speaker: '',
      text: line.slice(1, -1),
      isThought: true,
      isNarration: false,
    };
  }

  return {
    speaker: '',
    text: line,
    isThought: false,
    isNarration: true,
  };
}
