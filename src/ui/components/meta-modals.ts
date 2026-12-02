import {
  ALBUM_PHOTOS,
  CHAPTER_JUMP_LIST,
  CLUES,
  ENDING_INFO,
} from '../../config/constants';
import { audioEngine } from '../../audio/audio-engine';
import { CHARACTER_VOICE_MAP, voiceStudioPlayer } from '../../audio/voicestudio-player';
import { gameStore } from '../../state/game-store';
import { AUTO_SLOT_ID, MANUAL_SLOT_IDS, saveManager } from '../../state/save-manager';
import { getPolaroidImageDataUrl } from '../../stage/art/cg-polaroid-painter';
import type { EndingId } from '../../types/resources';
import type { SaveSlot } from '../../types/state';

export class TitleScreen {
  public readonly el: HTMLDivElement;

  constructor(callbacks: {
    onNewGame: () => void;
    onContinue: () => void;
    onLoad: () => void;
    onAlbum: () => void;
    onSettings: () => void;
    onChapterJump: (knot: string) => void;
  }) {
    this.el = document.createElement('div');
    this.el.className = 'title-screen';
    this.render(callbacks);
  }

  render(callbacks: {
    onNewGame: () => void;
    onContinue: () => void;
    onLoad: () => void;
    onAlbum: () => void;
    onSettings: () => void;
    onChapterJump: (knot: string) => void;
  }): void {
    const meta = saveManager.getMeta();
    const hasSave = saveManager.hasAnySave();

    this.el.innerHTML = `
      <div class="title-header">
        <div class="title-badge">
          <span>🌅 青川高中 · 夏季研学周</span>
          ${meta.loopUnlocked ? '<span style="color:#ffe094;">· 第八周目已解锁</span>' : ''}
        </div>
        <div class="title-badge">已收集结局 ${meta.unlockedEndings.length} / 5 · 相册 ${meta.unlockedPhotos.length} / 15</div>
      </div>

      <div class="title-hero">
        <div class="title-main">晚风未读</div>
        <div class="title-sub">UNREAD EVENING BREEZE</div>
        <div class="title-quote">
          ${
            meta.afterBE
              ? '“……06:50 的闹钟又响了。这一次，换我先开口吧。”'
              : '“相机只会带你回到你还没说出口的那天。”'
          }
        </div>
        <div class="title-actions">
          <button class="btn btn-primary" id="ts-new">✦ 开始新的夏天</button>
          ${hasSave ? '<button class="btn" id="ts-cont">继续上次进度</button>' : ''}
          <button class="btn" id="ts-load">读取存档</button>
          <button class="btn" id="ts-album">拍立得相册</button>
          <button class="btn" id="ts-set">设置</button>
        </div>
        <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:6px;" id="ts-chapters">
          ${CHAPTER_JUMP_LIST.map(
            (ch) => `<button class="btn btn-sm" data-knot="${ch.id}" style="opacity:0.85;">${ch.label}</button>`,
          ).join('')}
        </div>
      </div>

      <div class="title-footer">
        <span>100% 程序化 Web Audio 实时合成 · Ink 互动叙事引擎</span>
        <span>v1.1 · Powered by PixiJS + Tone.js + inkjs</span>
      </div>
    `;

    this.el.querySelector('#ts-new')!.addEventListener('click', () => callbacks.onNewGame());
    this.el.querySelector('#ts-cont')?.addEventListener('click', () => callbacks.onContinue());
    this.el.querySelector('#ts-load')!.addEventListener('click', () => callbacks.onLoad());
    this.el.querySelector('#ts-album')!.addEventListener('click', () => callbacks.onAlbum());
    this.el.querySelector('#ts-set')!.addEventListener('click', () => callbacks.onSettings());
    this.el.querySelectorAll<HTMLButtonElement>('[data-knot]').forEach((btn) => {
      btn.addEventListener('click', () => callbacks.onChapterJump(btn.dataset.knot!));
    });
  }

  setVisible(v: boolean): void {
    this.el.classList.toggle('hidden', !v);
  }
}

