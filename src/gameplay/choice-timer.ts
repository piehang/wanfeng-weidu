import { eventBus } from '../utils/event-bus';

export interface ChoiceTimerOptions {
  node: string;
  totalSeconds: number;
  hesitateSeconds: number;
  speedMode: 'normal' | 'slow' | 'off';
  onTick?: (remaining: number, total: number, progress: number) => void;
  onHesitate?: () => void;
  onExpire?: () => void;
}

/**
 * Silence & hesitation countdown timer with `visibilitychange` pause compensation.
 */
export class ChoiceTimer {
  private rafId: number | null = null;
  private running = false;
  private paused = false;
  private elapsed = 0;
  private lastPerfTime = 0;
  private hesitateFired = false;
  private opts: ChoiceTimerOptions | null = null;
  private boundVisHandler: () => void;

  constructor() {
    this.boundVisHandler = () => {
      if (document.hidden) {
        this.paused = true;
      } else if (this.running) {
        this.paused = false;
        this.lastPerfTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', this.boundVisHandler);
  }

  start(options: ChoiceTimerOptions): void {
    this.stop();
    this.opts = options;
    this.elapsed = 0;
    this.hesitateFired = false;

    if (options.speedMode === 'off') {
      // No pressure mode: show hesitation option immediately after 1.5s, never auto-expire
      this.running = true;
      this.lastPerfTime = performance.now();
      if (options.hesitateSeconds > 0) {
        setTimeout(() => {
          if (this.running && !this.hesitateFired && this.opts === options) {
            this.hesitateFired = true;
            options.onHesitate?.();
            eventBus.emit('timer:hesitate_show', { node: options.node });
          }
        }, 1500);
      }
      options.onTick?.(options.totalSeconds, options.totalSeconds, 0);
      return;
    }

    const mult = options.speedMode === 'slow' ? 1.5 : 1.0;
    const effectiveTotal = options.totalSeconds * mult;
    const effectiveHesitate = options.hesitateSeconds * mult;

    this.running = true;
    this.paused = document.hidden;
    this.lastPerfTime = performance.now();

    const loop = (now: number) => {
      if (!this.running || !this.opts) return;
      if (!this.paused) {
        const dt = Math.min((now - this.lastPerfTime) / 1000, 0.25);
        this.elapsed += dt;
      }
      this.lastPerfTime = now;

      const remaining = Math.max(0, effectiveTotal - this.elapsed);
      const progress = Math.min(1, this.elapsed / effectiveTotal);

      this.opts.onTick?.(remaining, effectiveTotal, progress);
      eventBus.emit('timer:tick', { remaining, total: effectiveTotal, progress });

      if (!this.hesitateFired && effectiveHesitate > 0 && this.elapsed >= effectiveHesitate) {
        this.hesitateFired = true;
        this.opts.onHesitate?.();
        eventBus.emit('timer:hesitate_show', { node: this.opts.node });
      }

      if (this.elapsed >= effectiveTotal) {
        const cb = this.opts.onExpire;
        const node = this.opts.node;
        this.stop();
        cb?.();
        eventBus.emit('timer:expired', { node });
        return;
      }

      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    this.paused = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.opts = null;
  }

  dispose(): void {
    this.stop();
    document.removeEventListener('visibilitychange', this.boundVisHandler);
  }
}
