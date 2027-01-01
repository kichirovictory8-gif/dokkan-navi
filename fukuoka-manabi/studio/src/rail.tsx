/** 地下鉄の路線図。形は国土地理院「鉄道中心線」から(天神南〜博多だけは略図) */
import React from 'react';
import {LL, W, lerp} from './common';
import D from './rail.json';
export const AP = '#ff8b3d', HA = '#58b2ff', NA = '#4fc873';
type S = [string, number, number][];
export const R = D as unknown as {ap: LL[]; ha: LL[]; na: LL[]; na0: LL[]; ext: LL[]; nishi: LL[]; jr: LL[][]; st: {ap: S; ha: S; na: S}};
export const ST = (n: string): LL => { const s = [...R.st.ap, ...R.st.ha, ...R.st.na].find((x) => x[0] === n); if (!s) throw new Error(n); return [s[1], s[2]]; };
const len = (a: LL, b: LL) => { const p = W(...a), q = W(...b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
/** 線の長さの割合kの位置 */
export const along = (p: LL[], k: number): LL => { const L = p.slice(1).map((q, i) => len(p[i], q)); let d = L.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, k)); for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [lerp(p[i][0], p[i + 1][0], d / L[i]), lerp(p[i][1], p[i + 1][1], d / L[i])]; d -= L[i]; } return p[p.length - 1]; };
/** 駅に最も近い点の割合 */
export const fracOf = (p: LL[], s: LL) => { let b = 0, m = 1e9; for (let i = 0; i <= 400; i++) { const d = len(along(p, i / 400), s); if (d < m) { m = d; b = i / 400; } } return b; };
export const Route: React.FC<{P: (lon: number, lat: number) => LL; pts: LL[]; c: string; a?: number; b?: number; w?: number; o?: number; rim?: boolean}> = ({P, pts, c, a = 0, b = 1, w = 16, o = 1, rim = true}) => {
  if (b - a <= 0.0005) return null; const d = 'M' + pts.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join('L'), q = {d, pathLength: 1, strokeDasharray: `0 ${a} ${b - a} 2`, fill: 'none', strokeLinejoin: 'round' as const};
  return <g opacity={o}>{rim && <path {...q} stroke="#fff" strokeWidth={w + 9} />}<path {...q} stroke={c} strokeWidth={w} /></g>;
};
export const Dot: React.FC<{P: (lon: number, lat: number) => LL; p: LL; c: string; r?: number; o?: number}> = ({P, p, c, r = 11, o = 1}) => { const [x, y] = P(...p); return <circle cx={x} cy={y} r={r} fill="#fff" stroke={c} strokeWidth={r * 0.5} opacity={o} />; };
/** 横から見た地下鉄 */
export const Metro: React.FC<{x: number; y: number; c: string; cars?: number; s?: number; flip?: boolean; heads?: number}> = ({x, y, c, cars = 3, s = 1, flip, heads = 0}) => <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>{Array.from({length: cars}).map((_, i) => <g key={i} transform={`translate(${-i * 292},0)`}><path d={i ? 'M-140,-150 H140 V-22 H-140Z' : 'M-140,-150 H96 Q140,-146 140,-92 V-22 H-140Z'} fill="#e8eef3" /><rect x={-140} y={-58} width={280} height={18} fill={c} />{[-118, -44, 30].map((v) => <rect key={v} x={v} y={-128} width={56} height={48} rx={6} fill="#2c4a66" />)}
  {Array.from({length: heads}).map((_, j) => <circle key={j} cx={-106 + (j * 211) / Math.max(1, heads - 1)} cy={-93 - (j % 2) * 9} r={12} fill={['#ffd9b0', '#e9c39a', '#fff'][j % 3]} />)}<circle cx={-90} cy={-16} r={15} fill="#16222d" /><circle cx={90} cy={-16} r={15} fill="#16222d" /></g>)}</g>;