export class ClueBoardModal {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(): void {
    const s = gameStore.getState();
    audioEngine.playSfx('ui_open');
    this.el.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title">📌 日落碎片 · 线索板（${s.C} / 5）</div>
          <button class="btn btn-sm" id="cb-close">关闭</button>
        </div>
        <div style="font-size:13px;color:#cfc7e0;margin-bottom:14px;">
          收集至少 4 条碎片，即可在周四傍晚的暴雨公交站问出循环的真相。
        </div>
        <div class="clue-grid">
          ${CLUES.map((c) => {
            const unlocked = s[c.id];
            return `
              <div class="clue-card ${unlocked ? '' : 'locked'}">
                <div style="font-size:12px;opacity:0.75;">碎片 #0${c.index} · ${c.day}</div>
                <div style="font-weight:700;font-size:16px;margin:4px 0 6px;">${unlocked ? c.title : '？？？'}</div>
                <div style="font-size:13px;line-height:1.55;">${unlocked ? c.detail : '尚未在研学周中发现这条痕迹。'}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    this.el.querySelector('#cb-close')!.addEventListener('click', () => this.close());
    this.el.classList.remove('hidden');
  }

  close(): void {
    audioEngine.playSfx('ui_close');
    this.el.classList.add('hidden');
  }
}

export class AlbumModal {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(): void {
    const sessionAlbum = gameStore.getState().album;
    const globalAlbum = saveManager.getMeta().unlockedPhotos;
    const unlockedSet = new Set([...sessionAlbum, ...globalAlbum]);
    let inspectId: string | null = null;

    audioEngine.playSfx('ui_open');

    const render = () => {
      const inspectPhoto = inspectId ? ALBUM_PHOTOS.find((p) => p.id === inspectId) : null;
      this.el.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <div class="modal-title">📷 拍立得相册（${unlockedSet.size} / 15）</div>
            <button class="btn btn-sm" id="al-close">关闭</button>
          </div>
          ${
            inspectPhoto
              ? `
                <div style="display:flex;gap:22px;align-items:center;margin-bottom:18px;padding:16px;border-radius:14px;background:rgba(255,255,255,0.06);">
                  <img src="${getPolaroidImageDataUrl(inspectPhoto.id)}" style="width:180px;height:180px;border-radius:6px;border:8px solid #f6eedd;" />
                  <div>
                    <div style="font-size:12px;color:#ffe094;">#${inspectPhoto.id} · ${inspectPhoto.dayTag}</div>
                    <div style="font-family:var(--font-serif);font-size:20px;margin:4px 0 8px;">${inspectPhoto.title}</div>
                    <div style="font-family:var(--font-hand);font-size:16px;color:#e6dcf2;line-height:1.7;">${inspectPhoto.backNote}</div>
                    <button class="btn btn-sm" id="al-back" style="margin-top:12px;">返回相册墙</button>
                  </div>
                </div>
              `
              : ''
          }
          <div class="album-grid">
            ${ALBUM_PHOTOS.map((p) => {
              const unlocked = unlockedSet.has(p.id);
              return `
                <div class="polaroid-card frame-${p.frame}" data-pid="${p.id}">
                  ${
                    unlocked
                      ? `<img src="${getPolaroidImageDataUrl(p.id)}" alt="${p.title}" />`
                      : `<div class="polaroid-locked">?</div>`
                  }
                  <div class="polaroid-caption">${unlocked ? `#${p.id} ${p.title}` : `#${p.id} 未解锁`}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      this.el.querySelector('#al-close')!.addEventListener('click', () => this.close());
      this.el.querySelector('#al-back')?.addEventListener('click', () => {
        inspectId = null;
        render();
      });
      this.el.querySelectorAll<HTMLElement>('[data-pid]').forEach((card) => {
        card.addEventListener('click', () => {
          const pid = card.dataset.pid!;
          if (unlockedSet.has(pid)) {
            inspectId = pid;
            audioEngine.playSfx('paper_slide');
            render();
          }
        });
      });
    };

    render();
    this.el.classList.remove('hidden');
  }

  close(): void {
    audioEngine.playSfx('ui_close');
    this.el.classList.add('hidden');
  }
}

export class SaveLoadModal {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(opts: {
    allowSave: boolean;
    onSave: (slotId: string) => void;
    onLoad: (slot: SaveSlot) => void;
  }): void {
    audioEngine.playSfx('ui_open');

    const render = () => {
      const { auto, manual } = saveManager.listAllSlots();
      const renderSlotRow = (label: string, slotId: string, slot: SaveSlot | null, canSaveHere: boolean) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 16px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);margin-bottom:8px;">
          <div style="min-width:0;flex:1;">
            <div style="font-weight:600;color:#ffe4b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${label} ${slot ? `· ${slot.chapterTitle}` : '· 空槽位'}</div>
            <div style="font-size:12px;color:#c2b9d6;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${slot ? `${new Date(slot.savedAt).toLocaleString('zh-CN')} — ${slot.previewText}` : '暂无存档'}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-shrink:0;">
            ${canSaveHere ? `<button class="btn btn-sm btn-primary" data-save="${slotId}">保存</button>` : ''}
            ${slot ? `<button class="btn btn-sm" data-load="${slotId}">读取</button>` : ''}
          </div>
        </div>
      `;

      this.el.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <div class="modal-title">💾 存档与读取</div>
            <button class="btn btn-sm" id="sl-close">关闭</button>
          </div>
          ${renderSlotRow('自动存档', AUTO_SLOT_ID, auto, false)}
          ${MANUAL_SLOT_IDS.map((id, i) => renderSlotRow(`存档 ${i + 1}`, id, manual[i], opts.allowSave)).join('')}
        </div>
      `;

      this.el.querySelector('#sl-close')!.addEventListener('click', () => this.close());
      this.el.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((b) => {
        b.addEventListener('click', () => {
          opts.onSave(b.dataset.save!);
          audioEngine.playSfx('ui_click');
          render();
        });
      });
      this.el.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((b) => {
        b.addEventListener('click', () => {
          const slot = saveManager.loadSlot(b.dataset.load!);
          if (slot) {
            this.close();
            opts.onLoad(slot);
          }
        });
      });
    };

