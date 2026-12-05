import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ort from 'onnxruntime-web';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const modelPath = join(rootDir, 'public', 'models', 'plant_disease_fp16.onnx');
const configPath = join(rootDir, 'public', 'models', 'model_config.json');

const config = JSON.parse(readFileSync(configPath, 'utf-8'));
const modelBuffer = readFileSync(modelPath);

ort.env.wasm.numThreads = 1;

console.log('Loading quantized ONNX model:', modelPath);
const session = await ort.InferenceSession.create(modelBuffer, {
  executionProviders: ['wasm'],
});

console.log('Input names:', session.inputNames);
console.log('Output names:', session.outputNames);

// Create a deterministic 224x224 RGB normalized tensor (greenish leaf-like patch)
const data = new Float32Array(1 * 3 * 224 * 224);
for (let i = 0; i < 224 * 224; i++) {
  data[i] = -0.35; // R
  data[224 * 224 + i] = 0.25; // G
  data[2 * 224 * 224 + i] = -0.45; // B
}

const inputName = session.inputNames[0];
const tensor = new ort.Tensor('float32', data, [1, 3, 224, 224]);
const results = await session.run({ [inputName]: tensor });
const outputName = session.outputNames[0];
const logits = Array.from(results[outputName].data);

console.log('Output logits length:', logits.length);
if (logits.length !== Object.keys(config.id2label).length) {
  throw new Error(`Expected ${Object.keys(config.id2label).length} classes, got ${logits.length}`);
}

const maxLogit = Math.max(...logits);
const exps = logits.map((v) => Math.exp(v - maxLogit));
const sumExps = exps.reduce((a, b) => a + b, 0);
const probs = exps.map((e) => e / sumExps);
const top3 = probs
  .map((prob, idx) => ({ idx, label: config.id2label[String(idx)], prob }))
  .sort((a, b) => b.prob - a.prob)
  .slice(0, 3);

console.log('Model verification passed! Sample top-3 on synthetic green tensor:', top3);
