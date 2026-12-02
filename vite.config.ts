import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';

const VOICESTUDIO_URL = process.env.VOICESTUDIO_URL || 'http://127.0.0.1:3900';
const VOICE_CACHE_DIR = path.resolve(process.cwd(), 'public', 'assets', 'voice', 'cache');
const VOXCPM2_LOCAL_WEIGHTS = path.resolve(
  process.env.OMNIVOICE_VOXCPM_MODEL || 'C:\\yuying\\VoiceStudio\\models\\VoxCPM2',
  'model.safetensors',
);
const VOXCPM2_CACHE_VERSION = 'v4-voxcpm2';
const OMNIVOICE_CACHE_VERSION = 'v3-paused';

let profileNameToId = new Map<string, string>();
let profileCacheAt = 0;

async function resolveVoiceProfileId(voiceNameOrId: string): Promise<string | null> {
  const now = Date.now();
  if (now - profileCacheAt > 30_000 || !profileNameToId.has(voiceNameOrId)) {
    const resp = await fetch(`${VOICESTUDIO_URL}/profiles`, { signal: AbortSignal.timeout(4000) });
    if (resp.ok) {
      const profiles = (await resp.json()) as { id: string; name: string }[];
      profileNameToId = new Map();
      for (const p of profiles) {
        profileNameToId.set(p.name, p.id);
        profileNameToId.set(p.id, p.id);
      }
      profileCacheAt = now;
    }
  }
  return profileNameToId.get(voiceNameOrId) ?? null;
}

// Two-lane priority queue + in-flight deduplication so active speech jumps ahead of background prefetches
type QueueJob = {
  priority: 'high' | 'low';
  run: () => Promise<void>;
};
const pendingJobs: QueueJob[] = [];
let queueRunning = false;
const inFlightTts = new Map<string, Promise<Buffer>>();

function pumpTtsQueue(): void {
  if (queueRunning) return;
  const next = pendingJobs.shift();
  if (!next) return;
  queueRunning = true;
  next
    .run()
    .catch(() => undefined)
    .finally(() => {
      queueRunning = false;
      pumpTtsQueue();
    });
}

