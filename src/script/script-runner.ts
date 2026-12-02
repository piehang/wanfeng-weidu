import { Story } from 'inkjs';
import { gameStore } from '../state/game-store';
import type { InkCommand } from '../types/ink-commands';
import { parseInkTags } from './tag-parser';
import { interpolateText } from './dialogue-parser';
import type { DiaryTone, FateChoice, JiangyuSkin, PhotoTarget, PlayerGender } from '../types/resources';

export interface InkChoiceItem {
  index: number;
  text: string;
  isLate: boolean;
  isSilence: boolean;
  tags: string[];
}

export interface InkStepResult {
  text: string;
  rawTags: string[];
  commands: InkCommand[];
  canContinue: boolean;
  choices: InkChoiceItem[];
}

const SYNCED_VARS = [
  'A',
  'S',
  'C',
  'Q',
  'diaryCount',
  'YOU_NAME',
  'gender',
  'YOU_TA',
  'skin',
  'JY_TA',
  'clue_konbini',
  'clue_rain',
  'clue_recall',
  'clue_legend',
  'clue_film',
  'diary1',
  'diary2',
  'diary3',
  'diary4',
  'diary5',
  'diaryTone1',
  'diaryTone2',
  'diaryTone3',
  'diaryTone4',
  'diaryTone5',
  'xm1',
  'xm2',
  'xm3',
  'xmEnd',
  'fateChoice',
  'truthRoute',
  'ignoredKeyMessage',
  'wentToRooftop',
  'finaleSpokeFirst',
  'finaleHeld',
  'finaleSilent',
  'photoTarget',
  'loop_unlocked',
  'afterBE',
  'playthrough',
] as const;

export class ScriptRunner {
  private story: Story | null = null;
  private shadowStory: Story | null = null;
  private storyJson: string | null = null;

