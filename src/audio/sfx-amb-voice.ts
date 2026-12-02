import * as Tone from 'tone';
import type { AmbId, CharacterId, JiangyuSkin, SfxId } from '../types/resources';
import { eventBus } from '../utils/event-bus';

export class AmbienceController {
  private noise: Tone.Noise | null = null;
  private filter: Tone.Filter | null = null;
  private lfo: Tone.LFO | null = null;
  private gain: Tone.Gain;
  private currentId: AmbId | null = null;

  constructor(dest: Tone.ToneAudioNode) {
    this.gain = new Tone.Gain(0).connect(dest);
  }

  play(id: AmbId | 'stop', vol = 0.4, fade = 1.0): void {
    const now = Tone.now();
    if (id === 'stop') {
      this.gain.gain.rampTo(0, Math.max(fade, 0.1), now);
      this.currentId = null;
      return;
    }

    if (this.currentId === id) {
      this.gain.gain.rampTo(vol * 0.22, Math.max(fade, 0.1), now);
      return;
    }

    this.disposeNodes();
    this.currentId = id;

    let noiseType: 'pink' | 'brown' | 'white' = 'pink';
    let filterType: BiquadFilterType = 'bandpass';
    let freq = 800;
    let q = 1.0;
    let lfoFreq = 0.25;
    let lfoMin = 400;
    let lfoMax = 1200;

    switch (id) {
      case 'rain_heavy':
        noiseType = 'pink';
        filterType = 'lowpass';
        freq = 2800;
        lfoFreq = 0.15;
        lfoMin = 2000;
        lfoMax = 3400;
        break;
      case 'rain_light':
        noiseType = 'pink';
        filterType = 'lowpass';
        freq = 1600;
        lfoFreq = 0.18;
        lfoMin = 1200;
        lfoMax = 2100;
        break;
      case 'cicada':
        noiseType = 'white';
        filterType = 'bandpass';
        freq = 4400;
        q = 5.5;
        lfoFreq = 5.5;
        lfoMin = 3800;
        lfoMax = 4900;
        break;
      case 'rooftop_wind':
      case 'wind':
        noiseType = 'pink';
        filterType = 'bandpass';
        freq = 520;
        q = 2.4;
        lfoFreq = 0.2;
        lfoMin = 280;
        lfoMax = 920;
        break;
      case 'konbini_hum':
        noiseType = 'brown';
        filterType = 'lowpass';
        freq = 240;
        lfoFreq = 0.08;
        lfoMin = 180;
        lfoMax = 280;
        break;
      case 'library_quiet':
      case 'night_room':
        noiseType = 'brown';
        filterType = 'lowpass';
        freq = 320;
        lfoFreq = 0.1;
        lfoMin = 240;
        lfoMax = 400;
        break;
      case 'playground':
      case 'auditorium_crowd':
      case 'cafe_chatter':
      case 'station':
        noiseType = 'pink';
        filterType = 'bandpass';
        freq = 680;
        q = 1.2;
        lfoFreq = 0.35;
        lfoMin = 480;
        lfoMax = 980;
        break;
    }

    this.filter = new Tone.Filter({ frequency: freq, type: filterType, Q: q }).connect(this.gain);
    this.noise = new Tone.Noise(noiseType).connect(this.filter);
    this.lfo = new Tone.LFO(lfoFreq, lfoMin, lfoMax).connect(this.filter.frequency);
    this.noise.start(now);
    this.lfo.start(now);
    this.gain.gain.rampTo(vol * 0.22, Math.max(fade, 0.2), now);
  }

  private disposeNodes(): void {
    try {
      this.noise?.stop();
      this.noise?.dispose();
      this.lfo?.stop();
      this.lfo?.dispose();
      this.filter?.dispose();
    } catch {
      // ignore
    }
    this.noise = null;
    this.lfo = null;
    this.filter = null;
  }
}

export class SfxController {
  private sfxDest: Tone.ToneAudioNode;
  private uiDest: Tone.ToneAudioNode;
  private alarmLoop: number | null = null;

  constructor(sfxDest: Tone.ToneAudioNode, uiDest: Tone.ToneAudioNode) {
    this.sfxDest = sfxDest;
    this.uiDest = uiDest;
  }

