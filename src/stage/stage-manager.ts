import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import type {
  AnyExp,
  AnyMotion,
  BgId,
  BgTime,
  BgTrans,
  CgId,
  CharacterId,
  CharPosition,
  FxId,
  JiangyuSkin,
} from '../types/resources';
import { getBackgroundTexture, getSceneCharacterTint } from './art/background-painter';
import { CharacterActor } from './art/character-renderer';
import { getCgTexture } from './art/cg-polaroid-painter';
import { ColorGradeFilter, VhsRewindFilter } from './shaders/shader-filters';
import { WeatherSystem } from './weather-system';
import { expDamp } from '../utils/math';
import { gameStore } from '../state/game-store';
import { eventBus } from '../utils/event-bus';

const STAGE_W = 1280;
const STAGE_H = 720;

const POS_X: Record<CharPosition, number> = {
  left: STAGE_W * 0.27,
  center: STAGE_W * 0.5,
  right: STAGE_W * 0.73,
};

export class StageManager {
  private app: PIXI.Application;
  private worldContainer = new PIXI.Container();
  private bgSprite = new PIXI.Sprite();
  private charLayer = new PIXI.Container();
  private weather = new WeatherSystem();
  private cgSprite = new PIXI.Sprite();
  private flashOverlay = new PIXI.Graphics();

  private colorFilter = new ColorGradeFilter();
  private vhsFilter = new VhsRewindFilter();

  private actors = new Map<CharacterId, CharacterActor>();
  private currentSceneTint = 0xffffff;
  private pointerNormX = 0;
  private pointerNormY = 0;
  private smoothPtrX = 0;
  private smoothPtrY = 0;
  private baseVignette = 0.14;
  private silenceVignette = 0;

  constructor(mountEl: HTMLElement) {
    this.app = new PIXI.Application({
      width: STAGE_W,
      height: STAGE_H,
      backgroundColor: 0x07070c,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });

    const view = this.app.view as HTMLCanvasElement;
    view.style.width = '100%';
    view.style.height = '100%';
    view.style.display = 'block';
    mountEl.appendChild(view);

    // Center world pivot for camera zoom/shake
    this.worldContainer.pivot.set(STAGE_W / 2, STAGE_H / 2);
    this.worldContainer.position.set(STAGE_W / 2, STAGE_H / 2);
    this.worldContainer.filters = [this.colorFilter, this.vhsFilter];

    // Oversized background sprite for silky mouse parallax
    this.bgSprite.anchor.set(0.5);
    this.bgSprite.position.set(STAGE_W / 2, STAGE_H / 2);
    this.bgSprite.width = STAGE_W * 1.05;
    this.bgSprite.height = STAGE_H * 1.05;
    this.worldContainer.addChild(this.bgSprite);

    this.worldContainer.addChild(this.charLayer);
    this.worldContainer.addChild(this.weather.container);

    this.cgSprite.anchor.set(0.5);
    this.cgSprite.position.set(STAGE_W / 2, STAGE_H / 2);
    this.cgSprite.width = STAGE_W;
    this.cgSprite.height = STAGE_H;
    this.cgSprite.alpha = 0;
    this.cgSprite.visible = false;
    this.worldContainer.addChild(this.cgSprite);

    this.app.stage.addChild(this.worldContainer);

    // Screen flash / fade overlay
    this.flashOverlay.beginFill(0xffffff);
    this.flashOverlay.drawRect(0, 0, STAGE_W, STAGE_H);
    this.flashOverlay.endFill();
    this.flashOverlay.alpha = 0;
    this.app.stage.addChild(this.flashOverlay);

    window.addEventListener('pointermove', (e) => {
      this.pointerNormX = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNormY = (e.clientY / window.innerHeight) * 2 - 1;
    });

    gameStore.subscribe(
      (s) => s.A,
      (A) => this.colorFilter.setWarmthFromA(A),
      { fireImmediately: true },
    );

    gameStore.subscribe(
      (s) => s.skin,
      (skin) => {
        const jy = this.actors.get('jiangyu');
        if (jy) jy.setSkin(skin);
      },
    );

    eventBus.on('audio:voice_rms', ({ rms, speaker }) => {
      const actor = this.actors.get(speaker as CharacterId);
      if (actor) actor.setMouthRms(rms);
    });

    this.app.ticker.add((delta) => {
      const dt = Math.min(delta / 60, 0.05);
      this.update(dt);
    });

    this.setBackground('rooftop', 'dusk', 'cut');
  }

