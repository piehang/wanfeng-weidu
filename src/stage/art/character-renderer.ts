import * as PIXI from 'pixi.js';
import type { AnyExp, AnyMotion, CharacterId, JiangyuSkin } from '../../types/resources';
import { clamp, expDamp } from '../../utils/math';

const charTexCache = new Map<string, PIXI.Texture>();

function loadCharTexture(fileName: string): PIXI.Texture {
  if (!charTexCache.has(fileName)) {
    charTexCache.set(fileName, PIXI.Texture.from(`./assets/characters/${fileName}`));
  }
  return charTexCache.get(fileName)!;
}

function resolveSpriteFile(id: CharacterId, skin: JiangyuSkin, exp: AnyExp): string {
  if (id === 'jiangyu') {
    return skin === 'B' ? 'jiangyu_b.png' : 'jiangyu_a.png';
  }
  if (id === 'zhou') {
    return 'zhou.png';
  }
  if (id === 'xiaoman') {
    const valid = new Set(['xm_grin', 'xm_shock', 'xm_pout', 'xm_soft', 'xm_smug', 'xm_cry']);
    return valid.has(exp) ? `xiaoman_${exp}.png` : 'xiaoman_xm_grin.png';
  }
  if (id === 'lin') {
    return exp === 'lin_smile' ? 'lin_lin_smile.png' : 'lin_lin_calm.png';
  }
  return 'jiangyu_a.png';
}

function createSoftRadialGlow(colorHex: string, size = 128): PIXI.Texture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, colorHex);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return PIXI.Texture.from(c);
}

let blushTex: PIXI.Texture | null = null;
let shadowTex: PIXI.Texture | null = null;

/**
 * High-resolution illustrated anime character controller (ICharacterController compatible).
 * Uses studio-quality transparent PNG sprites with live expression switching,
 * subtle cheek-blush & emotional atmosphere overlays, natural breathing,
 * audio-RMS speech lift, scene lighting tint, and Live2D-style motion choreography.
 */
export class CharacterActor {
  public readonly container = new PIXI.Container();
  public readonly id: CharacterId;
  private skin: JiangyuSkin = 'A';
  private exp: AnyExp = 'calm';
  private motion: AnyMotion = 'idle_breath';

  private rigRoot = new PIXI.Container();
  private sprite: PIXI.Sprite;
  private blushLeft: PIXI.Sprite;
  private blushRight: PIXI.Sprite;
  private browShadow: PIXI.Sprite;
  private tearDrop: PIXI.Graphics;

  private elapsed = 0;
  private motionTimer = 0;
  private speakEnergy = 0;
  private targetSpeak = 0;
  private gazeX = 0;
  private baseScale = 0.62;
  private sceneTint = 0xffffff;

  constructor(id: CharacterId, skin: JiangyuSkin = 'A') {
    this.id = id;
    this.skin = skin;

    if (!blushTex) blushTex = createSoftRadialGlow('rgba(244, 128, 138, 0.58)');
    if (!shadowTex) shadowTex = createSoftRadialGlow('rgba(46, 36, 74, 0.52)');

    // Scale tuned to 1280x720 stage height so heads sit cleanly below top HUD bar
    this.baseScale = id === 'jiangyu' ? (skin === 'B' ? 0.56 : 0.57) : id === 'lin' ? 0.56 : 0.56;

    this.sprite = new PIXI.Sprite(loadCharTexture(resolveSpriteFile(id, skin, this.exp)));
    this.sprite.anchor.set(0.5, 1.0);
    this.rigRoot.addChild(this.sprite);

    // Subtle facial emotion overlays (positioned in sprite-local coordinates relative to bottom-center)
    this.blushLeft = new PIXI.Sprite(blushTex);
    this.blushRight = new PIXI.Sprite(blushTex);
    this.blushLeft.anchor.set(0.5);
    this.blushRight.anchor.set(0.5);
    this.blushLeft.scale.set(0.55, 0.34);
    this.blushRight.scale.set(0.55, 0.34);
    this.blushLeft.alpha = 0;
    this.blushRight.alpha = 0;

    this.browShadow = new PIXI.Sprite(shadowTex);
    this.browShadow.anchor.set(0.5);
    this.browShadow.scale.set(1.5, 0.7);
    this.browShadow.alpha = 0;

    this.tearDrop = new PIXI.Graphics();
    this.tearDrop.alpha = 0;

    this.rigRoot.addChild(this.blushLeft, this.blushRight, this.browShadow, this.tearDrop);
    this.rigRoot.scale.set(this.baseScale);
    this.container.addChild(this.rigRoot);

    this.repositionFaceOverlays();
    this.applyExpressionVisuals();
  }

