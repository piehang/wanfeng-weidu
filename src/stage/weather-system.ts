import * as PIXI from 'pixi.js';

type WeatherMode = 'none' | 'dust' | 'rain' | 'dusk_glow';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  kind: 'rain' | 'dust' | 'leaf';
}

export class WeatherSystem {
  public readonly container = new PIXI.Container();
  private graphics = new PIXI.Graphics();
  private mode: WeatherMode = 'none';
  private particles: Particle[] = [];
  private leaves: Particle[] = [];
  private width = 1280;
  private height = 720;

  constructor() {
    this.container.addChild(this.graphics);
  }

  setMode(mode: WeatherMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.particles = [];

    if (mode === 'rain') {
      for (let i = 0; i < 140; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: -160 - Math.random() * 70,
          vy: 760 + Math.random() * 320,
          size: 16 + Math.random() * 18,
          alpha: 0.25 + Math.random() * 0.4,
          rot: 0,
          vrot: 0,
          life: 0,
          maxLife: 1,
          kind: 'rain',
        });
      }
    } else if (mode === 'dust' || mode === 'dusk_glow') {
      const count = mode === 'dusk_glow' ? 42 : 28;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: 8 + Math.random() * 14,
          vy: -4 - Math.random() * 10,
          size: 2 + Math.random() * 3.5,
          alpha: 0.2 + Math.random() * 0.45,
          rot: Math.random() * Math.PI * 2,
          vrot: 0.5,
          life: Math.random() * 6,
          maxLife: 6,
          kind: 'dust',
        });
      }
    }
  }

  /** Triggered on beneficial silence Q+1 (`# fx:leaf_drift`) */
  spawnLeafDrift(): void {
    for (let i = 0; i < 14; i++) {
      this.leaves.push({
        x: this.width + Math.random() * 200,
        y: Math.random() * this.height * 0.65,
        vx: -90 - Math.random() * 80,
        vy: 35 + Math.random() * 45,
        size: 7 + Math.random() * 6,
        alpha: 0.85,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.5,
        life: 0,
        maxLife: 4.5 + Math.random() * 2,
        kind: 'leaf',
      });
    }
  }

  update(dt: number): void {
    const g = this.graphics;
    g.clear();

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life += dt;

      if (p.kind === 'rain') {
        if (p.y > this.height + 20 || p.x < -30) {
          p.x = Math.random() * (this.width + 200);
          p.y = -30;
        }
        g.lineStyle(1.4, 0xcce0ff, p.alpha);
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - 4, p.y + p.size);
      } else if (p.kind === 'dust') {
        if (p.x > this.width + 10) p.x = -10;
        if (p.y < -10) p.y = this.height + 10;
        const pulse = 0.55 + 0.45 * Math.sin(p.life * 2.2);
        const color = this.mode === 'dusk_glow' ? 0xffd79e : 0xfff8dc;
        g.beginFill(color, p.alpha * pulse);
        g.drawCircle(p.x, p.y, p.size);
        g.endFill();
      }
    }

    // Update drifting leaves
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const lf = this.leaves[i];
      lf.life += dt;
      lf.x += (lf.vx + Math.sin(lf.life * 3) * 28) * dt;
      lf.y += (lf.vy + Math.cos(lf.life * 2.2) * 16) * dt;
      lf.rot += lf.vrot * dt;
      const fade = Math.max(0, 1 - lf.life / lf.maxLife);
      if (fade <= 0 || lf.x < -40 || lf.y > this.height + 40) {
        this.leaves.splice(i, 1);
        continue;
      }
      g.beginFill(0x9fc27a, lf.alpha * fade);
      g.drawEllipse(lf.x, lf.y, lf.size, lf.size * 0.48);
      g.endFill();
    }
  }
}
