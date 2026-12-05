import * as PIXI from 'pixi.js';

interface PreloadItem {
  url: string;
  label: string;
}

const BG_FILES = [
  'rooftop_dusk.webp',
  'bedroom_morning.webp',
  'bedroom_night.webp',
  'library_seat7_default.webp',
  'library_morning.webp',
  'library_noon.webp',
  'library_afternoon.webp',
  'corridor_day.webp',
  'corridor_dusk.webp',
  'rooftop_noon.webp',
  'auditorium_day.webp',
  'activity_room_night.webp',
  'busstop_rain.webp',
  'canteen_shop_cloudy.webp',
  'konbini_night.webp',
  'milktea_afternoon.webp',
  'station_morning.webp',
  'stationery_afternoon.webp',
  'studio_room_cloudy.webp',
  'studio_room_morning.webp',
];

const CHARACTER_FILES = [
  'jiangyu_a.png',
  'jiangyu_b.png',
  'xiaoman.png',
  'xiaoman_xm_grin.png',
  'xiaoman_xm_pout.png',
  'xiaoman_xm_soft.png',
  'xiaoman_xm_smug.png',
  'xiaoman_xm_shock.png',
  'xiaoman_xm_cry.png',
  'lin.png',
  'lin_lin_calm.png',
  'lin_lin_smile.png',
  'zhou.png',
];

const CG_FILES = [
  'cg_rooftop_sunset.webp',
  'cg_busstop.webp',
  'cg_te.webp',
  'cg_he.webp',
  'cg_ge.webp',
  'cg_ne.webp',
  'cg_be.webp',
];

const POLAROID_FILES = Array.from({ length: 15 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return `./assets/polaroid/photo_${num}.webp`;
});

const CRITICAL_ITEMS: PreloadItem[] = [
  ...BG_FILES.map((f) => ({ url: `./assets/bg/${f}`, label: '正在加载场景背景…' })),
  ...CHARACTER_FILES.map((f) => ({ url: `./assets/characters/${f}`, label: '正在加载角色立绘…' })),
  ...CG_FILES.map((f) => ({ url: `./assets/cg/${f}`, label: '正在加载剧情插画…' })),
];

const IMAGE_TIMEOUT_MS = 12000;
const CRITICAL_CONCURRENCY = 6;
const WARMUP_CONCURRENCY = 2;

function loadImageWithTimeout(url: string, timeoutMs = IMAGE_TIMEOUT_MS): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      if (ok) {
        try {
          PIXI.Texture.from(url);
        } catch {
          // Ignore texture registration errors; browser HTTP cache is still warm.
        }
      }
      resolve(ok);
    };

    const timer = window.setTimeout(() => finish(false), timeoutMs);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;
  });
}

async function runPool<T>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  let index = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      await worker(items[current]);
    }
  });
  await Promise.all(runners);
}

export class BootPreloader {
  private rootEl: HTMLDivElement | null = null;
  private barFillEl: HTMLDivElement | null = null;
  private percentEl: HTMLSpanElement | null = null;
  private statusEl: HTMLSpanElement | null = null;

  mount(container: HTMLElement): void {
    const el = document.createElement('div');
    el.className = 'boot-preloader';
    el.innerHTML = `
      <div class="boot-preloader-card">
        <div class="boot-preloader-kicker">UNREAD EVENING BREEZE</div>
        <h1 class="boot-preloader-title">晚风未读</h1>
        <p class="boot-preloader-sub">正在把晚风与旧照片整理好，请稍候片刻…</p>
        <div class="boot-preloader-bar">
          <div class="boot-preloader-bar-fill" style="width: 0%"></div>
        </div>
        <div class="boot-preloader-meta">
          <span class="boot-preloader-status">正在连接资源…</span>
          <span class="boot-preloader-percent">0%</span>
        </div>
      </div>
    `;
    container.appendChild(el);
    this.rootEl = el;
    this.barFillEl = el.querySelector('.boot-preloader-bar-fill');
    this.percentEl = el.querySelector('.boot-preloader-percent');
    this.statusEl = el.querySelector('.boot-preloader-status');
  }

  private setProgress(ratio: number, statusText?: string): void {
    const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    if (this.barFillEl) {
      this.barFillEl.style.width = `${pct}%`;
    }
    if (this.percentEl) {
      this.percentEl.textContent = `${pct}%`;
    }
    if (statusText && this.statusEl) {
      this.statusEl.textContent = statusText;
    }
  }

  async run(initTask: Promise<unknown>): Promise<void> {
    const totalAssets = CRITICAL_ITEMS.length;
    let loadedAssets = 0;
    let initDone = false;

    const update = (label?: string) => {
      const assetProgress = totalAssets > 0 ? loadedAssets / totalAssets : 1;
      const combined = assetProgress * 0.92 + (initDone ? 0.08 : 0);
      this.setProgress(combined, label);
    };

    update('正在加载场景背景…');

    const assetsPromise = runPool(CRITICAL_ITEMS, CRITICAL_CONCURRENCY, async (item) => {
      await loadImageWithTimeout(item.url);
      loadedAssets += 1;
      const nextLabel =
        loadedAssets >= totalAssets ? '正在准备舞台与剧本…' : item.label;
      update(nextLabel);
    });

    const wrappedInit = initTask.then(() => {
      initDone = true;
      update(loadedAssets >= totalAssets ? '准备就绪' : undefined);
    });

    await Promise.all([assetsPromise, wrappedInit]);
    this.setProgress(1, '准备就绪');
  }

  async dismiss(): Promise<void> {
    if (!this.rootEl) return;
    await new Promise((r) => window.setTimeout(r, 160));
    this.rootEl.classList.add('fade-out');
    await new Promise((r) => window.setTimeout(r, 420));
    this.rootEl.remove();
    this.rootEl = null;
  }

  warmupSecondary(): void {
    void runPool(POLAROID_FILES, WARMUP_CONCURRENCY, async (url) => {
      await loadImageWithTimeout(url, 15000);
    });
  }
}
