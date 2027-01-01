import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BaseMap, C, Cam, Head, LL, Plane, Tag, ease, lerp, lin, mixCam, proj, smooth, sync, useT} from '../common';
import {Big, Car, CreditsCard, Film, Foot, Person} from '../art';
import {AP, Dot, HA, Metro, NA, R, Route, ST, along, fracOf} from '../rail';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s6a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const SRC = '出典：福岡市交通局　地図：国土地理院', ALL: Cam = {c: [130.386, 33.5805], s: 0.37};
const SV: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const Names: React.FC<{P: (a: number, b: number) => LL; L: [string, string, number, number, number?][]; size?: number}> = ({P, L, size = 44}) => <>{L.map(([n, c, dx, dy, k = 1]) => { const [x, y] = P(...ST(n)); return <Tag key={n} x={x + dx} y={y + dy} size={size} color={c} k={k}>{n}</Tag>; })}</>;

const Intro: React.FC = () => {
  const t = useT(), cam = {c: ALL.c, s: lin(t, 0, 9, 0.36, 0.38)}, P = proj(cam), k = smooth(t, 0.4, 2.6), n = Math.round(56 * ease(t, at('s1a', 3) - 0.1, 1.2));
  return <AbsoluteFill><BaseMap cam={cam} dim={0.62} /><SV><Route P={P} pts={R.na} c={NA} b={k} /><Route P={P} pts={R.ha} c={HA} b={k} /><Route P={P} pts={R.ap} c={AP} b={k} />{([...R.st.na.map((s) => [s, NA]), ...R.st.ha.map((s) => [s, HA]), ...R.st.ap.map((s) => [s, AP])] as [[string, number, number], string][]).map(([s, c], i) => <Dot key={i} P={P} p={[s[1], s[2]]} c={c} r={9} o={ease(t, at('s1a', 2) - 0.2 + i * 0.02, 0.3)} />)}</SV>
    {[['3', '路線', at('s1a', 1)], ['36', '駅', at('s1a', 2)]].map(([a, b, q], i) => <div key={b} style={{position: 'absolute', left: 90, top: 150 + i * 190, color: '#fff', fontWeight: 800, fontSize: 150, lineHeight: 1, opacity: ease(t, q as number), textShadow: '0 4px 18px #000'}}>{a}<span style={{fontSize: 66, marginLeft: 12}}>{b}</span></div>)}
    <div style={{position: 'absolute', right: 80, top: 560, color: '#fff', fontWeight: 800, textAlign: 'right', opacity: ease(t, at('s1a', 3)), textShadow: '0 4px 18px #000'}}><div style={{fontSize: 52}}>1日 約</div><div style={{fontSize: 150, lineHeight: 1.05, color: C.tenjin}}>{n}<span style={{fontSize: 76}}>万人</span></div></div><Foot>2025年度の1日平均輸送人員　{SRC}</Foot></AbsoluteFill>;
};
const Q: React.FC = () => {
  const t = useT(), P = proj(ALL); return <AbsoluteFill><BaseMap cam={ALL} dim={0.72} /><SV><g opacity={0.5}><Route P={P} pts={R.na} c={NA} /><Route P={P} pts={R.ha} c={HA} /><Route P={P} pts={R.ap} c={AP} /></g></SV><Big top={300} l1="3本の地下鉄は" l2={<><span style={{color: C.tenjin}}>どうつながる</span>？</>} k1={ease(t, at('s1b', 1) - 0.2)} k2={ease(t, at('s1b', 2) - 0.1)} size={150} /></AbsoluteFill>;
};
const f = (n: string) => fracOf(R.ap, ST(n)), F0 = f('室見'), F1 = f('天神'), FH = f('博多');
const Air: React.FC = () => {
  const t = useT(), m = smooth(t, at('s2b') - 0.6, 2.4), cam = mixCam({c: [130.371, 33.583], s: 0.68}, {c: [130.4235, 33.5895], s: 0.92}, m), P = proj(cam), a = lerp(F0, 0, smooth(t, at('s2b') - 0.5, 1)), b = t < at('s2b') - 0.5 ? lerp(F0, F1, smooth(t, at('s2a', 3) - 0.3, 2)) : lerp(F1, 1, smooth(t, at('s2b') - 0.4, 2.6));
  const go = smooth(t, at('s2b', 3) - 0.1, 2.6), tr = P(...along(R.ap, lerp(1, FH, go))), air = P(...ST('福岡空港'));
  return <AbsoluteFill><BaseMap cam={cam} dim={0.5} /><SV><Route P={P} pts={R.ap} c={AP} a={a} b={b} w={20} /><Dot P={P} p={ST('室見')} c={AP} r={15} /><Dot P={P} p={ST('天神')} c={AP} r={15} o={ease(t, at('s2a', 3) + 1.4)} /><Dot P={P} p={ST('博多')} c={AP} r={15} o={ease(t, at('s2b') + 1.4)} /><Dot P={P} p={ST('福岡空港')} c={AP} r={18} o={ease(t, at('s2b', 1))} />
      <g opacity={ease(t, at('s2b', 1))}><Plane x={air[0] + lin(t, at('s2b', 1), at('s3a'), -260, 190)} y={air[1] - lin(t, at('s2b', 1), at('s3a'), 150, 330)} s={1} r={-14} /></g>{go > 0 && <circle cx={tr[0]} cy={tr[1]} r={20} fill={C.tenjin} stroke="#fff" strokeWidth={6} />}</SV>
    <Names P={P} size={50} L={[['室見', '#fff', 0, -66, 1 - m], ['天神', C.tenjin, 0, 72, ease(t, at('s2a', 3) + 1.2)], ['博多', C.hakata, -10, 76, ease(t, at('s2b') + 1.4)], ['福岡空港', AP, -60, 80, ease(t, at('s2b', 1))]]} />
    <Tag x={960} y={205} size={74} color="#0e1f2fee" fg="#fff" k={ease(t, at('s2a', 2)) * (1 - m)}><span style={{color: AP}}>1981年</span>　5.8kmで開業</Tag><Tag x={800} y={205} size={70} color="#0e1f2fee" fg="#fff" k={ease(t, at('s2b', 2))}>空港に乗り入れた <span style={{color: AP}}>全国初</span>の地下鉄</Tag><Tag x={1120} y={735} size={58} color={C.tenjin} k={ease(t, at('s2b', 4))}>空港〜博多 5分</Tag>
    <Head no="1" k={ease(t, at('s2a') - 0.1)}>空港線</Head><Foot>{SRC}</Foot></AbsoluteFill>;
};
/* 中洲川端の分岐: 線路を上から見た図 */
const Branch: React.FC = () => {
  const t = useT(), z = ease(t, at('s3a', 2) - 0.1, 0.9), a = at('s3a', 4), y0 = 620, q = (u: number): LL => { if (u < 0.55) return [lerp(-200, 1000, u / 0.55), y0]; const v = (u - 0.55) / 0.45; return [1000 + 820 * v, y0 - 380 * v * v * (1.5 - 0.5 * v)]; }, br = 'M' + Array.from({length: 41}, (_, i) => q(0.55 + (0.45 * i) / 40).join(',')).join('L'), P = proj(ALL);
  const Train: React.FC<{u: number; c: string; main?: boolean}> = ({u, c, main}) => <>{[0, 1, 2, 3].map((i) => { const k = u - i * 0.052, p: LL = main ? [lerp(-200, 2100, k), y0] : q(k), n: LL = main ? [p[0] + 1, p[1]] : q(k + 0.005); return <rect key={i} x={-55} y={-21} width={110} height={42} rx={9} fill="#fff" stroke={c} strokeWidth={9} transform={`translate(${p.join(',')}) rotate(${(Math.atan2(n[1] - p[1], n[0] - p[0]) * 180) / Math.PI})`} />; })}</>;
  if (t < at('s3a', 2) - 0.1) return <AbsoluteFill><BaseMap cam={ALL} dim={0.6} /><SV><Route P={P} pts={R.ap} c={AP} /><Route P={P} pts={R.ha} c={HA} b={smooth(t, at('s3a') - 0.1, 1.9)} /></SV><Names P={P} L={[['貝塚', '#fff', 130, 30, ease(t, at('s3a', 1))], ['中洲川端', '#fff', -150, -50]]} /><Head no="2" k={ease(t, at('s3a') - 0.1)}>箱崎線</Head><Foot>{SRC}</Foot></AbsoluteFill>;
  return <AbsoluteFill style={{background: '#13283b'}}><SV><g opacity={z}>{[[`M-50,${y0} H1970`, AP], [`M1000,${y0} ${br.slice(1).replace(/^[^L]*/, '')}`, HA]].reverse().map(([d, c]) => <g key={c}><path d={d} stroke={c} strokeWidth={74} fill="none" opacity={0.35} /><path d={d} stroke="#9fb2c3" strokeWidth={46} fill="none" strokeDasharray="9 19" /><path d={d} stroke="#e8eef3" strokeWidth={34} fill="none" /><path d={d} stroke="#3a4f63" strokeWidth={24} fill="none" /></g>)}
      <rect x={640} y={y0 - 90} width={330} height={44} rx={8} fill="#e9dcc0" /><rect x={640} y={y0 + 46} width={330} height={44} rx={8} fill="#e9dcc0" />{[690, 770, 850, 930].map((x, i) => <Person key={x} x={x} y={y0 - 50} s={0.7} c="#1b4a6b" w={t * 3 + i} />)}
      <Train u={lin(t, at('s3a', 2), a + 0.2, 0.1, 1.35)} c={AP} main /><Train u={lin(t, a - 0.9, at('s4a') - 0.2, 0.05, 1.02)} c={HA} /></g></SV>
    <Tag x={805} y={y0 + 130} size={54} color="#fff">中洲川端駅</Tag><Tag x={1620} y={y0 + 90} size={50} color={AP}>空港線 → 博多</Tag><Tag x={1330} y={290} size={50} color={HA}>箱崎線 → 貝塚</Tag><Tag x={560} y={330} size={74} color="#0e1f2fee" fg="#fff" k={ease(t, a)}>線路がつながっている<br /><span style={{color: C.tenjin}}>＝ 直通できる</span></Tag><Head no="2" k={1}>中洲川端で枝分かれ</Head><Foot>線路の配置は単純にしています　出典：福岡市交通局</Foot></AbsoluteFill>;
};
const Nana: React.FC = () => {
  const t = useT(), cam: Cam = {c: [130.366, 33.5665], s: lin(t, at('s4a') - 0.4, at('s4b'), 0.56, 0.6)}, P = proj(cam), k = smooth(t, at('s4a', 2), 3), jam = ease(t, at('s4a', 4));
  return <AbsoluteFill><BaseMap cam={cam} dim={0.55} /><SV><Route P={P} pts={R.ap} c={AP} o={0.55} /><Route P={P} pts={R.na0} c={NA} b={k} w={20} />{R.st.na.slice(0, 16).map((s, i) => <Dot key={s[0]} P={P} p={[s[1], s[2]]} c={NA} r={11} o={k * 15 >= i - 0.3 ? 1 : 0} />)}
      <g opacity={jam}>{Array.from({length: 8}).map((_, i) => <Car key={i} x={920 + i * 130 + Math.sin(t * 2 + i) * 5} y={790} c={['#dfe7ee', C.danger, C.tenjin, '#8fa9c0'][i % 4]} />)}<line x1={850} x2={1900} y1={800} y2={800} stroke="#8b9aa8" strokeWidth={8} /></g></SV>
    <Names P={P} L={[['橋本', '#fff', -20, -62, ease(t, at('s4a', 2))], ['天神南', C.tenjin, 120, 20, ease(t, at('s4a', 2) + 2)]]} size={52} /><Tag x={1000} y={205} size={70} color="#0e1f2fee" fg="#fff" k={ease(t, at('s4a', 1))}><span style={{color: NA}}>2005年</span>　橋本〜天神南</Tag><Tag x={1400} y={680} size={52} color={C.danger} k={jam}>市の南西部の渋滞</Tag>
    <Head no="3" k={ease(t, at('s4a') - 0.1)}>七隈線</Head><Foot>{SRC}</Foot></AbsoluteFill>;
};
/* 天神と天神南の間を歩く */
const Walk: React.FC = () => {
  const t = useT(), a = at('s4b', 3), g = 760, w = lin(t, a - 0.2, at('s5a') - 0.3, 380, 1540), gate = (x: number, c: string) => <g>{[0, 1, 2].map((i) => <g key={i}><rect x={x - 62 + i * 50} y={g - 88} width={24} height={88} rx={5} fill="#c4d0da" /><rect x={x - 38 + i * 50} y={g - 70} width={22} height={12} fill={c} /></g>)}</g>;
  return <AbsoluteFill style={{background: '#2b3b4b'}}><SV><rect width={1920} height={300} fill="#3b7ba8" /><rect y={292} width={1920} height={18} fill="#8b9aa8" />{[150, 420, 760, 1090, 1400, 1730].map((x, i) => <rect key={x} x={x - 90} y={170 - (i % 3) * 30} width={180} height={122 + (i % 3) * 30} fill={i % 2 ? '#8fa9c0' : '#a9b8c6'} />)}
      <rect x={90} y={440} width={330} height={320} fill="#efe6d4" /><rect x={420} y={520} width={1080} height={240} fill="#fff2cc" /><rect x={1500} y={440} width={330} height={320} fill="#efe6d4" />
      {Array.from({length: 7}).map((_, i) => <g key={i}><rect x={462 + i * 148} y={570} width={112} height={110} fill={[C.hakata, C.tenjin, '#f0a7a0'][i % 3]} /><rect x={462 + i * 148} y={556} width={112} height={20} fill="#8a6a4a" /></g>)}
      <rect x={60} y={g} width={1800} height={14} fill="#16222d" />{gate(480, AP)}{gate(1440, NA)}<Metro x={lin(t, at('s4b', 1) - 0.5, at('s4b', 1) + 1, -420, 60)} y={g + 160} c={AP} cars={2} s={0.75} /><Metro x={1930} y={g + 160} c={NA} cars={2} s={0.75} /><Person x={w} y={g} s={1.7} c="#b5303a" w={t > a - 0.2 ? t * 8 : 0} /></SV>
    <Tag x={255} y={400} size={50} color={AP}>空港線 天神駅</Tag><Tag x={1665} y={400} size={50} color={NA}>七隈線 天神南駅</Tag><Tag x={960} y={482} size={50} color="#0e1f2fee" fg="#fff" k={ease(t, at('s4b', 5) - 0.2)}>地下街を歩く</Tag><Tag x={520} y={482} size={44} color={C.danger} k={ease(t, at('s4b', 4))}>改札を出る</Tag><Tag x={960} y={375} size={56} color={C.danger} k={ease(t, at('s4b', 1) + 0.4)}>駅がつながっていない</Tag><Head no="3" k={1}>2023年までの乗り換え</Head><Foot>断面はイメージ　出典：福岡市交通局</Foot></AbsoluteFill>;
};
const Ext: React.FC = () => {
  const t = useT(), cam: Cam = {c: [130.4095, 33.5905], s: lin(t, at('s5a') - 0.4, at('s5b'), 1.7, 1.85)}, P = proj(cam), k = smooth(t, at('s5a', 1) - 0.2, 2.2), h = P(...ST('博多')), pu = 1 + 0.08 * Math.sin(t * 5);
  return <AbsoluteFill><BaseMap cam={cam} dim={0.48} /><SV><Route P={P} pts={R.ap} c={AP} w={20} /><Route P={P} pts={R.ha} c={HA} w={20} /><Route P={P} pts={R.na0} c={NA} w={20} /><Route P={P} pts={R.ext} c={NA} b={k} w={22} /><Dot P={P} p={ST('天神南')} c={NA} r={17} /><Dot P={P} p={ST('天神')} c={AP} r={17} /><Dot P={P} p={ST('中洲川端')} c={AP} r={17} /><circle cx={h[0]} cy={h[1]} r={46 * pu * ease(t, at('s5a', 2))} fill="none" stroke={C.tenjin} strokeWidth={12} /><Dot P={P} p={ST('博多')} c={NA} r={22} o={ease(k, 0.9, 0.1)} /></SV>
    <Names P={P} size={50} L={[['天神南', NA, -60, 75], ['天神', AP, -90, -50], ['中洲川端', '#fff', -190, -12]]} /><Tag x={h[0]} y={h[1] + 90} size={58} k={ease(k, 0.85, 0.15)}>博多</Tag><Tag x={960} y={190} size={70} color="#0e1f2fee" fg="#fff" k={ease(t, at('s5a', 0))}><span style={{color: NA}}>2023年</span>　博多駅へ延伸</Tag><Tag x={1060} y={740} size={56} color={C.tenjin} k={ease(t, at('s5a', 2))}>駅の中で乗り換え</Tag><Head no="4" k={ease(t, at('s5a') - 0.1)}>博多でつながる</Head><Foot>延伸した部分は略図　{SRC}</Foot></AbsoluteFill>;
};
/* レールの幅: 同じ縮尺 1mm=0.42px */
const Gauge: React.FC = () => {
  const t = useT(), g = 690, one = (cx: number, mm: number, c: string, n: string, k: number, e: number) => { const w = (mm * 0.42) / 2, d = ease(t, e, 0.8); return <g opacity={k}><rect x={cx - 400} y={g + 20} width={800} height={34} rx={6} fill="#8b7a63" /><rect x={cx - 420} y={g + 54} width={840} height={60} fill="#4d5b68" />{[-1, 1].map((q) => <path key={q} transform={`translate(${cx + q * w},${g + 20})`} d="M-26,0 H26 V-8 L7,-14 V-46 H16 V-64 H-16 V-46 H-7 V-14 L-26,-8Z" fill="#c4d0da" />)}
    <rect x={cx - w - 60} y={g - 330} width={w * 2 + 120} height={232} rx={30} fill="#e8eef3" /><rect x={cx - w - 60} y={g - 176} width={w * 2 + 120} height={26} fill={c} /><rect x={cx - w - 20} y={g - 300} width={w * 2 + 40} height={96} rx={12} fill="#2c4a66" />{[-1, 1].map((q) => <rect key={q} x={cx + q * w - 20} y={g - 120} width={40} height={78} rx={6} fill="#16222d" />)}
    <g opacity={d}><path d={`M${cx - w * d},${g - 20} H${cx + w * d}`} stroke={C.tenjin} strokeWidth={9} /><path d={`M${cx - w * d},${g - 42} v44 M${cx + w * d},${g - 42} v44`} stroke={C.tenjin} strokeWidth={7} /></g><text x={cx} y={g + 102} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff" fontFamily="NotoJP">{n}</text></g>; };
  const a = at('s5b', 3), b = at('s5b', 4);
  return <AbsoluteFill style={{background: C.bg}}><SV>{one(510, 1067, AP, '空港線・箱崎線', 1, a)}{one(1410, 1435, NA, '七隈線', 1, b)}</SV><Tag x={510} y={270} size={84} color={AP} k={ease(t, a)}>1067mm</Tag><Tag x={1410} y={270} size={84} color={NA} k={ease(t, b)}>1435mm</Tag><Tag x={960} y={150} size={60} color={C.danger} k={ease(t, at('s5b', 1))}>線路はつながっていない</Tag><Head no="4" k={1}>レールの幅が違う</Head><Foot>レールの間隔は同じ縮尺。車両の形はイメージ　出典：福岡市交通局</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), a = ease(t, at('s6a')), b = ease(t, at('s6a', 2)), c = ease(t, at('s6a', 4) - 0.2), y = 560, u = (t * 0.28) % 1, px = lerp(0, 1, (t * 0.5) % 1);
  return <AbsoluteFill style={{background: '#13283b'}}><SV><path d={`M120,${y} H1800`} stroke={AP} strokeWidth={34} strokeLinecap="round" /><path d={`M700,${y} Q820,${y} 900,${y - 130} T1120,${y - 290}`} stroke={HA} strokeWidth={34} fill="none" strokeLinecap="round" /><path d={`M120,${y + 190} H1180 Q1300,${y + 190} 1300,${y + 70}`} stroke={NA} strokeWidth={34} fill="none" strokeLinecap="round" />
      {[[700, y, AP], [1300, y, AP], [1300, y + 70, NA]].map(([x, q, k], i) => <circle key={i} cx={x as number} cy={q as number} r={30} fill="#fff" stroke={k as string} strokeWidth={12} />)}{a > 0.9 && <circle cx={lerp(200, 700, u)} cy={y} r={17} fill="#fff" />}{a > 0.9 && u > 0 && <circle cx={lerp(760, 1120, u)} cy={lerp(y - 10, y - 290, u)} r={17} fill="#fff" />}{b > 0.5 && <Person x={1390} y={lerp(y + 110, y + 20, px)} s={1.2} c={C.tenjin} w={t * 8} />}</SV>
    <Tag x={600} y={y - 90} size={50} color="#fff" k={a}>中洲川端</Tag><Tag x={470} y={y - 190} size={58} k={ease(t, at('s6a', 1))}>線路がつながる</Tag><Tag x={1300} y={y - 85} size={50} color="#fff" k={b}>博多</Tag><Tag x={1640} y={y + 150} size={58} k={ease(t, at('s6a', 3))}>人が乗り換える</Tag><Tag x={300} y={y + 190} size={40} color={NA}>七隈線</Tag><Tag x={260} y={y} size={40} color={AP}>空港線</Tag><Tag x={1120} y={y - 290} size={40} color={HA}>箱崎線</Tag><Tag x={960} y={130} size={72} color="#0e1f2fee" fg="#fff" k={c}>つなぎ方の違いが、路線図に見える</Tag><Foot>路線を単純にした図</Foot>
    {t > CR - 0.1 && <CreditsCard at={CR} src="福岡市交通局（事業概要 令和5年度、令和7年度決算資料）／地理院地図（鉄道中心線）" next="七隈線の延伸で何が変わったか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No47: React.FC = () => <Film no="no47" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), Air], [s('s3a'), Branch], [s('s4a'), Nana], [s('s4b'), Walk], [s('s5a'), Ext], [s('s5b'), Gauge], [s('s6a'), End]]} />;
