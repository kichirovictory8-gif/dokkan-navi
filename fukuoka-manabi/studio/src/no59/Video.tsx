import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, Tag, ease, lerp, smooth, sync, useT} from '../common';
import {Big, CreditsCard, Film, Foot, Person, Tree} from '../art';
import {House, SV} from '../road';
import {DAY} from '../town';
import {Arrow, BOARD, Bars, City, Dot, GRAY, HBar, Line, Mansion, NAVY, RED, T, TEAL, YEL, cityProj} from '../jinko';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const SRC = '出典：福岡市「令和8年地価公示」';
/** 住宅地の平均価格(千円/㎡) 1977〜2026年 */
const V = [33.3, 35.5, 39.8, 48.3, 61.4, 74, 91.1, 96.2, 99, 101.7, 103, 119.8, 136.9, 166.5, 199.5, 210.6, 196.7, 186.3, 179.7, 172.2, 165.8, 161.9, 156.9, 152.1, 146.7, 139.7, 131.8, 123.7, 118.7, 116.1, 118.5, 120.9, 117.8, 113.8, 113.1, 112.6, 112.6, 116.8, 120.5, 123.7, 133.2, 140.6, 150.1, 161.8, 168.5, 180.1, 196.3, 217.2, 239.8, 258.1];
const X = (y: number) => 230 + ((y - 1977) / 49) * 1400, Y = (v: number) => 830 - (v / 280) * 560;
const Intro: React.FC = () => {
  const t = useT(), g = 820, k = smooth(t, at('s1a', 1) - 0.4, 2);
  return <AbsoluteFill style={{background: DAY}}><SV><rect y={g} width={1920} height={300} fill="#8a9a63" /><Mansion x={250} y={g} w={270} n={6} seed={1} /><House x={560} y={g} s={1.7} /><Tree x={740} y={g} s={1.3} /><Mansion x={1700} y={g} w={300} n={8} seed={2} /><House x={1410} y={g} s={1.7} c="#d8e2ea" /><path d={`M850,${g + 60} L920,${g - 14} H1190 L1260,${g + 60}Z`} fill={YEL} stroke="#fff" strokeWidth={8} /><Arrow x0={1055} y0={g - 40} x1={1055} y1={lerp(g - 100, 400, k)} w={90} c={RED} k={1} /></SV><Tag x={960} y={220} size={110} color={NAVY} fg="#fff" k={ease(t, 0.4)}>福岡市の<span style={{color: YEL}}>土地の値段</span></Tag><Foot>図はイメージ</Foot></AbsoluteFill>;
};
const Q: React.FC = () => { const t = useT(), m = ease(t, at('s1b', 2) - 0.1); return <AbsoluteFill style={{background: BOARD}}><SV><Line p={V.map((v, i) => [X(1977 + i), Y(v)])} c="#ffffff" k={smooth(t, at('s1b'), 2)} w={14} o={0.18} /></SV><Big top={190} l1="福岡市の地価は" l2={<>どれだけ、<span style={{color: YEL}}>上がった？</span></>} k1={ease(t, at('s1b'))} k2={ease(t, at('s1b', 1) - 0.1)} size={160} /><Tag x={960} y={700} size={80} color={TEAL} k={m}>昔の、いちばん高かったころとの差は？</Tag></AbsoluteFill>; };
const What: React.FC = () => {
  const t = useT(), c = ease(t, at('s2a', 3) - 0.1), n = smooth(t, at('s2a', 7) - 0.4, 1.2), P = cityProj({x: 1400, y: 555, s: 2150});
  return <AbsoluteFill style={{background: BOARD}}><SV><City P={P} fill={() => '#40617c'} line="#8fa9c0" lw={3} land={false} /><g opacity={c} transform="translate(250,350)"><rect width={380} height={330} rx={20} fill="#fff" /><path d="M0,90 V20 a20,20 0 0 1 20,-20 H360 a20,20 0 0 1 20,20 V90Z" fill={RED} /><T x={190} y={66} s={58}>毎年</T><T x={190} y={245} s={104} c={C.bg}>1/1</T></g></SV><Tag x={450} y={770} size={56} color="#fff" k={c}>1月1日の値段を、国が公表</Tag><Tag x={1400} y={470} size={66} color="#fff" k={ease(t, at('s2a', 5) - 0.1)}>2026年　福岡市</Tag><Tag x={1400} y={620} size={130} color={YEL} k={ease(t, at('s2a', 7) - 0.1)}>{Math.round(291 * n)}か所</Tag><Tag x={960} y={200} size={88} color={NAVY} fg="#fff" k={ease(t, at('s2a', 1) - 0.1)}>手がかりは、<span style={{color: YEL}}>地価公示</span></Tag><Head no="1" k={ease(t, at('s2a') - 0.1)}>値段の調べ方</Head><Foot>市の形：国土地理院ベクトルタイルを加工　{SRC}</Foot></AbsoluteFill>;
};
const Price: React.FC = () => {
  const t = useT(), k = smooth(t, at('s2b', 2) - 0.2, 1.1), g = 840;
  return <AbsoluteFill style={{background: DAY}}><SV><rect y={g - 130} width={1920} height={500} fill="#8a9a63" /><path d={`M240,${g + 20} L370,${g - 200} H790 L760,${g + 20}Z`} fill={YEL} stroke="#fff" strokeWidth={10} strokeLinejoin="round" opacity={ease(t, at('s2b', 1) - 0.2)} /><T x={545} y={g - 62} s={100} c={C.bg} o={ease(t, at('s2b', 1) - 0.1)}>1m²</T><Person x={880} y={g - 20} s={3.3} c="#31506b" /></SV><Tag x={1420} y={370} size={64} color="#fff" k={ease(t, at('s2b') - 0.1)}>住宅地の平均（2026年）</Tag><Tag x={1420} y={530} size={124} color={YEL} k={ease(t, at('s2b', 2) - 0.1)}>{(Math.round(2581 * k) * 100).toLocaleString()}円</Tag><Tag x={1420} y={710} size={90} color={RED} fg="#fff" k={ease(t, at('s2b', 4) - 0.1)}>前年より ＋7.0%</Tag><Head no="1" k={1}>今の値段</Head><Foot>変動率は、各地点の変動率の平均。人の大きさはおおよそ　{SRC}</Foot></AbsoluteFill>;
};
const Chart: React.FC = () => {
  const t = useT(), f = (y: number) => (y - 1977) / 49, k = lerp(0, f(1992), smooth(t, at('s3a', 3) - 0.2, 3.4)) + (f(2012) - f(1992)) * smooth(t, at('s3b', 1) - 0.2, 2.4) + (f(2024) - f(2012)) * smooth(t, at('s4a', 1) - 0.2, 2) + (1 - f(2024)) * smooth(t, at('s4a', 4) - 0.3, 1);
  const M: [number, string, string, number, number, number][] = [[1977, '3万3300円', YEL, at('s3a', 1), 250, 12], [1992, '21万600円', YEL, at('s3a', 5), 0, -80], [2012, '11万2600円', '#8fb7d8', at('s3b', 2), 0, 85], [2026, '25万8100円', YEL, at('s4a', 4), -240, -20]], over = ease(t, at('s4a', 3) - 0.1), half = ease(t, at('s3b', 4) - 0.1) * (1 - ease(t, at('s4a') - 0.3)), x23 = ease(t, at('s4a', 6) - 0.1);
  return <AbsoluteFill style={{background: BOARD}}><SV>{[50, 100, 150, 200, 250].map((v) => <g key={v}><path d={`M220,${Y(v)} H1660`} stroke="#ffffff26" strokeWidth={3} /><T x={205} y={Y(v) + 14} s={38} a="end" c="#c9d6e0">{v / 10}万</T></g>)}<path d="M220,830 H1660" stroke="#fff" strokeWidth={5} />{[1977, 1992, 2012, 2026].map((y) => <T key={y} x={X(y)} y={890} s={44} c="#dfe7ee">{y}年</T>)}<path d={`M${X(1992)},${Y(210.6)} H${X(2026)}`} stroke={YEL} strokeWidth={6} strokeDasharray="14 16" opacity={over} /><Line p={V.map((v, i) => [X(1977 + i), Y(v)])} c={TEAL} k={k} w={17} />{M.map(([y, , c, a]) => <Dot key={y} x={X(y)} y={Y(V[y - 1977])} c={c} r={22} k={ease(t, a)} />)}{x23 > 0 && <g opacity={x23}><path d={`M${X(2026) + 62},${Y(112.6)} V${Y(258.1)}`} stroke={RED} strokeWidth={10} /></g>}</SV>{M.map(([y, s, c, a, dx, dy]) => <Tag key={y} x={X(y) + dx} y={Y(V[y - 1977]) + dy} size={58} color={c} k={ease(t, a + (y === 1977 ? 0.6 : 0.3))}>{s}</Tag>)}<Tag x={1080} y={370} size={78} color="#8fb7d8" k={half}>ほぼ、半分</Tag><Tag x={1080} y={Y(210.6) - 46 + 92} size={50} color="#fff" k={over}>1992年を超えた（2024年）</Tag><Tag x={1755} y={620} size={72} color={RED} fg="#fff" k={x23}>2.3倍</Tag><Tag x={640} y={190} size={56} color={NAVY} fg="#fff" k={ease(t, at('s3a') - 0.1)}>住宅地の平均（1平方メートルあたり）</Tag><Head no="2" k={ease(t, at('s3a') - 0.1)}>約50年の動き</Head><Foot>調べる地点は年によって変わる　{SRC}</Foot></AbsoluteFill>;
};
const Slow: React.FC = () => {
  const t = useT();
  return <AbsoluteFill style={{background: BOARD}}><SV><Bars d={[{n: '2024年', v: 9.6, t: '9.6%', c: RED}, {n: '2025年', v: 9.0, t: '9.0%', c: '#ff9a7b'}, {n: '2026年', v: 7.0, t: '7.0%', c: YEL}]} x={260} y={840} w={880} h={470} max={10} k={(i) => ease(t, at('s4b', 4 + i) - 0.2, 0.7)} ns={56} ts={84} /></SV><Tag x={1530} y={480} size={58} color="#fff" k={ease(t, at('s4b', 7) - 0.1)}>値段は上がっているが</Tag><Tag x={1530} y={620} size={66} color={YEL} k={ease(t, at('s4b', 7) + 0.3)}>上がり方は、小さく</Tag><Tag x={960} y={205} size={84} color={NAVY} fg="#fff" k={ease(t, at('s4b', 1) - 0.1)}>住宅地の<span style={{color: YEL}}>上昇率</span></Tag><Head no="3" k={ease(t, at('s4b') - 0.1)}>最近の変化</Head><Foot>前の年と比べた変動率の平均　{SRC}</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), P = cityProj({x: 380, y: 555, s: 2300}), o = P(130.3785, 33.589), k1 = smooth(t, at('s5a', 1) - 0.2, 0.7), k2 = smooth(t, at('s5a', 3) - 0.2, 1.2);
  return <AbsoluteFill style={{background: BOARD}}><SV><City P={P} fill={() => '#40617c'} line="#8fa9c0" lw={3} land={false} /><Dot x={o[0]} y={o[1]} c={RED} r={28} k={k2} /><HBar x={980} y={360} w={620} h={120} v={25.8} max={149} k={k1} c={GRAY} n="平均" t="約25.8万円" /><HBar x={980} y={560} w={620} h={120} v={149} max={149} k={k2} c={RED} n="大濠" t="" /></SV><Tag x={1290} y={620} size={76} color={RED} fg="#fff" k={k2}>149万円</Tag><Tag x={1280} y={790} size={72} color={YEL} k={ease(t, at('s5a', 5) - 0.1)}>場所によって、大きく違う</Tag><Tag x={960} y={205} size={82} color={NAVY} fg="#fff" k={ease(t, at('s5a') - 0.1)}>平均と、<span style={{color: YEL}}>いちばん高い住宅地</span></Tag><Head no="4" k={ease(t, at('s5a') - 0.1)}>場所による差</Head><Foot>2026年。1平方メートルあたり　{SRC}</Foot>{t > CR - 0.1 && <CreditsCard at={CR} map={false} src="福岡市「令和8年地価公示（福岡市分）」、国土地理院ベクトルタイル（市の形を加工）" next="地価の上昇は中心から外へ広がっているか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No59: React.FC = () => <Film no="no59" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), What], [s('s2b'), Price], [s('s3a'), Chart], [s('s4b'), Slow], [s('s5a'), End]]} />;
