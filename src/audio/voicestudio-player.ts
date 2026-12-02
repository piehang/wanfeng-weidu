import type { AnyExp, CharacterId, JiangyuSkin } from '../types/resources';
import { eventBus } from '../utils/event-bus';

export interface VoiceProfileMapping {
  voiceName: string;
  speed: number;
  auditionFile: string;
  label: string;
  defaultEmotion: string;
}

export const CHARACTER_VOICE_MAP: Record<string, VoiceProfileMapping> = {
  jiangyu_A: {
    voiceName: '晚风未读-江屿A',
    speed: 0.96,
    auditionFile: './assets/voice/audition_jiangyu_a.mp3',
    label: '江屿（男）',
    defaultEmotion: '温柔内敛的高中少年，语调轻缓真挚、带着微微停顿自然说话',
  },
  jiangyu_B: {
    voiceName: '晚风未读-江屿B',
    speed: 0.96,
    auditionFile: './assets/voice/audition_jiangyu_b.mp3',
    label: '江屿（女）',
    defaultEmotion: '温柔内敛的高中少女，语调轻柔真挚、带着微微停顿自然说话',
  },
  xiaoman: {
    voiceName: '晚风未读-陈小满',
    speed: 0.98,
    auditionFile: './assets/voice/audition_xiaoman.mp3',
    label: '陈小满',
    defaultEmotion: '阳光开朗的高中男生，语气爽朗轻快、带着朋友间的热情与笑意说话',
  },
  zhou: {
    voiceName: '晚风未读-老周',
    speed: 0.94,
    auditionFile: './assets/voice/audition_zhou.mp3',
    label: '老周',
    defaultEmotion: '慈祥温暖的老爷爷，语气缓慢从容、带着岁月沉淀的和蔼感娓娓道来',
  },
  lin: {
    voiceName: '晚风未读-林老师',
    speed: 0.96,
    auditionFile: './assets/voice/audition_lin.mp3',
    label: '林老师',
    defaultEmotion: '温和沉稳的年轻女班主任，在教室里吐字清晰、亲切而略带条理地叮嘱学生',
  },
};

/** Maps all 23 Ink `# exp:` facial expressions to expressive Chinese VoxCPM2 acting directions. */
export const EXPRESSION_TO_EMOTION: Record<string, string> = {
  // Jiangyu (A & B)
  calm: '温柔内敛的高中生，语气平静轻缓、带着细腻的呼吸停顿轻声说道',
  smile: '温柔内敛的高中生，眉眼弯起、带着温暖真挚的笑意轻柔地说道',
  shy: '害羞内向的高中生，声音轻缓略带不好意思和迟疑停顿，小心翼翼地轻声说',
  flustered: '被突然说中心事的高中生，略微慌乱羞赧、语速微快带着一丝紧张和急促',
  sad: '低落伤感的高中生，语速放缓、声音轻哑带着压抑的难过与轻轻叹息',
  tear_smile: '眼眶微红、强忍着哽咽和感动，带着释然与深情的温柔笑意轻声说',
  surprised: '微微一怔、语气轻扬带着意外与惊讶地开口',
  confused: '略带疑惑与不解，语调微扬、轻声试探着询问',
  serious: '神情认真诚恳、语气笃定而温柔，一字一句清晰郑重地说道',
  laugh: '忍不住轻笑出声，语气明朗轻松、带着发自内心的愉悦笑意',
  pout: '带着一点点小委屈和轻微赌气，语调柔软傲娇地小声嘟囔',

  // Chen Xiaoman
  xm_grin: '阳光开朗的高中男生，兴冲冲地带着爽朗笑意和调侃热情说道',
  xm_smug: '得意洋洋、带着促狭调侃和自满的笑意，语气轻快上扬地打趣道',
  xm_shock: '非常惊讶、声音突然拔高、带着夸张和急切的语气脱口喊道',
  xm_pout: '不服气地撇嘴抱怨，语气带着好朋友间的拌嘴和轻微委屈吐槽',
  xm_soft: '收起平时的玩笑，难得认真温柔下来、语调放轻诚恳地安慰道',
  xm_cry: '情绪激动、声音带着委屈的哭腔和抽噎，又急又难过地说道',

  // Teacher Lin
  lin_calm: '温和沉稳的年轻女班主任，在教室讲台前自然停顿、亲切又略带严肃地叮嘱学生',
  lin_smile: '温柔亲切的年轻女老师，带着鼓励与欣慰的笑意和蔼地说道',

  // Old Zhou
  zh_calm: '慈祥沉稳的暗房老爷爷，语速缓慢从容、声音温厚地慢慢说道',
  zh_smile: '慈祥温暖的老爷爷，带着和蔼的笑意和长辈的关怀娓娓道来',
  zh_reminisce: '眼神悠远的老爷爷，声音低缓温暖、带着怀念旧时光的淡淡感慨缓缓讲起',
  zh_serious: '神情郑重的长者，语气沉稳恳切、一字一句认真嘱托',
};

