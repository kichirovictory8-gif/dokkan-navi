import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, Tag, ease, lerp, smooth, sync, useT} from '../common';
import {Big, CreditsCard, Film, Foot, Person} from '../art';
import {SV} from '../road';
import {Arrow, BOARD, Bars, City, GRAY, HBar, NAVY, ORG, People, RED, Skyline, T, TEAL, YEL, cityProj} from '../jinko';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const KOKU = '出典：2025年国勢調査（福岡市の集計結果概要）', VIS = '出典：福岡市「人口ビジョン その後の推移」（2026年3月）', SEA = '#0f3350';
const POP: [string, number][] = [['1995', 128.5], ['2000', 134.1], ['2005', 140.1], ['2010', 146.4], ['2015', 153.9], ['2020', 161.2], ['2025', 166.3]];
const Intro: React.FC = () => {
  const t = useT(), k = smooth(t, 0.4, at('s1a', 2) - 0.4);
  return <AbsoluteFill style={{background: BOARD}}><SV><Bars d={POP.map(([n, v], i) => ({n, v, t: i === 6 ? '166.3万' : i === 0 ? '128.5万' : '', c: i === 6 ? YEL : GRAY}))} x={130} y={860} w={1080} h={500} max={170} k={(i) => Math.max(0, Math.min(1, k * 3 - i * 0.33))} ts={56} /></SV><Tag x={670} y={195} size={80} color={NAVY} fg="#fff" k={ease(t, 0.3)}>福岡市の人口（国勢調査）</Tag><Tag x={1560} y={400} size={58} color="#fff" k={ease(t, at('s1a', 1) - 0.1)}>2025年</Tag><Tag x={1560} y={525} size={86} color={YEL} k={ease(t, at('s1a', 2) - 0.1)}>約166万3千人</Tag><Tag x={1560} y={720} size={80} color={TEAL} k={ease(t, at('s1a', 4) - 0.1)}>5年で＋5万人</Tag><Foot>各年10月1日　{KOKU}</Foot></AbsoluteFill>;
};
const Q: React.FC = () => {
  const t = useT(), m = ease(t, at('s1b', 2) - 0.25, 0.4), D: [string, number][] = [['福岡市', 3.13], ['千葉市', 2.04], ['大阪市', 1.92], ['さいたま市', 1.57], ['川崎市', 1.39]];
  return <AbsoluteFill style={{background: BOARD}}><SV>{D.map(([n, v], i) => <HBar key={n} x={620} y={300 + i * 116} w={880} h={84} v={v} max={3.4} k={smooth(t, at('s1b') + i * 0.1, 0.8)} c={i ? GRAY : YEL} n={n} t={`${v}%`} />)}</SV><Tag x={960} y={205} size={80} color={NAVY} fg="#fff" k={1}>人口の増加率　<span style={{color: YEL}}>政令指定都市で1位</span></Tag>{m > 0 && <AbsoluteFill style={{opacity: m, background: '#0e1f2fee'}}><Big top={290} l1="福岡市の人口は" l2={<span style={{color: YEL}}>なぜ、増えている？</span>} k1={1} k2={ease(t, at('s1b', 3) - 0.3)} size={170} /></AbsoluteFill>}<Foot>2020年から2025年の増加率。上位5市　{KOKU}</Foot></AbsoluteFill>;
};
const Two: React.FC = () => {
  const t = useT(), L: [string, string, number, string, string, number, number, string][] = [['差 その1', '生まれる人', 3, '亡くなる人', '#8fb7d8', 4, 2, ORG], ['差 その2', '入ってくる人', 6, '出ていく人', '#8fb7d8', 7, 5, TEAL]];
  return <AbsoluteFill style={{background: BOARD}}>{L.map(([h, a, ia, b, cb, ib, ih, ca], j) => { const y = 400 + j * 300, k1 = ease(t, at('s2a', ia) - 0.1), k2 = ease(t, at('s2a', ib) - 0.1); return <React.Fragment key={h}><SV><rect x={110} y={y - 125} width={1700} height={260} rx={22} fill="#ffffff12" opacity={ease(t, at('s2a', ih) - 0.1)} />{j === 0 ? <><g opacity={k1} transform={`translate(560,${y + 65})`}><Person x={0} y={0} s={1.15} c={ca} /></g><g opacity={k2} transform={`translate(1120,${y + 90})`}><Person x={0} y={0} s={1.9} c={cb} /></g></> : <><g opacity={k1}><Person x={560} y={y + 90} s={1.7} c={ca} w={t * 6} /></g><Arrow x0={610} y0={y + 20} x1={690} y1={y + 20} w={18} c={ca} k={k1} /><g opacity={k2}><Person x={1120} y={y + 90} s={1.7} c={cb} w={t * 6} /><Arrow x0={1170} y0={y + 20} x1={1250} y1={y + 20} w={18} c={cb} k={1} /></g></>}<T x={1030} y={y + 32} s={90} o={k2}>−</T></SV><Tag x={280} y={y} size={62} color="#fff" k={ease(t, at('s2a', ih) - 0.1)}>{h}</Tag><Tag x={j ? 830 : 790} y={j ? y - 65 : y} size={54} color={ca} k={k1}>{a}</Tag><Tag x={1480} y={y} size={54} color={cb} k={k2}>{b}</Tag></React.Fragment>; })}<Tag x={960} y={195} size={80} color={NAVY} fg="#fff" k={ease(t, at('s2a', 1) - 0.1)}>人口を変える、<span style={{color: YEL}}>2つの差</span></Tag><Head no="1" k={ease(t, at('s2a') - 0.1)}>人口が変わるしくみ</Head><Foot>図はイメージ</Foot></AbsoluteFill>;
};
const Y24: React.FC = () => {
  const t = useT(), k1 = smooth(t, at('s2b', 2) - 0.3, 0.9), k2 = smooth(t, at('s2b', 6) - 0.4, 1.3);
  return <AbsoluteFill style={{background: BOARD}}><SV><path d="M240,720 H1280" stroke="#fff" strokeWidth={6} /><rect x={350} y={720} width={280} height={78 * k1} fill={RED} /><rect x={890} y={720 - 440 * k2} width={280} height={440 * k2} fill={TEAL} /><T x={490} y={690} s={50}>生まれる−亡くなる</T><T x={1030} y={785} s={50}>入ってくる−出ていく</T></SV><Tag x={490} y={855} size={62} color={RED} k={k1}>約−3300人</Tag><Tag x={1540} y={430} size={84} color={TEAL} k={k2}>約＋1万8600人</Tag><Tag x={1540} y={570} size={56} color="#fff" k={ease(t, at('s2b', 7) - 0.1)}>引っ越しで増えている</Tag><Tag x={960} y={195} size={84} color={NAVY} fg="#fff" k={ease(t, at('s2b') - 0.1)}><span style={{color: YEL}}>2024年</span>の、2つの差</Tag><Head no="1" k={1}>人口が変わるしくみ</Head><Foot>住民基本台帳（外国人を含む）　{VIS}</Foot></AbsoluteFill>;
};
const Flow: React.FC = () => {
  const t = useT(), a = smooth(t, at('s3a', 1) - 0.1, 1.2), b = smooth(t, at('s3b', 1) - 0.1, 1.2), P = cityProj({x: 960, y: 560, s: 1500});
  const run = (x0: number, y0: number, x1: number, y1: number, n: number, c: string, o: number) => Array.from({length: n}).map((_, i) => { const f = (t * 0.28 + i / n) % 1; return <g key={i} opacity={o * Math.min(1, f * 6, (1 - f) * 6)}><Person x={lerp(x0, x1, f)} y={lerp(y0, y1, f)} s={1.05} c={c} w={t * 8 + i} /></g>; });
  return <AbsoluteFill style={{background: SEA}}><SV><City P={P} fill={() => TEAL} line={TEAL} land={false} /><Arrow x0={470} y0={690} x1={800} y1={600} w={92} c={YEL} k={a} /><Arrow x0={1120} y0={570} x1={1450} y1={480} w={46} c={RED} k={b} />{a > 0.5 && run(430, 840, 800, 740, 6, YEL, 1)}{b > 0.5 && run(1130, 740, 1480, 650, 3, '#ffb3b3', 1)}</SV><Tag x={960} y={565} size={74} color="#fff" k={1}>福岡市</Tag><Tag x={330} y={560} size={60} color={YEL} k={ease(t, at('s3a', 1) - 0.1)}>九州のほかの県</Tag><Tag x={330} y={430} size={86} color={YEL} k={ease(t, at('s3a', 3) - 0.1)}>＋約6400人</Tag><Tag x={1630} y={530} size={64} color={RED} k={ease(t, at('s3b', 1) - 0.1)}>東京圏</Tag><Tag x={1630} y={395} size={80} color={RED} k={ease(t, at('s3b', 2) - 0.1)}>−約3200人</Tag><Tag x={960} y={195} size={78} color={NAVY} fg="#fff" k={ease(t, at('s3a') - 0.1)}>入る人 − 出る人（2024年）</Tag><Head no="2" k={ease(t, at('s3a') - 0.1)}>どこから？</Head><Foot>地域のおもな例。矢印の太さ・向きはおおよそ　{VIS}</Foot></AbsoluteFill>;
};
const Age: React.FC = () => {
  const t = useT(), D: [string, number, string, number][] = [['20〜24歳', 8478, YEL, 1], ['15〜19歳', 3995, TEAL, 4], ['25〜34歳', 2698, GRAY, 4]], m = ease(t, at('s4a', 5) - 0.1);
  return <AbsoluteFill style={{background: BOARD}}><SV>{D.map(([n, v, c, i], j) => <HBar key={n} x={480} y={310 + j * 140} w={1050} h={100} v={v} max={8900} k={smooth(t, at('s4a', i) - 0.1 + (j === 2 ? 0.5 : 0), 1.1)} c={c} n={n} t={`＋${v.toLocaleString()}人`} ns={62} />)}{[0, 1, 2].map((i) => <g key={i} opacity={m}><Person x={360 + i * 110 + m * 30} y={885} s={1.35} c={[YEL, TEAL, YEL][i]} w={t * 7 + i} /></g>)}</SV><Tag x={1120} y={810} size={68} color="#fff" k={m}>進学や就職で、移ってくる</Tag><Tag x={960} y={200} size={78} color={NAVY} fg="#fff" k={ease(t, at('s4a') - 0.1)}>年齢で見た、入る人 − 出る人</Tag><Head no="3" k={ease(t, at('s4a') - 0.1)}>どんな人？</Head><Foot>2023年10月〜2024年9月。ほかの年齢は、どれも1000人未満　{VIS}</Foot></AbsoluteFill>;
};
const Foreign: React.FC = () => {
  const t = useT(), k = smooth(t, at('s4b', 2) - 0.3, 1.5);
  return <AbsoluteFill style={{background: BOARD}}><SV><People n={50} cols={10} x={140} y={400} dx={108} dy={122} s={1.05} c={(i) => (i < 19 * k ? ORG : '#8fa9c0')} k={(i) => ease(t, at('s4b', 1) - 0.4 + i * 0.015)} /></SV><Tag x={1540} y={380} size={64} color="#fff" k={ease(t, at('s4b', 1) - 0.1)}>増えた約5万人のうち</Tag><Tag x={1540} y={530} size={96} color={ORG} k={ease(t, at('s4b', 2) - 0.1)}>約1万9千人</Tag><Tag x={1540} y={670} size={64} color={ORG} k={ease(t, at('s4b', 3) - 0.1)}>が、外国人</Tag><T2 /><Head no="3" k={1}>外国人も増えた</Head><Foot>1人＝1000人。2020年から2025年の増加　{KOKU}</Foot></AbsoluteFill>;
};
const T2: React.FC = () => { const t = useT(); return <Tag x={960} y={205} size={80} color={NAVY} fg="#fff" k={ease(t, at('s4b') - 0.1)}>5年間の増加の、<span style={{color: ORG}}>内わけ</span></Tag>; };
const End: React.FC = () => {
  const t = useT(), m = ease(t, at('s5a', 3) - 0.3, 0.5), D: [string, number][] = [['2000', 329], ['2005', 320], ['2010', 300], ['2015', 274], ['2020', 254]];
  return <AbsoluteFill style={{background: BOARD}}><SV><Bars d={D.map(([n, v], i) => ({n: n + '年', v, t: `${v}万`, c: i === 4 ? ORG : GRAY}))} x={260} y={850} w={1400} h={470} max={340} k={(i) => ease(t, at('s5a', 1) - 0.2 + i * 0.15, 0.7)} ns={50} ts={62} /></SV><Tag x={960} y={205} size={80} color={NAVY} fg="#fff" k={ease(t, at('s5a', 1) - 0.1)}>九州の20〜39歳の人口</Tag><Foot>国勢調査　{VIS}</Foot>{m > 0 && <AbsoluteFill style={{opacity: m, background: BOARD}}><SV><Skyline y={860} o={0.7} /><rect y={860} width={1920} height={220} fill="#31465a" /></SV><Big top={270} l1="福岡市の人口は" l2={<>増え続けるとは、<span style={{color: YEL}}>限らない</span></>} k1={ease(t, at('s5a', 3) - 0.1)} k2={ease(t, at('s5a', 5) - 0.1)} size={140} /></AbsoluteFill>}<Head no="4" k={ease(t, at('s5a') - 0.1)}>これから</Head>{t > CR - 0.1 && <CreditsCard at={CR} map={false} src="2025年国勢調査（福岡市の集計結果概要）、福岡市「人口ビジョン」、国土地理院（市の形を加工）" next="福岡市の人口はいつ減り始めるのか" />}</AbsoluteFill>;
};
void C;
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No54: React.FC = () => <Film no="no54" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), Two], [s('s2b'), Y24], [s('s3a'), Flow], [s('s4a'), Age], [s('s4b'), Foreign], [s('s5a'), End]]} />;
