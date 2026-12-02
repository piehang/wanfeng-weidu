import {
  ALBUM_PHOTOS,
  CHARACTERS,
  DIARY_PAGES,
  resolveDiaryTone,
} from '../../config/constants';
import { audioEngine } from '../../audio/audio-engine';
import { voiceStudioPlayer } from '../../audio/voicestudio-player';
import { gameStore } from '../../state/game-store';
import { getPolaroidImageDataUrl } from '../../stage/art/cg-polaroid-painter';
import type {
  CharacterId,
  ChatTargetId,
  DiaryTone,
  JiangyuSkin,
  PhotoTarget,
  PlayerGender,
} from '../../types/resources';
import { eventBus } from '../../utils/event-bus';

/**
 * P-01 Campus Card Customization Modal (Name 1~6, Gender m/f/x, Jiangyu A/B)
 */
export class CampusCardModal {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(): Promise<{ name: string; gender: PlayerGender; skin: JiangyuSkin }> {
    return new Promise((resolve) => {
      const s = gameStore.getState();
      let selectedGender: PlayerGender = s.gender;
      let selectedSkin: JiangyuSkin = s.skin;

      this.el.innerHTML = `
        <div class="modal-card" style="max-width:600px;background:transparent;border:none;box-shadow:none;padding:0;">
          <div class="campus-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <h3>青川高中 · 高二夏季研学周</h3>
                <div style="font-size:12px;color:#6e6082;">临时身份卡 · 影像记录课题组 · 第 07 小组</div>
              </div>
              <div style="padding:4px 10px;border:1.5px solid #6c5b9e;border-radius:8px;font-size:12px;color:#6c5b9e;font-weight:700;">7月7日—7月11日</div>
            </div>

            <div style="margin-top:12px;font-size:13px;color:#4f4663;">
              班级：高二（3）班　｜　职务：图书委员
            </div>

            <div class="campus-row">
              <label for="cc-name">姓名（1～6 个字）</label>
              <input id="cc-name" class="campus-input" maxlength="6" value="${s.YOU_NAME}" placeholder="输入你的名字（1～6 个字）" />
              <div id="cc-err" class="campus-error"></div>
            </div>

            <div class="campus-row">
              <label>称呼方式（不影响剧情走向）</label>
              <div class="campus-options" id="cc-gender">
                <button type="button" class="campus-pill ${selectedGender === 'm' ? 'active' : ''}" data-v="m">男生（他）</button>
                <button type="button" class="campus-pill ${selectedGender === 'f' ? 'active' : ''}" data-v="f">女生（她）</button>
                <button type="button" class="campus-pill ${selectedGender === 'x' ? 'active' : ''}" data-v="x">不指定（仅用名字）</button>
              </div>
            </div>

            <div class="campus-row">
              <label>研学小组档案照：隔壁四班转学生「江屿」</label>
              <div style="display:flex;gap:14px;align-items:center;">
                <div style="width:92px;height:122px;border-radius:10px;background:linear-gradient(160deg,#d8e4f2,#f7e5d2);border:2px solid #c2b298;overflow:hidden;flex-shrink:0;display:flex;align-items:flex-end;justify-content:center;">
                  <img id="cc-skin-preview" src="./assets/characters/${selectedSkin === 'B' ? 'jiangyu_b.png' : 'jiangyu_a.png'}" style="height:120px;object-fit:contain;" />
                </div>
                <div style="flex:1;">
                  <div class="campus-options" id="cc-skin">
                    <button type="button" class="campus-pill ${selectedSkin === 'A' ? 'active' : ''}" data-v="A">外观 A · 靠窗的少年（他）</button>
                    <button type="button" class="campus-pill ${selectedSkin === 'B' ? 'active' : ''}" data-v="B">外观 B · 靠窗的少女（她）</button>
                  </div>
                  <div style="font-size:12px;color:#6b5f7d;margin-top:8px;line-height:1.5;">
                    印象里，那道靠窗的身影总坐在图书馆 7 号座位，可今天之前，我们从来没正式说过话。
                  </div>
                </div>
              </div>
            </div>

            <div style="margin-top:20px;display:flex;justify-content:flex-end;">
              <button type="button" class="btn btn-primary" id="cc-submit">贴好照片，开始研学周 →</button>
            </div>
          </div>
        </div>
      `;

      const nameInput = this.el.querySelector<HTMLInputElement>('#cc-name')!;
      const errEl = this.el.querySelector<HTMLDivElement>('#cc-err')!;

      this.el.querySelector('#cc-gender')!.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-v]');
        if (!btn) return;
        selectedGender = btn.dataset.v as PlayerGender;
        this.el.querySelectorAll('#cc-gender .campus-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        audioEngine.playSfx('ui_click');
      });

