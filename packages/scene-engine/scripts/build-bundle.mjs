#!/usr/bin/env node
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const repoRoot = resolve(__dirname, '../../..');
const entryPoint = resolve(__dirname, '../src/hyperframes-adapter.ts');
const outFile = resolve(repoRoot, 'hyperframes/lib/steel-engine.bundle.js');

mkdirSync(dirname(outFile), { recursive: true });

const result = await esbuild.build({
  entryPoints: [entryPoint],
  outfile: outFile,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  minify: true,
  sourcemap: false,
  metafile: true,
  logLevel: 'info',
});

const outputInfo = Object.entries(result.metafile.outputs)[0];
if (outputInfo) {
  const [file, meta] = outputInfo;
  const kb = (meta.bytes / 1024).toFixed(1);
  console.log(`[build-bundle] Built ${file} (${kb} kB)`);
}
