/** 人口・住まい・地価の部品: 区の地図、棒グラフ、折れ線、割合の図 */
import React from 'react';
import {C, LL, Tower, lerp} from './common';
import {Person} from './art';
import W from './wards.json';
export const NAVY = '#16304a', GRAY = '#8fa9c0', RED = '#ff6b6b', GREEN = C.field, TEAL = C.hakata, YEL = C.tenjin, ORG = C.air;
export const BOARD = 'linear-gradient(#12283d, #1b3b57)';
export const WARDS = ['東区', '博多区', '中央区', '南区', '城南区', '早良区', '西区'] as const;
export type Ward = (typeof WARDS)[number];
/** 区名を書く位置 */
export const WPOS: Record<Ward, LL> = {東区: [130.447, 33.656], 博多区: [130.447, 33.581], 中央区: [130.386, 33.586], 南区: [130.408, 33.546], 城南区: [130.369, 33.5545], 早良区: [130.338, 33.495], 西区: [130.288, 33.566]};
const COS = Math.cos((33.58 * Math.PI) / 180);
/** 区の地図の座標。s=緯度1度あたりのpx、c=中心、x,y=中心を置く画面の位置 */
export const cityProj = ({x = 960, y = 520, s = 2650, c = [130.347, 33.57] as LL}) => (lon: number, lat: number): LL => [x + (lon - c[0]) * COS * s, y - (lat - c[1]) * s];
export type CP = ReturnType<typeof cityProj>;
const path = (P: CP, r: number[][][]) => r.map((p) => 'M' + p.map((q) => P(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z').join('');
const ALL = W as unknown as {wards: Record<string, number[][][]>; land: number[][][]};
/** 区の地図。fill=区ごとの色。land=市の外の陸もうすく描く */
export const City: React.FC<{P: CP; fill: (w: Ward) => string; line?: string; lw?: number; land?: boolean; o?: number; only?: Ward}> = ({P, fill, line = '#fff', lw = 4, land = true, o = 1, only}) => <g opacity={o}>
  {land && <path d={path(P, ALL.land)} fill="#35536d" />}
  {WARDS.filter((w) => !only || w === only).map((w) => <path key={w} d={path(P, ALL.wards[w])} fill={fill(w)} stroke={line} strokeWidth={lw} strokeLinejoin="round" />)}
</g>;
export const hex = (a: string, b: string, k: number) => { const f = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(lerp(f(a, i), f(b, i), Math.max(0, Math.min(1, k)))).toString(16).padStart(2, '0')).join(''); };
/** SVGの文字 */
export const T: React.FC<{x: number; y: number; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; b?: string; children: React.ReactNode}> = ({x, y, s = 46, c = '#fff', a = 'middle', o = 1, b, children}) => <text x={x} y={y} fontSize={s} fontWeight={800} fill={c} textAnchor={a} opacity={o} stroke={b} strokeWidth={b ? s * 0.16 : 0} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
/** 縦の棒グラフ。v=値 k(i)=伸び。下の線がy */
export const Bars: React.FC<{d: {n: string; v: number; c?: string; t?: string}[]; x: number; y: number; w: number; h: number; max: number; k: (i: number) => number; bw?: number; ns?: number; ts?: number}> = ({d, x, y, w, h, max, k, bw = 0.62, ns = 42, ts = 48}) => {
  const st = w / d.length;
  return <g><path d={`M${x - 20},${y} H${x + w + 20}`} stroke="#fff" strokeWidth={5} />{d.map((e, i) => { const kk = k(i), hh = (Math.abs(e.v) / max) * h * kk, neg = e.v < 0, cx = x + st * (i + 0.5); return <g key={e.n}><rect x={cx - (st * bw) / 2} y={neg ? y : y - hh} width={st * bw} height={hh} fill={e.c ?? GRAY} rx={4} /><T x={cx} y={neg ? y - 22 : y + ns * 1.25} s={ns} c="#dfe7ee">{e.n}</T><T x={cx} y={neg ? y + hh + ts : y - hh - 18} s={ts} c={e.c ?? '#fff'} o={Math.min(1, Math.max(0, kk * 3 - 1.6))}>{e.t}</T></g>; })}</g>;
};
/** 横の棒 */
export const HBar: React.FC<{x: number; y: number; w: number; h?: number; v: number; max: number; k: number; c: string; n: string; t: string; ns?: number}> = ({x, y, w, h = 90, v, max, k, c, n, t, ns = 56}) => <g><T x={x - 28} y={y + h * 0.5 + ns * 0.36} s={ns} a="end">{n}</T><rect x={x} y={y} width={w} height={h} fill="#ffffff14" rx={6} /><rect x={x} y={y} width={(v / max) * w * k} height={h} fill={c} rx={6} /><T x={x + (v / max) * w * k + 24} y={y + h * 0.5 + 24} s={68} a="start" c={c} o={k > 0.05 ? 1 : 0}>{t}</T></g>;
/** 折れ線。X,Yは画面の座標にする関数。k=描く割合(横の進み) */
export const Line: React.FC<{p: [number, number][]; c: string; k?: number; w?: number; dash?: string; o?: number}> = ({p, c, k = 1, w = 12, dash, o = 1}) => {
  if (k <= 0) return null;
  const x0 = p[0][0], x1 = p[p.length - 1][0], xe = lerp(x0, x1, Math.min(1, k)), q: [number, number][] = [];
  for (let i = 0; i < p.length; i++) { if (p[i][0] <= xe) q.push(p[i]); else { const a = p[i - 1], f = (xe - a[0]) / (p[i][0] - a[0]); q.push([xe, lerp(a[1], p[i][1], f)]); break; } }
  return <path d={'M' + q.map((v) => v.map((u) => u.toFixed(1)).join(',')).join('L')} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
export const Dot: React.FC<{x: number; y: number; r?: number; c?: string; k?: number}> = ({x, y, r = 20, c = YEL, k = 1}) => <circle cx={x} cy={y} r={r * k} fill={c} stroke="#fff" strokeWidth={6 * Math.min(1, k)} />;
/** 太い矢印 */
export const Arrow: React.FC<{x0: number; y0: number; x1: number; y1: number; w: number; c: string; k?: number}> = ({x0, y0, x1, y1, w, c, k = 1}) => {
  const L = Math.hypot(x1 - x0, y1 - y0), a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, h = Math.max(50, w * 1.1), l = Math.max(1, L * k - h * 0.8);
  return k > 0.02 ? <g transform={`translate(${x0},${y0}) rotate(${a})`}><path d={`M0,${-w / 2} H${l} V${-h * 0.85} L${l + h},0 L${l},${h * 0.85} V${w / 2} H0Z`} fill={c} stroke={C.bg} strokeWidth={5} strokeLinejoin="round" /></g> : null;
};
/** 人を並べる。c(i)=色 */
export const People: React.FC<{n: number; cols: number; x: number; y: number; dx: number; dy: number; s: number; c: (i: number) => string; k?: (i: number) => number}> = ({n, cols, x, y, dx, dy, s, c, k}) => <g>{Array.from({length: n}).map((_, i) => <g key={i} opacity={k ? k(i) : 1}><Person x={x + (i % cols) * dx} y={y + Math.floor(i / cols) * dy} s={s} c={c(i)} /></g>)}</g>;
/** ベランダのあるマンション。lit=明かりのついた部屋の割合 */
export const Mansion: React.FC<{x: number; y: number; w: number; n: number; fh?: number; c?: string; lit?: number; seed?: number}> = ({x, y, w, n, fh = 62, c = '#e3e8ec', lit = 0.5, seed = 0}) => {
  const m = Math.max(2, Math.round(w / 86)), h = n * fh + 46, rw = (w - 20) / m;
  return <g><rect x={x - w / 2} y={y - h} width={w} height={h} fill={c} /><rect x={x - w / 2 - 6} y={y - h - 14} width={w + 12} height={16} fill="#5b6c7a" />{Array.from({length: n}).flatMap((_, f) => Array.from({length: m}).map((__, r) => { const q = ((f * 37 + r * 53 + seed * 29) % 100) / 100, a = x - w / 2 + 10 + r * rw, b = y - h + 10 + f * fh; return <g key={`${f}-${r}`}><rect x={a + 7} y={b + 4} width={rw - 14} height={fh - 24} fill={q < lit ? '#ffe08a' : '#3a556c'} /><rect x={a + 2} y={b + fh - 24} width={rw - 4} height={16} fill="#b6c3cd" /></g>; }))}<rect x={x - 30} y={y - 44} width={60} height={44} fill="#3a556c" /></g>;
};
export const Skyline: React.FC<{y: number; o?: number}> = ({y, o = 1}) => <g opacity={o}>{[60, 210, 400, 560, 760, 930, 1120, 1290, 1470, 1650, 1830].map((x, i) => <Tower key={x} x={x} y={y} w={130 + (i * 37) % 60} h={200 + (i * 97) % 260} fill={['#5f7d97', '#7892a8', '#4f6c86'][i % 3]} floor={32} />)}</g>;
