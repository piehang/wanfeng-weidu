import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { canSkipToHiddenEnding, resolveEnding } from '../src/config/ending-resolver';
import { resolveDiaryTone } from '../src/config/constants';
import { evaluateTiming } from '../src/gameplay/timing-judge';
import { parseInkTag } from '../src/script/tag-parser';
import { parseDialogueLine } from '../src/script/dialogue-parser';
import { buildEmotionDirection, sanitizeTextForTts } from '../src/audio/voicestudio-player';

describe('Ending Resolution (00_设计圣经.md §8 v1.1)', () => {
  const base = {
    wentToRooftop: true,
    A: 70,
    S: 55,
    Q: 3,
    diaryCount: 4,
    truthRoute: true,
    finaleSpokeFirst: true,
    finaleSilent: false,
    photoTarget: 'both' as const,
  };

  it('resolves TE when truthRoute + S>=50 + finaleSpokeFirst + both', () => {
    expect(resolveEnding(base)).toBe('TE');
  });

  it('resolves BE with highest priority when !wentToRooftop, A<30, or sunset', () => {
    expect(resolveEnding({ ...base, wentToRooftop: false })).toBe('BE');
    expect(resolveEnding({ ...base, A: 29 })).toBe('BE');
    expect(resolveEnding({ ...base, photoTarget: 'sunset' })).toBe('BE');
  });

  it('resolves HE when finaleSilent + diaryCount===5 + Q>=5 and A>=30', () => {
    expect(
      resolveEnding({
        ...base,
        A: 30,
        finaleSilent: true,
        diaryCount: 5,
        Q: 5,
        photoTarget: null,
      }),
    ).toBe('HE');
    expect(canSkipToHiddenEnding({ finaleSilent: true, A: 30, diaryCount: 5, Q: 5 })).toBe(true);
    // v1.1 closure: A < 30 must NOT skip to HE; BE wins
    expect(canSkipToHiddenEnding({ finaleSilent: true, A: 29, diaryCount: 5, Q: 6 })).toBe(false);
    expect(
      resolveEnding({
        ...base,
        A: 29,
        finaleSilent: true,
        diaryCount: 5,
        Q: 6,
        photoTarget: null,
      }),
    ).toBe('BE');
  });

  it('resolves GE when A>=65 and TE/HE conditions not met', () => {
    expect(resolveEnding({ ...base, truthRoute: false, A: 65, photoTarget: 'jiangyu' })).toBe('GE');
    expect(resolveEnding({ ...base, S: 49, A: 72, photoTarget: 'both' })).toBe('GE');
  });

  it('resolves NE when A in [30, 64] and TE/HE not met', () => {
    expect(resolveEnding({ ...base, truthRoute: false, A: 64, photoTarget: 'jiangyu' })).toBe('NE');
    expect(resolveEnding({ ...base, truthRoute: false, A: 30, photoTarget: 'jiangyu' })).toBe('NE');
  });
});

describe('Diary Tone Tie-Breaker (honest > probe > joke > avoid)', () => {
  it('breaks ties strictly in Canon v1.1 order', () => {
    expect(resolveDiaryTone(['probe', 'honest'])).toBe('honest');
    expect(resolveDiaryTone(['joke', 'probe'])).toBe('probe');
    expect(resolveDiaryTone(['avoid', 'joke'])).toBe('joke');
    expect(resolveDiaryTone(['avoid', 'avoid'])).toBe('avoid');
  });
});

describe('Emotion Timing Judge (±300ms / ±700ms)', () => {
  it('judges perfect, good, wrongType, interrupt, miss accurately', () => {
    expect(evaluateTiming(10.25, 10.0, 'up', 'up').result).toBe('perfect');
    expect(evaluateTiming(9.75, 10.0, 'up', 'up').result).toBe('perfect');
    expect(evaluateTiming(10.55, 10.0, 'up', 'up').result).toBe('good');
    expect(evaluateTiming(10.1, 10.0, 'left', 'up').result).toBe('wrongType');
    expect(evaluateTiming(9.1, 10.0, 'up', 'up').result).toBe('interrupt');
    expect(evaluateTiming(10.8, 10.0, 'up', 'up').result).toBe('miss');
    // Assist mode widens window
    expect(evaluateTiming(10.42, 10.0, 'up', 'up', true).result).toBe('perfect');
  });
});

