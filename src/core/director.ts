import { ALBUM_PHOTOS, CLUES, ENDING_INFO } from '../config/constants';
import { resolveEnding } from '../config/ending-resolver';
import { audioEngine } from '../audio/audio-engine';
import { resolveVoiceMapping, voiceStudioPlayer } from '../audio/voicestudio-player';
import { ChoiceTimer } from '../gameplay/choice-timer';
import { TimingJudge } from '../gameplay/timing-judge';
import { parseDialogueLine } from '../script/dialogue-parser';
import { ScriptRunner } from '../script/script-runner';
import { StageManager } from '../stage/stage-manager';
import { gameStore } from '../state/game-store';
import { AUTO_SLOT_ID, saveManager } from '../state/save-manager';
import type { InkCommand } from '../types/ink-commands';
import type { CharacterId, EndingId, GestureType, PhotoTarget } from '../types/resources';
import type { SaveSlot } from '../types/state';
import { ChapterCard, ChoicePanel, DialogueBox, ResponseRing, ToastLayer, TopHud } from '../ui/components/hud-and-dialogue';
import {
  CampusCardModal,
  DiaryOverlay,
  PhoneOverlay,
  PhoneVibrateBanner,
  ViewfinderOverlay,
} from '../ui/components/interactive-overlays';
import {
  AlbumModal,
  BacklogModal,
  ClueBoardModal,
  DevPanel,
  EndingOverlay,
  SaveLoadModal,
  SettingsModal,
  TitleScreen,
} from '../ui/components/meta-modals';
import { eventBus } from '../utils/event-bus';
import { fnv1a } from '../utils/math';

export class Director {
  private stage: StageManager;
  private runner = new ScriptRunner();
  private timingJudge: TimingJudge;
  private choiceTimer = new ChoiceTimer();

  // UI components
  private uiRoot: HTMLElement;
  private titleScreen: TitleScreen;
  private topHud: TopHud;
  private dialogueBox: DialogueBox;
  private responseRing: ResponseRing;
  private choicePanel: ChoicePanel;
  private chapterCard: ChapterCard;
  private toastLayer: ToastLayer;
  private campusCard: CampusCardModal;
  private phoneOverlay: PhoneOverlay;
  private vibrateBanner: PhoneVibrateBanner;
  private diaryOverlay: DiaryOverlay;
  private viewfinder: ViewfinderOverlay;
  private clueBoard: ClueBoardModal;
  private albumModal: AlbumModal;
  private saveLoadModal: SaveLoadModal;
  private backlogModal: BacklogModal;
  private settingsModal: SettingsModal;
  private endingOverlay: EndingOverlay;
  private devPanel: DevPanel;

  private busy = false;
  private loopGen = 0;
  private waitingForClick = false;
  private clickResolver: (() => void) | null = null;
  private pendingTimerCmd: { seconds: number; hesitate: number; node: string } | null = null;
  private pendingAnchorCmd: { word: string; gesture: GestureType; node: string } | null = null;
  private lastSpeakerId: CharacterId | undefined = undefined;
  private lastLineText = '';
  private inGame = false;