      this.el.querySelector('#cc-skin')!.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-v]');
        if (!btn) return;
        selectedSkin = btn.dataset.v as JiangyuSkin;
        this.el.querySelectorAll('#cc-skin .campus-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const preview = this.el.querySelector<HTMLImageElement>('#cc-skin-preview');
        if (preview) {
          preview.src = `./assets/characters/${selectedSkin === 'B' ? 'jiangyu_b.png' : 'jiangyu_a.png'}`;
        }
        const auditionKey = selectedSkin === 'B' ? 'jiangyu_B' : 'jiangyu_A';
        void voiceStudioPlayer.playAudition(auditionKey).then((ok) => {
          if (!ok) audioEngine.blipVoice('jiangyu', selectedSkin);
        });
      });

      this.el.querySelector('#cc-submit')!.addEventListener('click', () => {
        const name = nameInput.value.trim();
        if (!name) {
          errEl.textContent = '总得在校园卡上写个名字吧，不然门卫大爷不放行。';
          return;
        }
        if (name.length > 6) {
          errEl.textContent = '格子写不下啦，最多填 6 个字。';
          return;
        }
        voiceStudioPlayer.stop();
        audioEngine.playSfx('paper_slide');
        this.el.classList.add('hidden');
        resolve({ name, gender: selectedGender, skin: selectedSkin });
      });

      this.el.classList.remove('hidden');
      nameInput.focus();
    });
  }
}

/**
 * Phone "青柠" Overlay: Chat, Word Chips, Recall Capture (D2-CL3), Long Typing (D4-K6), Moments
 */
