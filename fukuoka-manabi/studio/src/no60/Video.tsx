import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, LL, Tag, ease, lerp, smooth, sync, useT} from '../common';
import {Big, CreditsCard, Film, Foot} from '../art';
import {SV} from '../road';
import {BOARD, City, Dot, HBar, NAVY, ORG, RED, T, TEAL, WARDS, WPOS, Ward, YEL, cityProj, hex} from '../jinko';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5b') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const SRC = '出典：福岡市「令和8年地価公示」（区別・住宅地）', MAP = '区の形：国土地理院ベクトルタイルを加工　', SEA = '#0f3350';
type R = Record<Ward, number>;
const Y07: R = {東区: -1.4, 博多区: 0.7, 中央区: 9.7, 南区: -0.8, 城南区: -0.7, 早良区: 0.3, 西区: -1.1}, Y20: R = {東区: 5.6, 博多区: 11.1, 中央区: 9.2, 南区: 8.3, 城南区: 4.9, 早良区: 5.4, 西区: 5.3}, Y26: R = {東区: 5.9, 博多区: 7.6, 中央区: 6.7, 南区: 6.8, 城南区: 6.7, 早良区: 7.7, 西区: 7.9};
/** 上昇率の色。下落は青、上昇は黄→赤 */
const col = (v: number) => (v < 0 ? '#3f7fb5' : v < 5 ? hex('#56708a', '#f2c14e', v / 5) : hex('#f2c14e', '#e0392b', (v - 5) / 6));
const f = (v: number) => `${v > 0 ? '＋' : '−'}${Math.abs(v).toFixed(1)}`;
const DX: Record<Ward, [number, number]> = {東区: [60, -10], 博多区: [95, 0], 中央区: [-25, -32], 南区: [45, 15], 城南区: [0, 18], 早良区: [0, 0], 西区: [-20, 0]};
/** 左に区の地図、右に高い順の棒 */
const Map7: React.FC<{d: R; k: (w: Ward) => number; hi?: Ward[]}> = ({d, k, hi}) => {
  const P = cityProj({x: 500, y: 575, s: 2500}), o = [...WARDS].sort((a, b) => d[b] - d[a]), mx = 11.5;
  return <SV><City P={P} fill={(w) => hex('#40617c', col(d[w]), k(w))} line="#ffffff" lw={4} land={false} />{WARDS.map((w) => { const q = P(...WPOS[w]), [x, y] = DX[w]; return <g key={w}><T x={q[0] + x} y={q[1] + y} s={32} b="#0e1f2f">{w}</T><T x={q[0] + x} y={q[1] + y + 38} s={40} b="#0e1f2f" o={k(w)}>{f(d[w])}</T></g>; })}
    <path d="M1290,290 V880" stroke="#fff" strokeWidth={4} />{o.map((w, i) => { const y = 300 + i * 83, v = d[w], L = (Math.abs(v) / mx) * 340 * k(w), on = !hi || hi.includes(w); return <g key={w} opacity={on ? 1 : 0.45}><T x={v < 0 ? 1240 - L - 20 : 1268} y={y + 50} s={48} a="end">{w}</T><rect x={v < 0 ? 1290 - L : 1290} y={y} width={L} height={66} fill={col(v)} rx={4} /><T x={1290 + (v < 0 ? 0 : L) + 20} y={y + 52} s={54} a="start" c={v < 0 ? '#8fc4ee' : '#fff'} o={k(w)}>{f(v)}%</T></g>; })}</SV>;
};
const QQ: React.FC = () => {
  const t = useT(), P = cityProj({s: 2650}), c = P(130.395, 33.588), k = smooth(t, at('s1b') - 0.2, 2), b = t > at('s1b') - 0.3;
  return <AbsoluteFill style={{background: SEA}}><SV><defs><clipPath id="ct">{WARDS.map((w) => w).length > 0 && <rect width={1920} height={1080} />}</clipPath></defs><City P={P} fill={() => '#40617c'} line="#8fa9c0" lw={3} /><circle cx={c[0]} cy={c[1]} r={60 + 8 * Math.sin(t * 4)} fill={RED} opacity={0.9 * ease(t, at('s1a', 1) - 0.1)} />{b && [0, 1, 2].map((i) => { const q = (k * 1.2 - i * 0.2); return q > 0 ? <circle key={i} cx={c[0]} cy={c[1]} r={60 + q * 420} fill="none" stroke={YEL} strokeWidth={14} opacity={Math.max(0, 1 - q * 0.75)} /> : null; })}</SV><Big top={200} l1="福岡市の地価の上昇は" l2={b ? <>外へ、<span style={{color: YEL}}>広がっている？</span></> : <><span style={{color: YEL}}>中心だけ？</span></>} k1={ease(t, 0.4)} k2={b ? ease(t, at('s1b', 1) - 0.1) : ease(t, at('s1a', 2) - 0.1)} size={170} /><Foot>図はイメージ　{MAP}</Foot></AbsoluteFill>;
};
const A07: React.FC = () => {
  const t = useT(), two = t >= at('s2b') - 0.2, neg: [Ward, number][] = [['東区', 1], ['南区', 2], ['城南区', 3], ['西区', 4]];
  const k = (w: Ward) => { if (w === '中央区') return ease(t, at('s2a', 5) - 0.1, 0.7); const n = neg.find((e) => e[0] === w); return ease(t, n ? at('s2b', n[1]) - 0.1 : at('s2b', 5), 0.6); };
  return <AbsoluteFill style={{background: BOARD}}><Map7 d={Y07} k={k} hi={two && t < at('s2b', 6) - 0.1 ? neg.map((e) => e[0]) : undefined} /><Tag x={1400} y={200} size={62} color={NAVY} fg="#fff" k={ease(t, at('s2a', 1) - 0.1)}>{t > at('s2b', 6) - 0.1 ? <>上昇は、<span style={{color: YEL}}>中心にかたよっていた</span></> : <><span style={{color: YEL}}>{t > at('s2a', 3) - 0.1 ? '2007年　' : ''}</span>住宅地の上昇率</>}</Tag><Head no="1" k={ease(t, at('s2a') - 0.1)}>2007年</Head><Foot>前の年と比べた変動率の平均　{MAP}{SRC}</Foot></AbsoluteFill>;
};
const A20: React.FC = () => {
  const t = useT(), hi: Ward[] = ['博多区', '城南区'];
  return <AbsoluteFill style={{background: BOARD}}><Map7 d={Y20} k={(w) => ease(t, at('s3a', 2) - 0.2 + WARDS.indexOf(w) * 0.12, 0.6)} hi={t > at('s3a', 5) - 0.1 ? hi : undefined} /><Tag x={1400} y={200} size={62} color={NAVY} fg="#fff" k={ease(t, at('s3a', 1) - 0.1)}>{t > at('s3a', 5) - 0.1 ? <>区の差は、<span style={{color: YEL}}>2倍以上</span></> : <>7つの区が、<span style={{color: YEL}}>すべて上昇</span></>}</Tag><Head no="2" k={ease(t, at('s3a') - 0.1)}>2020年</Head><Foot>前の年と比べた変動率の平均　{MAP}{SRC}</Foot></AbsoluteFill>;
};
const A26: React.FC = () => {
  const t = useT(), ix: Partial<Record<Ward, number>> = {西区: 3, 早良区: 4, 博多区: 5, 中央区: 6};
  return <AbsoluteFill style={{background: BOARD}}><Map7 d={Y26} k={(w) => ease(t, at('s4a', ix[w] ?? 6) - 0.1 + (ix[w] ? 0 : 0.4), 0.6)} /><Tag x={1400} y={200} size={62} color={NAVY} fg="#fff" k={ease(t, at('s4a', 1) - 0.1)}>{t > at('s4a', 7) - 0.1 ? <>区の差が、<span style={{color: YEL}}>小さくなった</span></> : <>最も高いのは、<span style={{color: YEL}}>{t > at('s4a', 3) - 0.1 ? '西区' : '？'}</span></>}</Tag><Head no="3" k={ease(t, at('s4a') - 0.1)}>2026年</Head><Foot>前の年と比べた変動率の平均　{MAP}{SRC}</Foot></AbsoluteFill>;
};
const TOP: [string, LL, string, number, number, number][] = [['姪の浜', [130.319, 33.5905], '11.9%', 1, -250, -20], ['橋本', [130.3205, 33.5565], '11.3%', 1, -235, 0], ['次郎丸', [130.3385, 33.5525], '11.9%', 2, 60, 110]];
const Places: React.FC = () => {
  const t = useT(), P = cityProj({x: 900, y: 560, s: 7000, c: [130.36, 33.58]}), te = P(130.3989, 33.5914), m = ease(t, at('s5a', 1) - 0.2), o = P(130.3785, 33.589), w = ease(t, at('s4b', 5) - 0.1);
  return <AbsoluteFill style={{background: SEA}}><SV><City P={P} fill={(x) => (x === '中央区' ? '#5d7f9b' : '#40617c')} line="#8fa9c0" lw={4} />{w > 0 && m < 1 && [0, 1, 2].map((i) => <circle key={i} cx={te[0]} cy={te[1]} r={120 + ((t * 0.3 + i / 3) % 1) * 620} fill="none" stroke={YEL} strokeWidth={9} opacity={w * (1 - m) * (1 - ((t * 0.3 + i / 3) % 1)) * 0.8} />)}<Dot x={te[0]} y={te[1]} c="#fff" r={20} />{TOP.map(([n, p, , i]) => <Dot key={n} x={P(...p)[0]} y={P(...p)[1]} c={ORG} r={28} k={ease(t, at('s4b', i) - 0.1 + (n === '橋本' ? 0.5 : 0))} />)}<Dot x={o[0]} y={o[1]} c={RED} r={34} k={m} /></SV><Tag x={te[0] + 120} y={te[1] + 70} size={50} color="#fff" k={1}>天神</Tag>{TOP.map(([n, p, v, i, dx, dy]) => <Tag key={n} x={P(...p)[0] + dx} y={P(...p)[1] + dy} size={60} color={ORG} k={ease(t, at('s4b', i) + (n === '橋本' ? 0.5 : 0))}>{n} {v}</Tag>)}<Tag x={o[0] - 10} y={o[1] - 105} size={70} color={RED} fg="#fff" k={m}>1位　大濠 13.7%</Tag><Tag x={960} y={195} size={74} color={NAVY} fg="#fff" k={ease(t, at('s4b') - 0.1)}>{m > 0.4 ? <>中心の値上がりも、<span style={{color: YEL}}>続いている</span></> : w > 0.4 ? <>上昇が、<span style={{color: YEL}}>外へ広がった</span></> : <>上昇率の<span style={{color: YEL}}>上位10か所</span>の例</>}</Tag><Head no={m > 0.4 ? '4' : '3'} k={ease(t, at('s4b') - 0.1)}>{m > 0.4 ? '中心は？' : '2026年'}</Head><Foot>点の位置はおおよそ　{MAP}出典：福岡市「令和8年地価公示」（変動率上位）</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), k1 = smooth(t, at('s5b', 3) - 0.2, 1), k2 = smooth(t, at('s5b', 4) - 0.1, 0.8);
  return <AbsoluteFill style={{background: BOARD}}><SV><HBar x={480} y={350} w={1000} h={150} v={59.31} max={60} k={k1} c={RED} n="中央区" t="" ns={76} /><HBar x={480} y={580} w={1000} h={150} v={15.27} max={60} k={k2} c={TEAL} n="東区" t="" ns={76} /></SV><Tag x={970} y={425} size={92} color={RED} fg="#fff" k={k1}>59万3100円</Tag><Tag x={1060} y={655} size={92} color={TEAL} k={k2}>15万2700円</Tag><Tag x={1645} y={655} size={96} color={YEL} k={ease(t, at('s5b', 7) - 0.1)}>約3.9倍</Tag><Tag x={960} y={205} size={82} color={NAVY} fg="#fff" k={ease(t, at('s5b') - 0.1)}>値段の差は、<span style={{color: YEL}}>大きいまま</span></Tag><Head no="4" k={1}>値段そのもの</Head><Foot>住宅地の平均（2026年、1平方メートルあたり）　{SRC}</Foot>{t > CR - 0.1 && <CreditsCard at={CR} map={false} src="福岡市「令和8年地価公示（福岡市分）」、国土地理院ベクトルタイル（区の形を加工）" next="なぜ福岡市は賃貸マンションの街なのか" />}</AbsoluteFill>;
};
void lerp; void C;
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No60: React.FC = () => <Film no="no60" timing={timing} end={DURATION} scenes={[[0, QQ], [s('s2a'), A07], [s('s3a'), A20], [s('s4a'), A26], [s('s4b'), Places], [s('s5b'), End]]} />;