  async load(url = './assets/story/main.ink.json'): Promise<void> {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch Ink story from ${url}: ${res.status}`);
    }
    this.storyJson = await res.text();
    this.createFreshStory();
  }

  loadFromJsonString(json: string): void {
    this.storyJson = json;
    this.createFreshStory();
  }

  createFreshStory(): void {
    if (!this.storyJson) {
      throw new Error('ScriptRunner: story JSON not loaded yet');
    }
    this.story = new Story(this.storyJson);
    this.pushStoreToInk();
  }

  isLoaded(): boolean {
    return this.story !== null;
  }

  /** Push current gameStore values into Ink variablesState */
  pushStoreToInk(): void {
    if (!this.story) return;
    const s = gameStore.getState();
    const vs = this.story.variablesState;
    for (const key of SYNCED_VARS) {
      if (key in vs) {
        const val = s[key as keyof typeof s];
        vs[key] = val === null ? '' : val;
      }
    }
  }

  /** Pull Ink variablesState back into gameStore */
  pullInkToStore(): void {
    if (!this.story) return;
    const vs = this.story.variablesState;
    const patch: Record<string, unknown> = {};
    for (const key of SYNCED_VARS) {
      if (key in vs) {
        const val = vs[key];
        if (val !== undefined && val !== null) {
          if (key === 'photoTarget') {
            patch[key] = (val === '' ? null : val) as PhotoTarget;
          } else if (key === 'skin') {
            patch[key] = (val === 'B' ? 'B' : 'A') as JiangyuSkin;
          } else if (key === 'gender') {
            patch[key] = (val === 'm' || val === 'f' ? val : 'x') as PlayerGender;
          } else if (key === 'fateChoice') {
            patch[key] = (val === 'same' || val === 'changed' ? val : '') as FateChoice;
          } else if (key.startsWith('diaryTone')) {
            patch[key] = val as DiaryTone;
          } else {
            patch[key] = val;
          }
        }
      }
    }
    gameStore.getState().patch(patch);
  }

  setInkVar(name: string, value: string | number | boolean): void {
    if (!this.story) return;
    try {
      this.story.variablesState[name] = value;
    } catch {
      // ignore if variable not declared
    }
  }

  getInkVar<T = unknown>(name: string): T | undefined {
    if (!this.story) return undefined;
    try {
      return this.story.variablesState[name] as T;
    } catch {
      return undefined;
    }
  }

  canContinue(): boolean {
    return this.story?.canContinue ?? false;
  }

  getChoices(): InkChoiceItem[] {
    if (!this.story) return [];
    const s = gameStore.getState();
    return this.story.currentChoices.map((c) => {
      const tags = c.tags ?? [];
      const rawText = interpolateText(c.text, s);
      const isLate = tags.some((t) => t.trim().toLowerCase() === 'late') || rawText.includes('#late');
      const isSilence =
        tags.some((t) => t.trim().toLowerCase() === 'silence') ||
        rawText.includes('#silence') ||
        rawText.includes('保持沉默') ||
        rawText.includes('（沉默）');
      const cleanText = rawText.replace(/#late\b/g, '').replace(/#silence\b/g, '').trim();
      return {
        index: c.index,
        text: cleanText,
        isLate,
        isSilence,
        tags,
      };
    });
  }

  step(): InkStepResult | null {
    if (!this.story || !this.story.canContinue) return null;
    const rawLine = this.story.Continue() ?? '';
    const rawTags = [...(this.story.currentTags ?? [])];
    this.pullInkToStore();
    const s = gameStore.getState();
    const text = interpolateText(rawLine, s).trim();
    const commands = parseInkTags(rawTags);
    return {
      text,
      rawTags,
      commands,
      canContinue: this.story.canContinue,
      choices: this.getChoices(),
    };
  }

  choose(index: number): void {
    if (!this.story) return;
    this.story.ChooseChoiceIndex(index);
    this.pullInkToStore();
  }

  jumpToKnot(knotName: string): void {
    if (!this.story) return;
    this.story.ChoosePathString(knotName);
  }

  saveStateJson(): string {
    if (!this.story) return '';
    return this.story.state.ToJson();
  }

  loadStateJson(json: string): void {
    if (!this.story) return;
    this.story.state.LoadJson(json);
    this.pullInkToStore();
  }

  /**
   * Side-effect-free lookahead via a shadow Ink Story instance so voice audio
   * for upcoming NPC lines (with their exact active `# exp:` facial expressions)
   * can be prefetched in advance.
   */
  peekUpcomingDialogueEntries(
    maxSteps = 8,
    includeChoiceHeads = true,
  ): Array<{ rawText: string; expByChar: Record<string, string> }> {
    if (!this.story || !this.storyJson) return [];
    try {
      if (!this.shadowStory) {
        this.shadowStory = new Story(this.storyJson);
      }
      const snapshot = this.story.state.ToJson();
      this.shadowStory.state.LoadJson(snapshot);
      const s = gameStore.getState();
      const baseExp: Record<string, string> = {};
      for (const ch of Object.values(s.activeChars)) {
        baseExp[ch.id] = ch.exp;
      }
      const out: Array<{ rawText: string; expByChar: Record<string, string> }> = [];

      const collectLinear = (storyInst: Story, limit: number, expState: Record<string, string>) => {
        let steps = 0;
        let lastSpk = 'jiangyu';
        while (storyInst.canContinue && steps < limit) {
          const rawLine = storyInst.Continue() ?? '';
          const tags = storyInst.currentTags ?? [];
          const cmds = parseInkTags(tags);
          let isPhoneMsg = false;
          for (const cmd of cmds) {
            if (cmd.type === 'msg') {
              isPhoneMsg = true;
            } else if (cmd.type === 'char') {
              expState[cmd.id] =
                cmd.id === 'xiaoman'
                  ? 'xm_grin'
                  : cmd.id === 'zhou'
                    ? 'zh_calm'
                    : cmd.id === 'lin'
                      ? 'lin_calm'
                      : 'calm';
              lastSpk = cmd.id;
            } else if (cmd.type === 'exp') {
              const who =
                cmd.who ??
                (cmd.id.startsWith('xm_')
                  ? 'xiaoman'
                  : cmd.id.startsWith('zh_')
                    ? 'zhou'
                    : cmd.id.startsWith('lin_')
                      ? 'lin'
                      : lastSpk);
              expState[who] = cmd.id;
            }
          }
          const text = interpolateText(rawLine, s).trim();
          if (text && !isPhoneMsg) {
            out.push({ rawText: text, expByChar: { ...expState } });
            steps++;
          }
        }
      };

      const linearExp = { ...baseExp };
      collectLinear(this.shadowStory, maxSteps, linearExp);

      if (includeChoiceHeads && this.shadowStory.currentChoices.length > 0) {
        const choiceSnap = this.shadowStory.state.ToJson();
        const choiceCount = Math.min(this.shadowStory.currentChoices.length, 4);
        for (let i = 0; i < choiceCount; i++) {
          this.shadowStory.state.LoadJson(choiceSnap);
          if (i < this.shadowStory.currentChoices.length) {
            this.shadowStory.ChooseChoiceIndex(i);
            collectLinear(this.shadowStory, 3, { ...linearExp });
          }
        }
      }

      return out;
    } catch {
      return [];
    }
  }
}
