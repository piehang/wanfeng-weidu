import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, '策划案');
const INK_DIR = path.join(ROOT, 'content', 'ink');

fs.mkdirSync(INK_DIR, { recursive: true });

function extractInkBlocks(mdPath: string): string[] {
  const raw = fs.readFileSync(mdPath, 'utf-8');
  const blocks: string[] = [];
  const regex = /```ink\r?\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(raw)) !== null) {
    blocks.push(m[1].trimEnd());
  }
  return blocks;
}

/**
 * Preprocess `{if skin==A}...{else}...{/if}` into native Ink `{skin == "A":...|...}`
 * Also handles `{if skin == "A"}` or `{if skin==B}` variants.
 */
function preprocessInk(src: string): string {
  // Handle {if skin==A}...{else}...{/if}
  let out = src.replace(
    /\{if\s+skin\s*==\s*["']?A["']?\}([\s\S]*?)\{else\}([\s\S]*?)\{\/if\}/g,
    (_m, aText: string, bText: string) => `{skin == "A":${aText}|${bText}}`,
  );
  // Handle {if skin==B}...{else}...{/if}
  out = out.replace(
    /\{if\s+skin\s*==\s*["']?B["']?\}([\s\S]*?)\{else\}([\s\S]*?)\{\/if\}/g,
    (_m, bText: string, aText: string) => `{skin == "B":${bText}|${aText}}`,
  );
  // Handle single-branch {if skin==A}...{/if}
  out = out.replace(
    /\{if\s+skin\s*==\s*["']?A["']?\}([\s\S]*?)\{\/if\}/g,
    (_m, aText: string) => `{skin == "A":${aText}}`,
  );
  // Normalize CRLF -> LF
  out = out.replace(/\r\n/g, '\n');
  return out;
}

const p1Blocks = extractInkBlocks(path.join(DOCS_DIR, '10_剧本_序章至周二.md'));
const p2Blocks = extractInkBlocks(path.join(DOCS_DIR, '11_剧本_周三至周四.md'));
const p3Blocks = extractInkBlocks(path.join(DOCS_DIR, '12_剧本_周五与结局.md'));

// Block 0 of p1 is the VAR block; we'll build a comprehensive vars.ink so all D1-D5 & ending vars are declared
const comprehensiveVars = `// ========== 《晚风未读》全局 Ink 变量声明（对齐 00_设计圣经.md v1.1） ==========

// 核心隐藏数值
VAR A = 40
VAR S = 0
VAR C = 0
VAR Q = 0
VAR diaryCount = 0

// 角色自定义变量
VAR YOU_NAME = "许念"
VAR gender = "x"
VAR YOU_TA = ""
VAR skin = "A"
VAR JY_TA = "他"

// 5 条线索标记
VAR clue_konbini = false
VAR clue_rain = false
VAR clue_recall = false
VAR clue_legend = false
VAR clue_film = false

// 交换日记标记
VAR diary1 = false
VAR diary2 = false
VAR diary3 = false
VAR diary4 = false
VAR diary5 = false
VAR diaryTone1 = ""
VAR diaryTone2 = ""
VAR diaryTone3 = ""
VAR diaryTone4 = ""
VAR diaryTone5 = ""

// 小满支线标记
VAR xm1 = false
VAR xm2 = false
VAR xm3 = false
VAR xmEnd = false

// 主线与终章关键标记
VAR fateChoice = ""
VAR truthRoute = false
VAR ignoredKeyMessage = false
VAR wentToRooftop = false
VAR finaleSpokeFirst = false
VAR finaleHeld = false
VAR finaleSilent = false
VAR photoTarget = ""

// 运行时暂存与多周目变量
VAR last_judge = "miss"
VAR lastJudge = "miss"
VAR chat_sent = ""
VAR chat_tag = ""
VAR lastChipTone = ""
VAR lastChipText = ""
VAR lastChipTag = ""
VAR lastReadDiaryReply = 0
VAR d1_ph1_fast = false
VAR d2_ph0_caught = false
VAR d2_vf1_target = ""
VAR d2_phone_stay = false
VAR d2_recall_caught = false
VAR d2_recall_seen = false
VAR d3_ph4_replied = false
VAR d4_ph0_replied = false
VAR d4_k6_action = "wait"
VAR loop_unlocked = false
VAR newGamePlus = false
VAR afterBE = false
VAR anyEndingCleared = false
VAR beLoopCount = 0
VAR heLetterText = ""
VAR heLetterTag = ""
VAR playthrough = 1
VAR resolved_ending = ""

=== function count_clues() ===
~ temp n = 0
{ clue_konbini:
  ~ n += 1
}
{ clue_rain:
  ~ n += 1
}
{ clue_recall:
  ~ n += 1
}
{ clue_legend:
  ~ n += 1
}
{ clue_film:
  ~ n += 1
}
~ C = n
~ return n

=== day3_morning_group ===
-> day3_morning
`;

const part1 = preprocessInk(p1Blocks.slice(1).join('\n\n'));
const part2 = preprocessInk(p2Blocks.join('\n\n'));
const part3 = preprocessInk(p3Blocks.join('\n\n'));

fs.writeFileSync(path.join(INK_DIR, 'vars.ink'), comprehensiveVars, 'utf-8');
fs.writeFileSync(path.join(INK_DIR, 'part1_prologue_d2.ink'), part1, 'utf-8');
fs.writeFileSync(path.join(INK_DIR, 'part2_d3_d4.ink'), part2, 'utf-8');
fs.writeFileSync(path.join(INK_DIR, 'part3_d5_endings.ink'), part3, 'utf-8');

const mainInk = `INCLUDE vars.ink
INCLUDE part1_prologue_d2.ink
INCLUDE part2_d3_d4.ink
INCLUDE part3_d5_endings.ink

-> prologue_opening
`;

fs.writeFileSync(path.join(INK_DIR, 'main.ink'), mainInk, 'utf-8');

console.log(
  `Extracted Ink scripts to ${INK_DIR}:\n` +
    `  part1: ${p1Blocks.length - 1} blocks (${part1.length} chars)\n` +
    `  part2: ${p2Blocks.length} blocks (${part2.length} chars)\n` +
    `  part3: ${p3Blocks.length} blocks (${part3.length} chars)`,
);
