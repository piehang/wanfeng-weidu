import type { EndingId, PhotoTarget } from '../types/resources';

export interface EndingCheckInput {
  wentToRooftop: boolean;
  A: number;
  S: number;
  Q: number;
  diaryCount: number;
  truthRoute: boolean;
  finaleSpokeFirst: boolean;
  finaleSilent: boolean;
  photoTarget: PhotoTarget | string;
}

/**
 * 严格对齐 00_设计圣经.md §8（v1.1 定稿）
 * 优先级：BE > HE > TE > GE > NE
 */
export function resolveEnding(s: EndingCheckInput): EndingId {
  if (!s.wentToRooftop || s.A < 30 || s.photoTarget === 'sunset') return 'BE';
  if (s.finaleSilent && s.diaryCount === 5 && s.Q >= 5) return 'HE';
  if (s.truthRoute && s.S >= 50 && s.finaleSpokeFirst && s.photoTarget === 'both') return 'TE';
  if (s.A >= 65) return 'GE';
  return 'NE';
}

/**
 * D5-K8b 跳过取景直达 HE 的前置条件（v1.1 交叉审核第 1 条闭合）
 */
export function canSkipToHiddenEnding(s: Pick<EndingCheckInput, 'finaleSilent' | 'A' | 'diaryCount' | 'Q'>): boolean {
  return s.finaleSilent && s.A >= 30 && s.diaryCount === 5 && s.Q >= 5;
}