  play(id: SfxId): void {
    const now = Tone.now();
    switch (id) {
      case 'shutter':
      case 'phone_shutter': {
        const n = new Tone.NoiseSynth({
          noise: { type: 'white' },
          envelope: { attack: 0.002, decay: 0.045, sustain: 0 },
        }).connect(this.sfxDest);
        n.triggerAttackRelease('32n', now);
        setTimeout(() => n.dispose(), 400);
        break;
      }

      case 'polaroid_eject':
      case 'paper_slide':
      case 'page_flip': {
        const f = new Tone.Filter(1400, 'bandpass').connect(this.sfxDest);
        const n = new Tone.NoiseSynth({
          noise: { type: 'pink' },
          envelope: { attack: 0.04, decay: 0.24, sustain: 0 },
        }).connect(f);
        n.triggerAttackRelease('8n', now);
        setTimeout(() => {
          n.dispose();
          f.dispose();
        }, 600);
        break;
      }

      case 'alarm': {
        this.stopAlarm();
        const beep = () => {
          const s = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.005, decay: 0.09, sustain: 0 },
          }).connect(this.sfxDest);
          s.volume.value = -10;
          const t = Tone.now();
          s.triggerAttackRelease('A5', '16n', t);
          s.triggerAttackRelease('A5', '16n', t + 0.14);
          setTimeout(() => s.dispose(), 500);
        };
        beep();
        this.alarmLoop = window.setInterval(beep, 950);
        break;
      }

      case 'alarm_stop':
        this.stopAlarm();
        this.playTone('C5', '32n', -14, 'sine', this.uiDest);
        break;

      case 'clock_bell':
      case 'school_bell': {
        const s = new Tone.PolySynth(Tone.FMSynth).connect(this.sfxDest);
        s.volume.value = -12;
        if (id === 'school_bell') {
          s.triggerAttackRelease('G4', '4n', now);
          s.triggerAttackRelease('E4', '4n', now + 0.45);
          s.triggerAttackRelease('F4', '4n', now + 0.9);
          s.triggerAttackRelease('C4', '2n', now + 1.35);
        } else {
          s.triggerAttackRelease(['D4', 'A4', 'F#5'], '2n', now);
        }
        setTimeout(() => s.dispose(), 2800);
        break;
      }

      case 'anchor_glow':
        this.playTone('A5', '8n', -16, 'sine', this.uiDest);
        break;

      case 'judge_perfect': {
        const s = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine' },
          envelope: { attack: 0.01, decay: 0.35, sustain: 0.05, release: 0.4 },
        }).connect(this.uiDest);
        s.volume.value = -10;
        s.triggerAttackRelease('E5', '8n', now);
        s.triggerAttackRelease('A5', '4n', now + 0.07);
        s.triggerAttackRelease('C#6', '4n', now + 0.14);
        setTimeout(() => s.dispose(), 1200);
        break;
      }

      case 'judge_good':
        this.playTone('E5', '8n', -12, 'sine', this.uiDest);
        this.playTone('G5', '8n', -13, 'sine', this.uiDest, 0.07);
        break;

      case 'judge_wrong':
      case 'judge_interrupt':
        this.playTone('D3', '16n', -12, 'triangle', this.uiDest);
        this.playTone('C#3', '8n', -14, 'triangle', this.uiDest, 0.06);
        break;

      case 'hesitate_appear':
        this.playTone('E5', '16n', -20, 'sine', this.uiDest);
        break;

      case 'msg_jiangyu':
        this.playTone('E5', '16n', -13, 'sine', this.uiDest);
        this.playTone('G5', '16n', -14, 'sine', this.uiDest, 0.08);
        break;

      case 'msg_xiaoman':
      case 'msg_group':
        this.playTone('G5', '32n', -13, 'triangle', this.uiDest);
        this.playTone('C6', '16n', -13, 'triangle', this.uiDest, 0.06);
        break;

      case 'msg_send':
        this.playTone('A5', '32n', -15, 'sine', this.uiDest);
        break;

      case 'msg_recall':
        this.playTone('G4', '16n', -14, 'sine', this.uiDest);
        this.playTone('D4', '8n', -16, 'sine', this.uiDest, 0.07);
        break;

      case 'phone_vibrate': {
        const s = new Tone.Synth({
          oscillator: { type: 'sine' },
          envelope: { attack: 0.01, decay: 0.18, sustain: 0.2, release: 0.05 },
        }).connect(this.sfxDest);
        s.volume.value = -10;
        s.triggerAttackRelease('68Hz', '8n', now);
        s.triggerAttackRelease('68Hz', '8n', now + 0.28);
        setTimeout(() => s.dispose(), 800);
        break;
      }

      case 'thunder': {
        const f = new Tone.Filter(160, 'lowpass').connect(this.sfxDest);
        const n = new Tone.NoiseSynth({
          noise: { type: 'brown' },
          envelope: { attack: 0.05, decay: 1.8, sustain: 0.1, release: 1.2 },
        }).connect(f);
        n.volume.value = -4;
        n.triggerAttackRelease('1m', now);
        setTimeout(() => {
          n.dispose();
          f.dispose();
        }, 3500);
        break;
      }

      case 'rewind':
      case 'tape_stop': {
        const s = new Tone.Synth({ oscillator: { type: 'sawtooth' } }).connect(this.sfxDest);
        s.volume.value = -14;
        s.frequency.setValueAtTime(id === 'rewind' ? 280 : 420, now);
        s.frequency.exponentialRampToValueAtTime(id === 'rewind' ? 880 : 65, now + (id === 'rewind' ? 0.5 : 0.4));
        s.triggerAttackRelease(0.45, now);
        setTimeout(() => s.dispose(), 900);
        break;
      }

      case 'clue_get':
      case 'photo_develop': {
        const s = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.02, decay: 0.4, sustain: 0.1, release: 0.6 },
        }).connect(this.uiDest);
        s.volume.value = -11;
        s.triggerAttackRelease('F5', '8n', now);
        s.triggerAttackRelease('A5', '8n', now + 0.1);
        s.triggerAttackRelease('C6', '4n', now + 0.2);
        setTimeout(() => s.dispose(), 1400);
        break;
      }

      case 'viewfinder_focus':
        this.playTone('C6', '32n', -15, 'sine', this.uiDest);
        this.playTone('C6', '32n', -15, 'sine', this.uiDest, 0.07);
        break;

      case 'door_chime':
        this.playTone('G5', '8n', -14, 'triangle', this.sfxDest);
        this.playTone('E5', '4n', -15, 'triangle', this.sfxDest, 0.18);
        break;

      case 'leaf_flutter':
        this.playTone('D6', '16n', -22, 'sine', this.sfxDest);
        break;

      case 'ui_click':
      case 'diary_chip_snap':
      case 'camera_flip':
        this.playTone('E5', '64n', -18, 'sine', this.uiDest);
        break;

      case 'ui_open':
        this.playTone('D5', '32n', -18, 'sine', this.uiDest);
        this.playTone('G5', '32n', -18, 'sine', this.uiDest, 0.05);
        break;

      case 'ui_close':
        this.playTone('G5', '32n', -18, 'sine', this.uiDest);
        this.playTone('D5', '32n', -18, 'sine', this.uiDest, 0.05);
        break;

      default:
        this.playTone('A4', '32n', -20, 'sine', this.sfxDest);
        break;
    }
  }

  stopAlarm(): void {
    if (this.alarmLoop !== null) {
      clearInterval(this.alarmLoop);
      this.alarmLoop = null;
    }
  }

  private playTone(
    note: string,
    dur: string,
    volDb: number,
    type: 'sine' | 'triangle',
    dest: Tone.ToneAudioNode,
    delay = 0,
  ): void {
    const s = new Tone.Synth({
      oscillator: { type },
      envelope: { attack: 0.005, decay: 0.12, sustain: 0, release: 0.08 },
    }).connect(dest);
    s.volume.value = volDb;
    s.triggerAttackRelease(note, dur, Tone.now() + delay);
    setTimeout(() => s.dispose(), (delay + 0.6) * 1000);
  }
}