export function resolveVoiceMapping(speakerId: CharacterId | undefined, skin: JiangyuSkin): VoiceProfileMapping | null {
  if (!speakerId || speakerId === 'you') return null;
  if (speakerId === 'jiangyu') {
    return skin === 'B' ? CHARACTER_VOICE_MAP.jiangyu_B : CHARACTER_VOICE_MAP.jiangyu_A;
  }
  return CHARACTER_VOICE_MAP[speakerId] ?? null;
}

/**
 * Derive a natural Chinese acting direction for VoxCPM2 from the active `# exp:` tag,
 * character identity, and line punctuation cues.
 */
export function buildEmotionDirection(
  speakerId: CharacterId,
  skin: JiangyuSkin,
  exp: AnyExp | string | undefined,
  rawText: string,
): string {
  const mapping = resolveVoiceMapping(speakerId, skin);
  let base = (exp && EXPRESSION_TO_EMOTION[exp]) || mapping?.defaultEmotion || '自然真诚、富有感情地说话';

  // Refine Jiangyu gender nuance slightly so A/B stay true to timbre
  if (speakerId === 'jiangyu' && base.includes('高中生')) {
    base = base.replace('高中生', skin === 'B' ? '高中少女' : '高中少年');
  }

  const extras: string[] = [];
  if (/[哈哈|呵呵|噗]/.test(rawText) && !base.includes('笑')) {
    extras.push('带着自然的轻笑');
  }
  if (rawText.includes('……') && !base.includes('停顿') && !base.includes('迟疑')) {
    extras.push('语调略带迟疑和停顿');
  }
  if (rawText.includes('？') && !base.includes('询问') && !base.includes('惊讶')) {
    extras.push('句尾略微上扬带着询问感');
  }
  if ((rawText.includes('！') || rawText.includes('!')) && speakerId === 'xiaoman' && !base.includes('喊')) {
    extras.push('语气更加热烈有活力');
  }

  return extras.length > 0 ? `${base}，${extras.join('，')}` : base;
}

const countSpeakableChars = (t: string): number => (t.match(/[\u4e00-\u9fffA-Za-z0-9]/g) ?? []).length;

/**
 * Clean stage directions for VoxCPM2 while preserving natural Chinese punctuation
 * (`……`, `——`, `。`, `，`, `！`, `？`) so its autoregressive prosody handles pauses natively.
 */
