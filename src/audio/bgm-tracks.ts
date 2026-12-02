import type { BgmId } from '../types/resources';

export interface BgmTrackSpec {
  id: BgmId;
  bpm: number;
  loopMeasures: number;
  oneShot?: boolean;
  /** L1: Warm pad / bass chords per measure */
  chords: { time: string; notes: string[]; dur: string }[];
  /** L2: Gentle pulse / arpeggio notes */
  arp: { time: string; note: string; dur: string; vel: number }[];
  /** L3: Counter-harmony / bell notes */
  harmony: { time: string; note: string; dur: string; vel: number }[];
  /** L4: Lead melody featuring Jiangyu's 5-note motif (E5-G5-A5-G5-D5) */
  melody: { time: string; note: string; dur: string; vel: number }[];
  leadVoice: 'piano' | 'musicbox' | 'epiano' | 'guitar' | 'flute';
}

export const BGM_TRACKS: Record<BgmId, BgmTrackSpec> = {
  theme: {
    id: 'theme',
    bpm: 82,
    loopMeasures: 8,
    leadVoice: 'piano',
    chords: [
      { time: '0:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
      { time: '1:0:0', notes: ['D3', 'A3', 'C4', 'F4'], dur: '1m' },
      { time: '2:0:0', notes: ['Bb2', 'A3', 'D4', 'F4'], dur: '1m' },
      { time: '3:0:0', notes: ['C3', 'G3', 'Bb3', 'E4'], dur: '1m' },
      { time: '4:0:0', notes: ['A2', 'G3', 'C4', 'E4'], dur: '1m' },
      { time: '5:0:0', notes: ['D3', 'F3', 'A3', 'C4'], dur: '1m' },
      { time: '6:0:0', notes: ['G2', 'F3', 'Bb3', 'D4'], dur: '1m' },
      { time: '7:0:0', notes: ['C3', 'G3', 'Bb3', 'D4'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'F3', dur: '8n', vel: 0.35 },
      { time: '0:1:0', note: 'C4', dur: '8n', vel: 0.32 },
      { time: '0:2:0', note: 'E4', dur: '8n', vel: 0.36 },
      { time: '0:3:0', note: 'A4', dur: '8n', vel: 0.3 },
      { time: '1:0:0', note: 'D3', dur: '8n', vel: 0.35 },
      { time: '1:1:0', note: 'A3', dur: '8n', vel: 0.32 },
      { time: '1:2:0', note: 'C4', dur: '8n', vel: 0.34 },
      { time: '1:3:0', note: 'F4', dur: '8n', vel: 0.3 },
      { time: '2:0:0', note: 'Bb2', dur: '8n', vel: 0.35 },
      { time: '2:1:0', note: 'F3', dur: '8n', vel: 0.32 },
      { time: '2:2:0', note: 'A3', dur: '8n', vel: 0.34 },
      { time: '2:3:0', note: 'D4', dur: '8n', vel: 0.3 },
      { time: '3:0:0', note: 'C3', dur: '8n', vel: 0.35 },
      { time: '3:1:0', note: 'G3', dur: '8n', vel: 0.32 },
      { time: '3:2:0', note: 'Bb3', dur: '8n', vel: 0.34 },
      { time: '3:3:0', note: 'E4', dur: '8n', vel: 0.3 },
    ],
    harmony: [
      { time: '0:2:0', note: 'C5', dur: '2n', vel: 0.35 },
      { time: '2:2:0', note: 'A4', dur: '2n', vel: 0.35 },
      { time: '4:2:0', note: 'C5', dur: '2n', vel: 0.35 },
      { time: '6:2:0', note: 'Bb4', dur: '2n', vel: 0.35 },
    ],
    // Jiangyu 5-note motif: E5 - G5 - A5 - G5 - D5
    melody: [
      { time: '0:0:0', note: 'E5', dur: '8n', vel: 0.65 },
      { time: '0:0:2', note: 'G5', dur: '8n', vel: 0.7 },
      { time: '0:1:0', note: 'A5', dur: '4n.', vel: 0.76 },
      { time: '0:2:2', note: 'G5', dur: '8n', vel: 0.64 },
      { time: '0:3:0', note: 'D5', dur: '2n', vel: 0.6 },
      { time: '2:0:0', note: 'C5', dur: '4n', vel: 0.6 },
      { time: '2:1:0', note: 'D5', dur: '4n', vel: 0.64 },
      { time: '2:2:0', note: 'F5', dur: '4n', vel: 0.68 },
      { time: '2:3:0', note: 'E5', dur: '2n', vel: 0.62 },
      { time: '4:0:0', note: 'E5', dur: '8n', vel: 0.66 },
      { time: '4:0:2', note: 'G5', dur: '8n', vel: 0.7 },
      { time: '4:1:0', note: 'A5', dur: '4n.', vel: 0.78 },
      { time: '4:2:2', note: 'G5', dur: '8n', vel: 0.64 },
      { time: '4:3:0', note: 'D5', dur: '2n', vel: 0.58 },
      { time: '6:1:0', note: 'A4', dur: '4n', vel: 0.56 },
      { time: '6:2:0', note: 'C5', dur: '4n', vel: 0.6 },
      { time: '7:0:0', note: 'D5', dur: '2n.', vel: 0.55 },
    ],
  },

  daily: {
    id: 'daily',
    bpm: 108,
    loopMeasures: 4,
    leadVoice: 'guitar',
    chords: [
      { time: '0:0:0', notes: ['C3', 'E3', 'G3', 'B3'], dur: '1m' },
      { time: '1:0:0', notes: ['A2', 'E3', 'G3', 'C4'], dur: '1m' },
      { time: '2:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
      { time: '3:0:0', notes: ['G2', 'D3', 'G3', 'B3'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'C4', dur: '8n', vel: 0.4 },
      { time: '0:1:2', note: 'G4', dur: '8n', vel: 0.35 },
      { time: '0:2:0', note: 'E4', dur: '8n', vel: 0.38 },
      { time: '1:0:0', note: 'A3', dur: '8n', vel: 0.4 },
      { time: '1:1:2', note: 'E4', dur: '8n', vel: 0.35 },
      { time: '2:0:0', note: 'F4', dur: '8n', vel: 0.4 },
      { time: '2:2:0', note: 'C4', dur: '8n', vel: 0.38 },
      { time: '3:0:0', note: 'G4', dur: '8n', vel: 0.4 },
      { time: '3:2:0', note: 'D4', dur: '8n', vel: 0.38 },
    ],
    harmony: [
      { time: '0:2:0', note: 'B4', dur: '4n', vel: 0.32 },
      { time: '2:2:0', note: 'A4', dur: '4n', vel: 0.32 },
    ],
    melody: [
      { time: '0:0:0', note: 'E5', dur: '8n', vel: 0.62 },
      { time: '0:0:2', note: 'G5', dur: '8n', vel: 0.65 },
      { time: '0:1:0', note: 'A5', dur: '4n', vel: 0.7 },
      { time: '0:2:2', note: 'G5', dur: '8n', vel: 0.6 },
      { time: '0:3:0', note: 'D5', dur: '4n.', vel: 0.58 },
      { time: '2:0:0', note: 'C5', dur: '8n', vel: 0.6 },
      { time: '2:1:0', note: 'E5', dur: '8n', vel: 0.64 },
      { time: '2:2:0', note: 'G5', dur: '4n', vel: 0.66 },
      { time: '3:0:0', note: 'D5', dur: '2n', vel: 0.56 },
    ],
  },

  seat7: {
    id: 'seat7',
    bpm: 70,
    loopMeasures: 4,
    leadVoice: 'musicbox',
    chords: [
      { time: '0:0:0', notes: ['A2', 'E3', 'B3', 'C4'], dur: '1m' },
      { time: '1:0:0', notes: ['F2', 'C3', 'G3', 'A3'], dur: '1m' },
      { time: '2:0:0', notes: ['D3', 'A3', 'E4', 'F4'], dur: '1m' },
      { time: '3:0:0', notes: ['E2', 'B2', 'E3', 'G3'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'A4', dur: '4n', vel: 0.3 },
      { time: '0:2:0', note: 'E5', dur: '4n', vel: 0.28 },
      { time: '1:0:0', note: 'F4', dur: '4n', vel: 0.3 },
      { time: '1:2:0', note: 'C5', dur: '4n', vel: 0.28 },
      { time: '2:0:0', note: 'D4', dur: '4n', vel: 0.3 },
      { time: '3:0:0', note: 'E4', dur: '4n', vel: 0.3 },
    ],
    harmony: [
      { time: '1:1:0', note: 'G5', dur: '2n', vel: 0.28 },
      { time: '3:1:0', note: 'B4', dur: '2n', vel: 0.28 },
    ],
    melody: [
      { time: '0:1:0', note: 'E5', dur: '4n', vel: 0.58 },
      { time: '0:2:0', note: 'G5', dur: '4n', vel: 0.62 },
      { time: '0:3:0', note: 'A5', dur: '2n', vel: 0.65 },
      { time: '1:2:0', note: 'G5', dur: '4n', vel: 0.55 },
      { time: '1:3:0', note: 'D5', dur: '2n', vel: 0.52 },
      { time: '2:2:0', note: 'C5', dur: '4n', vel: 0.52 },
      { time: '3:0:0', note: 'B4', dur: '2n.', vel: 0.48 },
    ],
  },

  heartbeat: {
    id: 'heartbeat',
    bpm: 88,
    loopMeasures: 4,
    leadVoice: 'epiano',
    chords: [
      { time: '0:0:0', notes: ['D3', 'A3', 'C#4', 'F#4'], dur: '1m' },
      { time: '1:0:0', notes: ['B2', 'F#3', 'A3', 'D4'], dur: '1m' },
      { time: '2:0:0', notes: ['G2', 'D3', 'F#3', 'B3'], dur: '1m' },
      { time: '3:0:0', notes: ['A2', 'E3', 'G3', 'C#4'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'D3', dur: '8n', vel: 0.36 },
      { time: '0:1:0', note: 'A3', dur: '8n', vel: 0.32 },
      { time: '0:2:0', note: 'D4', dur: '8n', vel: 0.36 },
      { time: '1:0:0', note: 'B2', dur: '8n', vel: 0.36 },
      { time: '1:2:0', note: 'F#3', dur: '8n', vel: 0.34 },
      { time: '2:0:0', note: 'G2', dur: '8n', vel: 0.36 },
      { time: '2:2:0', note: 'D3', dur: '8n', vel: 0.34 },
      { time: '3:0:0', note: 'A2', dur: '8n', vel: 0.36 },
    ],
    harmony: [
      { time: '0:2:0', note: 'F#4', dur: '2n', vel: 0.34 },
      { time: '2:2:0', note: 'B4', dur: '2n', vel: 0.34 },
    ],
    // Motif transposed to D major: C#5-E5-F#5-E5-B4
    melody: [
      { time: '0:0:0', note: 'C#5', dur: '8n', vel: 0.62 },
      { time: '0:0:2', note: 'E5', dur: '8n', vel: 0.66 },
      { time: '0:1:0', note: 'F#5', dur: '4n.', vel: 0.72 },
      { time: '0:2:2', note: 'E5', dur: '8n', vel: 0.6 },
      { time: '0:3:0', note: 'B4', dur: '2n', vel: 0.58 },
      { time: '2:1:0', note: 'A4', dur: '4n', vel: 0.56 },
      { time: '2:2:0', note: 'D5', dur: '4n', vel: 0.62 },
      { time: '3:0:0', note: 'C#5', dur: '2n', vel: 0.55 },
    ],
  },

  rain: {
    id: 'rain',
    bpm: 72,
    loopMeasures: 4,
    leadVoice: 'epiano',
    chords: [
      { time: '0:0:0', notes: ['Eb3', 'G3', 'Bb3', 'D4'], dur: '1m' },
      { time: '1:0:0', notes: ['C3', 'G3', 'Bb3', 'Eb4'], dur: '1m' },
      { time: '2:0:0', notes: ['Ab2', 'Eb3', 'G3', 'C4'], dur: '1m' },
      { time: '3:0:0', notes: ['Bb2', 'F3', 'Ab3', 'D4'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'Eb4', dur: '4n', vel: 0.3 },
      { time: '0:2:0', note: 'Bb4', dur: '4n', vel: 0.28 },
      { time: '1:0:0', note: 'C4', dur: '4n', vel: 0.3 },
      { time: '2:0:0', note: 'Ab3', dur: '4n', vel: 0.3 },
      { time: '3:0:0', note: 'Bb3', dur: '4n', vel: 0.3 },
    ],
    harmony: [
      { time: '1:1:0', note: 'G4', dur: '2n', vel: 0.3 },
      { time: '3:1:0', note: 'F4', dur: '2n', vel: 0.3 },
    ],
    // Motif transposed to Eb major: D5-F5-G5-F5-C5
    melody: [
      { time: '0:1:0', note: 'D5', dur: '8n', vel: 0.58 },
      { time: '0:1:2', note: 'F5', dur: '8n', vel: 0.62 },
      { time: '0:2:0', note: 'G5', dur: '4n.', vel: 0.68 },
      { time: '0:3:2', note: 'F5', dur: '8n', vel: 0.56 },
      { time: '1:0:0', note: 'C5', dur: '2n', vel: 0.54 },
      { time: '2:2:0', note: 'Bb4', dur: '4n', vel: 0.52 },
      { time: '3:0:0', note: 'C5', dur: '2n.', vel: 0.5 },
    ],
  },

  night2312: {
    id: 'night2312',
    bpm: 65,
    loopMeasures: 4,
    leadVoice: 'musicbox',
    chords: [
      { time: '0:0:0', notes: ['Bb2', 'F3', 'A3', 'D4'], dur: '1m' },
      { time: '1:0:0', notes: ['G2', 'D3', 'F3', 'Bb3'], dur: '1m' },
      { time: '2:0:0', notes: ['Eb3', 'G3', 'Bb3', 'D4'], dur: '1m' },
      { time: '3:0:0', notes: ['F2', 'C3', 'Eb3', 'A3'], dur: '1m' },
    ],
    arp: [
      { time: '0:2:0', note: 'F4', dur: '2n', vel: 0.25 },
      { time: '2:2:0', note: 'G4', dur: '2n', vel: 0.25 },
    ],
    harmony: [{ time: '1:2:0', note: 'D5', dur: '2n', vel: 0.26 }],
    // Motif augmented in Bb: A4-C5-D5-C5-G4
    melody: [
      { time: '0:0:0', note: 'A4', dur: '2n', vel: 0.52 },
      { time: '0:2:0', note: 'C5', dur: '2n', vel: 0.55 },
      { time: '1:0:0', note: 'D5', dur: '2n.', vel: 0.6 },
      { time: '2:0:0', note: 'C5', dur: '2n', vel: 0.52 },
      { time: '2:2:0', note: 'G4', dur: '1m', vel: 0.48 },
    ],
  },

  xiaoman: {
    id: 'xiaoman',
    bpm: 124,
    loopMeasures: 4,
    leadVoice: 'guitar',
    chords: [
      { time: '0:0:0', notes: ['G3', 'B3', 'D4'], dur: '2n' },
      { time: '0:2:0', notes: ['D3', 'F#3', 'A3'], dur: '2n' },
      { time: '1:0:0', notes: ['E3', 'G3', 'B3'], dur: '1m' },
      { time: '2:0:0', notes: ['C3', 'E3', 'G3'], dur: '1m' },
      { time: '3:0:0', notes: ['D3', 'F#3', 'A3'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'G4', dur: '8n', vel: 0.45 },
      { time: '0:1:0', note: 'B4', dur: '8n', vel: 0.42 },
      { time: '0:2:0', note: 'D5', dur: '8n', vel: 0.45 },
      { time: '1:0:0', note: 'E4', dur: '8n', vel: 0.44 },
      { time: '1:2:0', note: 'B4', dur: '8n', vel: 0.42 },
      { time: '2:0:0', note: 'C5', dur: '8n', vel: 0.45 },
      { time: '3:0:0', note: 'D5', dur: '8n', vel: 0.45 },
    ],
    harmony: [{ time: '2:2:0', note: 'E5', dur: '4n', vel: 0.36 }],
    melody: [
      { time: '0:0:0', note: 'D5', dur: '8n', vel: 0.66 },
      { time: '0:0:2', note: 'E5', dur: '8n', vel: 0.68 },
      { time: '0:1:0', note: 'G5', dur: '8n', vel: 0.72 },
      { time: '0:2:0', note: 'A5', dur: '8n', vel: 0.74 },
      { time: '0:2:2', note: 'G5', dur: '8n', vel: 0.66 },
      { time: '0:3:0', note: 'D5', dur: '4n', vel: 0.64 },
      { time: '2:0:0', note: 'E5', dur: '8n', vel: 0.66 },
      { time: '2:1:0', note: 'G5', dur: '8n', vel: 0.7 },
      { time: '3:0:0', note: 'F#5', dur: '2n', vel: 0.64 },
    ],
  },

  finale: {
    id: 'finale',
    bpm: 76,
    loopMeasures: 8,
    leadVoice: 'piano',
    chords: [
      { time: '0:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
      { time: '1:0:0', notes: ['D3', 'F3', 'A3', 'C4'], dur: '1m' },
      { time: '2:0:0', notes: ['Bb2', 'F3', 'A3', 'D4'], dur: '1m' },
      { time: '3:0:0', notes: ['C3', 'G3', 'Bb3', 'E4'], dur: '1m' },
      { time: '4:0:0', notes: ['D3', 'F3', 'A3', 'E4'], dur: '1m' },
      { time: '5:0:0', notes: ['Bb2', 'D3', 'F3', 'A3'], dur: '1m' },
      { time: '6:0:0', notes: ['G2', 'D3', 'F3', 'Bb3'], dur: '1m' },
      { time: '7:0:0', notes: ['A2', 'E3', 'G3', 'C#4'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'F3', dur: '8n', vel: 0.42 },
      { time: '0:1:0', note: 'C4', dur: '8n', vel: 0.4 },
      { time: '0:2:0', note: 'F4', dur: '8n', vel: 0.42 },
      { time: '4:0:0', note: 'D3', dur: '8n', vel: 0.45 },
      { time: '4:1:0', note: 'A3', dur: '8n', vel: 0.42 },
      { time: '4:2:0', note: 'D4', dur: '8n', vel: 0.45 },
    ],
    harmony: [
      { time: '0:0:0', note: 'C5', dur: '1m', vel: 0.4 },
      { time: '4:0:0', note: 'F5', dur: '1m', vel: 0.44 },
    ],
    melody: [
      { time: '0:0:0', note: 'E5', dur: '8n', vel: 0.72 },
      { time: '0:0:2', note: 'G5', dur: '8n', vel: 0.76 },
      { time: '0:1:0', note: 'A5', dur: '4n.', vel: 0.84 },
      { time: '0:2:2', note: 'G5', dur: '8n', vel: 0.72 },
      { time: '0:3:0', note: 'D5', dur: '2n', vel: 0.7 },
      { time: '4:0:0', note: 'E5', dur: '8n', vel: 0.76 },
      { time: '4:0:2', note: 'G5', dur: '8n', vel: 0.8 },
      { time: '4:1:0', note: 'A5', dur: '2n', vel: 0.88 },
      { time: '4:3:0', note: 'G5', dur: '4n', vel: 0.75 },
      { time: '5:0:0', note: 'D5', dur: '1m', vel: 0.72 },
    ],
  },

  rewind: {
    id: 'rewind',
    bpm: 132,
    loopMeasures: 2,
    oneShot: true,
    leadVoice: 'musicbox',
    chords: [{ time: '0:0:0', notes: ['D3', 'Ab3', 'C4'], dur: '2m' }],
    arp: [],
    harmony: [],
    // Reversed motif D5-G5-A5-G5-E5 pitching down
    melody: [
      { time: '0:0:0', note: 'D5', dur: '16n', vel: 0.75 },
      { time: '0:0:2', note: 'G5', dur: '16n', vel: 0.72 },
      { time: '0:1:0', note: 'A5', dur: '16n', vel: 0.7 },
      { time: '0:1:2', note: 'G5', dur: '16n', vel: 0.65 },
      { time: '0:2:0', note: 'E5', dur: '8n', vel: 0.6 },
      { time: '0:3:0', note: 'C5', dur: '8n', vel: 0.55 },
      { time: '1:0:0', note: 'Ab4', dur: '4n', vel: 0.45 },
      { time: '1:2:0', note: 'F4', dur: '2n', vel: 0.35 },
    ],
  },

  end_te: {
    id: 'end_te',
    bpm: 84,
    loopMeasures: 8,
    leadVoice: 'piano',
    chords: [
      { time: '0:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
      { time: '1:0:0', notes: ['Bb2', 'D3', 'F3', 'A3'], dur: '1m' },
      { time: '2:0:0', notes: ['C3', 'G3', 'Bb3', 'E4'], dur: '1m' },
      { time: '3:0:0', notes: ['F3', 'A3', 'C4', 'F4'], dur: '1m' },
      { time: '4:0:0', notes: ['D3', 'F3', 'A3', 'C4'], dur: '1m' },
      { time: '5:0:0', notes: ['Bb2', 'F3', 'A3', 'D4'], dur: '1m' },
      { time: '6:0:0', notes: ['G2', 'D3', 'F3', 'Bb3'], dur: '1m' },
      { time: '7:0:0', notes: ['F3', 'A3', 'C4', 'F4'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'F4', dur: '8n', vel: 0.4 },
      { time: '0:2:0', note: 'C5', dur: '8n', vel: 0.38 },
      { time: '1:0:0', note: 'Bb4', dur: '8n', vel: 0.4 },
      { time: '3:0:0', note: 'F5', dur: '4n', vel: 0.42 },
    ],
    harmony: [
      { time: '0:0:0', note: 'A4', dur: '1m', vel: 0.4 },
      { time: '3:0:0', note: 'C5', dur: '1m', vel: 0.44 },
    ],
    // True Ending: Motif FINALLY resolves upward to tonic F5!
    melody: [
      { time: '0:0:0', note: 'E5', dur: '8n', vel: 0.72 },
      { time: '0:0:2', note: 'G5', dur: '8n', vel: 0.76 },
      { time: '0:1:0', note: 'A5', dur: '4n.', vel: 0.84 },
      { time: '0:2:2', note: 'G5', dur: '8n', vel: 0.72 },
      { time: '0:3:0', note: 'D5', dur: '2n', vel: 0.68 },
      { time: '2:0:0', note: 'E5', dur: '4n', vel: 0.74 },
      { time: '2:1:0', note: 'G5', dur: '4n', vel: 0.78 },
      { time: '2:2:0', note: 'F5', dur: '1m', vel: 0.86 },
      { time: '4:0:0', note: 'E5', dur: '8n', vel: 0.72 },
      { time: '4:0:2', note: 'G5', dur: '8n', vel: 0.76 },
      { time: '4:1:0', note: 'A5', dur: '4n.', vel: 0.84 },
      { time: '4:2:2', note: 'G5', dur: '8n', vel: 0.72 },
      { time: '4:3:0', note: 'F5', dur: '1m', vel: 0.82 },
    ],
  },

  end_ge: {
    id: 'end_ge',
    bpm: 86,
    loopMeasures: 4,
    leadVoice: 'guitar',
    chords: [
      { time: '0:0:0', notes: ['G3', 'B3', 'D4', 'F#4'], dur: '1m' },
      { time: '1:0:0', notes: ['E3', 'G3', 'B3', 'D4'], dur: '1m' },
      { time: '2:0:0', notes: ['C3', 'E3', 'G3', 'B3'], dur: '1m' },
      { time: '3:0:0', notes: ['D3', 'F#3', 'A3', 'C4'], dur: '1m' },
    ],
    arp: [
      { time: '0:0:0', note: 'G4', dur: '8n', vel: 0.4 },
      { time: '0:2:0', note: 'D5', dur: '8n', vel: 0.36 },
      { time: '2:0:0', note: 'C5', dur: '8n', vel: 0.4 },
    ],
    harmony: [{ time: '1:0:0', note: 'B4', dur: '1m', vel: 0.35 }],
    melody: [
      { time: '0:0:0', note: 'E5', dur: '8n', vel: 0.66 },
      { time: '0:0:2', note: 'G5', dur: '8n', vel: 0.7 },
      { time: '0:1:0', note: 'A5', dur: '4n.', vel: 0.74 },
      { time: '0:2:2', note: 'G5', dur: '8n', vel: 0.64 },
      { time: '0:3:0', note: 'D5', dur: '2n', vel: 0.62 },
      { time: '2:1:0', note: 'B4', dur: '4n', vel: 0.6 },
      { time: '2:2:0', note: 'D5', dur: '2n', vel: 0.62 },
    ],
  },

  end_ne: {
    id: 'end_ne',
    bpm: 78,
    loopMeasures: 4,
    leadVoice: 'epiano',
    chords: [
      { time: '0:0:0', notes: ['C3', 'E3', 'G3', 'B3'], dur: '1m' },
      { time: '1:0:0', notes: ['A2', 'E3', 'G3', 'C4'], dur: '1m' },
      { time: '2:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
      { time: '3:0:0', notes: ['G2', 'D3', 'G3', 'B3'], dur: '1m' },
    ],
    arp: [],
    harmony: [{ time: '0:2:0', note: 'G4', dur: '2n', vel: 0.3 }],
    melody: [
      { time: '0:0:0', note: 'E5', dur: '4n', vel: 0.58 },
      { time: '0:1:0', note: 'G5', dur: '4n', vel: 0.6 },
      { time: '0:2:0', note: 'A5', dur: '2n', vel: 0.64 },
      { time: '1:0:0', note: 'G5', dur: '4n', vel: 0.56 },
      { time: '1:1:0', note: 'D5', dur: '2n.', vel: 0.54 },
      { time: '2:2:0', note: 'C5', dur: '2n', vel: 0.52 },
    ],
  },

  end_be: {
    id: 'end_be',
    bpm: 64,
    loopMeasures: 4,
    oneShot: true,
    leadVoice: 'piano',
    chords: [{ time: '0:0:0', notes: ['D3', 'A3'], dur: '2m' }],
    arp: [],
    harmony: [],
    // Bad Ending: cuts off at the 4th note G5 (never reaches D5)!
    melody: [
      { time: '0:0:0', note: 'E5', dur: '4n', vel: 0.54 },
      { time: '0:1:0', note: 'G5', dur: '4n', vel: 0.58 },
      { time: '0:2:0', note: 'A5', dur: '2n', vel: 0.62 },
      { time: '1:0:0', note: 'G5', dur: '4n', vel: 0.52 },
      { time: '1:1:0', note: 'D5', dur: '2n', vel: 0.45 },
      { time: '2:1:0', note: 'E5', dur: '4n', vel: 0.52 },
      { time: '2:2:0', note: 'G5', dur: '4n', vel: 0.56 },
      { time: '2:3:0', note: 'A5', dur: '2n', vel: 0.6 },
      { time: '3:1:0', note: 'G5', dur: '8n', vel: 0.58 }, // Abrupt cutoff!
    ],
  },

  end_he: {
    id: 'end_he',
    bpm: 68,
    loopMeasures: 4,
    leadVoice: 'musicbox',
    chords: [
      { time: '0:0:0', notes: ['F3', 'C4', 'A4'], dur: '2m' },
      { time: '2:0:0', notes: ['Bb2', 'F3', 'D4'], dur: '2m' },
    ],
    arp: [],
    harmony: [],
    // Hidden Ending: Pure high-octave music box motif E6-G6-A6-G6-D6
    melody: [
      { time: '0:0:0', note: 'E6', dur: '4n', vel: 0.55 },
      { time: '0:1:0', note: 'G6', dur: '4n', vel: 0.58 },
      { time: '0:2:0', note: 'A6', dur: '2n', vel: 0.62 },
      { time: '1:1:0', note: 'G6', dur: '4n', vel: 0.54 },
      { time: '1:2:0', note: 'D6', dur: '2n.', vel: 0.5 },
      { time: '2:2:0', note: 'C6', dur: '2n', vel: 0.48 },
      { time: '3:0:0', note: 'A5', dur: '1m', vel: 0.45 },
    ],
  },
};
