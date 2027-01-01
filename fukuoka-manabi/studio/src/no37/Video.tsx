import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, Head, LL, Tag, Tower, ease, lerp, lin, proj, smooth, sync, useT} from '../common';
import {Big, Box, CreditsCard, Film, Foot, Person, SKY, Tree} from '../art';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const TEN: LL = [130.3989, 33.5914], KAWA: LL = [130.4070, 33.5945], GOFUKU: LL = [130.4103, 33.5973];
const B0 = [130.386, 33.602, 130.420, 33.580], BN = [130.386, 33.602, 130.434, 33.577];

/** 時代を重ねた空中写真。o=[1945-50, 1961-69, 1974-78, 現在]の濃さ(後ろほど上) */
const Hist: React.FC<{c: LL; s: number; o: number[]; dim?: number}> = ({c, s, o, dim = 0.3}) => {
  const P = proj({c, s}); return <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
    {['o1947', 'o1961', 'o1975', 'core17'].map((f, i) => { const b = i === 3 ? BN : B0, [x0, y0] = P(b[0], b[1]), [x1, y1] = P(b[2], b[3]); return <Img key={f} src={staticFile(`map/${f}.webp`)} style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, maxWidth: 'none', opacity: o[i], filter: i === 1 ? 'contrast(1.7) brightness(.92)' : i === 3 ? 'saturate(.8)' : undefined}} />; })}
    <AbsoluteFill style={{background: C.bg, opacity: dim}} /></AbsoluteFill>;
};
const Era: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', right: 40, top: 36, background: '#0e1f2fe8', color: '#fff', fontWeight: 800, fontSize: 44, padding: '8px 28px 14px', borderRadius: 12}}>{children}</div>;
const MC: LL = [130.4035, 33.5920];

