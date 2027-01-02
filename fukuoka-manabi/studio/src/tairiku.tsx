/** 「大陸への玄関口」の部品:東アジアの略図・金印・古代の館・商人・焼き物・石の壁 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, LL, lerp} from './common';
import {SV} from './road';

export const NAVY = '#0e1f2fee', GOLD = '#f2c14e', SEA = '#2f6f96', STONE = '#9aa3a8';
/* ---- 東アジアの略図(海岸線は大まかな形) ---- */
const LAND: LL[][] = [
  [[104, 46], [134, 46], [132, 43.2], [130.7, 42.3], [129.7, 41.2], [127.6, 39.8], [127.5, 39.2], [128.4, 38.5], [129.4, 37], [129.5, 35.9], [129.1, 35.1], [127.6, 34.7], [126.4, 34.4], [126.3, 35.5], [126.6, 36.8], [126.7, 37.6], [125.2, 37.8], [125, 38.6], [125.2, 39.5], [124.2, 39.9], [121.4, 38.9], [121.8, 40.8], [119.5, 39.8], [117.7, 38.9], [119, 37.3], [120.8, 37.8], [122.5, 37.2], [120.5, 36.1], [119.2, 35], [120.3, 34.2], [121.7, 32], [121.9, 31], [120.6, 30.3], [122, 29.8], [121.6, 28.3], [120, 26.7], [119, 25], [117, 23.5], [113.5, 22.2], [104, 21]],
  [[130.9, 33.9], [130.4, 33.6], [129.9, 33.5], [129.6, 33.1], [129.8, 32.6], [130.6, 32.7], [130.2, 32.1], [130.2, 31.3], [130.7, 31.1], [131.1, 31.4], [131.5, 31.9], [131.9, 32.8], [131.6, 33.6]],
  [[131, 34], [131, 34.4], [132.7, 35.4], [134.5, 35.6], [136, 35.7], [136.8, 37.3], [137.2, 36.8], [138.6, 37.3], [139.8, 38.9], [140, 40.5], [141.3, 41.4], [142, 39.6], [141, 38.2], [140.8, 36], [139.8, 35.1], [138.5, 34.7], [137, 34.6], [135.8, 33.5], [135.1, 34.3], [134.5, 34.7], [133, 34.3], [132.3, 34.2], [131.5, 33.95]],
  [[132.1, 33.4], [132.9, 34.1], [134.5, 34.3], [134.7, 33.8], [134.2, 33.3], [133.5, 33.5], [132.9, 32.8]],
  [[126.2, 33.3], [126.6, 33.55], [126.9, 33.45], [126.5, 33.25]], [[129.2, 34.2], [129.4, 34.7], [129.5, 34.6], [129.3, 34.15]],
];
export const FUKUOKA: LL = [130.4, 33.6], LUOYANG: LL = [112.45, 34.6], NINGBO: LL = [121.55, 29.87], SILLA: LL = [129.2, 35.85], CHANGAN: LL = [108.95, 34.3], NARA: LL = [135.75, 34.85];
/** c=中心の経度・緯度、s=経度1度のpx */
export const asia = (c: LL, s: number) => (p: LL): LL => [960 + (p[0] - c[0]) * s, 540 - (p[1] - c[1]) * s * 1.2];
export const Asia: React.FC<{c?: LL; s?: number; children: (P: (p: LL) => LL) => React.ReactNode}> = ({c = [121.5, 33.2], s = 70, children}) => {
  const P = asia(c, s); return <AbsoluteFill style={{background: SEA}}><SV>{LAND.map((l, i) => <path key={i} d={'M' + l.map((p) => P(p).map((v) => v.toFixed(0)).join(',')).join('L') + 'Z'} fill={i ? '#d9c9a0' : '#b9ad8a'} stroke="#f5f1e8" strokeWidth={4} strokeLinejoin="round" />)}</SV>{children(P)}</AbsoluteFill>;
};
/** 2点を結ぶ弧。k=0→1でのびる。pt(k)で途中の点 */
export const arc = (a: LL, b: LL, h = 120) => { const m: LL = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h]; return {d: `M${a} Q${m} ${b}`, pt: (k: number): LL => [0, 1].map((i) => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * m[i] + k * k * b[i]) as LL}; };
export const Arc: React.FC<{a: LL; b: LL; h?: number; k: number; c?: string}> = ({a, b, h = 120, k, c = C.tenjin}) => <path d={arc(a, b, h).d} pathLength={1} strokeDasharray={`${k} 2`} fill="none" stroke={c} strokeWidth={11} strokeLinecap="round" opacity={k > 0.005 ? 1 : 0} />;
export const Dot: React.FC<{p: LL; c?: string; r?: number; k?: number}> = ({p, c = C.tenjin, r = 17, k = 1}) => <circle cx={p[0]} cy={p[1]} r={r * k} fill={c} stroke="#fff" strokeWidth={5 * k} />;

