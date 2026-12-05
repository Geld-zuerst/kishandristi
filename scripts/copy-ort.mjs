import { mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const srcDir = join(rootDir, 'node_modules', 'onnxruntime-web', 'dist');
const outDir = join(rootDir, 'public', 'ort');

// Only copy the standard SIMD WASM runtime + MJS loader used by onnxruntime-web/wasm
const files = [
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
];

mkdirSync(outDir, { recursive: true });

for (const unused of ['ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']) {
  const p = join(outDir, unused);
  if (existsSync(p)) rmSync(p);
}

for (const file of files) {
  const src = join(srcDir, file);
  const dst = join(outDir, file);
  if (existsSync(src)) {
    copyFileSync(src, dst);
    console.log(`Copied ${file} -> public/ort/${file}`);
  } else {
    console.warn(`Warning: ${src} not found`);
  }
}