/* 1 時間をさかのぼる */
const Intro: React.FC = () => {
  const t = useT(), P = proj({c: TEN, s: lin(t, 0, 7.5, 4.6, 3.9)}), a = ease(t, 3.4, 0.5), b = ease(t, 4.6, 0.5), c = ease(t, 5.8, 0.5), [x, y] = P(...TEN);
  return <><Hist c={TEN} s={lin(t, 0, 7.5, 4.6, 3.9)} o={[1, 1 - c, 1 - b, 1 - a]} dim={0.22} /><Tag x={x} y={y} size={110} k={ease(t, at('s1a', 1))}>天神</Tag><Era>{a < 0.5 ? '現在' : b < 0.5 ? '1970年代' : c < 0.5 ? '1960年代' : '終戦のころ'}</Era><Foot>写真：国土地理院</Foot></>;
};
const Q: React.FC = () => {
  const t = useT(), a = at('s1b'); return <><Hist c={TEN} s={lin(t, a - 0.5, a + 6, 3.9, 3.3)} o={[1, 0, 0, 0]} dim={0.6} /><Big top={250} l1="天神は、いつ、なぜ" l2={<><span style={{color: C.tenjin}}>商業の中心</span>になった？</>} k1={ease(t, a)} k2={ease(t, at('s1b', 3))} size={132} /><Foot>1945〜50年の空中写真：国土地理院</Foot></>;
};
/* 2 もとの中心は博多 */
const Hakata: React.FC = () => {
  const t = useT(), s = lin(t, at('s2a') - 0.5, at('s2b'), 2.9, 3.1), P = proj({c: MC, s}), [kx, ky] = P(...KAWA), [tx, ty] = P(...TEN), k = ease(t, at('s2a', 2), 1), r = 250 * k + 10 * Math.sin(t * 3), R = proj({c: MC, s})(130.4045, 33.5926);
  return <><Hist c={MC} s={s} o={[0, 1, 0, 0]} dim={0.3} /><svg width={1920} height={1080} style={{position: 'absolute'}}><circle cx={kx} cy={ky} r={Math.max(0, r)} fill={C.hakata} fillOpacity={0.32} stroke={C.hakata} strokeWidth={9} />
    {k > 0.5 && Array.from({length: 16}).map((_, i) => { const q = i * 2.4, d = 60 + (i * 47) % 160; return <Person key={i} x={kx + Math.cos(q + t * 0.12) * d} y={ky + 70 + Math.sin(q + t * 0.12) * d * 0.75} s={0.8} c={i % 3 ? '#fff' : C.tenjin} w={t * 6 + i} />; })}</svg>
    <Tag x={R[0]} y={R[1] + 170} size={40} color="#8fd3ff" k={ease(t, at('s2a', 2) - 0.2)}>那珂川</Tag><Tag x={tx} y={ty} size={56} color="#a9b8c6">天神</Tag><Tag x={kx} y={ky - 130} size={76} color={C.hakata} k={ease(t, at('s2a', 3))}>博多の側</Tag><Tag x={kx + 40} y={ky + 185} size={50} color="#fff" k={ease(t, at('s2a', 4))}>川端通りなど</Tag>
    <Head no="1" k={ease(t, at('s2a') - 0.1)}>もとの中心は？</Head><Era>1960年代</Era><Foot>範囲はおおよそ　出典：二宮（福岡大学）　写真：国土地理院（1961〜69年）</Foot></>;
};
const Roof: React.FC<{x: number; w: number; o: number}> = ({x, w, o}) => <g opacity={o}><path d={`M${x - w / 2 - 30},590 Q${x - w / 4},560 ${x - w / 4},500 H${x + w / 4} Q${x + w / 4},560 ${x + w / 2 + 30},590Z`} fill="#4c5a68" /><rect x={x - w / 2} y={590} width={w} height={200} fill="#e9dcc0" />{[-0.3, 0, 0.3].map((q) => <rect key={q} x={x + q * w - 32} y={630} width={64} height={160} fill="#8a6a4a" />)}</g>;
const Buke: React.FC = () => {
  const t = useT(), m = ease(t, at('s2b', 2), 0.9), l = ease(t, at('s2b', 3)), g = 790;
  return <AbsoluteFill style={{background: 'linear-gradient(#8a7a62, #d9c39a 75%)'}}><svg width={1920} height={1080}><rect y={g} width={1920} height={300} fill="#7b6a52" /><Roof x={380} w={400} o={1 - m} /><Roof x={960} w={460} o={1 - m} /><Roof x={1540} w={400} o={1 - m} />{[120, 660, 1250, 1810].map((x) => <Tree key={x} x={x} y={g} s={1.3} />)}
    <g opacity={m}><rect x={230} y={470} width={620} height={320} fill="#c9b9a0" /><path d="M430,470 L540,370 L650,470Z" fill="#5d6b78" /><rect x={200} y={450} width={680} height={26} fill="#5d6b78" />{Array.from({length: 7}).map((_, i) => <g key={i} fill="#4c5a68"><rect x={262 + i * 84} y={500} width={46} height={80} /><rect x={262 + i * 84} y={630} width={46} height={80} /></g>)}<rect x={505} y={690} width={70} height={100} fill="#3d2f24" />
      <rect x={1130} y={540} width={480} height={250} fill="#b56a50" /><path d="M1100,540 L1370,430 L1640,540Z" fill="#5d6b78" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={1164 + i * 88} y={590} width={48} height={90} fill="#f5f1e8" />)}<rect x={1340} y={700} width={60} height={90} fill="#3d2f24" /></g>
    <Person x={lin(t, at('s2b'), at('s3a'), 760, 1080)} y={g + 50} s={1.3} c="#33291f" w={t * 4} /></svg>
    <Tag x={540} y={330} size={54} color="#fff" k={m}>県庁</Tag><Tag x={1370} y={390} size={54} color="#fff" k={m}>市役所</Tag><Tag x={960} y={190} size={66} color="#0e1f2fee" fg="#fff" k={ease(t, at('s2b', 1)) * (1 - m)}>武家屋敷の町</Tag><Tag x={960} y={230} size={70} color={C.danger} k={l}>人通りは少なかった</Tag><Head no="1" k={1}>そのころの天神は</Head><Foot>建物の形はイメージ　出典：福岡市博物館、二宮（福岡大学）</Foot></AbsoluteFill>;
};
/* 3 乗り物 */
const Tram: React.FC<{x: number; y: number; c: string; cars?: number; s?: number}> = ({x, y, c, cars = 1, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}>{Array.from({length: cars}).map((_, i) => <g key={i} transform={`translate(${-i * 335},0)`}><rect x={-160} y={-170} width={320} height={130} rx={14} fill={c} /><rect x={-172} y={-186} width={344} height={22} rx={10} fill="#4c5a68" />{[0, 1, 2, 3, 4].map((j) => <rect key={j} x={-140 + j * 58} y={-148} width={46} height={52} fill="#fff6d8" />)}<path d="M0,-186 L-24,-226 H24" stroke="#33414e" strokeWidth={7} fill="none" />{[-100, 100].map((q) => <circle key={q} cx={q} cy={-26} r={26} fill="#22303d" stroke="#9fb2c3" strokeWidth={7} />)}</g>)}</g>;
const Ride: React.FC = () => {
  const t = useT(), two = t > at('s3a', 3) - 0.2, g = 800, k = smooth(t, at('s3a', 4), at('s3b') - at('s3a', 4) - 0.9), X = lerp(330, 1560, k);
  return <AbsoluteFill style={{background: two ? 'linear-gradient(#3b7ba8, #c9dfe8 75%)' : 'linear-gradient(#a98f63, #ead6a8 75%)'}}>{!two ? <svg width={1920} height={1080}>{[150, 420, 700, 1190, 1480, 1760].map((x, i) => <g key={x}><rect x={x - 110} y={g - 260 - (i % 3) * 40} width={220} height={260 + (i % 3) * 40} fill={i % 2 ? '#b98b5e' : '#c9a678'} /><path d={`M${x - 130},${g - 260 - (i % 3) * 40} L${x},${g - 330 - (i % 3) * 40} L${x + 130},${g - 260 - (i % 3) * 40}Z`} fill="#4c5a68" /></g>)}<rect y={g} width={1920} height={290} fill="#7b6a52" /><line x1={0} x2={1920} y1={g + 50} y2={g + 50} stroke="#33414e" strokeWidth={10} /><line x1={0} x2={1920} y1={g - 177} y2={g - 177} stroke="#33414e" strokeWidth={4} /><Tram x={lin(t, at('s3a', 1) - 0.2, at('s3a', 3) + 0.2, -250, 1500)} y={g + 50} c="#7d2f2a" />{[250, 820, 1700].map((x, i) => <Person key={x} x={x} y={g + 110} s={1.2} c="#33291f" w={t * 2 + i} />)}</svg>
    : <svg width={1920} height={1080}><path d="M0,620 Q300,470 620,600 T1240,560 T1920,600 V1080 H0Z" fill="#7fa37a" /><rect y={690} width={1920} height={400} fill="#8fae6e" /><rect y={g - 4} width={1920} height={40} fill="#8b7a63" /><line x1={120} x2={1800} y1={g} y2={g} stroke="#33414e" strokeWidth={12} /><Tower x={1640} y={g - 130} w={190} h={260} fill="#c9b9a0" floor={44} /><rect x={110} y={g - 70} width={260} height={66} fill="#c9b9a0" /><rect x={1500} y={g - 70} width={320} height={66} fill="#c9b9a0" /><Tram x={X} y={g} c="#b5623a" cars={2} s={0.9} /></svg>}
    {!two ? <Tag x={960} y={230} size={84} color="#0e1f2fee" fg="#fff" k={ease(t, at('s3a', 2))}><span style={{color: C.tenjin}}>1910年</span>　路面電車が開業</Tag> : <><Tag x={960} y={230} size={80} color="#0e1f2fee" fg="#fff" k={ease(t, at('s3a', 3))}><span style={{color: C.tenjin}}>1924年</span>　久留米〜天神の電車</Tag><Tag x={240} y={560} size={60} color="#fff" k={ease(t, at('s3a', 5) - 0.2)}>久留米</Tag><Tag x={1640} y={360} size={60} k={ease(t, at('s3a', 5) + 0.4)}>天神</Tag></>}
    <Head no="2" k={ease(t, at('s3a') - 0.1)}>変化 その1　乗り物</Head><Foot>車両や景色はイメージ　出典：福岡市博物館、二宮（福岡大学）</Foot></AbsoluteFill>;
};
const Depart: React.FC = () => {
  const t = useT(), g = 800, up = smooth(t, at('s3b', 2) - 0.3, 1.5), tr = smooth(t, at('s3b', 3), 1.8), H = 430 * up, go = t - at('s3b', 3) - 1.6;
  return <AbsoluteFill style={{background: 'linear-gradient(#274b73, #7fa9c8 80%)'}}><svg width={1920} height={1080}><rect y={g} width={1920} height={290} fill="#4d5b68" /><rect x={700} y={g - 210 - H} width={900} height={H} fill="#e9dcc0" />{Array.from({length: 5}).map((_, r) => 430 * up > 80 * r + 70 && Array.from({length: 11}).map((_, c) => <rect key={r + '-' + c} x={730 + c * 78} y={g - 210 - 80 * r - 66} width={56} height={46} fill="#ffe9a6" />))}
    <rect x={700} y={g - 210} width={900} height={26} fill="#b59b6a" />{[710, 1000, 1290, 1575].map((x) => <rect key={x} x={x} y={g - 190} width={18} height={190} fill="#b59b6a" />)}<rect x={60} y={g - 4} width={1540} height={10} fill="#22303d" /><Tram x={lerp(-250, 1130, tr)} y={g} c="#b5623a" cars={2} s={0.86} />
    {go > 0 && Array.from({length: 9}).map((_, i) => { const u = (go * 0.28 + i / 9) % 1; return <Person key={i} x={1270 + 60 * u} y={lerp(g, g - 590, u)} s={0.75} c={i % 2 ? C.danger : '#1b4a6b'} w={t * 7 + i} />; })}</svg>
    <Tag x={1150} y={130} size={76} k={ease(t, at('s3b', 2) + 0.2)}>岩田屋　1936年開店</Tag><Tag x={360} y={560} size={54} color="#fff" k={ease(t, at('s3b', 1)) * (1 - ease(t, at('s3b', 4) - 0.2, 0.3))}>天神の駅</Tag><Tag x={360} y={430} size={54} color={C.air} k={ease(t, at('s3b', 4))}>九州初の<br />ターミナルデパート</Tag><Head no="2" k={1}>駅に百貨店</Head><Foot>建物はイメージ　出典：二宮（福岡大学）</Foot></AbsoluteFill>;
};
/* 4 戦後 */
const War: React.FC = () => {
  const t = useT(), a = at('s3c') - 0.4, s = lin(t, a, at('s3c', 4), 2.9, 3.5), P = proj({c: MC, s}), T = P(...TEN), n = ease(t, at('s3c', 5) - 0.1, 0.7), g = 800;
  return <><Hist c={MC} s={s} o={[1, 0, 0, 0]} dim={0.25} /><Tag x={T[0]} y={T[1]} size={56}>天神</Tag><Tag x={960} y={225} size={76} color={C.danger} k={ease(t, at('s3c', 2))}>1945年6月　空襲</Tag><Tag x={P(130.4075, 33.5935)[0]} y={P(130.4075, 33.5925)[1]} size={48} color="#0e1f2fee" fg="#fff" k={ease(t, at('s3c', 3))}>終戦のころの市街地</Tag><Foot>1945〜50年の空中写真：国土地理院</Foot>
    {n > 0 && <AbsoluteFill style={{opacity: n, background: 'linear-gradient(#3b7ba8, #cfe3ec 75%)'}}><svg width={1920} height={1080}><rect y={g} width={1920} height={290} fill="#a8967a" />{Array.from({length: 9}).map((_, i) => { const o = ease(t, at('s3c', 5) + i * 0.3, 0.5), x = 120 + i * 210; return <g key={i} opacity={o} transform={`translate(0,${(1 - o) * 50})`}><rect x={x - 96} y={g - 330} width={192} height={330} fill="#d9c09a" /><rect x={x - 96} y={g - 330} width={192} height={28} fill="#5d6b78" /><rect x={x - 60} y={g - 280} width={50} height={64} fill="#4c5a68" /><rect x={x + 14} y={g - 280} width={50} height={64} fill="#4c5a68" /><path d={`M${x - 104},${g - 180} h208 l14,54 h-236Z`} fill={[C.danger, C.tenjin, C.hakata][i % 3]} /><rect x={x - 80} y={g - 124} width={160} height={124} fill="#fff2cc" /></g>; })}
      {Array.from({length: 10}).map((_, i) => <Person key={i} x={(i * 207 + t * (i % 2 ? 60 : 45)) % 2000 - 40} y={g + 40 + (i % 3) * 14} s={1.2} c={i % 2 ? '#1b4a6b' : '#5a3a2a'} w={t * 6 + i} />)}</svg><Tag x={960} y={250} size={84}>新天町商店街　1946年</Tag></AbsoluteFill>}
    <Head no="3" k={ease(t, a + 0.3)}>変化 その2　早い立ち直り</Head>{n > 0.5 && <Foot>建物はイメージ　出典：二宮（福岡大学）</Foot>}</>;
};
const Fair: React.FC = () => {
  const t = useT(), k = ease(t, at('s3d', 1), 0.7), g = 790, stall = (x: number, c: string, d: string) => <g><path d={`M${x - 270},430 h540 l40,90 h-620Z`} fill={c} /><rect x={x - 260} y={520} width={16} height={270} fill="#8a6a4a" /><rect x={x + 244} y={520} width={16} height={270} fill="#8a6a4a" /><rect x={x - 280} y={650} width={560} height={140} fill={d} />{[-190, -80, 30, 140].map((q, i) => <g key={q}><rect x={x + q} y={596} width={76} height={54} rx={10} fill={['#c98a5a', '#dfe7ee', '#7fb069', '#ffd15c'][i]} /></g>)}</g>;
  return <AbsoluteFill style={{background: C.bg}}><svg width={1920} height={1080}><rect y={g} width={1920} height={290} fill="#22303d" /><g opacity={lerp(1, 0.45, k)}>{stall(500, '#6a5a4a', '#4a3c33')}</g><g opacity={lerp(0.15, 1, k)}>{stall(1420, C.tenjin, '#e9dcc0')}</g></svg>
    <Tag x={500} y={250} size={66} color="#a9b8c6" k={ease(t, at('s3d'))}>闇市</Tag><Tag x={500} y={375} size={54} color={C.danger} k={ease(t, at('s3d') + 0.7)}>法外な値段</Tag><Tag x={1420} y={250} size={66} k={k}>新天町</Tag><Tag x={1420} y={375} size={54} color="#fff" k={k}>公正な商売</Tag><Head no="3" k={1}>めざした商売</Head><Foot>図はイメージ　出典：二宮（福岡大学）</Foot></AbsoluteFill>;
};
/* 5 大型店 */
const Large: React.FC = () => {
  const t = useT(), c: LL = [130.4042, 33.5932], s = 2.95, P = proj({c, s}), m = smooth(t, at('s4a', 3), 1.9), A = P(...GOFUKU), Z = P(130.4007, 33.5890), u = smooth(t, at('s4a', 5) - 0.2, 1.2), U0 = P(130.3988, 33.5925), U1 = P(130.4003, 33.5893), X = lerp(A[0], Z[0], m), Y = lerp(A[1], Z[1], m) - 110 * Math.sin(m * Math.PI), T = P(130.3985, 33.5914);
  return <><Hist c={c} s={s} o={[0, 0, 1, 0]} dim={0.34} /><svg width={1920} height={1080} style={{position: 'absolute'}}><path d={`M${A.join(',')} Q${(A[0] + Z[0]) / 2},${(A[1] + Z[1]) / 2 - 220} ${Z.join(',')}`} pathLength={1} strokeDasharray={`${m} 2`} stroke={C.air} strokeWidth={12} fill="none" /><line x1={U0[0]} y1={U0[1]} x2={lerp(U0[0], U1[0], u)} y2={lerp(U0[1], U1[1], u)} stroke="#fff" strokeWidth={34} strokeLinecap="round" opacity={u > 0 ? 1 : 0} /><line x1={U0[0]} y1={U0[1]} x2={lerp(U0[0], U1[0], u)} y2={lerp(U0[1], U1[1], u)} stroke={C.hakata} strokeWidth={20} strokeLinecap="round" opacity={u > 0 ? 1 : 0} /></svg>
    <Tag x={A[0]} y={A[1] + 70} size={44} color="#a9b8c6" k={ease(t, at('s4a', 2))}>呉服町（博多の側）</Tag><Tag x={T[0] - 180} y={T[1]} size={64}>天神</Tag><Tag x={X + 210 * ease(m, 0.8, 0.2)} y={Y - 50 * ease(m, 0.8, 0.2)} size={58} color={C.air} k={ease(t, at('s4a', 2) + 0.4)}>大丸{m > 0.9 ? ' 1975年' : ''}</Tag><Tag x={Math.max(340, U0[0] - 250)} y={U0[1] - 90} size={54} color={C.hakata} k={ease(t, at('s4a', 5))}>天神地下街 1976年</Tag>
    <Head no="4" k={ease(t, at('s4a') - 0.1)}>変化 その3　大型店の集まり</Head><Foot>位置は目安　出典：二宮（福岡大学）、福岡市　写真：国土地理院（1974〜78年）</Foot></>;
};
const EV: [number, string, string][] = [[1910, '路面電車', C.air], [1924, '久留米への電車', C.air], [1936, '岩田屋', C.tenjin], [1946, '新天町', C.tenjin], [1976, '天神地下街', C.hakata]];
const Line: React.FC = () => {
  const t = useT(), X = (y: number) => 150 + ((y - 1905) / 122) * 1620, k = smooth(t, at('s4b') - 0.2, 2.6), h = ease(t, at('s4b', 2), 0.8), y0 = 560;
  return <AbsoluteFill style={{background: C.bg}}><svg width={1920} height={1080}><rect x={X(1975)} y={y0 - 20} width={(X(2027) - X(1975)) * h} height={40} fill={C.hakata} /><rect x={X(1905)} y={y0 - 7} width={1620 * k} height={14} rx={7} fill="#6b8aa5" />{EV.map(([y, , c], i) => <g key={y} opacity={ease(k, (y - 1905) / 122, 0.06)}><line x1={X(y)} x2={X(y)} y1={y0} y2={y0 + (i % 2 ? 130 : 55)} stroke={c} strokeWidth={6} /><circle cx={X(y)} cy={y0} r={18} fill={c} stroke="#fff" strokeWidth={5} /></g>)}</svg>
    {EV.map(([y, l, c], i) => <div key={y} style={{position: 'absolute', left: X(y), top: y0 + (i % 2 ? 130 : 55), transform: 'translateX(-50%)', textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 38, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: ease(k, (y - 1905) / 122, 0.06)}}><span style={{color: c}}>{y}年</span><br />{l}</div>)}
    <div style={{position: 'absolute', left: X(1999), top: 250, transform: 'translateX(-50%)', textAlign: 'center', color: '#fff', fontWeight: 800, opacity: h, whiteSpace: 'nowrap'}}><div style={{fontSize: 46}}>九州一の商業地区に</div><div style={{fontSize: 92, color: C.hakata, lineHeight: 1.2}}>昭和50年代以降</div><div style={{fontSize: 42, color: C.dim}}>1975年〜</div></div>
    <Tag x={520} y={330} size={60} color="#0e1f2f" fg={C.tenjin} k={ease(t, at('s4b', 3))}>意外と、最近のこと</Tag><Head no="4" k={1}>九州一になったのは</Head><Foot>出典：福岡市博物館、福岡市、二宮（福岡大学）</Foot></AbsoluteFill>;
};
/* まとめ: 積み重なる */
const End: React.FC = () => {
  const t = useT(), L: [string, string, number][] = [['乗り物', C.air, at('s5a')], ['商店街', C.tenjin, at('s5a', 1)], ['大型店', C.hakata, at('s5a', 2)]], top = ease(t, at('s5a', 4) - 0.3, 1);
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}><rect y={700} width={1920} height={390} fill="#173248" />{L.map(([l, c, a], i) => { const o = ease(t, a, 0.6); return <Box key={l} x={960} y={890 - i * 92 - (1 - o) * 130} w={330} d={330} h={78} c={c} o={o} />; })}
    {top > 0 && [[960, 470, 150], [830, 535, 120], [1090, 535, 170], [960, 600, 110]].map(([x, y, h], i) => <Box key={i} x={x} y={y + 20} w={70} d={70} h={h * ease(t, at('s5a', 4) - 0.3 + i * 0.15, 0.7)} c="#f5f1e8" fl={20} o={top} />)}</svg>
    {L.map(([l, c, a], i) => <Tag key={l} x={i % 2 ? 1530 : 390} y={800 - i * 105} size={64} color={c} k={ease(t, a)}>{l}</Tag>)}<Tag x={960} y={150} size={76} color="#0e1f2fee" fg="#fff" k={ease(t, at('s5a', 3))}>少しずつ積み重なった中心</Tag><Foot>図はイメージ</Foot>
    {t > CR - 0.1 && <CreditsCard at={CR} src="福岡市博物館／福岡市／二宮「商業集積による中心市街地の誕生」（福岡大学）" next="地下鉄3路線はどうつながっているのか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No37: React.FC = () => <Film no="no37" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), Hakata], [s('s2b'), Buke], [s('s3a'), Ride], [s('s3b'), Depart], [s('s3c'), War], [s('s3d'), Fair], [s('s4a'), Large], [s('s4b'), Line], [s('s5a'), End]]} />;