  private update(dt: number): void {
    this.smoothPtrX = expDamp(this.smoothPtrX, this.pointerNormX, 5, dt);
    this.smoothPtrY = expDamp(this.smoothPtrY, this.pointerNormY, 5, dt);

    // Keep bgSprite sized cleanly once async textures finish loading
    this.bgSprite.width = STAGE_W * 1.05;
    this.bgSprite.height = STAGE_H * 1.05;
    this.bgSprite.position.set(STAGE_W / 2 - this.smoothPtrX * 14, STAGE_H / 2 - this.smoothPtrY * 7);

    if (this.cgSprite.visible) {
      this.cgSprite.width = STAGE_W;
      this.cgSprite.height = STAGE_H;
    }

    for (const actor of this.actors.values()) {
      actor.setGaze(this.smoothPtrX * 0.7, this.smoothPtrY * 0.5);
      actor.update(dt);
    }

    this.weather.update(dt);
    this.vhsFilter.update(dt);
  }

  setBackground(bgId: BgId, time: BgTime = 'default', trans: BgTrans = 'fade'): void {
    const tex = getBackgroundTexture(bgId, time);
    const apply = () => {
      this.bgSprite.texture = tex;
      this.bgSprite.width = STAGE_W * 1.05;
      this.bgSprite.height = STAGE_H * 1.05;
      this.currentSceneTint = getSceneCharacterTint(bgId, time);
      for (const actor of this.actors.values()) {
        actor.setSceneTint(this.currentSceneTint);
      }

      if (bgId === 'busstop' || time === 'rain') {
        this.weather.setMode('rain');
      } else if (time === 'dusk') {
        this.weather.setMode('dusk_glow');
      } else if (bgId === 'library' || bgId === 'library_seat7' || bgId === 'bedroom') {
        this.weather.setMode('dust');
      } else {
        this.weather.setMode('none');
      }
    };

    if (trans === 'cut') {
      apply();
      return;
    }

    const tint = trans === 'white' ? 0xffffff : 0x07070c;
    this.flashOverlay.tint = tint;
    gsap.killTweensOf(this.flashOverlay);
    gsap
      .timeline()
      .to(this.flashOverlay, { alpha: 1, duration: 0.28, ease: 'power1.in', onComplete: apply })
      .to(this.flashOverlay, { alpha: 0, duration: 0.42, ease: 'power1.out' });
  }

  showCharacter(id: CharacterId, pos: CharPosition, enter: 'fade' | 'walk' = 'fade'): void {
    if (id === 'you') return;
    let actor = this.actors.get(id);
    const skin: JiangyuSkin = gameStore.getState().skin;
    if (!actor) {
      actor = new CharacterActor(id, skin);
      this.actors.set(id, actor);
      this.charLayer.addChild(actor.container);
    } else if (id === 'jiangyu') {
      actor.setSkin(skin);
    }

    actor.setSceneTint(this.currentSceneTint);

    const targetX = POS_X[pos] ?? POS_X.center;
    const targetY = STAGE_H + 14;
    actor.container.visible = true;
    gsap.killTweensOf(actor.container);

    if (enter === 'walk') {
      actor.container.position.set(targetX + (pos === 'left' ? -120 : 120), targetY);
      actor.container.alpha = 0;
      gsap.to(actor.container, { x: targetX, alpha: 1, duration: 0.55, ease: 'power2.out' });
    } else {
      actor.container.position.set(targetX, targetY);
      actor.container.alpha = 0;
      gsap.to(actor.container, { alpha: 1, duration: 0.4, ease: 'power2.out' });
    }
  }

  hideCharacter(id: CharacterId): void {
    const actor = this.actors.get(id);
    if (!actor) return;
    gsap.to(actor.container, {
      alpha: 0,
      duration: 0.35,
      onComplete: () => {
        actor.dispose();
        this.actors.delete(id);
      },
    });
  }