export class PhoneOverlay {
  public readonly el: HTMLDivElement;
  private activeThread: ChatTargetId = 'jiangyu';
  private activeTab: 'chat' | 'moments' = 'chat';
  private isStoryControlled = false;
  private typingLabel = '';
  private chipResolver: ((choice: { text: string; index: number }) => void) | null = null;
  private chipOptions: string[] = [];
  private recallCaptureState: {
    ghostText: string;
    remainingMs: number;
    onSuccess: () => void;
    onFail: () => void;
  } | null = null;
  private longTypingState: {
    elapsedSec: number;
    targetSec: number;
    onDone: (action: 'wait' | 'ask' | 'gentle') => void;
  } | null = null;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
    this.el.style.zIndex = '50';
  }

  openFree(): void {
    this.isStoryControlled = false;
    audioEngine.setPhoneFilter(true);
    audioEngine.playSfx('ui_open');
    this.render();
    this.el.classList.remove('hidden');
  }

  openForStory(app: 'chat' | 'moments' | 'album', thread?: ChatTargetId): void {
    this.isStoryControlled = true;
    this.activeTab = app === 'moments' ? 'moments' : 'chat';
    if (thread) this.activeThread = thread;
    audioEngine.setPhoneFilter(true);
    audioEngine.playSfx('ui_open');
    this.render();
    this.el.classList.remove('hidden');
  }

  close(): void {
    this.isStoryControlled = false;
    this.typingLabel = '';
    this.chipOptions = [];
    this.recallCaptureState = null;
    this.longTypingState = null;
    audioEngine.setPhoneFilter(false);
    audioEngine.playSfx('ui_close');
    this.el.classList.add('hidden');
  }

  isOpen(): boolean {
    return !this.el.classList.contains('hidden');
  }

  setTyping(label: string): void {
    this.typingLabel = label;
    if (this.isOpen()) this.render();
  }

  pushMessage(from: CharacterId, text: string, thread?: ChatTargetId): string {
    const t = thread ?? this.activeThread;
    const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    gameStore.getState().pushChatMessage({
      id,
      thread: t,
      from,
      text,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    });
    audioEngine.playSfx(from === 'jiangyu' ? 'msg_jiangyu' : from === 'xiaoman' ? 'msg_xiaoman' : 'msg_send');
    if (this.isOpen()) this.render();
    return id;
  }

  recallMessage(msgId: string, ghostText: string, enableCapture: boolean): Promise<boolean> {
    gameStore.getState().markChatRecalled(msgId);
    audioEngine.playSfx('msg_recall');

    if (!enableCapture) {
      if (this.isOpen()) this.render();
      return Promise.resolve(false);
    }

    // D2-CL3: 3-second window to press & hold "记住"
    return new Promise((resolve) => {
      let resolved = false;
      const done = (caught: boolean) => {
        if (resolved) return;
        resolved = true;
        this.recallCaptureState = null;
        if (caught) {
          gameStore.getState().markChatRemembered(msgId);
          audioEngine.playSfx('clue_get');
        }
        this.render();
        resolve(caught);
      };

      this.recallCaptureState = {
        ghostText,
        remainingMs: 3500,
        onSuccess: () => done(true),
        onFail: () => done(false),
      };
      this.render();

      setTimeout(() => done(false), 3800);
    });
  }

  /** Wait for player to pick a word chip reply */
  askChips(options: string[]): Promise<{ text: string; index: number }> {
    return new Promise((resolve) => {
      this.chipOptions = options;
      this.chipResolver = (res) => {
        this.chipOptions = [];
        this.chipResolver = null;
        this.pushMessage('you', res.text, this.activeThread);
        resolve(res);
      };
      this.render();
    });
  }

  /** D4-K6: 20s long typing wait in late-night chat */
  runLongTypingWait(): Promise<'wait' | 'ask' | 'gentle'> {
    return new Promise((resolve) => {
      let finished = false;
      let timer: number | null = null;
      const finish = (act: 'wait' | 'ask' | 'gentle') => {
        if (finished) return;
        finished = true;
        if (timer !== null) clearInterval(timer);
        this.longTypingState = null;
        if (act === 'ask') this.pushMessage('you', '？', 'jiangyu');
        if (act === 'gentle') this.pushMessage('you', '慢慢打，我等你。', 'jiangyu');
        this.render();
        resolve(act);
      };

      this.longTypingState = {
        elapsedSec: 0,
        targetSec: 12, // responsive 12s real-time pacing representing 25s in-story
        onDone: finish,
      };
      this.render();

      timer = window.setInterval(() => {
        if (!this.longTypingState) return;
        this.longTypingState.elapsedSec += 0.5;
        if (this.longTypingState.elapsedSec >= this.longTypingState.targetSec) {
          finish('wait');
        } else {
          this.render();
        }
      }, 500);
    });
  }

  private render(): void {
    const s = gameStore.getState();
    const threadNames: Record<ChatTargetId, string> = {
      jiangyu: '江屿',
      xiaoman: '陈小满',
      group_study: '研学第 07 小组',
      you: s.YOU_NAME,
      zhou: '老周',
      lin: '林老师',
    };

    const msgs = s.chatMessages.filter((m) => m.thread === this.activeThread);
    const title = this.typingLabel || threadNames[this.activeThread] || '青柠';

    this.el.innerHTML = `
      <div class="phone-shell">
        <div class="phone-topbar">
          <span>🍋 青柠 · ${title}</span>
          ${this.isStoryControlled ? '<span style="font-size:12px;opacity:0.85;">剧情中</span>' : '<button class="btn btn-sm" id="ph-close">收起</button>'}
        </div>
        <div class="phone-tabs">
          <button class="phone-tab ${this.activeTab === 'chat' && this.activeThread === 'jiangyu' ? 'active' : ''}" data-th="jiangyu">江屿</button>
          <button class="phone-tab ${this.activeTab === 'chat' && this.activeThread === 'xiaoman' ? 'active' : ''}" data-th="xiaoman">小满</button>
          <button class="phone-tab ${this.activeTab === 'chat' && this.activeThread === 'group_study' ? 'active' : ''}" data-th="group_study">研学群</button>
          <button class="phone-tab ${this.activeTab === 'moments' ? 'active' : ''}" data-tab="moments">朋友圈</button>
        </div>
        <div class="phone-chat-body" id="ph-body"></div>
        <div class="phone-composer" id="ph-composer"></div>
      </div>
    `;

    const closeBtn = this.el.querySelector('#ph-close');
    closeBtn?.addEventListener('click', () => this.close());

    this.el.querySelectorAll<HTMLButtonElement>('[data-th]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = 'chat';
        this.activeThread = btn.dataset.th as ChatTargetId;
        this.render();
      });
    });
    this.el.querySelector('[data-tab="moments"]')?.addEventListener('click', () => {
      this.activeTab = 'moments';
      this.render();
    });

    const bodyEl = this.el.querySelector('#ph-body')!;
    if (this.activeTab === 'moments') {
      bodyEl.innerHTML = `
        <div style="background:#fff;padding:12px;border-radius:12px;font-size:13px;line-height:1.6;">
          <div style="font-weight:700;color:#d49d1a;">陈小满</div>
          <div>研学周正式启动！！第 07 小组势必拿下全场最佳摄影奖！📷✨</div>
          <div style="font-size:11px;color:#889;margin-top:4px;">周一 08:25</div>
        </div>
        <div style="background:#fff;padding:12px;border-radius:12px;font-size:13px;line-height:1.6;">
          <div style="font-weight:700;color:#6c5b9e;">江屿</div>
          <div>海风很大。</div>
          <div style="font-size:11px;color:#889;margin-top:4px;">${s.loop_unlocked ? '（仅自己可见 · 草稿：第七次了）' : '三天前'}</div>
        </div>
      `;
    } else {
      if (msgs.length === 0) {
        bodyEl.innerHTML = `<div style="text-align:center;color:#7a8a7e;font-size:13px;margin-top:24px;">暂无消息记录</div>`;
      } else {
        for (const m of msgs) {
          const div = document.createElement('div');
          if (m.recalled && !m.remembered) {
            div.className = 'chat-bubble is-recalled';
            div.textContent = `${CHARACTERS[m.from]?.name ?? '对方'} 撤回了一条消息`;
          } else {
            div.className = `chat-bubble ${m.from === 'you' ? 'from-you' : 'from-other'}`;
            div.innerHTML = `${m.from !== 'you' && this.activeThread === 'group_study' ? `<div style="font-size:11px;font-weight:700;color:${CHARACTERS[m.from]?.color};margin-bottom:2px;">${CHARACTERS[m.from]?.name}</div>` : ''}${m.text}${m.remembered ? '<div style="font-size:11px;color:#c95d4c;margin-top:3px;">[已记住撤回残影]</div>' : ''}`;
          }
          bodyEl.appendChild(div);
        }
      }

      if (this.recallCaptureState) {
        const box = document.createElement('div');
        box.className = 'recall-capture-box';
        box.innerHTML = `
          <div style="font-size:12px;opacity:0.85;">对方正在撤回……残影闪烁！</div>
          <div style="font-family:var(--font-serif);font-size:16px;margin:6px 0;">「${this.recallCaptureState.ghostText}」</div>
          <button class="recall-hold-btn" id="ph-hold-btn">
            <div class="recall-hold-progress" id="ph-hold-bar"></div>
            <span style="position:relative;z-index:2;">长按记住这句话</span>
          </button>
        `;
        bodyEl.appendChild(box);

        const holdBtn = box.querySelector<HTMLButtonElement>('#ph-hold-btn')!;
        const bar = box.querySelector<HTMLDivElement>('#ph-hold-bar')!;
        let holdInterval: number | null = null;
        let heldMs = 0;

        const startHold = () => {
          if (holdInterval !== null) return;
          holdInterval = window.setInterval(() => {
            heldMs += 50;
            bar.style.width = `${Math.min(100, (heldMs / 900) * 100)}%`;
            if (heldMs >= 900) {
              clearInterval(holdInterval!);
              holdInterval = null;
              this.recallCaptureState?.onSuccess();
            }
          }, 50);
        };
        const stopHold = () => {
          if (holdInterval !== null) {
            clearInterval(holdInterval);
            holdInterval = null;
          }
        };
        holdBtn.addEventListener('pointerdown', startHold);
        holdBtn.addEventListener('pointerup', stopHold);
        holdBtn.addEventListener('pointerleave', stopHold);
      }

      if (this.longTypingState) {
        const st = this.longTypingState;
        const pct = Math.min(100, Math.round((st.elapsedSec / st.targetSec) * 100));
        const box = document.createElement('div');
        box.className = 'recall-capture-box';
        box.innerHTML = `
          <div style="font-size:13px;">江屿正在输入……（反复输入又删除中 ${pct}%）</div>
          <div style="font-size:12px;opacity:0.8;margin:4px 0 8px;">什么都不发、安静等对方说完，还是主动开口？</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <button class="btn btn-sm" id="lt-ask">发「？」</button>
            <button class="btn btn-sm btn-primary" id="lt-gentle">发「慢慢打，我等你。」</button>
          </div>
        `;
        bodyEl.appendChild(box);
        box.querySelector('#lt-ask')!.addEventListener('click', () => st.onDone('ask'));
        box.querySelector('#lt-gentle')!.addEventListener('click', () => st.onDone('gentle'));
      }

      bodyEl.scrollTop = bodyEl.scrollHeight;
    }

    const compEl = this.el.querySelector('#ph-composer')!;
    if (this.chipOptions.length > 0 && this.chipResolver) {
      compEl.innerHTML = `<div style="font-size:12px;color:#5c6e60;">点击词块发送回复：</div><div class="chip-row" id="ph-chips"></div>`;
      const row = compEl.querySelector('#ph-chips')!;
      this.chipOptions.forEach((opt, idx) => {
        const b = document.createElement('button');
        b.className = 'chip-btn';
        b.textContent = opt;
        b.addEventListener('click', () => {
          this.chipResolver?.({ text: opt, index: idx });
        });
        row.appendChild(b);
      });
    } else {
      compEl.innerHTML = `<div style="font-size:12px;color:#8a968c;text-align:center;">${this.typingLabel ? '对方正在输入…' : '青柠校园即时通讯'}</div>`;
    }
  }
}

