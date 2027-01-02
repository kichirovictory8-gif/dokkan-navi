// 確認用の静止画一覧: node scripts/stills.mjs <出力フォルダ> no35=3,10,20 no36=5,9 ...
import {execFileSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
import {bundle} from '@remotion/bundler';import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const [out, ...jobs] = process.argv.slice(2);const exe = process.env.CHROME;
const serveUrl = await bundle({entryPoint: path.resolve(process.env.ENTRY ?? 'src/index.ts')});
const q = [];
for (const j of jobs) { const [id, ts] = j.split('='); const d = path.join(out, id); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
  const composition = await selectComposition({serveUrl, id, browserExecutable: exe}); ts.split(',').forEach((s) => q.push({composition, f: Math.round(+s * 30), d})); }
await Promise.all([0, 1, 2, 3].map(async () => { const b = await openBrowser('chrome', {browserExecutable: exe}); for (let x; (x = q.shift());) await renderStill({serveUrl, composition: x.composition, frame: x.f, output: path.join(x.d, String(x.f).padStart(5, '0') + '.jpeg'), imageFormat: 'jpeg', scale: 0.5, puppeteerInstance: b}); await b.close({silent: true}); }));
for (const j of jobs) { const [id, ts] = j.split('='); const n = ts.split(',').length; execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(out, id, '*.jpeg'), '-vf', `tile=3x${Math.ceil(n / 3)}`, '-frames:v', '1', '-q:v', '3', path.join(out, id + '.jpg')]); }