/* ---- 金印 ---- */
/** ななめから見た金印。つまみは、とぐろを巻いた蛇 */
export const Seal: React.FC<{x: number; y: number; s?: number; hl?: number}> = ({x, y, s = 1, hl = 0}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cy={6} rx={170} ry={34} fill="#0005" />
  <polygon points="0,0 -130,-62 -130,-132 0,-70" fill="#d9a233" /><polygon points="0,0 130,-62 130,-132 0,-70" fill="#b8831f" /><polygon points="0,-70 -130,-132 0,-194 130,-132" fill={GOLD} />
  <g fill="none" strokeLinecap="round"><path d="M-62,-132 C-62,-96 62,-96 62,-134 C62,-172 -44,-172 -44,-140 C-44,-116 36,-116 36,-144 C36,-168 -16,-170 -14,-188 C-12,-210 30,-212 44,-194" stroke="#7d5510" strokeWidth={38} /><path d="M-62,-136 C-62,-100 62,-100 62,-138 C62,-176 -44,-176 -44,-144 C-44,-120 36,-120 36,-148 C36,-172 -16,-174 -14,-192 C-12,-214 30,-216 44,-198" stroke={hl > 0.5 ? '#fff0a8' : '#ffd970'} strokeWidth={28} /></g>
  <circle cx={46} cy={-197} r={19} fill={hl > 0.5 ? '#fff0a8' : '#ffd970'} /><circle cx={50} cy={-202} r={4.5} fill="#3a2608" />
</g>;
/** 印の面(3行5文字)。k=文字ごとの濃さ */
export const Face: React.FC<{x: number; y: number; s?: number; c?: string; hl?: number[]}> = ({x, y, s = 1, c = '#c9372c', hl = []}) => {
  const ch: [string, number, number, number, number][] = [['漢', 118, 0, 1, 2.1], ['委', 0, -84, 1, 1], ['奴', 0, 84, 1, 1], ['國', -118, -84, 1, 1], ['王', -118, 84, 1, 1]];
  return <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-184} y={-184} width={368} height={368} rx={14} fill={c} />{ch.map(([t, a, b, sx, sy], i) => <text key={t} transform={`translate(${a},${b}) scale(${sx},${sy})`} y={42} textAnchor="middle" fontSize={116} fontWeight={800} fontFamily="NotoJP" fill={hl[i] ? '#ffe08a' : '#fff'}>{t}</text>)}</g>;
};

