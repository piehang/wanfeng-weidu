import { CHARACTERS, GESTURE_LABELS } from '../../config/constants';
import { classifyDragVector, mapKeyToGesture } from '../../gameplay/gesture-recognizer';
import type { InkChoiceItem } from '../../script/script-runner';
import type { CharacterId, GestureType, JudgeResult } from '../../types/resources';
import { eventBus } from '../../utils/event-bus';

export class TopHud {
  public readonly el: HTMLDivElement;
  private chapterEl: HTMLDivElement;
  private clueBadge: HTMLSpanElement;
  private albumBadge: HTMLSpanElement;

  constructor(callbacks: {
    onPhone: () => void;
    onDiary: () => void;
    onClues: () => void;
    onAlbum: () => void;
    onBacklog: () => void;
    onSaveLoad: () => void;
    onSettings: () => void;
  }) {
    this.el = document.createElement('div');
    this.el.className = 'top-hud hidden';
    this.el.innerHTML = `
      <div class="hud-chapter" id="hud-chapter">序章 · 第七次快门</div>
      <div class="hud-tools">
        <button class="hud-btn" data-act="phone">📱 青柠</button>
        <button class="hud-btn" data-act="diary">📓 日记</button>
        <button class="hud-btn" data-act="clues">📌 线索 <span class="hud-badge" id="hud-clue-cnt">0</span></button>
        <button class="hud-btn" data-act="album">📷 相册 <span class="hud-badge" id="hud-album-cnt">0</span></button>
        <button class="hud-btn" data-act="backlog">回看</button>
        <button class="hud-btn" data-act="save">存/读</button>
        <button class="hud-btn" data-act="settings">设置</button>
      </div>
    `;
    this.chapterEl = this.el.querySelector('#hud-chapter')!;
    this.clueBadge = this.el.querySelector('#hud-clue-cnt')!;
    this.albumBadge = this.el.querySelector('#hud-album-cnt')!;

    this.el.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'phone') callbacks.onPhone();
      else if (act === 'diary') callbacks.onDiary();
      else if (act === 'clues') callbacks.onClues();
      else if (act === 'album') callbacks.onAlbum();
      else if (act === 'backlog') callbacks.onBacklog();
      else if (act === 'save') callbacks.onSaveLoad();
      else if (act === 'settings') callbacks.onSettings();
    });
  }

  setVisible(v: boolean): void {
    this.el.classList.toggle('hidden', !v);
  }

  update(chapterTitle: string, clueCount: number, albumCount: number): void {
    this.chapterEl.textContent = chapterTitle;
    this.clueBadge.textContent = String(clueCount);
    this.albumBadge.textContent = String(albumCount);
  }
}

export class DialogueBox {
  public readonly el: HTMLDivElement;
  private speakerEl: HTMLDivElement;
  private textEl: HTMLDivElement;
  private nextEl: HTMLDivElement;

  private fullText = '';
  private anchorWord: string | null = null;
  private typingTimer: number | null = null;
  private isTyping = false;
  private onCompleteCb: (() => void) | null = null;

  constructor(onAdvance: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'dialogue-wrap hidden';
    this.el.innerHTML = `
      <div class="dialogue-box">
        <div class="dialogue-speaker hidden"></div>
        <div class="dialogue-text"></div>
        <div class="dialogue-next hidden">▼ 点击继续</div>
      </div>
    `;
    this.speakerEl = this.el.querySelector('.dialogue-speaker')!;
    this.textEl = this.el.querySelector('.dialogue-text')!;
    this.nextEl = this.el.querySelector('.dialogue-next')!;

    this.el.querySelector('.dialogue-box')!.addEventListener('click', () => {
      if (this.isTyping) {
        this.finishImmediately();
      } else {
        onAdvance();
      }
    });
  }

  setVisible(v: boolean): void {
    this.el.classList.toggle('hidden', !v);
  }