/**
 * Class Phone Vibrate Banner (D2-PH0 / D4-PH0)
 */
export class PhoneVibrateBanner {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'vibrate-banner hidden';
  }

  ask(prompt: string, leftLabel: string, rightLabel: string): Promise<'left' | 'right'> {
    return new Promise((resolve) => {
      audioEngine.playSfx('phone_vibrate');
      this.el.innerHTML = `
        <span>📱 ${prompt}</span>
        <button class="btn btn-sm btn-primary" id="vb-l">${leftLabel}</button>
        <button class="btn btn-sm" id="vb-r">${rightLabel}</button>
      `;
      this.el.classList.remove('hidden');
      const done = (v: 'left' | 'right') => {
        this.el.classList.add('hidden');
        resolve(v);
      };
      this.el.querySelector('#vb-l')!.addEventListener('click', () => done('left'));
      this.el.querySelector('#vb-r')!.addEventListener('click', () => done('right'));
    });
  }
}

/**
 * Exchange Diary Overlay (3D spread, D1-CL1 tucked photo drag/pull, tone chips, 8th-loop drafts)
 */
export class DiaryOverlay {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(
    pageNum: number,
    mode: 'read' | 'write',
  ): Promise<{ tone: Exclude<DiaryTone, ''>; pulledPhoto: boolean } | void> {
    const cfg = DIARY_PAGES[pageNum] ?? DIARY_PAGES[1];
    const s = gameStore.getState();

    audioEngine.playSfx('page_flip');

    return new Promise((resolve) => {
      const selected: (Exclude<DiaryTone, ''> | null)[] = cfg.slots.map(() => null);
      const selectedTexts: string[] = cfg.slots.map(() => '');
      let pulledPhoto = s.clue_konbini;

      const render = () => {
        const showCrossedPostscript = pageNum === 2 && !s.diary2 && mode === 'read';
        const existingRecord = s.diaryEntries[pageNum];

        this.el.innerHTML = `
          <div class="diary-book">
            <div class="diary-page diary-page-left">
              <div class="diary-date">${cfg.dateLabel} · 交换日记 第 ${pageNum} 页</div>
              <div class="diary-hand">${cfg.replyFromJiangyu}</div>
              ${
                cfg.replyPostscript
                  ? `<div class="diary-hand" style="margin-top:12px;">${
                      showCrossedPostscript
                        ? `<span class="diary-crossed">${cfg.replyPostscript}</span>（被黑笔重重涂掉了）`
                        : `<span style="color:#6c5b9e;font-weight:700;">${cfg.replyPostscript}</span>`
                    }</div>`
                  : ''
              }
              ${
                s.loop_unlocked && cfg.loop8ScratchNote
                  ? `<div style="margin-top:16px;padding:10px;border-radius:8px;background:rgba(108,91,158,0.12);font-size:13px;color:#5a4987;">✦ 第八周目透纸笔迹：${cfg.loop8ScratchNote}</div>`
                  : ''
              }
              ${
                cfg.hasTuckedPhoto
                  ? `<div class="diary-tucked-photo" id="diary-pull-photo">
                      <img src="${getPolaroidImageDataUrl('02')}" style="width:54px;height:54px;border-radius:4px;" />
                      <div>
                        <div style="font-weight:700;font-size:14px;">${pulledPhoto ? '✓ 已抽出夹页照片（线索 1：周三的便利店）' : '书页间夹着一张拍立得照片……'}</div>
                        <div style="font-size:12px;color:#7a654e;">${pulledPhoto ? '右下角印着尚未到来的周三日期' : '点击抽出查看'}</div>
                      </div>
                    </div>`
                  : ''
              }
            </div>

            <div class="diary-page">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <div class="diary-date" style="margin:0;">我的回信</div>
                ${mode === 'read' ? '<button class="btn btn-sm" id="diary-close-btn">合上日记</button>' : ''}
              </div>
              ${
                mode === 'write'
                  ? `
                    <div class="diary-hand" style="margin-bottom:10px;">${cfg.promptPrefix}</div>
                    <div id="diary-slots"></div>
                    <div style="margin-top:16px;display:flex;justify-content:flex-end;">
                      <button class="btn btn-primary" id="diary-submit-btn">写完并夹回 7 号座位抽屉</button>
                    </div>
                  `
                  : `
                    <div class="diary-hand">${existingRecord?.playerText || '（这一页还没有写下回信。）'}</div>
                  `
              }
            </div>
          </div>
        `;

        const pullEl = this.el.querySelector('#diary-pull-photo');
        pullEl?.addEventListener('click', () => {
          if (!pulledPhoto) {
            pulledPhoto = true;
            audioEngine.playSfx('paper_slide');
            if (gameStore.getState().unlockClue('clue_konbini')) {
              eventBus.emit('clue:unlocked', { id: 'clue_konbini', title: '周三的便利店' });
            }
            if (gameStore.getState().unlockPhoto('02')) {
              eventBus.emit('photo:unlocked', { id: '02', title: ALBUM_PHOTOS[1].title });
            }
            render();
          }
        });

        this.el.querySelector('#diary-close-btn')?.addEventListener('click', () => {
          audioEngine.playSfx('page_flip');
          this.el.classList.add('hidden');
          resolve();
        });

        if (mode === 'write') {
          const slotsHost = this.el.querySelector('#diary-slots')!;
          cfg.slots.forEach((slot, sIdx) => {
            const grp = document.createElement('div');
            grp.className = 'diary-slot-group';
            grp.innerHTML = `<div style="font-size:12px;color:#7a654e;margin-bottom:4px;">${slot.label}：</div>`;
            slot.chips.forEach((chip) => {
              const btn = document.createElement('button');
              btn.className = `diary-chip ${selectedTexts[sIdx] === chip.text ? 'selected' : ''}`;
              btn.textContent = chip.text;
              btn.addEventListener('click', () => {
                selected[sIdx] = chip.tone;
                selectedTexts[sIdx] = chip.text;
                audioEngine.playSfx('diary_chip_snap');
                render();
              });
              grp.appendChild(btn);
            });
            slotsHost.appendChild(grp);
          });

          this.el.querySelector('#diary-submit-btn')!.addEventListener('click', () => {
            const filledTones = selected.map((t, i) => t ?? cfg.slots[i].chips[0].tone);
            const filledText = selectedTexts
              .map((tx, i) => tx || cfg.slots[i].chips[0].text)
              .join('\n');
            const finalTone = resolveDiaryTone(filledTones);

            gameStore.getState().recordDiary(pageNum, finalTone, {
              page: pageNum,
              replyText: cfg.replyFromJiangyu,
              playerText: filledText,
              tone: finalTone,
              completed: true,
            });
            audioEngine.playSfx('pen_write');
            this.el.classList.add('hidden');
            resolve({ tone: finalTone, pulledPhoto });
          });
        }
      };

      render();
      this.el.classList.remove('hidden');
    });
  }
}