    render();
    this.el.classList.remove('hidden');
  }

  close(): void {
    audioEngine.playSfx('ui_close');
    this.el.classList.add('hidden');
  }
}

export class BacklogModal {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(): void {
    const entries = gameStore.getState().backlog;
    audioEngine.playSfx('ui_open');
    this.el.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title">📜 对话回看</div>
          <button class="btn btn-sm" id="bl-close">关闭</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${
            entries.length === 0
              ? '<div style="opacity:0.6;">暂无对话记录</div>'
              : entries
                  .slice(-80)
                  .map(
                    (e) => `
                  <div style="padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.04);">
                    ${e.speaker ? `<div style="font-size:12px;color:#ffe094;font-weight:600;">${e.speaker}</div>` : ''}
                    <div style="font-family:var(--font-serif);font-size:15px;line-height:1.6;">${e.text}</div>
                  </div>
                `,
                  )
                  .join('')
          }
        </div>
      </div>
    `;
    this.el.querySelector('#bl-close')!.addEventListener('click', () => this.el.classList.add('hidden'));
    this.el.classList.remove('hidden');
  }
}

export class SettingsModal {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(): void {
    const st = saveManager.getSettings();
    audioEngine.playSfx('ui_open');
    const auditionKeys = Object.keys(CHARACTER_VOICE_MAP) as (keyof typeof CHARACTER_VOICE_MAP)[];

    this.el.innerHTML = `
      <div class="modal-card" style="max-width:600px;">
        <div class="modal-header">
          <div class="modal-title">⚙️ 游戏设置与角色配音</div>
          <button class="btn btn-sm" id="st-close">完成</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;font-size:14px;">
          <div id="st-vs-status" style="padding:10px 14px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <span id="st-vs-text" style="font-size:13px;color:#d6cce8;">⏳ 正在检测本机 VoiceStudio 配音引擎…</span>
            <button type="button" class="btn btn-sm" id="st-vs-refresh" style="flex-shrink:0;">重新检测</button>
          </div>

          <label style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <span>角色语音引擎：</span>
            <select id="st-voicemode" style="padding:5px 10px;border-radius:6px;">
              <option value="voicestudio" ${st.voiceMode === 'voicestudio' ? 'selected' : ''}>VoiceStudio 角色配音（推荐）</option>
              <option value="synth" ${st.voiceMode === 'synth' ? 'selected' : ''}>仅使用程序化说话音</option>
            </select>
          </label>

          <div style="padding:10px 14px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:12px;color:#ffe094;margin-bottom:8px;">🎙️ 角色声线试听（VoiceStudio 渲染）</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${auditionKeys
                .map(
                  (key) =>
                    `<button type="button" class="btn btn-sm" data-audition="${key}">🔊 ${CHARACTER_VOICE_MAP[key].label}</button>`,
                )
                .join('')}
            </div>
          </div>