  showLine(opts: {
    speaker: string;
    speakerId?: CharacterId;
    text: string;
    isThought: boolean;
    isNarration: boolean;
    anchorWord?: string;
    charDelayMs: number;
    onChar?: () => void;
    onAnchorAppear?: () => void;
    onComplete?: () => void;
  }): number {
    this.stopTyping();
    this.setVisible(true);
    this.fullText = opts.text;
    this.anchorWord = opts.anchorWord ?? null;
    this.onCompleteCb = opts.onComplete ?? null;

    if (opts.speaker) {
      this.speakerEl.textContent = opts.speaker;
      const color = opts.speakerId ? CHARACTERS[opts.speakerId]?.color ?? '#6c5b9e' : '#6c5b9e';
      this.speakerEl.style.background = color;
      this.speakerEl.classList.remove('hidden');
    } else {
      this.speakerEl.classList.add('hidden');
    }

    this.textEl.className = 'dialogue-text';
    if (opts.isThought) this.textEl.classList.add('is-thought');
    if (opts.isNarration) this.textEl.classList.add('is-narration');

    this.nextEl.classList.add('hidden');
    this.isTyping = true;

    const anchorIdx = this.anchorWord ? this.fullText.indexOf(this.anchorWord) : -1;
    const anchorAppearDelaySec =
      anchorIdx >= 0 ? ((anchorIdx + Math.floor((this.anchorWord?.length ?? 1) / 2)) * opts.charDelayMs) / 1000 : 0;

    let pos = 0;
    let anchorNotified = false;
    this.textEl.innerHTML = '';

    const tick = () => {
      pos += 1;
      const slice = this.fullText.slice(0, pos);
      this.renderTextSlice(slice);
      if (pos % 2 === 1) opts.onChar?.();

      if (!anchorNotified && anchorIdx >= 0 && pos >= anchorIdx + 1) {
        anchorNotified = true;
        opts.onAnchorAppear?.();
      }

      if (pos >= this.fullText.length) {
        this.isTyping = false;
        this.typingTimer = null;
        this.nextEl.classList.remove('hidden');
        this.onCompleteCb?.();
        return;
      }

      this.typingTimer = window.setTimeout(tick, opts.charDelayMs);
    };

    this.typingTimer = window.setTimeout(tick, Math.min(opts.charDelayMs, 20));
    return anchorAppearDelaySec;
  }

  private renderTextSlice(slice: string): void {
    if (!this.anchorWord) {
      this.textEl.textContent = slice;
      return;
    }
    const idx = slice.indexOf(this.anchorWord);
    if (idx === -1) {
      this.textEl.textContent = slice;
      return;
    }
    const before = slice.slice(0, idx);
    const word = slice.slice(idx, idx + this.anchorWord.length);
    const after = slice.slice(idx + this.anchorWord.length);
    this.textEl.innerHTML = `${this.escapeHtml(before)}<span class="anchor-word">${this.escapeHtml(word)}</span>${this.escapeHtml(after)}`;
  }

  private escapeHtml(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  finishImmediately(): void {
    if (!this.isTyping) return;
    this.stopTyping();
    this.isTyping = false;
    this.renderTextSlice(this.fullText);
    this.nextEl.classList.remove('hidden');
    this.onCompleteCb?.();
  }

  isCurrentlyTyping(): boolean {
    return this.isTyping;
  }

  stopTyping(): void {
    if (this.typingTimer !== null) {
      clearTimeout(this.typingTimer);
      this.typingTimer = null;
    }
  }
}

export class ResponseRing {
  public readonly el: HTMLDivElement;
  private bannerParent: HTMLElement;
  private startX = 0;
  private startY = 0;
  private dragging = false;
  private expected: GestureType | null = null;

  constructor(bannerParent: HTMLElement, onGesture: (g: GestureType) => void) {
    this.bannerParent = bannerParent;
    this.el = document.createElement('div');
    this.el.className = 'response-ring hidden';
    this.el.innerHTML = `
      <span class="ring-dir ring-up" data-g="up">↑ 追问</span>
      <span class="ring-dir ring-down" data-g="down">↓ 倾听</span>
      <span class="ring-dir ring-left" data-g="left">← 玩笑</span>
      <span class="ring-dir ring-right" data-g="right">→ 靠近</span>
      <div class="ring-center" data-g="tap"><span>◎</span><span>共鸣</span></div>
    `;

    this.el.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.startX = e.clientX;
      this.startY = e.clientY;
      this.el.setPointerCapture(e.pointerId);
    });

    this.el.addEventListener('pointerup', (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      const g = classifyDragVector(e.clientX - this.startX, e.clientY - this.startY);
      onGesture(g);
    });

    window.addEventListener('keydown', (e) => {
      if (this.el.classList.contains('hidden')) return;
      if (document.activeElement?.tagName === 'INPUT') return;
      const g = mapKeyToGesture(e.code);
      if (g) {
        e.preventDefault();
        onGesture(g);
      } else if (e.code === 'Space' && this.expected !== null) {
        e.preventDefault();
        onGesture('tap');
      }
    });