/**
 * Polaroid Viewfinder Overlay (D2-VF1 & D5-VF2)
 */
export class ViewfinderOverlay {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'viewfinder-overlay hidden';
  }

  open(scene: 'day2_rooftop' | 'final'): Promise<PhotoTarget | 'cloud'> {
    return new Promise((resolve) => {
      let selected: PhotoTarget | 'cloud' = scene === 'final' ? 'both' : 'jiangyu';
      let flipped = false;

      const render = () => {
        const targets =
          scene === 'day2_rooftop'
            ? [
                { id: 'cloud' as const, label: '☁️ 天台的积云', x: 32, y: 34 },
                { id: 'jiangyu' as const, label: '✨ 靠在栏杆边的江屿', x: 66, y: 58 },
              ]
            : flipped
              ? [{ id: 'both' as const, label: '💜 翻转镜头 · 拍下两个人', x: 50, y: 50 }]
              : [
                  { id: 'sunset' as const, label: '🌅 旧钟楼的日落', x: 32, y: 42 },
                  { id: 'jiangyu' as const, label: '✨ 眼前的江屿', x: 68, y: 55 },
                ];

        if (flipped && scene === 'final') selected = 'both';

        const activeTarget = targets.find((t) => t.id === selected) ?? targets[0];

        this.el.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;color:#fff6e5;">
            <div style="font-size:14px;letter-spacing:0.12em;">📷 拍立得取景框 · ${scene === 'final' ? '剩余相纸：1 张' : '快门锁已扣上（试构图）'}</div>
            <div style="font-size:13px;color:#ffe094;">${scene === 'final' ? '江屿：“别拍日落了。日落……我已经拍过太多次。”' : '点击或移动取景框对焦目标'}</div>
          </div>

          <div class="vf-frame" id="vf-frame">
            <div class="vf-reticle locked" style="left:${activeTarget.x}%;top:${activeTarget.y}%;"></div>
            ${targets
              .map(
                (t) =>
                  `<button class="vf-target-zone ${selected === t.id ? 'active' : ''}" data-t="${t.id}" style="left:${t.x}%;top:${t.y}%;">${t.label}</button>`,
              )
              .join('')}
          </div>

          <div class="vf-controls">
            ${
              scene === 'final'
                ? `<button class="btn" id="vf-flip">${flipped ? '↩ 转回前方镜头' : '🔄 翻转镜头（自拍两人）'}</button>`
                : ''
            }
            <button class="btn btn-primary" id="vf-shoot" style="padding:12px 32px;font-size:16px;">📸 按下快门</button>
          </div>
        `;

        this.el.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selected = btn.dataset.t as PhotoTarget | 'cloud';
            audioEngine.playSfx('viewfinder_focus');
            render();
          });
        });

        this.el.querySelector('#vf-flip')?.addEventListener('click', () => {
          flipped = !flipped;
          if (!flipped && selected === 'both') selected = 'jiangyu';
          audioEngine.playSfx('camera_flip');
          render();
        });

        this.el.querySelector('#vf-shoot')!.addEventListener('click', () => {
          audioEngine.playSfx(scene === 'final' ? 'shutter' : 'phone_shutter');
          this.el.classList.add('hidden');
          resolve(selected);
        });
      };

      audioEngine.playSfx('viewfinder_focus');
      render();
      this.el.classList.remove('hidden');
    });
  }
}