/* ---- 建物・人・品物 ---- */
/** 赤い柱の館(鴻臚館のイメージ) */
export const Hall: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => <g opacity={o} transform={`translate(${x},${y}) scale(${s})`}><rect x={-260} y={-26} width={520} height={26} fill="#b6b0a2" /><rect x={-226} y={-156} width={452} height={130} fill="#f3eee0" />{[-226, -136, -46, 30, 120, 210].map((v) => <rect key={v} x={v} y={-160} width={16} height={134} fill="#c4442f" />)}<rect x={-226} y={-164} width={452} height={14} fill="#c4442f" /><rect x={-28} y={-126} width={56} height={100} fill="#7d3a26" />{[-176, -86, 76, 166].map((v) => <rect key={v} x={v - 20} y={-120} width={40} height={50} fill="#5f7f63" />)}<path d="M-300,-150 Q-210,-184 -180,-254 H180 Q210,-184 300,-150 Q0,-176 -300,-150Z" fill="#46535f" /><rect x={-186} y={-266} width={372} height={16} rx={6} fill="#2f3a44" /></g>;
/** ゆったりした衣の人。hat: 0=なし 1=役人の冠 2=商人の帽子 3=僧 */
export const Robe: React.FC<{x: number; y: number; s?: number; c?: string; hat?: 0 | 1 | 2 | 3; w?: number; load?: boolean; flip?: boolean}> = ({x, y, s = 1, c = '#3c6e8f', hat = 2, w = 0, load, flip}) => <g transform={`translate(${x},${y + 2 * Math.sin(w * 2)}) scale(${flip ? -s : s},${s})`}><path d={`M${-10 - 5 * Math.sin(w)},0 L-7,-18 M${10 + 5 * Math.sin(w)},0 L7,-18`} stroke="#22303b" strokeWidth={9} strokeLinecap="round" /><path d="M-24,-10 L-14,-66 H14 L24,-10Z" fill={c} /><path d="M-14,-64 L-32,-36 L-22,-32 L-8,-50Z M14,-64 L32,-36 L22,-32 L8,-50Z" fill={c} stroke="#0e1f2f44" strokeWidth={2} /><path d="M-7,-66 L0,-52 L7,-66Z" fill="#fff" /><rect x={-19} y={-40} width={38} height={6} fill="#f1f1ea" /><circle cy={-80} r={14} fill="#f0cfa8" />{hat === 0 && <path d="M-15,-82 A15,15 0 0 1 15,-82Z" fill="#1c1c22" />}{hat === 1 && <><path d="M-15,-84 A15,15 0 0 1 15,-84Z" fill="#1c1c22" /><rect x={-6} y={-112} width={12} height={20} fill="#1c1c22" /><path d="M-30,-90 H-12 M12,-90 H30" stroke="#1c1c22" strokeWidth={5} /></>}{hat === 2 && <path d="M-15,-84 V-98 H15 V-84Z" fill="#1c1c22" />}{load && <g><rect x={-24} y={-132} width={48} height={32} rx={4} fill="#a87b4c" stroke="#6d4a2c" strokeWidth={4} /></g>}</g>;
/** 中国の船(帆に横の骨) */
export const Junk: React.FC<{x: number; y: number; s?: number; flip?: boolean; t?: number}> = ({x, y, s = 1, flip, t = 0}) => <g transform={`translate(${x},${y + 6 * Math.sin(t * 1.7)}) scale(${flip ? -s : s},${s}) rotate(${1.2 * Math.sin(t * 1.3)})`}><path d="M-210,-64 L-176,-36 H150 L214,-70 L168,34 H-150Z" fill="#7c4a2c" /><path d="M-196,-50 L-176,-36 H150 L196,-60" stroke="#4d2c19" strokeWidth={8} fill="none" />{[[-70, 250, 92], [66, 300, 112]].map(([a, h, w]) => <g key={a}><rect x={a - 5} y={-36 - h} width={10} height={h} fill="#4d2c19" /><path d={`M${a - w * 0.55},${-50} L${a - w * 0.45},${-20 - h} L${a + w * 0.62},${-34 - h} L${a + w},${-60}Z`} fill="#c98f4e" />{[0.2, 0.4, 0.6, 0.8].map((k) => <path key={k} d={`M${a - w * (0.55 - 0.1 * k)},${lerp(-50, -20 - h, k)} L${a + w * (1 - 0.38 * k)},${lerp(-60, -34 - h, k)}`} stroke="#8a5a2a" strokeWidth={5} />)}</g>)}<rect x={-170} y={-92} width={70} height={54} fill="#a8683f" /></g>;
/** 焼き物など。kind: bowl=青磁の碗 jar=つぼ glass=ガラス cup=茶わん */
export const Pot: React.FC<{x: number; y: number; s?: number; kind: 'bowl' | 'jar' | 'glass' | 'cup'; c?: string}> = ({x, y, s = 1, kind, c}) => <g transform={`translate(${x},${y}) scale(${s})`}>{kind === 'jar' ? <><path d="M-34,-150 H34 L28,-128 C86,-104 78,-26 38,0 H-38 C-78,-26 -86,-104 -28,-128Z" fill={c ?? '#2f8f96'} /><path d="M-62,-84 Q0,-62 62,-84 M-60,-54 Q0,-32 60,-54" stroke="#ffffff66" strokeWidth={6} fill="none" /><path d="M-30,-130 C-66,-136 -70,-100 -58,-92 M30,-130 C66,-136 70,-100 58,-92" stroke={c ?? '#2f8f96'} strokeWidth={11} fill="none" /></> : kind === 'glass' ? <><path d="M-46,-120 H46 L30,-10 Q0,4 -30,-10Z" fill={c ?? '#8fd3ea'} opacity={0.85} />{[-84, -52].flatMap((b) => [-22, 0, 22].map((a) => <circle key={`${a}${b}`} cx={a} cy={b} r={9} fill="#fff" opacity={0.6} />))}<path d="M-46,-120 H46" stroke="#fff" strokeWidth={6} /></> : <><path d={kind === 'cup' ? 'M-58,-74 H58 C54,-34 30,-18 22,-10 V0 H-22 V-10 C-30,-18 -54,-34 -58,-74Z' : 'M-88,-76 H88 C74,-30 40,-16 30,-12 V0 H-30 V-12 C-40,-16 -74,-30 -88,-76Z'} fill={c ?? (kind === 'cup' ? '#3a2a22' : '#8fb58a')} /><path d={kind === 'cup' ? 'M-58,-74 H58' : 'M-88,-76 H88'} stroke={kind === 'cup' ? '#7d5a3a' : '#c9dfc0'} strokeWidth={9} strokeLinecap="round" /></>}</g>;
export const Shard: React.FC<{x: number; y: number; r?: number; c?: string; s?: number}> = ({x, y, r = 0, c = '#dfe6dc', s = 1}) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><path d="M-34,8 L-22,-20 L10,-26 L34,-6 L14,16Z" fill={c} stroke="#7f8d86" strokeWidth={4} strokeLinejoin="round" /><path d="M-20,-16 L12,-22" stroke="#fff" strokeWidth={4} /></g>;

