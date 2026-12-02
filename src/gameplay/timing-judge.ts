import { TIMING_WINDOW } from '../config/constants';
import type { GestureType, JudgeResult } from '../types/resources';
import { eventBus } from '../utils/event-bus';

export interface ActiveAnchor {
  word: string;
  expectedGesture: GestureType;
  node: string;
  anchorAudioTime: number;
  resolved: boolean;
}

export interface TimingJudgeOutput {
  result: JudgeResult;
  deltaMs: number;
  node: string;
  gesture?: GestureType;
}

/**
 * Pure evaluation function (testable without audio context)
 */
export function evaluateTiming(
  inputTimeSec: number,
  anchorTimeSec: number,
  inputGesture: GestureType,
  expectedGesture: GestureType,
  assistMode = false,
): { result: JudgeResult; deltaMs: number } {
  const deltaMs = Math.round((inputTimeSec - anchorTimeSec) * 1000);
  const perfectWin = assistMode ? TIMING_WINDOW.ASSIST_PERFECT_MS : TIMING_WINDOW.PERFECT_MS;
  const goodWin = assistMode ? TIMING_WINDOW.ASSIST_GOOD_MS : TIMING_WINDOW.GOOD_MS;

  if (deltaMs < -goodWin) {
    return { result: 'interrupt', deltaMs };
  }
  if (deltaMs > goodWin) {
    return { result: 'miss', deltaMs };
  }
  if (inputGesture !== expectedGesture) {
    return { result: 'wrongType', deltaMs };
  }
  if (Math.abs(deltaMs) <= perfectWin) {
    return { result: 'perfect', deltaMs };
  }
  return { result: 'good', deltaMs };
}

export class TimingJudge {
  private active: ActiveAnchor | null = null;
  private getNow: () => number;
  private isAssist: () => boolean;
  private lastResult: JudgeResult = 'miss';

  constructor(getNow: () => number, isAssist: () => boolean) {
    this.getNow = getNow;
    this.isAssist = isAssist;
  }

  arm(word: string, expectedGesture: GestureType, node: string, anchorAudioTime: number): void {
    this.active = {
      word,
      expectedGesture,
      node,
      anchorAudioTime,
      resolved: false,
    };
    this.lastResult = 'miss';
    eventBus.emit('anchor:armed', { word, gesture: expectedGesture, node, anchorAudioTime });
  }

  getActive(): ActiveAnchor | null {
    return this.active;
  }

  hasPendingAnchor(): boolean {
    return this.active !== null && !this.active.resolved;
  }

  submitGesture(gesture: GestureType): TimingJudgeOutput | null {
    if (!this.active || this.active.resolved) return null;
    const now = this.getNow();
    const { result, deltaMs } = evaluateTiming(
      now,
      this.active.anchorAudioTime,
      gesture,
      this.active.expectedGesture,
      this.isAssist(),
    );
    this.active.resolved = true;
    this.lastResult = result;
    const out: TimingJudgeOutput = {
      result,
      deltaMs,
      node: this.active.node,
      gesture,
    };
    eventBus.emit('anchor:judged', out);
    return out;
  }

  /** Called when the dialogue line completes without player input */
  finalizeIfUnresolved(): JudgeResult {
    if (!this.active) return this.lastResult;
    if (!this.active.resolved) {
      this.active.resolved = true;
      this.lastResult = 'miss';
      eventBus.emit('anchor:judged', {
        node: this.active.node,
        result: 'miss',
        deltaMs: 9999,
      });
    }
    const r = this.lastResult;
    this.clear();
    return r;
  }

  getLastResult(): JudgeResult {
    return this.lastResult;
  }

  clear(): void {
    this.active = null;
    eventBus.emit('anchor:cleared');
  }
}
