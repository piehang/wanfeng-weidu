import * as Tone from 'tone';
import type { AmbId, BgmId, CharacterId, JiangyuSkin, SfxId } from '../types/resources';
import type { GameSettings } from '../types/state';
import { BGM_TRACKS } from './bgm-tracks';
import { AmbienceController, SfxController, VoiceBlipController } from './sfx-amb-voice';
import { eventBus } from '../utils/event-bus';

function sliderToDb(v: number): number {
  if (v <= 0.001) return -Infinity;
  return 20 * Math.log10(Math.pow(v, 1.5));
}

export class AudioEngine {
  private unlocked = false;
  private masterLimiter!: Tone.Limiter;
  private reverb!: Tone.Reverb;
  private bgmBus!: Tone.Gain;
  private bgmPhoneLpf!: Tone.Filter;
  private bgmDuck!: Tone.Gain;
  private ambBus!: Tone.Gain;
  private sfxBus!: Tone.Gain;
  private voiceBus!: Tone.Gain;
  private uiBus!: Tone.Gain;

  private layerGains: Tone.Gain[] = [];
  private activeParts: Tone.Part[] = [];
  private activeSynths: Tone.ToneAudioNode[] = [];
  private currentBgm: BgmId | null = null;
  private currentLayer = 1;

  private ambCtrl!: AmbienceController;
  private sfxCtrl!: SfxController;
  private voiceCtrl!: VoiceBlipController;

  private initialized = false;

  private ensureInit(): void {
    if (this.initialized) return;
    this.initialized = true;

    this.masterLimiter = new Tone.Limiter(-1.0).toDestination();
    this.reverb = new Tone.Reverb({ decay: 2.2, wet: 0.24 }).connect(this.masterLimiter);

    this.bgmBus = new Tone.Gain(0.8).connect(this.reverb);
    this.bgmDuck = new Tone.Gain(1).connect(this.bgmBus);
    this.bgmPhoneLpf = new Tone.Filter({ frequency: 18000, type: 'lowpass', Q: 0.7 }).connect(this.bgmDuck);

    for (let i = 0; i < 4; i++) {
      this.layerGains.push(new Tone.Gain(0).connect(this.bgmPhoneLpf));
    }

    this.ambBus = new Tone.Gain(0.85).connect(this.masterLimiter);
    this.sfxBus = new Tone.Gain(0.85).connect(this.reverb);
    this.voiceBus = new Tone.Gain(0.8).connect(this.masterLimiter);
    this.uiBus = new Tone.Gain(0.85).connect(this.masterLimiter);

    this.ambCtrl = new AmbienceController(this.ambBus);
    this.sfxCtrl = new SfxController(this.sfxBus, this.uiBus);
    this.voiceCtrl = new VoiceBlipController(this.voiceBus);
  }

  async unlock(): Promise<void> {
    this.ensureInit();
    if (!this.unlocked) {
      await Tone.start();
      this.unlocked = true;
      eventBus.emit('audio:unlocked');
    }
  }

  now(): number {
    return this.unlocked ? Tone.now() : performance.now() / 1000;
  }

  applySettings(settings: GameSettings): void {
    if (!this.initialized) return;
    const setGain = (g: Tone.Gain, v: number) => {
      const db = sliderToDb(v);
      g.gain.rampTo(db === -Infinity ? 0 : Tone.dbToGain(db), 0.1);
    };
    setGain(this.bgmBus, settings.bgmVolume);
    setGain(this.sfxBus, settings.sfxVolume);
    setGain(this.ambBus, settings.sfxVolume);
    setGain(this.uiBus, settings.sfxVolume);
    setGain(this.voiceBus, settings.voiceVolume);
  }