  private repositionFaceOverlays(): void {
    // Sprite anchor is (0.5, 1.0), sprite natural height ~1070-1100px
    const faceY = this.id === 'jiangyu' && this.skin === 'B' ? -830 : -855;
    const xOff = this.id === 'jiangyu' && this.skin === 'B' ? 18 : 0;
    this.blushLeft.position.set(-46 + xOff, faceY + 26);
    this.blushRight.position.set(46 + xOff, faceY + 26);
    this.browShadow.position.set(xOff, faceY - 36);

    this.tearDrop.clear();
    this.tearDrop.beginFill(0xd8f0ff, 0.85);
    this.tearDrop.drawEllipse(-34 + xOff, faceY + 12, 4.5, 7);
    this.tearDrop.drawEllipse(42 + xOff, faceY + 12, 4.5, 7);
    this.tearDrop.endFill();
  }

  setSkin(skin: JiangyuSkin): void {
    if (this.skin !== skin) {
      this.skin = skin;
      this.baseScale = this.id === 'jiangyu' ? (skin === 'B' ? 0.56 : 0.57) : this.baseScale;
      this.sprite.texture = loadCharTexture(resolveSpriteFile(this.id, this.skin, this.exp));
      this.repositionFaceOverlays();
    }
  }

  setSceneTint(tint: number): void {
    this.sceneTint = tint;
    this.sprite.tint = tint;
  }

  setExpression(exp: AnyExp): void {
    this.exp = exp;
    const nextFile = resolveSpriteFile(this.id, this.skin, exp);
    this.sprite.texture = loadCharTexture(nextFile);
    this.applyExpressionVisuals();
  }

  private applyExpressionVisuals(): void {
    const showBlush = this.exp === 'shy' || this.exp === 'flustered' || this.exp === 'tear_smile';
    const showShadow = this.exp === 'sad' || this.exp === 'serious';
    const showTears = this.exp === 'tear_smile' || this.exp === 'sad';

    this.blushLeft.alpha = showBlush ? (this.exp === 'shy' ? 0.85 : 0.55) : 0;
    this.blushRight.alpha = this.blushLeft.alpha;
    this.browShadow.alpha = showShadow ? 0.42 : 0;
    this.tearDrop.alpha = showTears ? (this.exp === 'tear_smile' ? 0.9 : 0.55) : 0;

    // Micro gesture on expression change
    if (this.exp === 'surprised' || this.exp === 'xm_shock' || this.exp === 'flustered') {
      this.motionTimer = 0;
    }
  }

  playMotion(motion: AnyMotion): void {
    this.motion = motion;
    this.motionTimer = 0;
  }

  setMouthRms(rms: number): void {
    this.targetSpeak = clamp(rms, 0, 1);
  }

  setGaze(nx: number, _ny: number): void {
    this.gazeX = clamp(nx, -1, 1);
  }

  update(dt: number): void {
    this.elapsed += dt;
    this.motionTimer += dt;

    this.speakEnergy = expDamp(this.speakEnergy, this.targetSpeak, 14, dt);
    this.targetSpeak = expDamp(this.targetSpeak, 0, 10, dt);

    // Subtle organic breathing + micro-sway
    const breathPhase = Math.sin(this.elapsed * 1.9);
    let offsetY = breathPhase * 2.5 - this.speakEnergy * 2.8;
    let offsetX = this.gazeX * 4;
    let rot = Math.sin(this.elapsed * 0.9) * 0.004;
    let scaleX = this.baseScale;
    let scaleY = this.baseScale * (1 + breathPhase * 0.0045);

    const mt = this.motionTimer;
    if (this.motion === 'shy_down' && mt < 2.2) {
      const k = Math.sin(Math.min(mt / 2.2, 1) * Math.PI);
      offsetY += k * 14;
      rot -= k * 0.028;
    } else if ((this.motion === 'surprise_back' || this.motion === 'interrupted') && mt < 0.75) {
      const k = Math.sin((mt / 0.75) * Math.PI);
      offsetY -= k * 14;
      offsetX += Math.sin(mt * 42) * 5 * (1 - mt / 0.75);
    } else if ((this.motion === 'nod' || this.motion === 'laugh_soft' || this.motion === 'xm_laugh') && mt < 1.1) {
      offsetY += Math.sin(mt * 11) * 7 * (1 - mt / 1.1);
    } else if ((this.motion === 'xm_lean_in' || this.motion === 'hand_over') && mt < 1.6) {
      const k = Math.sin((mt / 1.6) * Math.PI);
      scaleX *= 1 + k * 0.045;
      scaleY *= 1 + k * 0.045;
      offsetY += k * 10;
    } else if (this.motion === 'wave_goodbye' && mt < 2.4) {
      rot += Math.sin(mt * 5.5) * 0.022;
    } else if ((this.motion === 'camera_raise' || this.motion === 'camera_shoot') && mt < 1.4) {
      const k = Math.sin((mt / 1.4) * Math.PI);
      offsetY -= k * 8;
      scaleX *= 1 + k * 0.025;
      scaleY *= 1 + k * 0.025;
    }

    this.rigRoot.position.set(offsetX, offsetY);
    this.rigRoot.rotation = rot;
    this.rigRoot.scale.set(scaleX, scaleY);
    this.sprite.tint = this.sceneTint;
  }

  dispose(): void {
    this.container.destroy({ children: true });
  }
}