export function sanitizeTextForVoxCpm(raw: string): string {
  return raw
    .replace(/\[[^\]]*\]/g, '')
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[「」『』]/g, '')
    .replace(/^[…\.—\-\s“”"']+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Clean stage directions and insert VoiceStudio native `[pause Nms]` phrasing markers
 * (used when falling back to OmniVoice's non-autoregressive duration estimator).
 */
export function sanitizeTextForTts(raw: string): string {
  let s = raw
    .replace(/\[[^\]]*\]/g, '')
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[「」『』]/g, '')
    .replace(/^[…\.—\-\s“”"']+/, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!s) return '';

  s = s.replace(/[…]+$/g, '。').replace(/[—]+$/g, '。');

  const rawParts = s.split(/(……+|——+|[。！？；：，])/);
  const segments: Array<{ text: string; pauseMs: number }> = [];

  let curText = '';
  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i];
    if (!part) continue;

    if (/^(……+|——+)$/.test(part)) {
      if (curText.trim()) {
        segments.push({ text: curText.trim() + '，', pauseMs: 440 });
        curText = '';
      }
    } else if (/^[。！？]$/.test(part)) {
      curText += part;
      if (i + 1 < rawParts.length && /^[”"’']+$/.test(rawParts[i + 1])) {
        curText += rawParts[++i];
      }
      if (curText.trim()) {
        segments.push({ text: curText.trim(), pauseMs: 360 });
        curText = '';
      }
    } else if (/^[；：]$/.test(part)) {
      curText += '，';
      if (curText.trim()) {
        segments.push({ text: curText.trim(), pauseMs: 260 });
        curText = '';
      }
    } else if (part === '，') {
      curText += '，';
      if (curText.trim()) {
        segments.push({ text: curText.trim(), pauseMs: 220 });
        curText = '';
      }
    } else {
      curText += part;
    }
  }
  if (curText.trim()) {
    segments.push({ text: curText.trim(), pauseMs: 0 });
  }

  const merged: Array<{ text: string; pauseMs: number }> = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = { ...segments[i] };
    if (seg.pauseMs === 220 && countSpeakableChars(seg.text) < 5 && i + 1 < segments.length) {
      segments[i + 1] = {
        text: seg.text + segments[i + 1].text,
        pauseMs: segments[i + 1].pauseMs,
      };
      continue;
    }
    if (merged.length === 0) {
      merged.push(seg);
      continue;
    }
    const prev = merged[merged.length - 1];
    if (prev.pauseMs === 220 && (countSpeakableChars(prev.text) < 5 || countSpeakableChars(seg.text) < 5)) {
      prev.text += seg.text;
      prev.pauseMs = seg.pauseMs;
    } else if (countSpeakableChars(seg.text) === 0) {
      prev.text += seg.text;
      prev.pauseMs = Math.max(prev.pauseMs, seg.pauseMs);
    } else {
      merged.push(seg);
    }
  }

  while (merged.length > 4) {
    let bestIdx = 0;
    let bestScore = Infinity;
    for (let i = 0; i < merged.length - 1; i++) {
      const score = merged[i].pauseMs * 100 + countSpeakableChars(merged[i].text) + countSpeakableChars(merged[i + 1].text);
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    merged[bestIdx].text += merged[bestIdx + 1].text;
    merged[bestIdx].pauseMs = merged[bestIdx + 1].pauseMs;
    merged.splice(bestIdx + 1, 1);
  }

  const pieces: string[] = [];
  for (let i = 0; i < merged.length; i++) {
    pieces.push(merged[i].text);
    if (i < merged.length - 1 && merged[i].pauseMs > 0) {
      pieces.push(`[pause ${merged[i].pauseMs}ms]`);
    }
  }
  return pieces.join(' ').trim();
}

export interface PrefetchTarget {
  speakerId: CharacterId;
  text: string;
  exp?: AnyExp | string;
}

export interface VoiceEngineStatus {
  connected: boolean;
  profileCount: number;
  engine: 'voxcpm2' | 'omnivoice';
  voxcpm2Available: boolean;
  staticPackCount: number;
}

export class VoiceStudioPlayer {
  private connected = false;
  private statusChecked = false;
  private activeEngine: 'voxcpm2' | 'omnivoice' = 'omnivoice';
  private staticExact = new Map<string, string>();
  private staticByText = new Map<string, string>();
  private staticPackCount = 0;
  private volume = 0.85;
  private memCache = new Map<string, string>();
  private inFlight = new Map<string, Promise<string | null>>();
  private prefetchQueue: Array<{
    key: string;
    engine: 'voxcpm2' | 'omnivoice';
    voice: string;
    emotion: string;
    speed: number;
    text: string;
  }> = [];
  private prefetchRunning = false;
  private prefetchEpoch = 0;

  private currentAudio: HTMLAudioElement | null = null;
  private speakSeq = 0;
  private rmsRaf: number | null = null;

  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private rmsBuf = new Uint8Array(256);

  async checkStatus(): Promise<VoiceEngineStatus> {
    // Load static pre-baked MP3 voice pack manifest (works on GitHub Pages with zero backend!)
    const manifestPromise = (async () => {
      if (this.staticPackCount > 0) return;
      try {
        const mResp = await fetch('./assets/voice/manifest.json');
        if (!mResp.ok) return;
        const m = (await mResp.json()) as {
          count?: number;
          exact?: Record<string, string>;
          byText?: Record<string, string>;
        };
        if (m.exact) {
          this.staticExact = new Map(Object.entries(m.exact));
        }
        if (m.byText) {
          this.staticByText = new Map(Object.entries(m.byText));
        }
        this.staticPackCount = m.count ?? this.staticExact.size;
      } catch {
        // ignore if no static pack present
      }
    })();

    let profileCount = 0;
    let voxcpm2Available = false;
    try {
      const resp = await fetch('./api/voice/status');
      if (resp.ok) {
        const data = (await resp.json()) as {
          connected: boolean;
          engine?: 'voxcpm2' | 'omnivoice';
          voxcpm2Available?: boolean;
          profiles?: unknown[];
        };
        this.connected = Boolean(data.connected);
        voxcpm2Available = Boolean(data.voxcpm2Available);
        this.activeEngine = voxcpm2Available ? 'voxcpm2' : 'omnivoice';
        profileCount = data.profiles?.length ?? 0;
      } else {
        this.connected = false;
      }
    } catch {
      this.connected = false;
    }

    await manifestPromise;
    if (!this.connected && this.staticPackCount > 0) {
      this.activeEngine = 'voxcpm2';
    }
    this.statusChecked = true;
    return {
      connected: this.connected,
      profileCount,
      engine: this.activeEngine,
      voxcpm2Available,
      staticPackCount: this.staticPackCount,
    };
  }

  isConnected(): boolean {
    return this.connected || this.staticPackCount > 0;
  }

  private resolveStaticPackUrl(voice: string, emotion: string, text: string): string | null {
    if (this.staticPackCount === 0) return null;
    const h =
      this.staticExact.get(`${voice}|${emotion}|${text}`) ??
      this.staticByText.get(`${voice}|${text}`);
    return h ? `./assets/voice/pack/${h}.mp3` : null;
  }

  getActiveEngine(): 'voxcpm2' | 'omnivoice' {
    return this.activeEngine;
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.gainNode) {
      this.gainNode.gain.value = this.volume;
    }
    if (this.currentAudio) {
      this.currentAudio.volume = this.volume;
    }
  }

  stop(): void {
    this.speakSeq += 1;
    if (this.rmsRaf !== null) {
      cancelAnimationFrame(this.rmsRaf);
      this.rmsRaf = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }
  }

  clearPrefetchQueue(): void {
    this.prefetchEpoch += 1;
    this.prefetchQueue = [];
  }

  private prepareRequest(
    speakerId: CharacterId,
    skin: JiangyuSkin,
    rawText: string,
    exp?: AnyExp | string,
  ): {
    key: string;
    engine: 'voxcpm2' | 'omnivoice';
    voice: string;
    emotion: string;
    speed: number;
    text: string;
  } | null {
    const mapping = resolveVoiceMapping(speakerId, skin);
    if (!mapping) return null;
    const engine = this.activeEngine;
    const text = engine === 'voxcpm2' ? sanitizeTextForVoxCpm(rawText) : sanitizeTextForTts(rawText);
    if (!text || text.length < 1) return null;
    const emotion = engine === 'voxcpm2' ? buildEmotionDirection(speakerId, skin, exp, rawText) : '';
    const key = `${engine}|${mapping.voiceName}|${emotion}|${mapping.speed.toFixed(2)}|${text}`;
    return {
      key,
      engine,
      voice: mapping.voiceName,
      emotion,
      speed: mapping.speed,
      text,
    };
  }

  prefetchLines(items: PrefetchTarget[], skin: JiangyuSkin): void {
    if (!this.connected || items.length === 0) return;

    const queuedKeys = new Set(this.prefetchQueue.map((q) => q.key));
    for (const item of items) {
      const req = this.prepareRequest(item.speakerId, skin, item.text, item.exp);
      if (!req) continue;
      if (this.resolveStaticPackUrl(req.voice, req.emotion, req.text)) continue;
      if (this.memCache.has(req.key) || this.inFlight.has(req.key) || queuedKeys.has(req.key)) {
        continue;
      }
      queuedKeys.add(req.key);
      this.prefetchQueue.push(req);
    }

    if (this.prefetchQueue.length > 10) {
      this.prefetchQueue = this.prefetchQueue.slice(0, 10);
    }

    void this.pumpPrefetchQueue();
  }

  private async pumpPrefetchQueue(): Promise<void> {
    if (this.prefetchRunning) return;
    this.prefetchRunning = true;
    const epoch = this.prefetchEpoch;
    try {
      while (this.prefetchQueue.length > 0 && epoch === this.prefetchEpoch && this.connected) {
        const next = this.prefetchQueue.shift()!;
        if (this.memCache.has(next.key) || this.inFlight.has(next.key)) continue;
        await this.fetchAudioBlobUrl(next, 'low');
      }
    } finally {
      this.prefetchRunning = false;
      if (this.prefetchQueue.length > 0 && this.connected) {
        void this.pumpPrefetchQueue();
      }
    }
  }

  private fetchAudioBlobUrl(
    req: {
      key: string;
      engine: 'voxcpm2' | 'omnivoice';
      voice: string;
      emotion: string;
      speed: number;
      text: string;
    },
    priority: 'high' | 'low',
  ): Promise<string | null> {
    const cached = this.memCache.get(req.key);
    if (cached) return Promise.resolve(cached);

    const existing = this.inFlight.get(req.key);
    if (existing) return existing;

    const task: Promise<string | null> = (async (): Promise<string | null> => {
      try {
        const resp = await fetch('./api/voice/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            engine: req.engine,
            voice: req.voice,
            emotion: req.emotion,
            text: req.text,
            speed: req.speed,
            priority,
          }),
        });
        if (!resp.ok) return null;
        const blob = await resp.blob();
        if (blob.size < 256) return null;
        const blobUrl = URL.createObjectURL(blob);
        this.memCache.set(req.key, blobUrl);
        return blobUrl;
      } catch {
        return null;
      }
    })();

    this.inFlight.set(req.key, task);
    void task.finally(() => {
      if (this.inFlight.get(req.key) === task) {
        this.inFlight.delete(req.key);
      }
    });
    return task;
  }

  async playAudition(key: keyof typeof CHARACTER_VOICE_MAP): Promise<boolean> {
    const map = CHARACTER_VOICE_MAP[key];
    if (!map) return false;
    this.stop();
    return this.playUrl(map.auditionFile, key.startsWith('jiangyu') ? 'jiangyu' : (key as CharacterId));
  }

  async speak(
    speakerId: CharacterId,
    skin: JiangyuSkin,
    rawText: string,
    exp?: AnyExp | string,
  ): Promise<boolean> {
    if (!this.statusChecked) {
      await this.checkStatus();
    }
    if (!this.isConnected()) return false;

    const req = this.prepareRequest(speakerId, skin, rawText, exp);
    if (!req) return false;

    this.stop();
    const mySeq = this.speakSeq;

    // 1. Static pre-baked voice pack (works on GitHub Pages with 0ms latency & no backend)
    const staticUrl = this.resolveStaticPackUrl(req.voice, req.emotion, req.text);
    if (staticUrl) {
      return this.playUrl(staticUrl, speakerId);
    }

    if (!this.connected) return false;

    const cachedUrl = this.memCache.get(req.key);
    if (cachedUrl) {
      return this.playUrl(cachedUrl, speakerId);
    }

    this.prefetchQueue = this.prefetchQueue.filter((q) => q.key !== req.key);
    const blobUrl = await this.fetchAudioBlobUrl(req, 'high');
    if (!blobUrl || mySeq !== this.speakSeq) return false;

    return this.playUrl(blobUrl, speakerId);
  }

  private async playUrl(url: string, speakerId: CharacterId): Promise<boolean> {
    const audio = new Audio(url);
    audio.crossOrigin = 'anonymous';
    audio.volume = this.volume;
    this.currentAudio = audio;

    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioContext();
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 256;
        this.gainNode = this.audioCtx.createGain();
        this.gainNode.gain.value = this.volume;
        this.analyser.connect(this.gainNode);
        this.gainNode.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      const src = this.audioCtx.createMediaElementSource(audio);
      src.connect(this.analyser!);
      audio.volume = 1;
    } catch {
      // Fallback to plain HTMLAudioElement playback
    }

    const pollRms = () => {
      if (this.currentAudio !== audio || audio.paused || audio.ended) {
        eventBus.emit('audio:voice_rms', { rms: 0, speaker: speakerId });
        this.rmsRaf = null;
        return;
      }
      if (this.analyser) {
        this.analyser.getByteTimeDomainData(this.rmsBuf);
        let sum = 0;
        for (let i = 0; i < this.rmsBuf.length; i++) {
          const d = (this.rmsBuf[i] - 128) / 128;
          sum += d * d;
        }
        const rms = Math.min(1, Math.sqrt(sum / this.rmsBuf.length) * 3.8);
        eventBus.emit('audio:voice_rms', { rms, speaker: speakerId });
      }
      this.rmsRaf = requestAnimationFrame(pollRms);
    };

    audio.addEventListener('ended', () => {
      eventBus.emit('audio:voice_rms', { rms: 0, speaker: speakerId });
      if (this.currentAudio === audio) this.currentAudio = null;
    });

    try {
      await audio.play();
      this.rmsRaf = requestAnimationFrame(pollRms);
      return true;
    } catch {
      return false;
    }
  }
}

export const voiceStudioPlayer = new VoiceStudioPlayer();
