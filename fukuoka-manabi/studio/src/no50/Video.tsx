import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, LL, Tag, Tower, ease, lerp, smooth, sync, useT} from '../common';
import {Big, Bus, CreditsCard, Film, Foot, Person} from '../art';
import {AP, Metro, along} from '../rail';
import {CARS, House, SV} from '../road';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const SRC = '出典：福岡市地域公共交通計画（素案）', DAY = 'linear-gradient(#3b7ba8, #9cc8e0 75%)', DRV = '#ffb347';
const wrap = (v: number, n: number) => ((v % n) + n) % n;
/** 連節バス */
const Long: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-20} y={-96} width={40} height={74} fill="#33414e" /><Bus x={-140} y={0} c="#d8453a" /><Bus x={140} y={0} c="#d8453a" /></g>;
const Stop: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => <g opacity={o}><rect x={x - 4} y={y - 150} width={8} height={150} fill="#c9d3dc" /><circle cx={x} cy={y - 160} r={34} fill="#fff" stroke={C.danger} strokeWidth={10} /></g>;

const Intro: React.FC = () => {
  const t = useT(), g = 520, k = ease(t, at('s1a', 2) - 0.1);
  return <AbsoluteFill style={{background: DAY}}><SV>{[100, 330, 560, 800, 1060, 1300, 1550, 1800].map((x, i) => <Tower key={x} x={x} y={g} w={180} h={130 + (i * 61) % 130} fill="#8fa9c0" floor={30} win="#0e1f2f44" />)}<rect y={g} width={1920} height={30} fill="#4d5b68" /><rect y={g + 30} width={1920} height={600} fill="#b08d5b" /><rect x={-10} y={640} width={1940} height={180} fill="#1a2530" stroke="#c4d0da" strokeWidth={10} />{[0, 620, 1250].map((d) => <Bus key={d} x={wrap(t * 170 + d, 2300) - 190} y={g + 8} />)}<Metro x={wrap(t * 420, 3000) - 200} y={790} c={AP} heads={4} /></SV><Tag x={960} y={205} size={84} color="#0e1f2fee" fg="#fff" k={k}>1日 およそ<span style={{color: C.tenjin, fontSize: 124}}>118万人</span></Tag><Foot>2023年、鉄道とバスの乗車人員の合計　{SRC}</Foot></AbsoluteFill>;
};
const WEB: LL[][] = Array.from({length: 11}).map((_, i) => { const a = (i / 11) * Math.PI * 2 + 0.2, b = a + (i % 2 ? 0.22 : -0.2); return [[960, 470], [960 + 330 * Math.cos(a), 470 + 200 * Math.sin(a)], [960 + 860 * Math.cos(b), 470 + 430 * Math.sin(b)]]; });
const Q: React.FC = () => {
  const t = useT(), k = smooth(t, at('s1b') - 0.2, 2), d = ease(t, at('s1b', 2) - 0.3);
  return <AbsoluteFill style={{background: C.bg}}><SV><g opacity={1 - 0.7 * d}>{WEB.map((p, i) => <g key={i}><path d={'M' + Array.from({length: 20}, (_, j) => along(p, (j / 19) * k).join(',')).join('L')} fill="none" stroke={C.danger} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />{k > 0.95 && [0, 0.5].map((e) => { const q = along(p, Math.abs(wrap(t * 0.16 + i * 0.13 + e, 1) * 2 - 1)); return <circle key={e} cx={q[0]} cy={q[1]} r={14} fill="#fff" />; })}</g>)}<circle cx={960} cy={470} r={52} fill={C.tenjin} /></g></SV><Tag x={960} y={470} size={44} k={1 - d}>都心</Tag><Big top={270} l1="街のすみずみへ延びるバス" l2={<>この先も、<span style={{color: C.tenjin}}>走れる？</span></>} k1={d} k2={ease(t, at('s1b', 3))} size={170} /><Foot>路線図はイメージ</Foot></AbsoluteFill>;
};
const Riders: React.FC = () => {
  const t = useT(), rows: [string, string, number, number, string][] = [['地下鉄', AP, 0.97, 3, '97%'], ['JR', C.hakata, 0.97, 3, '97%'], ['西鉄バス', C.danger, 0.79, 5, '79%']];
  return <AbsoluteFill style={{background: C.bg}}><SV>{rows.map(([n, c, v, i], j) => { const y = 400 + j * 195, k = smooth(t, at('s2a', i) - 0.2 + (j === 1 ? 0.5 : 0), 1.2); return <g key={n}><clipPath id={'r' + j}><rect x={420} y={y - 130} width={1000 * lerp(1, v, k)} height={150} /></clipPath>{Array.from({length: 10}).map((_, q) => <Person key={q} x={470 + q * 100} y={y} s={1.35} c="#3a5068" />)}<g clipPath={`url(#r${j})`}>{Array.from({length: 10}).map((_, q) => <Person key={q} x={470 + q * 100} y={y} s={1.35} c={c} />)}</g></g>; })}</SV>{rows.map(([n, c, , i, l], j) => <React.Fragment key={n}><Tag x={230} y={345 + j * 195} size={56} color={c} k={ease(t, at('s2a', 1) - 0.2 + j * 0.12)}>{n}</Tag><Tag x={1600} y={345 + j * 195} size={80} color="#0e1f2f" fg={c} k={ease(t, at('s2a', i) + 0.6 + (j === 1 ? 0.4 : 0))}>{l}</Tag></React.Fragment>)}<Tag x={960} y={190} size={60} color="#0e1f2f" fg="#fff" k={ease(t, at('s2a', 2) - 0.1)}>2019年を100%とした、2023年の人数</Tag><Head no="1" k={ease(t, at('s2a') - 0.1)}>乗る人</Head><Foot>{SRC}</Foot></AbsoluteFill>;
};
const Drivers: React.FC = () => {
  const t = useT(), f = smooth(t, at('s3a', 5) - 0.1, 2.4), n = 114 - 21 * f;
  return <AbsoluteFill style={{background: C.bg}}><SV>{Array.from({length: 114}).map((_, i) => { const gone = i >= 93 ? Math.max(0, Math.min(1, f * 21 - (113 - i))) : 0; return <g key={i} opacity={ease(t, at('s3a', 2) + i * 0.012, 0.3)}><Person x={265 + (i % 19) * 77} y={400 + Math.floor(i / 19) * 88 + gone * 20} s={0.72} c={gone > 0.5 ? '#33485c' : DRV} /></g>; })}</SV><Tag x={620} y={215} size={70} color="#0e1f2f" fg={DRV} k={ease(t, at('s3a', 3))}>{f < 0.02 ? '2022年' : f > 0.98 ? '2030年' : `${Math.round(2022 + 8 * f)}年`}　{(n / 10).toFixed(1)}万人</Tag><Tag x={1390} y={215} size={66} color={C.danger} k={ease(t, at('s3a', 7) - 0.1)}>2割近く減る推計</Tag><Head no="2" k={ease(t, at('s3a') - 0.1)}>運転する人（全国）</Head><Foot>人の絵1つ＝約1000人　2022年以降は推計　{SRC}（日本バス協会資料より）</Foot></AbsoluteFill>;
};
const Age: React.FC = () => {
  const t = useT(), k = smooth(t, at('s3b', 3) - 0.2, 1.2);
  return <AbsoluteFill style={{background: C.bg}}><SV>{Array.from({length: 10}).map((_, i) => <Person key={i} x={285 + i * 150} y={660} s={2.5} c={i < 9 && k * 9 > i ? DRV : '#8fa9c0'} />)}<path d={`M225,720 v34 H${225 + 1320 * k} v-34`} stroke={DRV} strokeWidth={9} fill="none" /></SV><Tag x={960} y={250} size={64} color="#0e1f2f" fg="#fff" k={ease(t, at('s3b', 2) - 0.2)}>二種免許を持つ人（福岡県）</Tag><Tag x={885} y={815} size={70} color={DRV} k={ease(t, at('s3b', 3) + 0.3)}>およそ9割が50代以上</Tag><Head no="2" k={1}>運転する人の年齢</Head><Foot>2022年　{SRC}（福岡県警「交通年鑑」より）</Foot></AbsoluteFill>;
};
const Squeeze: React.FC = () => {
  const t = useT(), g = 720, f = ease(t, at('s3c', 3) - 0.1, 1);
  return <AbsoluteFill style={{background: DAY}}><SV><path d={`M0,${g} V560 Q300,430 640,540 T1300,500 T1920,560 V${g}Z`} fill="#6f9f6a" /><rect y={g} width={1920} height={360} fill="#4d5b68" /><rect y={g - 16} width={1920} height={16} fill="#8fa0b0" />{[330, 600, 1380, 1640].map((x, i) => <House key={x} x={x} y={g - 16} s={1.3} c={['#e9dcc0', '#dfe7ee', '#f0d6c0', '#e9dcc0'][i]} />)}<Stop x={960} y={g - 14} o={1 - 0.55 * f} /><Person x={1040} y={g - 14} s={1.1} c="#33414e" /><g opacity={1 - 0.6 * f}><Bus x={lerp(-200, 760, smooth(t, at('s3c') - 0.4, 2))} y={g + 62} s={1.25} /></g></SV><Tag x={520} y={250} size={66} color={C.danger} k={ease(t, at('s3c'))}>乗る人が減る</Tag><Tag x={1400} y={250} size={66} color={DRV} k={ease(t, at('s3c', 1))}>運転手も足りない</Tag><Tag x={960} y={400} size={72} color="#0e1f2fee" fg="#fff" k={f}>「路線をやめたい」が相次ぐ</Tag><Head no="2" k={1}>郊外で起きていること</Head><Foot>図はイメージ　{SRC}</Foot></AbsoluteFill>;
};
/* 折り返し */
const X0 = 260, XS = 980, XC = 1690;
const Turn: React.FC = () => {
  const t = useT(), b = at('s4b') - 0.3, turned = smooth(t, at('s4a', 5) - 0.2, 1.2), city = ease(t, b), y = 600, now = turned > 0.5, span = now ? XS - X0 : XC - X0, N = 4, v = 210;
  return <AbsoluteFill style={{background: C.bg}}><SV><rect x={X0} y={y} width={XS - X0} height={16} rx={8} fill={C.danger} /><rect x={XS} y={y} width={XC - XS} height={16} rx={8} fill={C.danger} opacity={1 - 0.85 * turned} />{city > 0 && <rect x={XS} y={y + 190} width={(XC - XS) * city} height={20} rx={10} fill={AP} />}
      {[-90, 0, 90].map((d) => <House key={d} x={X0 + d} y={y - 150} s={0.75} />)}{[-95, 0, 95].map((d, i) => <Tower key={d} x={XC + d} y={y - 110} w={84} h={130 + i * 34} fill="#8fa9c0" floor={24} win="#0e1f2f55" />)}<rect x={XS - 90} y={y - 190} width={180} height={70} rx={8} fill="#e9dcc0" /><path d={`M${XS - 110},${y - 186} L${XS},${y - 244} L${XS + 110},${y - 186}Z`} fill={C.hakata} />
      {Array.from({length: N}).map((_, i) => { const p = wrap((now ? t - at('s4a', 5) : t) * v + (i * 2 * span) / N, 2 * span), back = p > span; return <Bus key={i} x={X0 + (back ? 2 * span - p : p)} y={y + (back ? 120 : 4)} s={0.62} c={back ? '#f08a7e' : C.danger} />; })}
      {city > 0 && <g opacity={city}><Metro x={XS + 150 + wrap(t * 200, 540)} y={y + 192} c={AP} s={0.52} cars={2} heads={4} /><Long x={XS + 170 + wrap(t * 130 + 260, 520)} y={y + 6} s={0.62} /></g>}</SV>
    <Tag x={X0} y={y - 300} size={54} color="#fff" k={ease(t, at('s4a', 3) - 0.1)}>郊外</Tag><Tag x={XS} y={y - 300} size={54} color={C.hakata} k={ease(t, at('s4a', 4) - 0.1)}>途中の駅</Tag><Tag x={XC - 20} y={y - 330} size={54} k={ease(t, at('s4a', 3) + 0.5)}>都心</Tag>
    <Tag x={960} y={165} size={62} color="#0e1f2f" fg="#fff" k={ease(t, at('s4a', 3)) * (1 - ease(t, at('s4a', 5) - 0.3, 0.3))}>いま：都心まで長く走る</Tag><Tag x={960} y={165} size={62} color={C.tenjin} k={turned * (1 - city)}>考え方：駅で折り返す</Tag><Tag x={X0 + 350} y={y + 220} size={52} color={C.danger} k={ease(t, at('s4a', 7) - 0.1)}>便数を保ちやすい</Tag><Tag x={960} y={165} size={62} color={AP} k={city}>駅から都心は、まとめて運ぶ</Tag><Tag x={1330} y={y + 262} size={44} color={AP} k={ease(t, at('s4b', 1))}>地下鉄</Tag><Tag x={1330} y={y - 130} size={44} color={C.danger} k={ease(t, at('s4b', 2))}>連節バス</Tag>
    <Head no="3" k={ease(t, at('s4a') - 0.1)}>どう守る？</Head><Foot>距離や台数はイメージ　{SRC}</Foot></AbsoluteFill>;
};
const Together: React.FC = () => {
  const t = useT(), P: [string, string, number][] = [['住民', C.hakata, 420], ['交通会社', C.danger, 960], ['市', C.tenjin, 1500]], k = ease(t, at('s4c', 3) - 0.2, 0.8), g = 740, x = lerp(-150, 1250, smooth(t, at('s4c', 3) - 0.1, 2.6));
  return <AbsoluteFill style={{background: '#22303d'}}><SV>{P.map(([, c, x0], i) => [-70, 0, 70].map((d) => <g key={x0 + '' + d} opacity={ease(t, at('s4c', 1) - 0.1 + i * 0.35)}><Person x={lerp(x0, 960 + (i - 1) * 260, k) + d} y={420} s={1.35} c={c} w={k > 0 && k < 1 ? t * 9 : 0} /></g>))}<rect y={g} width={1920} height={120} fill="#4d5b68" />{[200, 470, 1480, 1740].map((v) => <House key={v} x={v} y={g} s={1.25} />)}<g transform={`translate(${x},${g + 66})`}><rect x={-105} y={-112} width={210} height={92} rx={20} fill={C.field} /><rect x={-86} y={-98} width={120} height={38} rx={5} fill="#dff1fb" /><rect x={46} y={-98} width={46} height={38} rx={5} fill="#dff1fb" />{[-60, 60].map((v) => <circle key={v} cx={v} cy={-16} r={20} fill="#0b1a28" />)}</g></SV>{P.map(([n, c, x0], i) => <Tag key={n} x={lerp(x0, 960 + (i - 1) * 260, k)} y={240} size={52} color={c} k={ease(t, at('s4c', 1) - 0.1 + i * 0.35)}>{n}</Tag>)}<Tag x={960} y={540} size={64} color={C.field} k={ease(t, at('s4c', 3))}>代わりの交通を確保</Tag><Head no="3" k={1}>路線がなくなる地域では</Head><Foot>図はイメージ　{SRC}</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), g = 690, a = at('s5a'), w = smooth(t, a + 0.5, 2.4), r = ease(t, at('s5a', 6) - 0.1, 0.8);
  return <AbsoluteFill style={{background: C.bg}}><SV><rect x={120} y={g} width={1680} height={12} fill="#6b8aa5" /><rect x={780} y={g - 12} width={360} height={14} fill="#e9dcc0" /><Bus x={560} y={g} s={1.35} /><Metro x={1480} y={g} c={AP} s={1.1} cars={2} heads={4} />{[0, 1, 2, 3, 4].map((i) => { const u = wrap(t * 0.22 + i / 5, 1); return <g key={i} opacity={w * Math.min(1, u * 8, (1 - u) * 8)}><Person x={lerp(740, 1180, u)} y={g - 10} s={1} c={CARS[i]} w={t * 8 + i} /></g>; })}</SV><Tag x={960} y={430} size={62} color={C.danger} k={ease(t, at('s5a', 1)) * (1 - r)}>乗り換えは増える</Tag><Tag x={960} y={790} size={50} color="#fff" k={ease(t, at('s5a', 3) - 0.3) * (1 - r)}>負担をどう減らすかが課題</Tag><Tag x={560} y={430} size={54} color={C.danger} k={r}>郊外は、バス</Tag><Tag x={1420} y={430} size={54} color={AP} k={r}>都心へは、まとめて</Tag><Tag x={960} y={215} size={78} color="#0e1f2f" fg="#fff" k={ease(t, at('s5a', 7) - 0.3)}>役割を分けて、<span style={{color: C.tenjin}}>移動の足を残す</span></Tag><Head no="4" k={ease(t, a - 0.1)}>残る課題</Head><Foot>図はイメージ　{SRC}</Foot>{t > CR - 0.1 && <CreditsCard at={CR} map={false} src="福岡市「地域公共交通計画（素案）」（2025年）" next="都心への車は減ったのに、なぜまだ混むのか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No50: React.FC = () => <Film no="no50" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), Riders], [s('s3a'), Drivers], [s('s3b'), Age], [s('s3c'), Squeeze], [s('s4a'), Turn], [s('s4c'), Together], [s('s5a'), End]]} />;