  playBgm(id: BgmId | 'stop', layer = 1, fade = 1.5): void {
    if (!this.unlocked) return;
    this.ensureInit();

    if (id === 'stop') {
      this.stopBgm(fade);
      return;
    }

    if (this.currentBgm === id) {
      this.setBgmLayer(layer, 1.2);
      return;
    }

    this.clearBgmParts();
    this.currentBgm = id;
    this.currentLayer = Math.max(1, Math.min(4, layer));

    const spec = BGM_TRACKS[id];
    if (!spec) return;

    Tone.getTransport().stop();
    Tone.getTransport().cancel();
    Tone.getTransport().bpm.value = spec.bpm;

    // L1: Warm pad synth
    const padFilter = new Tone.Filter(1400, 'lowpass').connect(this.layerGains[0]);
    const padSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.35, decay: 0.5, sustain: 0.65, release: 1.4 },
    }).connect(padFilter);
    padSynth.volume.value = -17;

    // L2: Pluck / arp
    const arpSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.015, decay: 0.28, sustain: 0.1, release: 0.5 },
    }).connect(this.layerGains[1]);
    arpSynth.volume.value = -16;

    // L3: Harmony bell / warm epiano
    const harmSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.04, decay: 0.45, sustain: 0.3, release: 0.9 },
    }).connect(this.layerGains[2]);
    harmSynth.volume.value = -17;

    // L4: Lead melody synth tuned to track character
    const leadFilter = new Tone.Filter(spec.leadVoice === 'musicbox' ? 5200 : 3200, 'lowpass').connect(
      this.layerGains[3],
    );
    const leadSynth = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: spec.leadVoice === 'musicbox' ? 4 : 2,
      modulationIndex: spec.leadVoice === 'piano' ? 2.2 : 1.4,
      envelope: {
        attack: spec.leadVoice === 'guitar' ? 0.008 : 0.015,
        decay: 0.45,
        sustain: 0.25,
        release: spec.leadVoice === 'musicbox' ? 1.5 : 0.9,
      },
    }).connect(leadFilter);
    leadSynth.volume.value = -12;

    this.activeSynths.push(padFilter, padSynth, arpSynth, harmSynth, leadFilter, leadSynth);

    const loopEnd = `${spec.loopMeasures}m`;

    const p1 = new Tone.Part((time, ev) => {
      padSynth.triggerAttackRelease(ev.notes, ev.dur, time, 0.55);
    }, spec.chords);
    p1.loop = !spec.oneShot;
    p1.loopEnd = loopEnd;
    p1.start(0);

    const p2 = new Tone.Part((time, ev) => {
      arpSynth.triggerAttackRelease(ev.note, ev.dur, time + (Math.random() - 0.5) * 0.012, ev.vel);
    }, spec.arp);
    p2.loop = !spec.oneShot;
    p2.loopEnd = loopEnd;
    p2.start(0);

    const p3 = new Tone.Part((time, ev) => {
      harmSynth.triggerAttackRelease(ev.note, ev.dur, time, ev.vel);
    }, spec.harmony);
    p3.loop = !spec.oneShot;
    p3.loopEnd = loopEnd;
    p3.start(0);

    const p4 = new Tone.Part((time, ev) => {
      leadSynth.triggerAttackRelease(ev.note, ev.dur, time + (Math.random() - 0.5) * 0.01, ev.vel);
    }, spec.melody);
    p4.loop = !spec.oneShot;
    p4.loopEnd = loopEnd;
    p4.start(0);

    this.activeParts.push(p1, p2, p3, p4);
    this.setBgmLayer(this.currentLayer, Math.max(fade, 0.4));
    Tone.getTransport().start('+0.05');
  }

  setBgmLayer(layer: number, fade = 1.2): void {
    if (!this.initialized) return;
    this.currentLayer = Math.max(1, Math.min(4, layer));
    const now = Tone.now();
    for (let i = 0; i < 4; i++) {
      const target = i < this.currentLayer ? 1 : 0;
      this.layerGains[i].gain.rampTo(target, fade, now);
    }
  }

  /** Silence countdown progressive layer fade-out (30_音频设计.md §1.4) */
  setSilenceProgress(progress: number): void {
    if (!this.initialized || !this.currentBgm) return;
    const now = Tone.now();
    const g4 = progress < 0.25 ? 1 - progress / 0.25 : 0;
    const g3 = progress < 0.25 ? 1 : progress < 0.55 ? 1 - (progress - 0.25) / 0.3 : 0;
    const g2 = progress < 0.55 ? 1 : progress < 0.85 ? 1 - (progress - 0.55) / 0.3 : 0;
    const g1 = progress < 0.85 ? 1 : Math.max(0.28, 1 - ((progress - 0.85) / 0.15) * 0.72);
    const levels = [g1, g2, g3, g4];
    for (let i = 0; i < 4; i++) {
      const active = i < this.currentLayer ? levels[i] : 0;
      this.layerGains[i].gain.setTargetAtTime(active, now, 0.08);
    }
  }

  restoreFromSilence(): void {
    this.setBgmLayer(this.currentLayer, 1.0);
  }

  setPhoneFilter(active: boolean): void {
    if (!this.initialized) return;
    const now = Tone.now();
    const cutoff = active ? (this.currentBgm === 'night2312' ? 2400 : 800) : 18000;
    this.bgmPhoneLpf.frequency.exponentialRampTo(cutoff, active ? 0.35 : 0.4, now);
    this.bgmDuck.gain.rampTo(active ? 0.65 : 1.0, active ? 0.35 : 0.4, now);
  }

  stopBgm(fade = 1.0): void {
    if (!this.initialized) return;
    const now = Tone.now();
    for (const g of this.layerGains) {
      g.gain.rampTo(0, Math.max(fade, 0.05), now);
    }
    this.currentBgm = null;
    setTimeout(() => {
      if (!this.currentBgm) this.clearBgmParts();
    }, Math.max(fade, 0.1) * 1000 + 80);
  }

  private clearBgmParts(): void {
    for (const p of this.activeParts) {
      try {
        p.stop();
        p.dispose();
      } catch {
        // ignore
      }
    }
    this.activeParts = [];
    for (const s of this.activeSynths) {
      try {
        s.dispose();
      } catch {
        // ignore
      }
    }
    this.activeSynths = [];
  }

  playAmb(id: AmbId | 'stop', vol = 0.4, fade = 1.0): void {
    if (!this.unlocked) return;
    this.ensureInit();
    this.ambCtrl.play(id, vol, fade);
  }

  playSfx(id: SfxId): void {
    if (!this.unlocked) return;
    this.ensureInit();
    this.sfxCtrl.play(id);
  }

  blipVoice(speaker: CharacterId | undefined, skin: JiangyuSkin): void {
    if (!this.unlocked) return;
    this.ensureInit();
    this.voiceCtrl.blip(speaker, skin);
  }
}

export const audioEngine = new AudioEngine();
