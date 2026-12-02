import type { InkCommand } from '../types/ink-commands';
import type {
  AmbId,
  AnyExp,
  AnyMotion,
  BgId,
  BgmId,
  BgTime,
  BgTrans,
  CgId,
  CharacterId,
  CharPosition,
  ChatTargetId,
  ClueId,
  FxId,
  GestureType,
  SfxId,
} from '../types/resources';

function parseKeyValues(rest: string): Record<string, string> {
  const result: Record<string, string> = {};
  // Special handling for title:... which may contain spaces
  const titleIdx = rest.indexOf('title:');
  let working = rest;
  if (titleIdx !== -1) {
    result.title = rest.slice(titleIdx + 6).trim();
    working = rest.slice(0, titleIdx).trim();
  }
  const tokens = working.split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    const colon = tok.indexOf(':');
    if (colon > 0) {
      const k = tok.slice(0, colon).trim();
      const v = tok.slice(colon + 1).trim();
      result[k] = v;
    }
  }
  return result;
}

export function parseInkTag(rawTag: string): InkCommand {
  const trimmed = rawTag.trim();
  if (!trimmed) return { type: 'unknown', raw: rawTag };

  // Split first token (key:value) and remainder
  const spaceIdx = trimmed.search(/\s/);
  const head = spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx);
  const rest = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim();

  // Special case: `# msg from:jiangyu typing:3 delay:1` (no colon in head)
  if (head === 'msg') {
    const kv = parseKeyValues(rest);
    return {
      type: 'msg',
      from: (kv.from as CharacterId) || 'jiangyu',
      typing: Number(kv.typing ?? 1.5),
      delay: Number(kv.delay ?? 0.5),
      thread: kv.thread as ChatTargetId | undefined,
    };
  }

  const colonIdx = head.indexOf(':');
  if (colonIdx === -1) {
    return { type: 'unknown', raw: rawTag };
  }

  const cmd = head.slice(0, colonIdx).trim();
  const val = head.slice(colonIdx + 1).trim();
  const kv = parseKeyValues(rest);

  switch (cmd) {
    case 'chapter':
      return {
        type: 'chapter',
        id: val,
        title: kv.title || val,
      };

    case 'bg':
      return {
        type: 'bg',
        id: val as BgId,
        time: (kv.time as BgTime) || 'default',
        trans: (kv.trans as BgTrans) || 'fade',
      };

    case 'bgm':
      return {
        type: 'bgm',
        id: val as BgmId | 'stop',
        layer: Number(kv.layer ?? 1),
        fade: Number(kv.fade ?? 1.5),
      };

    case 'amb':
      return {
        type: 'amb',
        id: val as AmbId | 'stop',
        vol: Number(kv.vol ?? 0.4),
        fade: Number(kv.fade ?? 1.0),
      };

    case 'sfx': {
      // Alias compatibility: focus_lock -> viewfinder_focus
      const sfxId = (val === 'focus_lock' ? 'viewfinder_focus' : val) as SfxId;
      return { type: 'sfx', id: sfxId };
    }

    case 'char':
      return {
        type: 'char',
        id: val as CharacterId,
        pos: (kv.pos as CharPosition) || 'center',
        enter: (kv.in as 'fade' | 'walk') || 'fade',
      };

    case 'char_out':
      return { type: 'char_out', id: val as CharacterId };

    case 'exp':
      return {
        type: 'exp',
        id: val as AnyExp,
        who: kv.who as CharacterId | undefined,
      };

    case 'motion':
      return {
        type: 'motion',
        id: val as AnyMotion,
        who: kv.who as CharacterId | undefined,
      };

    case 'anchor':
      return {
        type: 'anchor',
        word: val,
        gesture: (kv.type as GestureType) || 'tap',
        node: kv.node || '',
      };

    case 'timer':
      return {
        type: 'timer',
        seconds: Number(val) || 8,
        hesitate: Number(kv.hesitate ?? 0),
        node: kv.node || '',
      };

    case 'phone': {
      if (val === 'open') {
        return {
          type: 'phone_open',
          app: (kv.app as 'chat' | 'moments' | 'album') || 'chat',
          withId: kv.with as ChatTargetId | undefined,
        };
      }
      if (val === 'close') return { type: 'phone_close' };
      if (val === 'vibrate') return { type: 'phone_vibrate', node: kv.node || '' };
      if (val === 'long_typing') return { type: 'phone_long_typing', node: kv.node || 'D4-K6' };
      return { type: 'unknown', raw: rawTag };
    }

    case 'recall':
      return { type: 'recall', seconds: Number(val) || 1.5 };

    case 'chips': {
      const fullChips = rest ? `${val} ${rest}` : val;
      return {
        type: 'chips',
        options: fullChips
          .split('/')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    }

    case 'diary': {
      if (val === 'open') {
        const p = kv.page;
        return {
          type: 'diary_open',
          page: p === 'auto_unread' || !p ? 'auto_unread' : Number(p),
        };
      }
      if (val === 'write') {
        return { type: 'diary_write', page: Number(kv.page ?? 1) };
      }
      if (val === 'close') return { type: 'diary_close' };
      return { type: 'unknown', raw: rawTag };
    }

    case 'clue':
      return { type: 'clue', id: val as ClueId };

    case 'photo':
      return { type: 'photo', id: val.padStart(2, '0') };

    case 'fx':
      return { type: 'fx', id: val as FxId };

    case 'cg': {
      if (val === 'close' || val === 'clear') return { type: 'cg', id: 'close' };
      return { type: 'cg', id: val as CgId };
    }

    case 'viewfinder': {
      const scene = val === 'final' ? 'final' : 'day2_rooftop';
      return { type: 'viewfinder', scene };
    }

    case 'wait':
      return { type: 'wait', seconds: Number(val) || 0.5 };

    case 'setup':
      if (val === 'campus_card') return { type: 'setup_campus_card' };
      return { type: 'unknown', raw: rawTag };

    case 'custom':
      if (val === 'open') return { type: 'setup_campus_card' };
      return { type: 'unknown', raw: rawTag };

    case 'ending':
      if (val === 'resolve') return { type: 'ending_resolve' };
      return { type: 'unknown', raw: rawTag };

    default:
      return { type: 'unknown', raw: rawTag };
  }
}

export function parseInkTags(tags: string[] | null | undefined): InkCommand[] {
  if (!tags || tags.length === 0) return [];
  return tags.map(parseInkTag);
}