  clearCharacters(): void {
    for (const actor of this.actors.values()) {
      actor.dispose();
    }
    this.actors.clear();
  }

  setExpression(id: CharacterId, exp: AnyExp): void {
    this.actors.get(id)?.setExpression(exp);
  }

  playMotion(id: CharacterId, motion: AnyMotion): void {
    this.actors.get(id)?.playMotion(motion);
  }

  showCg(id: CgId | 'close'): void {
    if (id === 'close') {
      gsap.to(this.cgSprite, {
        alpha: 0,
        duration: 0.4,
        onComplete: () => {
          this.cgSprite.visible = false;
        },
      });
      return;
    }
    this.cgSprite.texture = getCgTexture(id);
    this.cgSprite.width = STAGE_W;
    this.cgSprite.height = STAGE_H;
    this.cgSprite.visible = true;
    gsap.to(this.cgSprite, { alpha: 1, duration: 0.6, ease: 'power2.out' });
  }

  setSilenceVignette(progress: number): void {
    this.silenceVignette = progress * 0.52;
    this.colorFilter.setVignette(this.baseVignette + this.silenceVignette);
  }

  playFx(id: FxId): void {
    switch (id) {
      case 'shutter_flash':
        this.flashOverlay.tint = 0xffffff;
        gsap.killTweensOf(this.flashOverlay);
        gsap
          .timeline()
          .to(this.flashOverlay, { alpha: 0.96, duration: 0.05 })
          .to(this.flashOverlay, { alpha: 0, duration: 0.45, ease: 'power2.out' });
        break;

      case 'rewind': {
        const obj = { v: 0 };
        gsap
          .timeline()
          .to(obj, {
            v: 1,
            duration: 0.25,
            onUpdate: () => this.vhsFilter.setIntensity(obj.v),
          })
          .to(obj, {
            v: 0.85,
            duration: 1.7,
            onUpdate: () => this.vhsFilter.setIntensity(obj.v),
          })
          .to(obj, {
            v: 0,
            duration: 0.35,
            onUpdate: () => this.vhsFilter.setIntensity(obj.v),
          });
        break;
      }

      case 'vignette':
        this.baseVignette = 0.55;
        this.colorFilter.setVignette(this.baseVignette);
        setTimeout(() => {
          this.baseVignette = 0.14;
          this.colorFilter.setVignette(this.baseVignette + this.silenceVignette);
        }, 3500);
        break;

      case 'zoom_in':
        gsap.to(this.worldContainer.scale, { x: 1.08, y: 1.08, duration: 0.9, ease: 'power2.out' });
        break;

      case 'zoom_out':
        gsap.to(this.worldContainer.scale, { x: 1.0, y: 1.0, duration: 0.8, ease: 'power2.out' });
        break;

      case 'shake':
        gsap
          .timeline()
          .to(this.worldContainer, { x: STAGE_W / 2 + 12, duration: 0.05 })
          .to(this.worldContainer, { x: STAGE_W / 2 - 12, duration: 0.05 })
          .to(this.worldContainer, { x: STAGE_W / 2 + 8, duration: 0.05 })
          .to(this.worldContainer, { x: STAGE_W / 2 - 6, duration: 0.05 })
          .to(this.worldContainer, { x: STAGE_W / 2, duration: 0.06 });
        break;

      case 'fade_black':
        this.flashOverlay.tint = 0x07070c;
        gsap
          .timeline()
          .to(this.flashOverlay, { alpha: 1, duration: 0.5 })
          .to(this.flashOverlay, { alpha: 0, duration: 0.5, delay: 0.3 });
        break;

      case 'fade_white':
        this.flashOverlay.tint = 0xffffff;
        gsap
          .timeline()
          .to(this.flashOverlay, { alpha: 1, duration: 0.5 })
          .to(this.flashOverlay, { alpha: 0, duration: 0.6, delay: 0.3 });
        break;

      case 'leaf_drift':
        this.weather.spawnLeafDrift();
        break;

      default:
        break;
    }
  }
}