export class VoiceBlipController {
  private dest: Tone.ToneAudioNode;
  private lastBlip = 0;

  constructor(dest: Tone.ToneAudioNode) {
    this.dest = dest;
  }

  blip(speaker: CharacterId | undefined, skin: JiangyuSkin): void {
    if (!speaker || speaker === 'you') return;
    const nowPerf = performance.now();
    if (nowPerf - this.lastBlip < 65) return;
    this.lastBlip = nowPerf;

    let oscType: 'sine' | 'triangle' | 'square' | 'sawtooth' = 'sine';
    let baseHz = 340;
    let cutoff = 2800;

    switch (speaker) {
      case 'jiangyu':
        oscType = 'sine';
        baseHz = skin === 'A' ? 285 : 410;
        cutoff = 3000;
        break;
      case 'xiaoman':
        oscType = 'square';
        baseHz = 480;
        cutoff = 2400; // filtered square per 30_音频设计.md
        break;
      case 'zhou':
        oscType = 'triangle';
        baseHz = 185;
        cutoff = 1800;
        break;
      case 'lin':
        oscType = 'sawtooth';
        baseHz = 320;
        cutoff = 2000;
        break;
    }

    const jitter = baseHz * (0.94 + Math.random() * 0.12);
    const filter = new Tone.Filter(cutoff, 'lowpass').connect(this.dest);
    const synth = new Tone.Synth({
      oscillator: { type: oscType },
      envelope: { attack: 0.004, decay: 0.038, sustain: 0, release: 0.02 },
    }).connect(filter);
    synth.volume.value = -19;
    synth.triggerAttackRelease(jitter, '64n', Tone.now());

    eventBus.emit('audio:voice_rms', { rms: 0.55 + Math.random() * 0.35, speaker });

    setTimeout(() => {
      synth.dispose();
      filter.dispose();
    }, 180);
  }
}
