import fs from 'node:fs';
import path from 'node:path';
import { Compiler, CompilerOptions } from 'inkjs/compiler/Compiler';
import { IFileHandler } from 'inkjs/compiler/IFileHandler';

const ROOT = process.cwd();
const INK_DIR = path.join(ROOT, 'content', 'ink');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'story');

fs.mkdirSync(OUT_DIR, { recursive: true });

const fileHandler: IFileHandler = {
  ResolveInkFilename(includeName: string): string {
    return path.join(INK_DIR, includeName);
  },
  LoadInkFileContents(fullFilename: string): string {
    return fs.readFileSync(fullFilename, 'utf-8');
  },
};

const errors: string[] = [];
const warnings: string[] = [];

const options = new CompilerOptions(
  path.join(INK_DIR, 'main.ink'),
  [],
  false,
  (message: string, type: number) => {
    if (type === 2) {
      errors.push(message);
    } else if (type === 1) {
      warnings.push(message);
    } else {
      console.log('[ink info]', message);
    }
  },
  fileHandler,
);

const mainSource = fs.readFileSync(path.join(INK_DIR, 'main.ink'), 'utf-8');
const compiler = new Compiler(mainSource, options);
let story = null;
try {
  story = compiler.Compile();
} catch (err) {
  console.error('Compiler threw:', (err as Error).message);
}

if (warnings.length > 0) {
  console.warn(`Ink warnings (${warnings.length}):`);
  for (const w of warnings.slice(0, 20)) console.warn('  WARN:', w);
}

if (errors.length > 0 || !story) {
  console.error(`Ink compilation FAILED with ${errors.length} error(s):`);
  for (const e of errors.slice(0, 60)) console.error('  ERR:', e);
  process.exit(1);
}

const json = story.ToJson();
if (!json) {
  console.error('Failed to serialize Ink story to JSON.');
  process.exit(1);
}

const outPath = path.join(OUT_DIR, 'main.ink.json');
fs.writeFileSync(outPath, json, 'utf-8');
console.log(
  `Compiled main.ink -> ${outPath} (${(Buffer.byteLength(json, 'utf-8') / 1024).toFixed(1)} KB)`,
);