          <label style="display:flex;justify-content:space-between;align-items:center;gap:12px;"><span>BGM 音量：</span><input type="range" id="st-bgm" min="0" max="1" step="0.05" value="${st.bgmVolume}" style="width:220px;" /></label>
          <label style="display:flex;justify-content:space-between;align-items:center;gap:12px;"><span>音效与环境音量：</span><input type="range" id="st-sfx" min="0" max="1" step="0.05" value="${st.sfxVolume}" style="width:220px;" /></label>
          <label style="display:flex;justify-content:space-between;align-items:center;gap:12px;"><span>角色配音音量：</span><input type="range" id="st-voice" min="0" max="1" step="0.05" value="${st.voiceVolume}" style="width:220px;" /></label>

          <label style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <span>文字速度：</span>
            <select id="st-speed" style="padding:5px 10px;border-radius:6px;">
              <option value="slow" ${st.textSpeed === 'slow' ? 'selected' : ''}>慢速</option>
              <option value="normal" ${st.textSpeed === 'normal' ? 'selected' : ''}>标准</option>
              <option value="fast" ${st.textSpeed === 'fast' ? 'selected' : ''}>快速</option>
            </select>
          </label>

          <label style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <span>沉默倒计时：</span>
            <select id="st-silence" style="padding:5px 10px;border-radius:6px;">
              <option value="normal" ${st.silenceSpeed === 'normal' ? 'selected' : ''}>标准节奏</option>
              <option value="slow" ${st.silenceSpeed === 'slow' ? 'selected' : ''}>放慢 1.5 倍</option>
              <option value="off" ${st.silenceSpeed === 'off' ? 'selected' : ''}>关闭压力计时（无障碍）</option>
            </select>
          </label>