    eventBus.on('anchor:armed', ({ gesture }) => {
      this.setArmed(gesture);
    });
    eventBus.on('anchor:cleared', () => {
      this.clearArmed();
    });
    eventBus.on('anchor:judged', ({ result, deltaMs }) => {
      this.showJudgeBanner(result, deltaMs);
      this.clearArmed();
    });
  }

  setVisible(v: boolean): void {
    this.el.classList.toggle('hidden', !v);
  }

  setArmed(expected: GestureType): void {
    this.expected = expected;
    this.setVisible(true);
    this.el.classList.add('is-armed');
    this.el.querySelectorAll<HTMLElement>('[data-g]').forEach((node) => {
      node.classList.toggle('is-expected', node.dataset.g === expected);
    });
  }

  clearArmed(): void {
    this.expected = null;
    this.el.classList.remove('is-armed');
    this.el.querySelectorAll<HTMLElement>('[data-g]').forEach((node) => {
      node.classList.remove('is-expected');
    });
  }

  private showJudgeBanner(result: JudgeResult, deltaMs: number): void {
    const labels: Record<JudgeResult, string> = {
      perfect: '✦ 完美共鸣',
      good: '○ 心意传达',
      wrongType: '× 语气错位',
      interrupt: '× 打断了对方',
      miss: '· 错过了时机',
    };
    const div = document.createElement('div');
    div.className = `judge-banner judge-${result}`;
    const msText = Math.abs(deltaMs) < 3000 ? ` (${deltaMs >= 0 ? '+' : ''}${deltaMs}ms)` : '';
    div.textContent = `${labels[result]}${result === 'perfect' || result === 'good' ? msText : ''}`;
    this.bannerParent.appendChild(div);
    setTimeout(() => div.remove(), 1150);
  }
}

export class ChoicePanel {
  public readonly el: HTMLDivElement;
  private timerBar: HTMLDivElement;
  private timerFill: HTMLDivElement;
  private listEl: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'choice-panel hidden';
    this.el.innerHTML = `
      <div class="choice-timer-bar hidden"><div class="choice-timer-fill"></div></div>
      <div class="choice-list" style="display:flex;flex-direction:column;gap:10px;"></div>
    `;
    this.timerBar = this.el.querySelector('.choice-timer-bar')!;
    this.timerFill = this.el.querySelector('.choice-timer-fill')!;
    this.listEl = this.el.querySelector('.choice-list')!;
  }

  show(choices: InkChoiceItem[], hasTimer: boolean, onSelect: (index: number) => void): void {
    this.listEl.innerHTML = '';
    this.timerBar.classList.toggle('hidden', !hasTimer);
    this.timerFill.style.width = '100%';

    for (const c of choices) {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.index = String(c.index);
      if (c.isLate) {
        btn.classList.add('is-late', 'hidden');
        btn.dataset.late = '1';
      }
      if (c.isSilence) {
        btn.classList.add('is-silence');
      }
      btn.textContent = c.text;
      btn.addEventListener('click', () => {
        this.hide();
        onSelect(c.index);
      });
      this.listEl.appendChild(btn);
    }

    this.el.classList.remove('hidden');
  }

  revealLateChoices(): void {
    this.listEl.querySelectorAll<HTMLButtonElement>('[data-late="1"]').forEach((btn) => {
      btn.classList.remove('hidden');
    });
  }

  updateTimerProgress(progress: number): void {
    this.timerFill.style.width = `${Math.max(0, (1 - progress) * 100)}%`;
  }

  hide(): void {
    this.el.classList.add('hidden');
    this.listEl.innerHTML = '';
  }
}

export class ChapterCard {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'chapter-card hidden';
  }

  async show(title: string, durationMs = 1700): Promise<void> {
    const parts = title.split('·').map((s) => s.trim());
    const day = parts.length > 1 ? parts[0] : '青川高中 · 研学周';
    const main = parts.length > 1 ? parts.slice(1).join(' · ') : title;
    this.el.innerHTML = `
      <div class="chapter-card-day">${day}</div>
      <div class="chapter-card-title">${main}</div>
    `;
    this.el.classList.remove('hidden');
    await new Promise((r) => setTimeout(r, durationMs));
    this.el.classList.add('hidden');
  }
}

export class ToastLayer {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'toast-layer';
    eventBus.on('ui:toast', ({ text }) => this.show(text));
    eventBus.on('clue:unlocked', ({ title }) => this.show(`📌 获得日落碎片：${title}`));
    eventBus.on('photo:unlocked', ({ id, title }) => this.show(`📷 拍立得相册 #${id}《${title}》已收录`));
  }

  show(text: string): void {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = text;
    this.el.appendChild(item);
    setTimeout(() => item.remove(), 3200);
  }
}

export { GESTURE_LABELS };