function enqueueTts<T>(priority: 'high' | 'low', fn: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const job: QueueJob = {
      priority,
      run: async () => {
        try {
          resolve(await fn());
        } catch (err) {
          reject(err);
        }
      },
    };
    if (priority === 'high') {
      const firstLowIdx = pendingJobs.findIndex((j) => j.priority === 'low');
      if (firstLowIdx === -1) pendingJobs.push(job);
      else pendingJobs.splice(firstLowIdx, 0, job);
    } else {
      pendingJobs.push(job);
    }
    pumpTtsQueue();
  });
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf-8') || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function voicestudioBridgePlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (path: string, handler: (req: IncomingMessage, res: ServerResponse) => void) => void;
  }) => {
    middlewares.use('/api/voice/status', async (_req, res) => {
      try {
        // Fast SQLite-backed /profiles check (~10ms); avoid calling slow /engines probe synchronously
        const profResp = await fetch(`${VOICESTUDIO_URL}/profiles`, { signal: AbortSignal.timeout(4000) });
        if (!profResp.ok) throw new Error(`HTTP ${profResp.status}`);
        const profiles = (await profResp.json()) as { id: string; name: string }[];
        const voxcpm2Available = fs.existsSync(VOXCPM2_LOCAL_WEIGHTS);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            connected: true,
            url: VOICESTUDIO_URL,
            engine: voxcpm2Available ? 'voxcpm2' : 'omnivoice',
            voxcpm2Available,
            profiles: profiles.map((p) => ({ id: p.id, name: p.name })),
          }),
        );
      } catch {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            connected: false,
            url: VOICESTUDIO_URL,
            engine: 'omnivoice',
            voxcpm2Available: false,
            profiles: [],
          }),
        );
      }
    });

    middlewares.use('/api/voice/speak', async (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.end('Method Not Allowed');
        return;
      }

      try {
        const body = await readJsonBody(req);
        const voice = String(body.voice ?? '').trim();
        const text = String(body.text ?? '').trim();
        const emotion = String(body.emotion ?? '').trim();
        const engine: 'voxcpm2' | 'omnivoice' = body.engine === 'voxcpm2' ? 'voxcpm2' : 'omnivoice';
        const speed = Number(body.speed ?? 1.0);
        const priority: 'high' | 'low' = body.priority === 'low' ? 'low' : 'high';
        if (!voice || !text) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Missing voice or text' }));
          return;
        }

        fs.mkdirSync(VOICE_CACHE_DIR, { recursive: true });
        const cacheVersion = engine === 'voxcpm2' ? VOXCPM2_CACHE_VERSION : OMNIVOICE_CACHE_VERSION;
        const hash = crypto
          .createHash('sha256')
          .update(`${cacheVersion}|${engine}|${voice}|${emotion}|${speed.toFixed(2)}|${text}`)
          .digest('hex')
          .slice(0, 20);
        const cacheFile = path.join(VOICE_CACHE_DIR, `${hash}.wav`);

        if (fs.existsSync(cacheFile) && fs.statSync(cacheFile).size > 256) {
          res.setHeader('Content-Type', 'audio/wav');
          res.setHeader('X-Voice-Cache', 'HIT');
          res.setHeader('X-Voice-Engine', engine);
          res.end(fs.readFileSync(cacheFile));
          return;
        }

        let pending = inFlightTts.get(hash);
        const reusedInFlight = Boolean(pending);
        if (!pending) {
          pending = enqueueTts(priority, async () => {
            if (fs.existsSync(cacheFile) && fs.statSync(cacheFile).size > 256) {
              return fs.readFileSync(cacheFile);
            }
            const profileId = await resolveVoiceProfileId(voice);
            if (!profileId) {
              throw new Error(`VoiceStudio profile not found: ${voice}`);
            }

            const form = new FormData();
            form.append('text', text);
            form.append('language', 'Chinese');
            form.append('profile_id', profileId);
            form.append('engine', engine);
            if (engine === 'voxcpm2') {
              if (emotion) form.append('emotion', emotion);
              form.append('num_step', '8');
              form.append('guidance_scale', '2.0');
              form.append('denoise', 'false');
              form.append('effect_preset', 'raw');
            } else {
              form.append('num_step', '28');
              form.append('guidance_scale', '2.0');
              form.append('speed', speed.toFixed(2));
              form.append('denoise', 'false');
              form.append('effect_preset', 'raw');
            }

            const resp = await fetch(`${VOICESTUDIO_URL}/generate`, {
              method: 'POST',
              body: form,
              signal: AbortSignal.timeout(180000),
            });
            if (!resp.ok) {
              const errText = await resp.text().catch(() => '');
              throw new Error(`VoiceStudio /generate (${engine}) HTTP ${resp.status}: ${errText.slice(0, 200)}`);
            }
            const audioId = resp.headers.get('x-audio-id');
            const buf = Buffer.from(await resp.arrayBuffer());
            if (buf.length > 256) {
              fs.writeFileSync(cacheFile, buf);
            }
            if (audioId) {
              void fetch(`${VOICESTUDIO_URL}/history/${encodeURIComponent(audioId)}`, {
                method: 'DELETE',
              }).catch(() => undefined);
            }
            return buf;
          });
          inFlightTts.set(hash, pending);
          pending.finally(() => {
            if (inFlightTts.get(hash) === pending) {
              inFlightTts.delete(hash);
            }
          });
        }

        const audioBuf = await pending;
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('X-Voice-Cache', reusedInFlight ? 'SHARED' : 'MISS');
        res.setHeader('X-Voice-Engine', engine);
        res.end(audioBuf);
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: (err as Error).message }));
      }
    });
  };

  return {
    name: 'voicestudio-bridge',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [voicestudioBridgePlugin()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          pixi: ['pixi.js'],
          tone: ['tone'],
          ink: ['inkjs'],
          gsap: ['gsap'],
        },
      },
    },
  },
});