  constructor(stageRoot: HTMLElement, uiRoot: HTMLElement) {
    this.uiRoot = uiRoot;
    this.stage = new StageManager(stageRoot);

    this.timingJudge = new TimingJudge(
      () => audioEngine.now(),
      () => saveManager.getSettings().timingAssist,
    );

    // Instantiate UI
    this.topHud = new TopHud({
      onPhone: () => this.phoneOverlay.openFree(),
      onDiary: () => {
        const s = gameStore.getState();
        const latestPage = Math.max(1, s.diaryCount);
        void this.diaryOverlay.open(latestPage, 'read');
      },
      onClues: () => this.clueBoard.open(),
      onAlbum: () => this.albumModal.open(),
      onBacklog: () => this.backlogModal.open(),
      onSaveLoad: () => this.openSaveLoad(true),
      onSettings: () => this.settingsModal.open(),
    });

    this.dialogueBox = new DialogueBox(() => this.handleAdvanceClick());
    this.responseRing = new ResponseRing(this.uiRoot, (g) => this.handleGestureInput(g));
    this.choicePanel = new ChoicePanel();
    this.chapterCard = new ChapterCard();
    this.toastLayer = new ToastLayer();
    this.campusCard = new CampusCardModal();
    this.phoneOverlay = new PhoneOverlay();
    this.vibrateBanner = new PhoneVibrateBanner();
    this.diaryOverlay = new DiaryOverlay();
    this.viewfinder = new ViewfinderOverlay();
    this.clueBoard = new ClueBoardModal();
    this.albumModal = new AlbumModal();
    this.saveLoadModal = new SaveLoadModal();
    this.backlogModal = new BacklogModal();
    this.settingsModal = new SettingsModal();
    this.endingOverlay = new EndingOverlay();
    this.devPanel = new DevPanel((knot) => void this.jumpToKnot(knot));

    this.titleScreen = new TitleScreen(this.getTitleCallbacks());

    // Mount all UI elements
    this.uiRoot.append(
      this.topHud.el,
      this.dialogueBox.el,
      this.responseRing.el,
      this.choicePanel.el,
      this.vibrateBanner.el,
      this.viewfinder.el,
      this.campusCard.el,
      this.phoneOverlay.el,
      this.diaryOverlay.el,
      this.clueBoard.el,
      this.albumModal.el,
      this.saveLoadModal.el,
      this.backlogModal.el,
      this.settingsModal.el,
      this.endingOverlay.el,
      this.chapterCard.el,
      this.toastLayer.el,
      this.devPanel.el,
      this.titleScreen.el,
    );

    // Sync HUD badges with store
    gameStore.subscribe((s) => {
      this.topHud.update(s.currentChapterTitle, s.C, s.album.length);
    });

    // Keyboard advance (Enter / Space when no anchor armed)
    window.addEventListener('keydown', (e) => {
      if (!this.inGame) return;
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.code === 'Enter' || (e.code === 'Space' && !this.timingJudge.hasPendingAnchor())) {
        if (this.waitingForClick || this.dialogueBox.isCurrentlyTyping()) {
          e.preventDefault();
          if (this.dialogueBox.isCurrentlyTyping()) {
            this.dialogueBox.finishImmediately();
          } else {
            this.handleAdvanceClick();
          }
        }
      }
    });
  }

  private getTitleCallbacks() {
    return {
      onNewGame: () => void this.startNewGame(),
      onContinue: () => {
        const latest = saveManager.getLatestSave();
        if (latest) void this.loadFromSlot(latest);
      },
      onLoad: () => this.openSaveLoad(false),
      onAlbum: () => this.albumModal.open(),
      onSettings: () => this.settingsModal.open(),
      onChapterJump: (knot: string) => void this.startAtKnot(knot),
    };
  }

  async init(): Promise<void> {
    await Promise.all([
      this.runner.load('./assets/story/main.ink.json'),
      voiceStudioPlayer.checkStatus(),
    ]);
    const st = saveManager.getSettings();
    audioEngine.applySettings(st);
    voiceStudioPlayer.setVolume(st.voiceVolume);
  }

  private async ensureAudioUnlocked(): Promise<void> {
    await audioEngine.unlock();
    const st = saveManager.getSettings();
    audioEngine.applySettings(st);
    voiceStudioPlayer.setVolume(st.voiceVolume);
  }

  async startNewGame(): Promise<void> {
    await this.ensureAudioUnlocked();
    const meta = saveManager.getMeta();
    gameStore.getState().reset({
      loopUnlocked: meta.loopUnlocked,
      afterBE: meta.afterBE,
      playthrough: meta.playthroughCount + 1,
    });
    this.runner.createFreshStory();
    this.runner.setInkVar('loop_unlocked', meta.loopUnlocked);
    this.runner.setInkVar('newGamePlus', meta.loopUnlocked);
    this.runner.setInkVar('afterBE', meta.afterBE);
    this.runner.setInkVar('playthrough', meta.playthroughCount + 1);
    this.enterGameplay();
    this.scheduleVoicePrefetch();
    void this.pumpLoop();
  }

  async startAtKnot(knot: string): Promise<void> {
    await this.ensureAudioUnlocked();
    const meta = saveManager.getMeta();
    gameStore.getState().reset({
      loopUnlocked: meta.loopUnlocked,
      afterBE: meta.afterBE,
      playthrough: meta.playthroughCount + 1,
    });
    this.runner.createFreshStory();
    this.runner.jumpToKnot(knot);
    this.enterGameplay();
    this.scheduleVoicePrefetch();
    void this.pumpLoop();
  }

  async jumpToKnot(knot: string): Promise<void> {
    voiceStudioPlayer.stop();
    voiceStudioPlayer.clearPrefetchQueue();
    this.choiceTimer.stop();
    this.choicePanel.hide();
    this.timingJudge.clear();
    this.resetLoopState();
    this.runner.pushStoreToInk();
    this.runner.jumpToKnot(knot);
    void this.pumpLoop();
  }

  private enterGameplay(): void {
    this.inGame = true;
    this.titleScreen.setVisible(false);
    this.topHud.setVisible(true);
    this.stage.clearCharacters();
    this.stage.showCg('close');
  }

  private returnToTitle(): void {
    this.inGame = false;
    voiceStudioPlayer.stop();
    voiceStudioPlayer.clearPrefetchQueue();
    this.choiceTimer.stop();
    this.choicePanel.hide();
    this.dialogueBox.setVisible(false);
    this.responseRing.setVisible(false);
    this.topHud.setVisible(false);
    this.phoneOverlay.close();
    this.stage.clearCharacters();
    this.stage.showCg('close');
    this.stage.setBackground('rooftop', 'dusk', 'fade');
    audioEngine.playBgm('theme', 4, 1.5);
    this.titleScreen.render(this.getTitleCallbacks());
    this.titleScreen.setVisible(true);
  }

  private openSaveLoad(allowSave: boolean): void {
    this.saveLoadModal.open({
      allowSave,
      onSave: (slotId) => {
        saveManager.saveSlot(slotId, this.runner.saveStateJson(), this.lastLineText || '进度存档');
        eventBus.emit('ui:toast', { text: '💾 存档成功' });
      },
      onLoad: (slot) => void this.loadFromSlot(slot),
    });
  }

  async loadFromSlot(slot: SaveSlot): Promise<void> {
    await this.ensureAudioUnlocked();
    voiceStudioPlayer.stop();
    voiceStudioPlayer.clearPrefetchQueue();
    this.choiceTimer.stop();
    this.choicePanel.hide();
    this.timingJudge.clear();
    this.resetLoopState();

    gameStore.getState().replaceAll(slot.gameState);
    this.runner.createFreshStory();
    this.runner.loadStateJson(slot.inkStateJson);

    // Deterministic stage + audio reconstruction
    this.enterGameplay();
    this.stage.setBackground(slot.gameState.currentBg, slot.gameState.currentBgTime, 'cut');
    if (slot.gameState.currentCg) this.stage.showCg(slot.gameState.currentCg);
    for (const ch of Object.values(slot.gameState.activeChars)) {
      this.stage.showCharacter(ch.id, ch.pos, 'fade');
      this.stage.setExpression(ch.id, ch.exp);
    }
    if (slot.gameState.currentBgm) {
      audioEngine.playBgm(slot.gameState.currentBgm, slot.gameState.currentBgmLayer, 1.0);
    }
    if (slot.gameState.currentAmb) {
      audioEngine.playAmb(slot.gameState.currentAmb, slot.gameState.currentAmbVol, 0.8);
    }
    eventBus.emit('ui:toast', { text: `📂 已读取：${slot.chapterTitle}` });
    void this.pumpLoop();
  }

  private handleAdvanceClick(): void {
    if (!this.waitingForClick) return;
    voiceStudioPlayer.stop();
    this.waitingForClick = false;
    const fn = this.clickResolver;
    this.clickResolver = null;
    fn?.();
  }

  private waitForAdvance(): Promise<void> {
    return new Promise((resolve) => {
      this.waitingForClick = true;
      this.clickResolver = resolve;
    });
  }

  private handleGestureInput(gesture: GestureType): void {
    const out = this.timingJudge.submitGesture(gesture);
    if (!out) return;
    this.runner.setInkVar('last_judge', out.result);
    this.runner.setInkVar('lastJudge', out.result);

    if (out.result === 'perfect') {
      audioEngine.playSfx('judge_perfect');
      this.stage.playMotion('jiangyu', gesture === 'down' ? 'nod' : gesture === 'up' ? 'think' : 'laugh_soft');
    } else if (out.result === 'good') {
      audioEngine.playSfx('judge_good');
    } else if (out.result === 'wrongType') {
      audioEngine.playSfx('judge_wrong');
      this.stage.playMotion('jiangyu', 'awkward_smile');
    } else if (out.result === 'interrupt') {
      audioEngine.playSfx('judge_interrupt');
      this.stage.playMotion('jiangyu', 'interrupted');
    }
  }

  private resetLoopState(): void {
    this.loopGen += 1;
    this.waitingForClick = false;
    this.clickResolver = null;
    this.busy = false;
  }

  private async pumpLoop(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const myGen = this.loopGen;

    try {
      while (this.inGame && myGen === this.loopGen) {
        if (this.runner.canContinue()) {
          const step = this.runner.step();
          if (!step) break;

          // Execute all tags attached to this Ink line
          let msgCmd: Extract<InkCommand, { type: 'msg' }> | null = null;
          let recallCmd: Extract<InkCommand, { type: 'recall' }> | null = null;
          let chipsCmd: Extract<InkCommand, { type: 'chips' }> | null = null;

          for (const cmd of step.commands) {
            if (cmd.type === 'msg') {
              msgCmd = cmd;
            } else if (cmd.type === 'recall') {
              recallCmd = cmd;
            } else if (cmd.type === 'chips') {
              chipsCmd = cmd;
            } else {
              await this.executeCommand(cmd);
            }
          }

          // Phone message line handling
          if (msgCmd && step.text) {
            if (msgCmd.delay > 0) await this.sleep(Math.min(msgCmd.delay, 1.2) * 1000);
            if (msgCmd.typing > 0) {
              this.phoneOverlay.setTyping('对方正在输入…');
              await this.sleep(Math.min(msgCmd.typing, 1.4) * 1000);
              this.phoneOverlay.setTyping('');
            }
            const parsed = parseDialogueLine(step.text, gameStore.getState().YOU_NAME);
            const msgId = this.phoneOverlay.pushMessage(msgCmd.from, parsed.text, msgCmd.thread);

            if (recallCmd) {
              await this.sleep(recallCmd.seconds * 1000);
              const isD2Cl3 = parsed.text.includes('忘记');
              const caught = await this.phoneOverlay.recallMessage(msgId, parsed.text, isD2Cl3);
              if (isD2Cl3) {
                this.runner.setInkVar('d2_recall_seen', true);
                this.runner.setInkVar('d2_recall_caught', caught);
                if (caught) {
                  this.runner.setInkVar('clue_recall', true);
                  if (gameStore.getState().unlockClue('clue_recall')) {
                    eventBus.emit('clue:unlocked', { id: 'clue_recall', title: '被撤回的消息' });
                  }
                }
              }
            }
            continue;
          }

          // Phone word chips composer
          if (chipsCmd && chipsCmd.options.length > 0) {
            this.dialogueBox.setVisible(false);
            const reply = await this.phoneOverlay.askChips(chipsCmd.options);
            const toneTag = reply.index === 0 ? 'warm' : reply.index === 1 ? 'curious' : 'playful';
            this.runner.setInkVar('chat_sent', reply.text);
            this.runner.setInkVar('chat_tag', toneTag);
            this.runner.setInkVar('lastChipText', reply.text);
            this.runner.setInkVar('lastChipTag', toneTag);
            this.runner.setInkVar('lastChipTone', toneTag);
            continue;
          }

          // Normal narrative / dialogue line
          if (step.text) {
            await this.presentDialogueLine(step.text);
          }
          continue;
        }

        // Choices available?
        const choices = this.runner.getChoices();
        if (choices.length > 0) {
          const chosenIdx = await this.presentChoices(choices);
          this.runner.choose(chosenIdx);
          continue;
        }

        // End of Ink flow -> resolve ending if not already shown
        if (myGen === this.loopGen) {
          this.finishEndingFlow();
        }
        break;
      }
    } catch (err) {
      console.error('[晚风未读] pumpLoop error:', err);
      eventBus.emit('ui:toast', { text: '⚠️ 剧情推进遇到异常，请尝试读档或刷新页面' });
    } finally {
      if (myGen === this.loopGen) {
        this.busy = false;
      }
    }
  }

  private async presentDialogueLine(text: string): Promise<void> {
    const s = gameStore.getState();
    const parsed = parseDialogueLine(text, s.YOU_NAME);
    this.lastSpeakerId = parsed.speakerId ?? this.lastSpeakerId;
    this.lastLineText = text;

    saveManager.markLineRead(fnv1a(text));
    gameStore.getState().pushBacklog({
      speaker: parsed.speaker,
      speakerId: parsed.speakerId,
      text: parsed.text,
      isThought: parsed.isThought,
      timestamp: Date.now(),
    });

    voiceStudioPlayer.stop();
    const st = saveManager.getSettings();
    const speedSetting = st.textSpeed;
    const charDelayMs = speedSetting === 'fast' ? 16 : speedSetting === 'slow' ? 42 : 26;
    const anchor = this.pendingAnchorCmd;
    this.pendingAnchorCmd = null;

    const ttsSpeaker = this.resolveNpcSpeaker(parsed);
    const hasVoiceProfile = !parsed.isThought && Boolean(resolveVoiceMapping(ttsSpeaker, s.skin));
    const useVoiceStudio =
      st.voiceMode === 'voicestudio' && hasVoiceProfile && voiceStudioPlayer.isConnected();

    if (useVoiceStudio && ttsSpeaker) {
      const currentExp = s.activeChars[ttsSpeaker]?.exp;
      void voiceStudioPlayer.speak(ttsSpeaker, s.skin, parsed.text, currentExp);
    }

    // Lookahead prefetch upcoming NPC lines while the player reads/listens to the current line
    this.scheduleVoicePrefetch();

    if (anchor) {
      this.responseRing.setVisible(true);
    }

    const startAudioTime = audioEngine.now();
    const anchorOffsetSec = this.dialogueBox.showLine({
      speaker: parsed.speaker,
      speakerId: parsed.speakerId,
      text: parsed.text,
      isThought: parsed.isThought,
      isNarration: parsed.isNarration,
      anchorWord: anchor?.word,
      charDelayMs,
      onChar: () => {
        if (!useVoiceStudio) {
          audioEngine.blipVoice(parsed.speakerId, gameStore.getState().skin);
        }
      },
      onAnchorAppear: () => {
        if (anchor) audioEngine.playSfx('anchor_glow');
      },
    });

    if (anchor) {
      this.timingJudge.arm(anchor.word, anchor.gesture, anchor.node, startAudioTime + anchorOffsetSec);
    }

    await this.waitForAdvance();

    if (this.phoneOverlay.isOpen()) {
      this.dialogueBox.setVisible(false);
    }

    if (anchor) {
      const result = this.timingJudge.finalizeIfUnresolved();
      this.runner.setInkVar('last_judge', result);
      this.runner.setInkVar('lastJudge', result);
    }
  }

  private resolveNpcSpeaker(parsed: ReturnType<typeof parseDialogueLine>): CharacterId | undefined {
    if (parsed.isThought) return undefined;
    if (parsed.speakerId && parsed.speakerId !== 'you') return parsed.speakerId;
    if (parsed.speaker === '？？？' || parsed.text.includes('换我先开口吧')) return 'jiangyu';
    return undefined;
  }

  private scheduleVoicePrefetch(): void {
    const st = saveManager.getSettings();
    if (st.voiceMode !== 'voicestudio' || !voiceStudioPlayer.isConnected()) return;
    const s = gameStore.getState();
    const entries = this.runner.peekUpcomingDialogueEntries(8, true);
    const targets: Array<{ speakerId: CharacterId; text: string; exp?: string }> = [];
    for (const entry of entries) {
      const parsed = parseDialogueLine(entry.rawText, s.YOU_NAME);
      const speakerId = this.resolveNpcSpeaker(parsed);
      if (speakerId) {
        targets.push({
          speakerId,
          text: parsed.text,
          exp: entry.expByChar[speakerId],
        });
        if (targets.length >= 6) break;
      }
    }
    if (targets.length > 0) {
      voiceStudioPlayer.prefetchLines(targets, s.skin);
    }
  }

  private presentChoices(choices: ReturnType<ScriptRunner['getChoices']>): Promise<number> {
    const timerCmd = this.pendingTimerCmd;
    this.pendingTimerCmd = null;
    this.scheduleVoicePrefetch();

    return new Promise((resolve) => {
      let resolved = false;
      const pick = (idx: number) => {
        if (resolved) return;
        resolved = true;
        this.choiceTimer.stop();
        this.choicePanel.hide();
        audioEngine.restoreFromSilence();
        this.stage.setSilenceVignette(0);
        audioEngine.playSfx('ui_click');
        resolve(idx);
      };

      this.choicePanel.show(choices, Boolean(timerCmd), pick);

      if (timerCmd) {
        const speedMode = saveManager.getSettings().silenceSpeed;
        this.choiceTimer.start({
          node: timerCmd.node,
          totalSeconds: timerCmd.seconds,
          hesitateSeconds: timerCmd.hesitate,
          speedMode,
          onTick: (_rem, _tot, progress) => {
            this.choicePanel.updateTimerProgress(progress);
            audioEngine.setSilenceProgress(progress);
            this.stage.setSilenceVignette(progress);
          },
          onHesitate: () => {
            audioEngine.playSfx('hesitate_appear');
            this.choicePanel.revealLateChoices();
          },
          onExpire: () => {
            const silenceChoice = choices.find((c) => c.isSilence) ?? choices[choices.length - 1];
            pick(silenceChoice.index);
          },
        });
      } else {
        // Reveal any #late options immediately if no timer attached
        this.choicePanel.revealLateChoices();
      }
    });
  }

  private async executeCommand(cmd: InkCommand): Promise<void> {
    switch (cmd.type) {
      case 'chapter':
        gameStore.getState().patch({ currentChapterId: cmd.id, currentChapterTitle: cmd.title });
        saveManager.saveSlot(AUTO_SLOT_ID, this.runner.saveStateJson(), cmd.title);
        this.scheduleVoicePrefetch();
        await this.chapterCard.show(cmd.title);
        break;

      case 'bg':
        gameStore.getState().patch({ currentBg: cmd.id, currentBgTime: cmd.time });
        this.stage.setBackground(cmd.id, cmd.time, cmd.trans);
        break;

      case 'bgm':
        if (cmd.id === 'stop') {
          gameStore.getState().patch({ currentBgm: null });
          audioEngine.playBgm('stop', 1, cmd.fade);
        } else {
          gameStore.getState().patch({ currentBgm: cmd.id, currentBgmLayer: cmd.layer });
          audioEngine.playBgm(cmd.id, cmd.layer, cmd.fade);
        }
        break;

      case 'amb':
        if (cmd.id === 'stop') {
          gameStore.getState().patch({ currentAmb: null, currentAmbVol: 0 });
          audioEngine.playAmb('stop', 0, cmd.fade);
        } else {
          gameStore.getState().patch({ currentAmb: cmd.id, currentAmbVol: cmd.vol });
          audioEngine.playAmb(cmd.id, cmd.vol, cmd.fade);
        }
        break;

      case 'sfx':
        audioEngine.playSfx(cmd.id);
        break;

      case 'char':
        gameStore.getState().setActiveChar({
          id: cmd.id,
          pos: cmd.pos,
          exp: cmd.id === 'xiaoman' ? 'xm_grin' : cmd.id === 'zhou' ? 'zh_calm' : cmd.id === 'lin' ? 'lin_calm' : 'calm',
          motion: cmd.id === 'xiaoman' ? 'xm_idle' : cmd.id === 'zhou' ? 'zh_idle' : 'idle_breath',
        });
        this.stage.showCharacter(cmd.id, cmd.pos, cmd.enter);
        break;

      case 'char_out':
        gameStore.getState().removeActiveChar(cmd.id);
        this.stage.hideCharacter(cmd.id);
        break;

      case 'exp': {
        const target =
          cmd.who ??
          (cmd.id.startsWith('xm_')
            ? 'xiaoman'
            : cmd.id.startsWith('zh_')
              ? 'zhou'
              : cmd.id.startsWith('lin_')
                ? 'lin'
                : this.lastSpeakerId ?? 'jiangyu');
        const existing = gameStore.getState().activeChars[target];
        if (existing) {
          gameStore.getState().setActiveChar({ ...existing, exp: cmd.id });
        }
        this.stage.setExpression(target, cmd.id);
        break;
      }

      case 'motion': {
        const target = cmd.who ?? this.lastSpeakerId ?? 'jiangyu';
        this.stage.playMotion(target, cmd.id);
        break;
      }

      case 'anchor':
        this.pendingAnchorCmd = { word: cmd.word, gesture: cmd.gesture, node: cmd.node };
        break;

      case 'timer':
        this.pendingTimerCmd = { seconds: cmd.seconds, hesitate: cmd.hesitate, node: cmd.node };
        break;

      case 'setup_campus_card': {
        const res = await this.campusCard.open();
        const youTa = res.gender === 'm' ? '他' : res.gender === 'f' ? '她' : '';
        const jyTa = res.skin === 'A' ? '他' : '她';
        gameStore.getState().patch({
          YOU_NAME: res.name,
          gender: res.gender,
          YOU_TA: youTa,
          skin: res.skin,
          JY_TA: jyTa,
        });
        this.runner.pushStoreToInk();
        voiceStudioPlayer.clearPrefetchQueue();
        this.scheduleVoicePrefetch();
        break;
      }

      case 'phone_open':
        this.dialogueBox.setVisible(false);
        this.phoneOverlay.openForStory(cmd.app, cmd.withId);
        break;

      case 'phone_close':
        this.phoneOverlay.close();
        break;

      case 'phone_vibrate': {
        const isD2 = cmd.node === 'D2-PH0';
        const pick = await this.vibrateBanner.ask(
          isD2 ? '手机在课桌里震动（陈小满发来消息）' : '手机震动（江屿发来一张乌云照片：“带伞了吗”）',
          isD2 ? '偷偷看一眼' : '回复“带了！”',
          isD2 ? '先不看，认真听课' : '等下课再回',
        );
        if (isD2) {
          this.runner.setInkVar('d2_ph0_caught', pick === 'left');
        } else {
          this.runner.setInkVar('d4_ph0_replied', pick === 'left');
          if (pick === 'left') {
            gameStore.getState().addA(1);
            this.runner.pushStoreToInk();
          }
        }
        break;
      }

      case 'phone_long_typing': {
        this.phoneOverlay.openForStory('chat', 'jiangyu');
        const act = await this.phoneOverlay.runLongTypingWait();
        this.runner.setInkVar('d4_k6_action', act);
        if (act === 'wait') {
          gameStore.getState().addQ(1);
          gameStore.getState().addA(3);
          this.stage.playFx('leaf_drift');
        } else if (act === 'ask') {
          gameStore.getState().addA(-2);
        } else {
          gameStore.getState().addA(2);
        }
        this.runner.pushStoreToInk();
        break;
      }

      case 'diary_open': {
        const page = cmd.page === 'auto_unread' ? Math.max(1, gameStore.getState().diaryCount + 1) : cmd.page;
        await this.diaryOverlay.open(page, 'read');
        break;
      }

      case 'diary_write': {
        const res = await this.diaryOverlay.open(cmd.page, 'write');
        if (res) {
          if (res.tone === 'honest') gameStore.getState().addA(3);
          else if (res.tone === 'probe') gameStore.getState().addS(2);
          else if (res.tone === 'joke') gameStore.getState().addA(2);
          this.runner.pushStoreToInk();
        }
        break;
      }

      case 'diary_close':
        break;

      case 'viewfinder': {
        const target = await this.viewfinder.open(cmd.scene);
        if (cmd.scene === 'day2_rooftop') {
          this.runner.setInkVar('d2_vf1_target', target === 'cloud' ? 'cloud' : 'jiangyu');
          if (target === 'cloud') {
            this.unlockPhoto('03');
          } else {
            gameStore.getState().addA(2);
            this.unlockPhoto('04');
          }
        } else {
          const finalTarget: PhotoTarget = target === 'sunset' || target === 'jiangyu' || target === 'both' ? target : 'both';
          gameStore.getState().patch({ photoTarget: finalTarget });
          this.runner.setInkVar('photoTarget', finalTarget ?? '');
        }
        this.runner.pushStoreToInk();
        break;
      }

      case 'clue': {
        if (gameStore.getState().unlockClue(cmd.id)) {
          const meta = CLUES.find((c) => c.id === cmd.id);
          audioEngine.playSfx('clue_get');
          eventBus.emit('clue:unlocked', { id: cmd.id, title: meta?.title ?? cmd.id });
        }
        this.runner.pushStoreToInk();
        break;
      }

      case 'photo':
        this.unlockPhoto(cmd.id);
        break;

      case 'fx':
        this.stage.playFx(cmd.id);
        break;

      case 'cg':
        gameStore.getState().patch({ currentCg: cmd.id === 'close' ? null : cmd.id });
        this.stage.showCg(cmd.id);
        break;

      case 'wait':
        await this.sleep(Math.min(cmd.seconds, 1.5) * 1000);
        break;

      case 'ending_resolve':
        this.finishEndingFlow();
        break;

      default:
        break;
    }
  }

  private unlockPhoto(id: string): void {
    const padded = id.padStart(2, '0');
    saveManager.unlockPhotoGlobal(padded);
    if (gameStore.getState().unlockPhoto(padded)) {
      const meta = ALBUM_PHOTOS.find((p) => p.id === padded);
      audioEngine.playSfx('photo_develop');
      eventBus.emit('photo:unlocked', { id: padded, title: meta?.title ?? padded });
    }
  }

  private finishEndingFlow(): void {
    voiceStudioPlayer.stop();
    voiceStudioPlayer.clearPrefetchQueue();
    this.choiceTimer.stop();
    this.choicePanel.hide();
    this.dialogueBox.setVisible(false);
    this.responseRing.setVisible(false);
    this.phoneOverlay.close();
    this.stage.showCg('close');

    const s = gameStore.getState();
    const ending: EndingId = resolveEnding(s);
    const info = ENDING_INFO[ending];
    this.unlockPhoto(info.photoId);
    saveManager.recordEnding(ending);
    eventBus.emit('ending:reached', { ending });
    this.endingOverlay.open(ending, () => this.returnToTitle());
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
  }
}