          <label><input type="checkbox" id="st-assist" ${st.timingAssist ? 'checked' : ''} /> 情绪时机辅助（放宽判定窗口）</label>
        </div>
      </div>
    `;

    const refreshVsStatus = async () => {
      const statusText = this.el.querySelector<HTMLSpanElement>('#st-vs-text');
      if (statusText) statusText.textContent = '⏳ 正在检测本机 VoiceStudio 配音引擎…';
      const info = await voiceStudioPlayer.checkStatus();
      if (!statusText) return;
      if (info.connected) {
        const engineBadge = info.voxcpm2Available
          ? 'VoxCPM2 48kHz 情感表演引擎已就绪'
          : 'OmniVoice 语音引擎已就绪';
        statusText.textContent = `🟢 本机 VoiceStudio 已连接 · ${engineBadge}（${info.profileCount} 个声线档案，表情联动＋本地缓存）`;
        statusText.style.color = '#9cf0bd';
      } else if (info.staticPackCount > 0) {
        statusText.textContent = `🟢 已载入全剧离线情感语音包（${info.staticPackCount} 条 VoxCPM2 表演配音，免后端即时播放）`;
        statusText.style.color = '#9cf0bd';
      } else {
        statusText.textContent = '⚪ 本机 VoiceStudio 未启动（将自动回退程序化说话音，可试听预渲染声线）';
        statusText.style.color = '#e8c49c';
      }
    };
    void refreshVsStatus();

    const sync = () => {
      const next = saveManager.updateSettings({
        bgmVolume: Number(this.el.querySelector<HTMLInputElement>('#st-bgm')!.value),
        sfxVolume: Number(this.el.querySelector<HTMLInputElement>('#st-sfx')!.value),
        voiceVolume: Number(this.el.querySelector<HTMLInputElement>('#st-voice')!.value),
        voiceMode: this.el.querySelector<HTMLSelectElement>('#st-voicemode')!.value as 'voicestudio' | 'synth',
        textSpeed: this.el.querySelector<HTMLSelectElement>('#st-speed')!.value as 'slow' | 'normal' | 'fast',
        silenceSpeed: this.el.querySelector<HTMLSelectElement>('#st-silence')!.value as 'normal' | 'slow' | 'off',
        timingAssist: this.el.querySelector<HTMLInputElement>('#st-assist')!.checked,
      });
      audioEngine.applySettings(next);
      voiceStudioPlayer.setVolume(next.voiceVolume);
    };

    this.el.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', sync));
    this.el.querySelector('#st-vs-refresh')!.addEventListener('click', () => {
      audioEngine.playSfx('ui_click');
      void refreshVsStatus();
    });
    this.el.querySelectorAll<HTMLButtonElement>('[data-audition]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sync();
        const key = btn.dataset.audition as keyof typeof CHARACTER_VOICE_MAP;
        void voiceStudioPlayer.playAudition(key);
      });
    });
    this.el.querySelector('#st-close')!.addEventListener('click', () => {
      sync();
      voiceStudioPlayer.stop();
      audioEngine.playSfx('ui_close');
      this.el.classList.add('hidden');
    });
    this.el.classList.remove('hidden');
  }
}

export class EndingOverlay {
  public readonly el: HTMLDivElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'modal-backdrop hidden';
  }

  open(ending: EndingId, onReturnTitle: () => void): void {
    const info = ENDING_INFO[ending];
    const s = gameStore.getState();
    this.el.innerHTML = `
      <div class="modal-card" style="max-width:560px;text-align:center;">
        <div style="font-size:13px;letter-spacing:0.25em;color:#ffe094;">THE END · ${ending}</div>
        <div style="font-family:var(--font-serif);font-size:28px;margin:10px 0;">${info.title}</div>
        <img src="${getPolaroidImageDataUrl(info.photoId)}" style="width:180px;height:180px;border:10px solid #f7f0e2;border-radius:4px;margin:12px auto;display:block;" />
        <p style="font-family:var(--font-serif);font-size:15px;color:#ded6eb;line-height:1.7;margin:12px 0 18px;">${info.subtitle}</p>
        <div style="font-size:12px;color:#b6add0;margin-bottom:20px;">
          本轮记录：心意 ${s.A} · 默契 ${s.S} · 线索 ${s.C}/5 · 沉默契合 ${s.Q}/6 · 日记 ${s.diaryCount}/5
        </div>
        <button class="btn btn-primary" id="end-title">返回标题画面（已解锁第八周目）</button>
      </div>
    `;
    this.el.querySelector('#end-title')!.addEventListener('click', () => {
      this.el.classList.add('hidden');
      onReturnTitle();
    });
    this.el.classList.remove('hidden');
  }
}

export class DevPanel {
  public readonly el: HTMLDivElement;

  constructor(onJumpKnot: (knot: string) => void) {
    this.el = document.createElement('div');
    this.el.className = 'dev-panel hidden';
    const enabled = new URLSearchParams(window.location.search).get('dev') === '1';
    if (enabled) {
      this.el.classList.remove('hidden');
      this.render(onJumpKnot);
      gameStore.subscribe(() => this.render(onJumpKnot));
    }
  }

  private render(onJumpKnot: (knot: string) => void): void {
    const s = gameStore.getState();
    this.el.innerHTML = `
      <div style="font-weight:700;color:#ffe094;margin-bottom:6px;">🛠 DevTools (?dev=1)</div>
      <div>A=${s.A} | S=${s.S} | C=${s.C} | Q=${s.Q} | Diary=${s.diaryCount}</div>
      <div>truth=${s.truthRoute} | fate=${s.fateChoice || '-'} | skin=${s.skin}</div>
      <div style="margin-top:8px;display:flex;gap:4px;flex-wrap:wrap;">
        <button class="btn btn-sm" id="dev-a10">A+10</button>
        <button class="btn btn-sm" id="dev-s10">S+10</button>
        <button class="btn btn-sm" id="dev-q1">Q+1</button>
        <button class="btn btn-sm" id="dev-c5">全线索</button>
      </div>
      <div style="margin-top:6px;">
        <select id="dev-jump" style="width:100%;padding:4px;border-radius:6px;">
          <option value="">跳转章节...</option>
          ${CHAPTER_JUMP_LIST.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
          <option value="day4_busstop">周四暴雨公交站</option>
          <option value="day5_rooftop_monologue">周五天台终章</option>
        </select>
      </div>
    `;
    this.el.querySelector('#dev-a10')!.addEventListener('click', () => gameStore.getState().addA(10));
    this.el.querySelector('#dev-s10')!.addEventListener('click', () => gameStore.getState().addS(10));
    this.el.querySelector('#dev-q1')!.addEventListener('click', () => gameStore.getState().addQ(1));
    this.el.querySelector('#dev-c5')!.addEventListener('click', () => {
      gameStore.getState().patch({
        clue_konbini: true,
        clue_rain: true,
        clue_recall: true,
        clue_legend: true,
        clue_film: true,
      });
    });
    this.el.querySelector<HTMLSelectElement>('#dev-jump')!.addEventListener('change', (e) => {
      const v = (e.target as HTMLSelectElement).value;
      if (v) onJumpKnot(v);
    });
  }
}