/* ---- 石積み ---- */
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };
/** 正面から見た石積み。k=0→1で積み上がる */
export const Wall: React.FC<{x: number; y: number; w: number; h: number; k?: number; rows?: number; c?: string[]; seed?: number}> = ({x, y, w, h, k = 1, rows = 5, c = ['#9aa3a8', '#858f95', '#aeb5b8', '#778188'], seed = 0}) => {
  const rh = h / rows, n = Math.ceil(w / (rh * 1.45)), cw = w / n, tot = rows * n;
  return <g>{Array.from({length: rows}).flatMap((_, r) => Array.from({length: n}).map((_, i) => { const id = r * n + i, on = Math.max(0, Math.min(1, k * (tot + 6) - id) / 1), q = rnd(id + seed * 99), off = r % 2 ? cw * 0.25 : -cw * 0.1, px = x + i * cw + off, py = y - (r + 1) * rh; return on <= 0 ? null : <path key={id} opacity={on} d={`M${px + 5},${py + rh * 0.3} Q${px + cw * 0.3},${py + 2 - q * 4} ${px + cw * 0.72},${py + 4} Q${px + cw},${py + rh * 0.2} ${px + cw - 3},${py + rh * 0.7} Q${px + cw * 0.7},${py + rh + 2} ${px + cw * 0.2},${py + rh - 1} Q${px - 2},${py + rh * 0.8} ${px + 5},${py + rh * 0.3}Z`} fill={c[Math.floor(q * c.length)]} stroke="#4c565c" strokeWidth={3} />; }))}</g>;
};
/** 波のある海 */
export const Water: React.FC<{y: number; t: number; c?: string; x0?: number; x1?: number; b?: number}> = ({y, t, c = '#3f86b0', x0 = 0, x1 = 1920, b = 1080}) => <path d={`M${x0},${b} V${y} ` + Array.from({length: 33}, (_, i) => `L${x0 + ((x1 - x0) * i) / 32},${y + 5 * Math.sin(i * 1.4 + t * 2)}`).join(' ') + ` V${b}Z`} fill={c} />;
export const Pine: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M0,0 Q16,-70 -8,-150 M0,-84 L44,-124" stroke="#6d4a2c" strokeWidth={15} fill="none" strokeLinecap="round" /><ellipse cx={-14} cy={-166} rx={78} ry={27} fill="#3f7350" /><ellipse cx={54} cy={-132} rx={54} ry={21} fill="#4b8560" /><ellipse cx={-26} cy={-196} rx={50} ry={22} fill="#4b8560" /></g>;
