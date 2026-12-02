import * as PIXI from 'pixi.js';

const COLOR_GRADE_FRAG = `
precision mediump float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform float uWarmth;     // -0.2 (cold) to +0.25 (warm from affection A)
uniform float uVignette;   // 0.0 to 0.85 (silence countdown / dramatic focus)
uniform float uTintR;
uniform float uTintG;
uniform float uTintB;
uniform float uTintAmount;

void main(void) {
  vec4 col = texture2D(uSampler, vTextureCoord);
  // Subtle warmth shift
  col.r = clamp(col.r + uWarmth * 0.14, 0.0, 1.0);
  col.g = clamp(col.g + uWarmth * 0.04, 0.0, 1.0);
  col.b = clamp(col.b - uWarmth * 0.10, 0.0, 1.0);

  // Time-of-day tint
  vec3 tint = vec3(uTintR, uTintG, uTintB);
  col.rgb = mix(col.rgb, col.rgb * tint, uTintAmount);

  // Vignette
  vec2 uv = vTextureCoord - 0.5;
  float dist = length(uv) * 1.414;
  float vig = smoothstep(0.45, 1.15, dist) * uVignette;
  col.rgb *= (1.0 - vig);

  gl_FragColor = col;
}
`;

const VHS_REWIND_FRAG = `
precision mediump float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform float uTime;
uniform float uIntensity;

float rand(vec2 co) {
  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

void main(void) {
  vec2 uv = vTextureCoord;
  if (uIntensity <= 0.001) {
    gl_FragColor = texture2D(uSampler, uv);
    return;
  }

  // Horizontal tearing band
  float tearBand = smoothstep(0.92, 1.0, sin(uv.y * 18.0 - uTime * 22.0));
  uv.x += (rand(vec2(floor(uv.y * 60.0), uTime)) - 0.5) * 0.035 * uIntensity * (0.4 + tearBand * 2.5);

  // RGB chromatic aberration
  float shift = 0.012 * uIntensity;
  float r = texture2D(uSampler, vec2(clamp(uv.x + shift, 0.0, 1.0), uv.y)).r;
  float g = texture2D(uSampler, uv).g;
  float b = texture2D(uSampler, vec2(clamp(uv.x - shift, 0.0, 1.0), uv.y)).b;
  vec3 col = vec3(r, g, b);

  // Scanlines
  float scan = sin(uv.y * 540.0 + uTime * 35.0) * 0.07 * uIntensity;
  col -= scan;

  // Static snow noise
  float noise = (rand(uv + fract(uTime)) - 0.5) * 0.18 * uIntensity;
  col += noise;

  // Slight violet-magenta nostalgic tint during rewind
  col = mix(col, col * vec3(1.06, 0.92, 1.15), 0.35 * uIntensity);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export class ColorGradeFilter extends PIXI.Filter {
  constructor() {
    super(undefined, COLOR_GRADE_FRAG, {
      uWarmth: 0,
      uVignette: 0.14,
      uTintR: 1,
      uTintG: 1,
      uTintB: 1,
      uTintAmount: 0,
    });
  }

  setWarmthFromA(A: number): void {
    // A=40 -> 0; A=100 -> +0.22; A=0 -> -0.15
    this.uniforms.uWarmth = ((A - 40) / 60) * 0.22;
  }

  setVignette(v: number): void {
    this.uniforms.uVignette = Math.max(0, Math.min(0.85, v));
  }
}

export class VhsRewindFilter extends PIXI.Filter {
  constructor() {
    super(undefined, VHS_REWIND_FRAG, {
      uTime: 0,
      uIntensity: 0,
    });
  }

  update(dt: number): void {
    this.uniforms.uTime += dt;
  }

  setIntensity(v: number): void {
    this.uniforms.uIntensity = Math.max(0, Math.min(1, v));
  }
}
