/** お金・市政・屋台の部品 */
import React from 'react';
import {C} from './common';
import {ORG, RED, YEL} from './jinko';
/** 煙突のある工場。k=立ち上がり */
export const Plant: React.FC<{x: number; y: number; s?: number; t: number; k?: number; c?: string; smoke?: number}> = ({x, y, s = 1, t, k = 1, c = '#8796a3', smoke = 1}) => <g transform={`translate(${x},${y}) scale(${s},${s * k})`}>
  {[-150, -70, 190].map((a, i) => <g key={a}><rect x={a - 20} y={-330 + i * 40} width={40} height={330 - i * 40} fill={i % 2 ? '#a9b4bd' : '#b9776a'} /><rect x={a - 20} y={-300 + i * 40} width={40} height={18} fill="#fff" opacity={0.6} />{smoke > 0 && [0, 1, 2, 3].map((j) => { const p = ((t * 0.28 + j / 4 + i * 0.13) % 1); return <circle key={j} cx={a + p * 110} cy={-340 + i * 40 - p * 130} r={18 + p * 34} fill="#dfe7ee" opacity={(1 - p) * 0.6 * smoke} />; })}</g>)}
  <path d="M-230,0 V-120 L-130,-190 V-120 L-30,-190 V-120 L70,-190 V-120 L170,-190 V0Z" fill={c} /><rect x={170} y={-90} width={90} height={90} fill="#6d7c89" />{[-200, -100, 0, 100].map((a) => <rect key={a} x={a} y={-84} width={54} height={36} fill="#ffe08a" />)}</g>;
/** 屋台。lit=明かり(0〜1) */
export const Yatai: React.FC<{x: number; y: number; s?: number; lit?: number; c?: string; o?: number; sign?: string; people?: number}> = ({x, y, s = 1, lit = 1, c = RED, o = 1, sign, people = 3}) => <g opacity={o} transform={`translate(${x},${y}) scale(${s})`}>
  {lit > 0 && <ellipse cx={0} cy={-90} rx={290} ry={190} fill="#ffb54a" opacity={0.2 * lit} />}
  <rect x={-150} y={-190} width={12} height={190} fill="#6d4a2c" /><rect x={138} y={-190} width={12} height={190} fill="#6d4a2c" />
  <rect x={-138} y={-176} width={276} height={104} fill={lit > 0.5 ? '#ffe08a' : '#46535f'} />
  <path d="M-185,-184 L-150,-250 H150 L185,-184Z" fill={c} /><path d="M-185,-184 h370 v22 h-370Z" fill="#fff" />
  {[-130, -65, 0, 65, 130].map((a, i) => <rect key={a} x={a - 27} y={-166} width={54} height={44} fill={i % 2 ? '#fff' : c} />)}
  {sign && <text x={0} y={-204} fontSize={36} fontWeight={800} fill="#fff" textAnchor="middle">{sign}</text>}
  <rect x={-165} y={-78} width={330} height={20} fill="#a97c4f" /><rect x={-150} y={-58} width={300} height={44} fill="#7d5735" /><circle cx={-110} cy={-6} r={16} fill="#2b2b2b" /><circle cx={110} cy={-6} r={16} fill="#2b2b2b" />
  {[-1, 1].map((a) => <g key={a}><ellipse cx={a * 172} cy={-130} rx={17} ry={24} fill={lit > 0.5 ? '#ff6b3d' : '#7a3d33'} /><path d={`M${a * 172},-165 v12`} stroke="#333" strokeWidth={4} /></g>)}
  {Array.from({length: people}).map((_, i) => { const a = (i - (people - 1) / 2) * 84; return <g key={i}><circle cx={a} cy={-92} r={19} fill="#31405c" /><path d={`M${a - 27},-20 Q${a - 30},-72 ${a},-72 Q${a + 30},-72 ${a + 27},-20Z`} fill={['#3f6a8f', '#567a4b', '#8a5a7a', '#6a6f8f'][i % 4]} /><rect x={a - 22} y={-20} width={44} height={9} fill="#3d2b1c" /></g>; })}</g>;
/** 硬貨の山 */
export const Coins: React.FC<{x: number; y: number; n: number; r?: number; c?: string; h?: number}> = ({x, y, n, r = 74, c = YEL, h = 20}) => <g>{Array.from({length: Math.max(0, Math.ceil(n))}).map((_, i) => <g key={i} transform={`translate(${x + ((i * 37) % 7) - 3},${y - i * h})`}><path d={`M${-r},${-h} v${h} a${r},${r * 0.3} 0 0 0 ${2 * r},0 v${-h}Z`} fill="#c9973a" stroke={C.bg} strokeWidth={2} /><ellipse cy={-h} rx={r} ry={r * 0.3} fill={c} stroke="#c9973a" strokeWidth={4} /></g>)}</g>;
/** 市役所のような建物 */
export const Hall2: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-210} y={-250} width={420} height={250} fill="#dfe7ee" /><rect x={-230} y={-268} width={460} height={22} fill="#8796a3" />{[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4, 5].map((i) => <rect key={`${r}${i}`} x={-188 + i * 65} y={-232 + r * 62} width={46} height={38} fill="#3a556c" />))}<rect x={-44} y={-58} width={88} height={58} fill="#31506b" /><path d="M0,-268 v-90" stroke="#a9b4bd" strokeWidth={7} /><rect x={3} y={-356} width={70} height={44} fill={ORG} /></g>;
/** ドーナツ型の割合の図。p=割合(0〜1)の並び */
export const Donut: React.FC<{x: number; y: number; r: number; w: number; p: [number, string][]; k: number}> = ({x, y, r, w, p, k}) => { const L = 2 * Math.PI * r; let a = 0; return <g transform={`translate(${x},${y}) rotate(-90)`} fill="none" strokeWidth={w}>{p.map(([v, c], i) => { const s = a, e = Math.min(a + v, k); a += v; return e > s ? <circle key={i} r={r} stroke={c} strokeDasharray={`${(e - s) * L - 4} ${L}`} strokeDashoffset={-s * L} /> : null; })}</g>; };