describe('Ink Tag Parser & Dialogue Parser', () => {
  it('parses standard and v1.1 alias tags', () => {
    expect(parseInkTag('chapter:d1 title:周一 · 转学生的第七个周一')).toEqual({
      type: 'chapter',
      id: 'd1',
      title: '周一 · 转学生的第七个周一',
    });
    expect(parseInkTag('sfx:focus_lock')).toEqual({ type: 'sfx', id: 'viewfinder_focus' });
    expect(parseInkTag('cg:clear')).toEqual({ type: 'cg', id: 'close' });
    expect(parseInkTag('diary:open page:auto_unread')).toEqual({
      type: 'diary_open',
      page: 'auto_unread',
    });
    expect(parseInkTag('anchor:日落 type:tap node:D1-AN2')).toEqual({
      type: 'anchor',
      word: '日落',
      gesture: 'tap',
      node: 'D1-AN2',
    });
    expect(parseInkTag('setup:campus_card')).toEqual({ type: 'setup_campus_card' });
  });

  it('splits speaker dialogue, inner thoughts, and narration', () => {
    expect(parseDialogueLine('江屿：我叫江屿，四班的。', '许念')).toMatchObject({
      speaker: '江屿',
      speakerId: 'jiangyu',
      text: '我叫江屿，四班的。',
      isThought: false,
    });
    expect(parseDialogueLine('（闹钟响了三声。）', '许念')).toMatchObject({
      speaker: '',
      text: '闹钟响了三声。',
      isThought: true,
    });
  });
});

describe('Compiled Ink Story Smoke Test', () => {
  it('loads public/assets/story/main.ink.json and advances cleanly through prologue', () => {
    const jsonPath = path.join(process.cwd(), 'public', 'assets', 'story', 'main.ink.json');
    const json = fs.readFileSync(jsonPath, 'utf-8');
    const story = new Story(json);
    const lines: string[] = [];
    for (let i = 0; i < 15 && story.canContinue; i++) {
      lines.push((story.Continue() ?? '').trim());
    }
    expect(lines.length).toBeGreaterThan(5);
    expect(lines.some((l) => l.includes('换我先开口吧'))).toBe(true);
  });
});

describe('VoiceStudio Natural Pause Formatting', () => {
  it('inserts natural [pause Nms] beats at sentences and hesitations without over-chopping short clauses', () => {
    expect(sanitizeTextForTts('天台的晚风刚好，这一周，请多指教。')).toBe(
      '天台的晚风刚好， [pause 220ms] 这一周，请多指教。',
    );
    expect(sanitizeTextForTts('安静一下。期末考结束了，这五天是高二研学周，不是放假。')).toBe(
      '安静一下。 [pause 360ms] 期末考结束了， [pause 220ms] 这五天是高二研学周，不是放假。',
    );
    expect(sanitizeTextForTts('只是……一直没找到机会先开口。')).toBe(
      '只是， [pause 440ms] 一直没找到机会先开口。',
    );
  });

  it('maps Ink facial expressions to character-specific VoxCPM2 Chinese emotion directions', () => {
    const jyTear = buildEmotionDirection('jiangyu', 'B', 'tear_smile', '这一次……换我先开口吧。');
    expect(jyTear).toContain('哽咽');
    expect(jyTear).toContain('笑意');
    const xmHype = buildEmotionDirection('xiaoman', 'A', 'xm_shock', '不会吧？！');
    expect(xmHype).toContain('惊讶');
  });
});
