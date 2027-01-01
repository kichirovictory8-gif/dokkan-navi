import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, LL, PT, Tag, Tower, ease, lerp, lin, mixCam, smooth, sync, useT} from '../common';
import {Big, Box, CreditsCard, Film, Foot, Person, SKY, TiltMap, Tree, tiltView} from '../art';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const MID: LL = [130.4098, 33.5903];

/* 1 二つの中心 */
const Two: React.FC = () => {
  const t = useT(), q = at('s1b') - 0.4, v = tiltView(mixCam({c: MID, s: 0.9}, {c: MID, s: 1.62}, smooth(t, 0, 5)), lerp(20, 54, smooth(t, 0.3, 5)), 960, lerp(560, 700, smooth(t, 0.3, 5)));
  const a = ease(t, at('s1a', 2), 0.8), b = ease(t, at('s1a', 3), 0.8), T = v.G(PT.tenjin), H = v.G(PT.hakata), y2 = ease(t, at('s1b', 2));
  const beam = (p: LL, c: string, k: number) => <g opacity={k}><path d={v.ring(p, 500 * k)} fill={c} fillOpacity={0.3} stroke={c} strokeWidth={8} />{[0, 1].map((i) => { const u = ((t * 0.5 + i * 0.5) % 1); return <path key={i} d={v.ring(p, 500 * u)} fill="none" stroke={c} strokeWidth={4} opacity={1 - u} />; })}</g>;
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.34} /><svg width={1920} height={1080} style={{position: 'absolute'}}>{beam(PT.tenjin, C.tenjin, a)}{beam(PT.hakata, C.hakata, b)}</svg>
    <Tag x={T[0]} y={T[1]} size={80} k={a}>天神</Tag><Tag x={H[0]} y={H[1]} size={80} color={C.hakata} k={b}>博多駅</Tag>
    {t > q && <><Tag x={470} y={170} size={60} k={ease(t, at('s1b'))}>天神ビッグバン</Tag><Tag x={1430} y={170} size={60} color={C.hakata} k={ease(t, at('s1b', 1))}>博多コネクティッド</Tag><div style={{position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 130, textShadow: '0 4px 24px #000c', opacity: y2}}>何が違う？</div></>}
    <Foot>写真：国土地理院</Foot></AbsoluteFill>;
};
/* 2 同じところ */
const Same: React.FC = () => {
  const t = useT(), r = ease(t, at('s2a', 3), 1), f = smooth(t, at('s2a', 5) - 0.2, 1.3), eq = ease(t, at('s2a', 1));
  const half = (x: number, p: LL, c: string, l: string) => { const v = tiltView({c: p, s: 1.55}, 46, 480, 620); return <div style={{position: 'absolute', left: x, top: 0, width: 960, height: 1080, overflow: 'hidden'}}><TiltMap v={v} dim={0.5} /><svg width={960} height={1080} style={{position: 'absolute'}}><path d={v.ring(p, 500 * r)} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={9} /><path d={`M480,620 L${v.G([p[0] + 500 * r / 92700, p[1]]).join(',')}`} stroke="#fff" strokeWidth={7} opacity={r * (1 - f)} />
      <g opacity={f}><Box x={480} y={690} w={90} d={90} h={190} c={c} fl={24} /><Box x={480} y={500 - (1 - f) * 120} w={90} d={90} h={62} c={C.air} fl={24} /></g></svg>
    <Tag x={480} y={190} size={60} color={c}>{l}</Tag><Tag x={690} y={590} size={46} color="#0e1f2fee" fg="#fff" k={r * (1 - f)}>半径 約500m</Tag><Tag x={700} y={450} size={44} color={C.air} k={f}>床の上乗せ</Tag></div>; };
  return <AbsoluteFill style={{background: C.bg}}>{half(0, PT.tenjin, C.tenjin, '天神')}{half(960, PT.hakata, C.hakata, '博多')}<div style={{position: 'absolute', left: 956, top: 0, width: 8, height: 1080, background: '#fff'}} />
    <div style={{position: 'absolute', left: 890, top: 380, width: 140, height: 140, borderRadius: 70, background: '#fff', color: C.bg, fontWeight: 800, fontSize: 110, lineHeight: '122px', textAlign: 'center', transform: `scale(${eq})`}}>＝</div>
    <Head no="1" k={ease(t, at('s2a') - 0.1)}>同じところ</Head><Foot>条件を満たし、認定されたビルが対象　出典：福岡市　写真：国土地理院</Foot></AbsoluteFill>;
};
/* 3 どんなビルを認めるか */
const Design: React.FC = () => {
  const t = useT(), g = 840, k = smooth(t, at('s2b', 2), 1.5), sh = (t * 0.45) % 1.6, d = ease(t, at('s2b', 3));
  return <AbsoluteFill style={{background: 'linear-gradient(#14233a, #3a5a86 78%)'}}><svg width={1920} height={1080}><defs><clipPath id="tw"><path d="M740,840 V330 L820,250 H1030 L1180,400 V840 L1120,800 H800Z" /></clipPath></defs>
    {[[180, 300], [400, 390], [1480, 350], [1720, 280]].map(([x, h]) => <Tower key={x} x={x} y={g} w={170} h={h} fill="#38536f" />)}<path d="M960,840 L560,0 H820Z M960,840 L1100,0 H1360Z" fill={C.tenjin} opacity={0.14 * k} />
    <g clipPath="url(#tw)"><rect x={700} y={lerp(840, 230, k)} width={520} height={640} fill="#f0c75a" />{Array.from({length: 15}).map((_, i) => <path key={i} d={`M700,${lerp(840, 260, k) + i * 42} L960,${lerp(840, 290, k) + i * 42} L1220,${lerp(840, 250, k) + i * 42}`} stroke="#1c3a58" strokeWidth={15} fill="none" opacity={0.7} />)}{[780, 860, 960, 1050, 1130].map((x) => <rect key={x} x={x} y={lerp(840, 230, k)} width={6} height={640} fill="#fff6d8" />)}<rect x={600 + sh * 520} y={200} width={70} height={680} fill="#fff" opacity={0.4} transform="skewX(-14)" /></g>
    <rect y={g - 2} width={1920} height={250} fill="#172c42" />{[640, 1280, 1370].map((x) => <g key={x} opacity={d}><Tree x={x} y={g} s={0.9} /></g>)}</svg>
    <Tag x={1060} y={165} size={92} k={d}>魅力あるデザイン</Tag><Tag x={310} y={190} size={56} k={ease(t, at('s2b', 2))}>天神が求めるのは</Tag><Head no="2" k={ease(t, at('s2b') - 0.1)}>認めるビルの条件</Head><Foot>図はイメージ　出典：福岡市「天神ビッグバンボーナス」</Foot></AbsoluteFill>;
};
const Flow: React.FC = () => {
  const t = useT(), v = tiltView({c: PT.hakata, s: 2.0}, 46, 960, 620), on = smooth(t, at('s2c', 2), 1.5), go = t - at('s2c', 2), rs = ease(t, at('s2c', 3), 1);
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.5} /><svg width={1920} height={1080} style={{position: 'absolute'}}><path d={v.ring(PT.hakata, 500)} fill={C.hakata} fillOpacity={0.14} stroke={C.hakata} strokeWidth={6} />
    {[0, 1, 2].map((i) => { const u = (t * 0.4 + i / 3) % 1; return <path key={i} d={v.ring(PT.hakata, 90 + 560 * u)} fill="none" stroke="#fff" strokeWidth={6} opacity={rs * (1 - u) * 0.8} />; })}
    {go > 0 && Array.from({length: 54}).map((_, i) => { const an = i * 2.39996, u = ((go * 0.22 + i * 0.137) % 1), r = lerp(50, 620, u); const p = v.G([PT.hakata[0] + (r * Math.cos(an)) / 92700, PT.hakata[1] + (r * Math.sin(an)) / 110900]); return <Person key={i} x={p[0]} y={p[1]} s={0.62} c={i % 3 ? '#fff' : C.tenjin} w={t * 7 + i} />; })}</svg>
    <Tag x={960} y={620} size={56} color="#fff" k={1}>博多駅</Tag><Tag x={1060} y={190} size={92} color={C.hakata} k={ease(t, at('s2c', 1))}>賑わいを広げる</Tag><Tag x={310} y={190} size={56} color={C.hakata} k={ease(t, at('s2c'))}>博多が求めるのは</Tag><Tag x={960} y={830} size={48} color="#0e1f2fee" fg="#fff" k={on}>駅の人の流れを、まわりの街へ</Tag>
    <Head no="2" k={1}>認めるビルの条件</Head><Foot>人の動きはイメージ　出典：福岡市「博多コネクティッドボーナス」　写真：国土地理院</Foot></AbsoluteFill>;
};
/* 4 つなぐ */
const Word: React.FC = () => {
  const t = useT(), k = ease(t, at('s3a', 1), 0.8), a = ease(t, at('s3a', 4) - 0.1), N: [number, string][] = [[270, '駅'], [960, '広場'], [1650, 'まわりの街']];
  return <AbsoluteFill style={{background: C.bg}}><div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', color: '#fff', fontWeight: 800}}><div style={{fontSize: 120, color: C.hakata, letterSpacing: 4}}>CONNECTED</div><div style={{fontSize: 76, opacity: k}}>＝ つながった</div></div>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>{[[270, 960], [960, 1650]].map(([x, y], i) => { const q = smooth(t, at('s3a', 3) + i * 0.5, 0.9); return <g key={x}><line x1={x} x2={lerp(x, y, q)} y1={650} y2={650} stroke="#e9dcc0" strokeWidth={54} strokeLinecap="round" opacity={q > 0 ? 1 : 0} />{q > 0.95 && [0, 1, 2].map((j) => <Person key={j} x={x + 120 + ((t * 80 + j * 150) % 450)} y={662} s={0.95} c="#1b4a6b" w={t * 7 + j} />)}</g>; })}
      {N.map(([x], i) => <circle key={x} cx={x} cy={650} r={125} fill={i === 1 ? C.field : i ? C.tenjin : C.hakata} opacity={i === 1 ? ease(t, at('s3a', 3) + 0.4) : 1} />)}</svg>
    {N.map(([x, l], i) => <div key={l} style={{position: 'absolute', left: x - 200, width: 400, top: i === 2 ? 594 : 606, textAlign: 'center', fontWeight: 800, color: C.bg, fontSize: i === 2 ? 44 : 64, lineHeight: 1.2, whiteSpace: 'pre-line', opacity: i === 1 ? ease(t, at('s3a', 3) + 0.4) : 1}}>{i === 2 ? 'まわりの\n街' : l}</div>)}
    <Tag x={615} y={500} size={54} color="#e9dcc0" k={a}>歩く道</Tag><Head no="3" k={ease(t, at('s3a') - 0.1)}>鍵は「つながり」</Head></AbsoluteFill>;
};
// 福岡市の図(2019年)などから写し取った、おおよその経路
const LINE: LL[] = [[130.4009, 33.5884], [130.4040, 33.5893], [130.4072, 33.5907], [130.4094, 33.5923], [130.4104, 33.5922], [130.4115, 33.5914], [130.4133, 33.5903], [130.4160, 33.5901], [130.4196, 33.5900]];
const Rail: React.FC = () => {
  const t = useT(), c2 = t > at('s3b', 2) - 0.25, k = smooth(t, at('s3b', 1) - 0.2, 2.4), v = tiltView({c: [130.4103, 33.5900], s: 2.1}, 42, 960, 600), pts = LINE.map((p) => v.G(p)), w = smooth(t, at('s3b', 3) - 0.1, 1.3), g = 760;
  if (!c2) return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.45} /><svg width={1920} height={1080} style={{position: 'absolute'}}>{[['#fff', 28], ['#2f9e5b', 18]].map(([c, s]) => <path key={c} d={'M' + pts.map((p) => p.join(',')).join('L')} pathLength={1} strokeDasharray={`${k} 2`} fill="none" stroke={c as string} strokeWidth={s as number} strokeLinejoin="round" />)}{[pts[0], pts[pts.length - 1]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={24} fill="#fff" stroke="#2f9e5b" strokeWidth={10} opacity={i ? ease(k, 0.92, 0.08) : 1} />)}</svg>
    <Tag x={pts[0][0]} y={pts[0][1] + 75} size={54}>天神南</Tag><Tag x={pts[8][0]} y={pts[8][1] + 75} size={54} color={C.hakata} k={ease(k, 0.9, 0.1)}>博多</Tag><Tag x={960} y={220} size={66} color="#2f9e5b" fg="#fff" k={ease(t, at('s3b', 1))}>2023年　地下鉄七隈線が延伸</Tag><Head no="3" k={1}>地下でつなぐ</Head><Foot>経路は概略　出典：福岡市　写真：国土地理院</Foot></AbsoluteFill>;
  const sw = lerp(250, 400, w), L = 960 - 760, R = 960 + 760;
  return <AbsoluteFill style={{background: 'linear-gradient(#3b7ba8, #9cc8e0 70%)'}}><svg width={1920} height={1080}><Tower x={110} y={g} w={180} h={480} fill="#8fa9c0" floor={36} /><Tower x={1810} y={g} w={180} h={420} fill="#8fa9c0" floor={36} /><rect y={g} width={1920} height={330} fill="#2b3b4b" /><rect x={L} y={g - 8} width={R - L} height={30} fill="#16222d" /><rect x={L} y={g - 18} width={sw} height={40} fill="#e9dcc0" /><rect x={R - sw} y={g - 18} width={sw} height={40} fill="#e9dcc0" />
    {[L + 60, L + 190, R - 190, R - 60].map((x, i) => <Person key={x} x={x + Math.sin(t + i) * 14} y={g - 18} s={1.5} w={t * 5 + i} />)}<g opacity={w}><Tree x={L + sw - 50} y={g - 18} s={1.2} /><Tree x={R - sw + 50} y={g - 18} s={1.2} /></g>
    {[880, 1040].map((x) => <g key={x}><rect x={x - 62} y={g - 78} width={124} height={62} rx={12} fill={x > 960 ? C.air : '#dfe7ee'} /><rect x={x - 46} y={g - 122} width={92} height={50} rx={10} fill={x > 960 ? C.air : '#dfe7ee'} /><rect x={x - 36} y={g - 113} width={72} height={34} fill="#2c4a66" /></g>)}
    <g stroke="#fff" strokeWidth={10} fill="none" opacity={w}><path d={`M${L + 250},${g + 62} H${L + 400} m-28,-22 l28,22 l-28,22`} /><path d={`M${R - 250},${g + 62} H${R - 400} m28,-22 l-28,22 l28,22`} /></g></svg>
    <Tag x={960} y={230} size={66} color="#0e1f2fee" fg="#fff" k={ease(t, at('s3b', 2))}>はかた駅前通り</Tag><Tag x={960} y={400} size={70} color="#e9dcc0" k={w}>歩道を広げる</Tag><Head no="3" k={1}>地上でつなぐ</Head><Foot>図はイメージ　出典：福岡市</Foot></AbsoluteFill>;
};
const Link: React.FC = () => {
  const t = useT(), g = 560, tun = smooth(t, at('s3c', 1), 1.2), pl = ease(t, at('s3c', 2)), fl = (i: number) => 420 + ((i * 210 + t * 95) % 900);
  return <AbsoluteFill style={{background: 'linear-gradient(#3b7ba8, #9cc8e0 60%)'}}><svg width={1920} height={1080}><rect y={g} width={1920} height={540} fill="#4a3c33" />
    <rect x={70} y={270} width={430} height={290} fill="#8fa9c0" /><rect x={70} y={250} width={430} height={34} fill={C.hakata} />{[110, 210, 310, 410].map((x) => <rect key={x} x={x} y={320} width={60} height={180} fill="#dff1fb" />)}<rect x={100} y={g + 70} width={400} height={180} fill="#e8eef4" />
    <rect x={1390} y={130} width={440} height={330} fill="#c98a5a" />{Array.from({length: 7}).map((_, i) => <rect key={i} x={1410} y={148 + i * 43} width={400} height={22} fill="#3a2c22" opacity={0.7} />)}<rect x={1540} y={460} width={290} height={100} fill="#a56f46" />
    <rect x={1230} y={g + 70} width={600} height={180} fill="#fff2cc" /><path d={`M1260,${g} h200 l90,190 h60 v60 h-130Z`} fill="#e9dcc0" opacity={pl} /><rect x={500} y={g + 130} width={730 * tun} height={120} fill="#e8eef4" /><rect x={100} y={g + 240} width={1730} height={14} fill="#9fb2c3" opacity={tun} />
    {tun > 0.9 && [0, 1, 2, 3, 4, 5].map((i) => <Person key={i} x={fl(i)} y={g + 242} s={1.05} c="#1b4a6b" w={t * 7 + i} />)}<g opacity={pl}>{[1290, 1370, 1450].map((x, i) => <Person key={x} x={x} y={g} s={1.15} w={Math.sin(t * 4 + i) * 2} />)}{[1650, 1720, 1790].map((x, i) => <Person key={x} x={x} y={g + 242} s={1.05} c={C.air} w={Math.sin(t * 4 + i) * 2} />)}<Tree x={1210} y={g} s={1} /></g></svg>
    <Tag x={285} y={200} size={52} color="#fff">博多駅</Tag><Tag x={1550} y={90} size={48} color="#e7b58e">西日本シティビル（2026年）</Tag><Tag x={865} y={g + 70} size={54} color={C.hakata} k={ease(t, at('s3c', 1))}>地下で直結</Tag><Tag x={1290} y={370} size={48} color={C.field} k={pl}>地上の広場</Tag><Tag x={1660} y={g + 90} size={44} color={C.air} k={ease(t, at('s3c', 2) + 0.5)}>地下の広場</Tag>
    <Head no="3" k={1}>駅とビルをつなぐ</Head><Foot>断面はイメージ　出典：西日本シティ銀行・福岡地所（2026年4月）</Foot></AbsoluteFill>;
};
/* 5 進み具合と高さ */
const Race: React.FC = () => {
  const t = useT(), X = (y: number) => 170 + ((y - 2015) / 11.25) * 1580;
  const row = (y: number, l: string, y0: number, n: number, c: string, a: number, b: number) => { const q = smooth(t, a, b - a + 0.3), x0 = X(y0), x1 = X(2026.25); return <React.Fragment key={l}><svg width={1920} height={1080} style={{position: 'absolute'}}><rect x={x0} y={y} width={(x1 - x0) * q} height={26} rx={13} fill={c} />{Array.from({length: Math.round(n * q)}).map((_, i) => <Tower key={i} x={x0 + 9 + i * ((x1 - x0 - 10) / n)} y={y - 6} w={13} h={46 + ((i * 31) % 50)} fill={c} floor={200} />)}<circle cx={x0} cy={y + 13} r={22} fill="#fff" stroke={c} strokeWidth={9} opacity={ease(t, a)} /></svg>
    <div style={{position: 'absolute', left: x0 - 20, top: y + 36, color: '#fff', fontWeight: 800, fontSize: 46, opacity: ease(t, a), whiteSpace: 'nowrap'}}>{l}　<span style={{color: c}}>{y0 === 2015.12 ? 2015 : 2019}年〜</span></div><div style={{position: 'absolute', right: 130, top: y - 262, color: c, fontWeight: 800, fontSize: 150, lineHeight: 1, opacity: ease(t, b - 0.1)}}>{n}<span style={{fontSize: 70, color: '#fff'}}>棟</span></div></React.Fragment>; };
  return <AbsoluteFill style={{background: C.bg}}>{row(400, '天神ビッグバン', 2015.12, 85, C.tenjin, at('s4a', 1), at('s4a', 2))}{row(740, '博多コネクティッド', 2019.0, 30, C.hakata, at('s4a', 3), at('s4a', 4))}
    <Tag x={1000} y={82} size={46} color="#fff" k={ease(t, at('s4a', 6))}>2026年3月末までに完成した数</Tag><Head no="4" k={ease(t, at('s4a') - 0.1)}>進み具合</Head><Foot>出典：福岡市</Foot></AbsoluteFill>;
};
const High: React.FC = () => {
  const t = useT(), g = 830, a = ease(t, at('s4b', 2), 0.8), b = ease(t, at('s4b', 4), 0.6);
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}><rect y={g} width={1920} height={260} fill="#173248" />
    {[[130, 280], [310, 390], [500, 300], [690, 230], [850, 260]].map(([x, h]) => <Tower key={x} x={x} y={g} w={130} h={h} fill="#c9ac55" />)}<path d={`M30,400 H${lerp(30, 410, a)} ${a > 0.4 ? `V470 H${lerp(410, 620, (a - 0.4) / 0.6)}` : ''} ${a > 0.8 ? `V545 H${lerp(620, 930, (a - 0.8) / 0.2)}` : ''}`} stroke={C.danger} strokeWidth={12} strokeDasharray="30 16" fill="none" />
    {[[1070, 250], [1290, 330], [1520, 290], [1770, 380]].map(([x, h], i) => <g key={x}><Tower x={x} y={g} w={150} h={h} fill="#3faea3" /><line x1={x - 92} x2={x + 92} y1={g - h - 34} y2={g - h - 34} stroke={C.danger} strokeWidth={12} strokeDasharray="22 12" opacity={ease(b * 4, i, 1)} /></g>)}<rect x={956} width={8} height={1080} fill="#fff" /></svg>
    <Tag x={480} y={270} size={62} k={a}>地区ごとに目安</Tag><Tag x={1440} y={270} size={62} color={C.hakata} k={b}>計画ごとに国と相談</Tag><Tag x={480} y={890} size={46} k={1}>天神</Tag><Tag x={1440} y={890} size={46} color={C.hakata} k={1}>博多</Tag>
    <Head no="4" k={1}>高さの決め方</Head><Foot>図はイメージ。博多は2019年の資料による　出典：福岡市</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), g = 800, a = ease(t, at('s5a')), b = ease(t, at('s5a', 1)), c = ease(t, at('s5a', 2)), x = lin(t, at('s5a', 2) - 0.5, CR + 1, 620, 1250);
  return <AbsoluteFill style={{background: 'linear-gradient(#274b73, #e59a6a 82%)'}}><svg width={1920} height={1080}>{[[110, 330], [290, 480], [470, 400]].map(([X, h]) => <Tower key={X} x={X} y={g} w={150} h={h} fill={C.tenjin} />)}{[[1440, 340], [1620, 420], [1800, 300]].map(([X, h]) => <Tower key={X} x={X} y={g} w={150} h={h} fill={C.hakata} />)}<rect y={g} width={1920} height={290} fill="#20303f" /><rect x={560} y={g - 8} width={800} height={22} fill="#e9dcc0" />
      {[700, 960, 1220].map((X) => <Tree key={X} x={X} y={g - 8} s={1.1} />)}<Person x={x} y={g - 8} s={1.7} w={t * 6} /><Person x={x - 80} y={g - 8} s={1.55} c={C.tenjin} w={t * 6 + 1.5} /></svg>
    <Tag x={400} y={215} size={66} k={a}>デザインを磨く<div style={{fontSize: 50}}>天神</div></Tag><Tag x={1520} y={215} size={66} color={C.hakata} k={b}>人の流れを広げる<div style={{fontSize: 50}}>博多</div></Tag><Tag x={960} y={470} size={54} color="#0e1f2fee" fg="#fff" k={c}>2つの街を、歩き比べてみよう</Tag><Foot>認定の条件をもとにした整理。図はイメージ</Foot>
    {t > CR - 0.1 && <CreditsCard at={CR} src="福岡市（博多コネクティッド／天神ビッグバン／年表）／西日本シティ銀行・福岡地所" next="天神はいつ、なぜ商業の中心になったのか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No38: React.FC = () => <Film no="no38" timing={timing} end={DURATION} scenes={[[0, Two], [s('s2a'), Same], [s('s2b'), Design], [s('s2c'), Flow], [s('s3a'), Word], [s('s3b'), Rail], [s('s3c'), Link], [s('s4a'), Race], [s('s4b'), High], [s('s5a'), End]]} />;
