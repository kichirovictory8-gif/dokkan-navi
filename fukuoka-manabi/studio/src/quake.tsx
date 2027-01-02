/** 「防災」路線の部品:断層、揺れ、割れる窓、島など */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, LL, Tower} from './common';
/* 市の「揺れやすさマップ」の図からなぞった、おおよその位置 */
export const NWF: LL[] = [[130.09, 33.795], [130.19, 33.735], [130.3, 33.66]];
export const SEF: LL[] = [[130.312, 33.651], [130.388, 33.59], [130.452, 33.54], [130.522, 33.486]];
export const EPI: LL = [130.2, 33.72], GENKAI: LL = [130.235, 33.69];
/** 揺れ。a=大きさ(px) */
export const Shake: React.FC<{t: number; a: number; children: React.ReactNode}> = ({t, a, children}) => <AbsoluteFill style={{transform: `translate(${a * Math.sin(t * 31)}px,${a * 0.5 * Math.sin(t * 43 + 1)}px) scale(${1 + Math.min(a, 20) * 0.0016})`}}>{children}</AbsoluteFill>;
/** 震源から広がる輪 */
export const Waves: React.FC<{x: number; y: number; t: number; k?: number; r?: number; c?: string}> = ({x, y, t, k = 1, r = 420, c = C.danger}) => <g opacity={k}>{[0, 1, 2, 3].map((i) => { const v = (t * 0.45 + i / 4) % 1; return <circle key={i} cx={x} cy={y} r={20 + v * r} fill="none" stroke={c} strokeWidth={11} opacity={(1 - v) * 0.9} />; })}<path d={`M${x - 26},${y - 26} l52,52 m0,-52 l-52,52`} stroke="#fff" strokeWidth={22} strokeLinecap="round" /><path d={`M${x - 26},${y - 26} l52,52 m0,-52 l-52,52`} stroke={c} strokeWidth={12} strokeLinecap="round" /></g>;
/** 落ちてくるガラス */
export const Glass: React.FC<{x: number; y: number; w: number; h: number; t: number; n?: number}> = ({x, y, w, h, t, n = 26}) => <g fill="#cfe9fb" stroke="#fff" strokeWidth={2}>{Array.from({length: n}, (_, i) => { const v = Math.max(0, Math.min(1, t * 0.75 - ((i * 0.37) % 1) * 1.2)), px = x + ((i * 0.755) % 1) * w, py = y + ((i * 0.57) % 1) * h * 0.6; return <path key={i} d="M0,-16 L14,6 L-10,12Z" transform={`translate(${px + 40 * v * ((i % 3) - 1)},${py + (y + h - py) * v * v}) rotate(${i * 50 + v * 400}) scale(${1 + (i % 3) * 0.4})`} opacity={v > 0 ? 0.95 : 0} />; })}</g>;
export const Crack: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => <path transform={`translate(${x},${y}) scale(${s})`} d="M0,0 L28,46 L4,92 L44,140 L18,200 L50,250" stroke="#1d2730" strokeWidth={14} fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 2`} />;
/** 傾くこともできる家。d=壊れ具合0〜1 */
export const Home: React.FC<{x: number; y: number; s?: number; c?: string; d?: number}> = ({x, y, s = 1, c = '#e9dcc0', d = 0}) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${d * 11})`}><path d={`M-58,0 L${-58 - 10 * d},${-64 + 18 * d} H${58 - 6 * d} L58,0Z`} fill={c} /><path d={`M${-76 - 8 * d},${-60 + 20 * d} L${d * 16},${-112 + 34 * d} L${76 - 4 * d},${-60 + 24 * d}Z`} fill="#a85a44" /><rect x={-14} y={-38} width={28} height={38} fill="#6b4a33" />{d > 0.4 && <path d="M-40,-56 l12,18 l-10,12 l14,24 M30,-50 l-8,20 l12,16" stroke="#3a2c22" strokeWidth={5} fill="none" />}</g>;
/** 電柱。d=倒れ具合 */
export const Pole: React.FC<{x: number; y: number; s?: number; d?: number}> = ({x, y, s = 1, d = 0}) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${d * 24})`}><rect x={-9} y={-330} width={18} height={330} fill="#8b949c" /><path d="M-64,-296 H64 M-50,-250 H50" stroke="#6c757d" strokeWidth={13} />{[-56, 0, 56].map((v) => <circle key={v} cx={v} cy={-308} r={8} fill="#dfe7ee" />)}</g>;
/** 夜の街。on=明かり0〜1 */
export const NightCity: React.FC<{y: number; on: number}> = ({y, on}) => <g>{[[130, 300], [330, 420], [520, 260], [730, 370], [930, 480], [1140, 300], [1330, 410], [1530, 340], [1740, 450]].map(([x, h], i) => <g key={i}><Tower x={x} y={y} w={165} h={h} fill={['#2a3d52', '#33475e', '#25384c'][i % 3]} floor={44} win="#16222f" />{Array.from({length: Math.floor((h - 20) / 44)}, (_, r) => [0, 1, 2].map((c) => (i * 7 + r * 3 + c * 5) % 4 ? <rect key={`${r}${c}`} x={x - 66 + c * 46} y={y - h + 12 + r * 44} width={36} height={20} fill="#ffe08a" opacity={on} /> : null))}</g>)}</g>;
