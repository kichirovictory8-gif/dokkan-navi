import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BaseMap, C, Cam, Head, LL, Tag, ease, lerp, lin, mixCam, proj, smooth, sync, useT} from '../common';
import {Big, CreditsCard, Film, Foot, Person} from '../art';
import {AP, Dot, Metro, NA, R, Route, ST, along} from '../rail';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5b') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const HK = R.ext[R.ext.length - 1];
const SRC = '出典：福岡市交通局　地図：国土地理院';
const SV: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;

const Intro: React.FC = () => {
  const t = useT(), cam: Cam = mixCam({c: [130.372, 33.573], s: 0.55}, {c: [130.4108, 33.5903], s: 2.1}, smooth(t, 1.8, 2.8)), P = proj(cam), k = smooth(t, at('s1a', 1) + 0.6, 2.2), pop = ease(t, at('s1a', 4));
  return <AbsoluteFill><BaseMap cam={cam} dim={0.45} /><SV><Route P={P} pts={R.na0} c={NA} w={20} /><Route P={P} pts={R.ext} c={C.tenjin} b={k} w={26} /><Dot P={P} p={ST('天神南')} c={NA} r={18} /><Dot P={P} p={HK} c={NA} r={20} o={ease(k, 0.9, 0.1)} /></SV>
    <Tag x={P(...ST('天神南'))[0] - 20} y={P(...ST('天神南'))[1] + 85} size={56} k={ease(t, at('s1a', 2) - 0.4)}>天神南</Tag><Tag x={P(...HK)[0]} y={P(...HK)[1] + 90} size={56} color={C.hakata} k={ease(k, 0.85, 0.15)}>博多</Tag>
    <Tag x={960} y={200} size={76} color="#0e1f2fee" fg="#fff" k={ease(t, at('s1a', 1))}><span style={{color: NA}}>2023年3月</span>　七隈線が延伸</Tag><Tag x={960} y={330} size={100} color={C.tenjin} k={pop}>わずか 1.6km</Tag><Foot>延伸した部分は略図　{SRC}</Foot></AbsoluteFill>;
};
const Q: React.FC = () => { const t = useT(), cam: Cam = {c: [130.4108, 33.5903], s: 2.1}, P = proj(cam); return <AbsoluteFill><BaseMap cam={cam} dim={0.7} /><SV><g opacity={0.5}><Route P={P} pts={R.na0} c={NA} w={20} /><Route P={P} pts={R.ext} c={C.tenjin} w={26} /></g></SV><Big top={290} l1="短い延伸で、街の" l2={<><span style={{color: C.tenjin}}>何が変わった</span>？</>} k1={ease(t, at('s1b'))} k2={ease(t, at('s1b', 1) - 0.1)} size={150} /></AbsoluteFill>; };

/* 乗り換えの道のり: 横に流れるすごろく */
const Before: React.FC = () => {
  const t = useT(), g = 690, T = [at('s2a', 1), at('s2a', 3), at('s2a', 4), at('s2a', 5)], X = [250, 690, 1180, 1660], L = ['七隈線を降りる', '改札を出る', '地下街を歩く', '空港線に乗る'], i = T.filter((v) => t >= v - 0.3).length - 1, x = i < 0 ? 120 : lerp(i ? X[i - 1] : 120, X[i], smooth(t, T[i] - 0.3, 1.2));
  return <AbsoluteFill style={{background: '#2b3b4b'}}><SV><rect y={250} width={1920} height={g - 250} fill="#efe6d4" /><rect x={930} y={250} width={500} height={g - 250} fill="#fff2cc" />{[970, 1130, 1290].map((v, j) => <g key={v}><rect x={v} y={400} width={120} height={130} fill={[C.hakata, C.tenjin, '#f0a7a0'][j]} /><rect x={v} y={382} width={120} height={24} fill="#8a6a4a" /></g>)}
      {[620, 675, 730].map((v) => <g key={v}><rect x={v} y={g - 96} width={26} height={96} rx={5} fill="#8fa9c0" /><rect x={v + 26} y={g - 76} width={24} height={13} fill={C.danger} /></g>)}<rect y={g} width={1920} height={16} fill="#16222d" /><Metro x={290} y={g + 160} c={NA} cars={2} s={0.8} /><Metro x={1850} y={g + 160} c={AP} cars={2} s={0.8} /><Person x={x} y={g} s={2} c="#b5303a" w={t * 8} /></SV>
    {L.map((l, j) => <Tag key={l} x={X[j]} y={325} size={48} color={j === 0 ? NA : j === 3 ? AP : j === 1 ? C.danger : '#fff'} k={ease(t, T[j] - 0.2)}>{l}</Tag>)}<Head no="1" k={ease(t, at('s2a') - 0.1)}>延伸前：博多へ行くには</Head><Foot>断面はイメージ　出典：福岡市交通局</Foot></AbsoluteFill>;
};
const After: React.FC = () => {
  const t = useT(), cam: Cam = {c: [130.4108, 33.5896], s: 2.15}, P = proj(cam), k = smooth(t, at('s2b') + 0.1, 3.6), p = P(...along(R.ext, k)), e = ease(t, at('s2b', 2));
  return <AbsoluteFill><BaseMap cam={cam} dim={0.45} /><SV><Route P={P} pts={R.na0} c={NA} w={22} /><Route P={P} pts={R.ext} c={NA} w={22} /><Dot P={P} p={ST('天神南')} c={NA} r={18} /><Dot P={P} p={HK} c={NA} r={20} /><Dot P={P} p={along(R.ext, 0.55)} c={NA} r={20} o={e} /><circle cx={p[0]} cy={p[1]} r={26} fill={C.tenjin} stroke="#fff" strokeWidth={8} /></SV>
    <Tag x={P(...ST('天神南'))[0] - 20} y={P(...ST('天神南'))[1] + 85} size={54}>天神南</Tag><Tag x={P(...HK)[0]} y={P(...HK)[1] + 90} size={54} color={C.hakata}>博多</Tag><Tag x={P(...along(R.ext, 0.55))[0]} y={P(...along(R.ext, 0.55))[1] - 85} size={54} color="#fff" k={e}>櫛田神社前</Tag>
    <Tag x={960} y={200} size={84} color="#0e1f2fee" fg="#fff" k={ease(t, at('s2b', 1) - 0.2)}><span style={{color: C.tenjin}}>乗り換えなし</span>で博多へ</Tag><Head no="1" k={1}>延伸後</Head><Foot>延伸した部分と駅の位置は略図　{SRC}</Foot></AbsoluteFill>;
};
/* 利用者: 1人=1万人 */
const Y: [string, number, string, string, number][] = [['2022年度', 7.0, '約7万人', '#8fa9c0', at('s3a', 2)], ['2023年度', 12.6, '12万6千人', NA, at('s3b', 1)], ['2025年度', 15.6, '15万6千人', C.tenjin, at('s3b', 3)]];
const Count: React.FC = () => {
  const t = useT(), g = 745, r = ease(t, at('s3c', 1) - 0.2, 0.7), H = (v: number) => v * 29;
  return <AbsoluteFill style={{background: C.bg}}><SV><line x1={150} x2={1770} y1={g} y2={g} stroke="#8fa9c0" strokeWidth={5} />{Y.map(([y, v, , c, a], i) => { const x = 430 + i * 530, k = ease(t, a, 1); return <g key={y}><rect x={x - 130} y={g - H(v) * k} width={260} height={H(v) * k} fill={c} /><text x={x} y={g + 56} textAnchor="middle" fontSize={46} fontWeight={800} fill="#fff" fontFamily="NotoJP">{y}</text>{k > 0.9 && <Person x={x} y={g - H(v)} s={1.1} c="#fff" w={t * 5 + i} />}</g>; })}
      <line x1={170} x2={lerp(170, 1760, r)} y1={g - H(8.1)} y2={g - H(8.1)} stroke={C.danger} strokeWidth={6} strokeDasharray="20 12" opacity={r} /></SV>
    {Y.map(([y, v, l, c, a], i) => <Tag key={y} x={430 + i * 530} y={g - H(v) - 150} size={62} color={c} k={ease(t, a + 0.3)}>{l}</Tag>)}<Tag x={695} y={g - H(8.1) + 78} size={40} color={C.danger} k={r * (t > at('s3c') ? 1 : 0)}>2019年度<br />8万1千人</Tag>
    <Tag x={540} y={215} size={60} color={C.tenjin} k={ease(t, at('s3b', 4))}>2倍を超えた</Tag><Head no="2" k={ease(t, at('s3a') - 0.1)}>七隈線の1日の利用者</Head><Foot>1日平均の輸送人員　出典：福岡市交通局 決算資料</Foot></AbsoluteFill>;
};
/* 全線の推移と黒字 */
const A: [string, number][] = [['16', 43.9], ['17', 45.4], ['18', 47], ['19', 47.3], ['20', 30.4], ['21', 33.6], ['22', 39.9], ['23', 48.2], ['24', 52.4], ['25', 56.1]];
const Money: React.FC = () => {
  const t = useT(), k = smooth(t, at('s4a') - 0.1, 3.6), g = 740, X = (i: number) => 230 + i * 158, Yy = (v: number) => g - (v - 20) * 12.5, n = k * 9, pts = A.slice(0, Math.floor(n) + 1).map(([, v], i) => [X(i), Yy(v)]), b = ease(t, at('s4a', 3));
  if (n < 9) { const i = Math.floor(n); pts.push([lerp(X(i), X(i + 1), n - i), lerp(Yy(A[i][1]), Yy(A[i + 1][1]), n - i)]); }
  return <AbsoluteFill style={{background: C.bg}}><SV>{[30, 40, 50].map((v) => <g key={v}><line x1={180} x2={1760} y1={Yy(v)} y2={Yy(v)} stroke="#2e4a62" strokeWidth={3} /><text x={160} y={Yy(v) + 12} textAnchor="end" fontSize={34} fill={C.dim} fontFamily="NotoJP">{v}万</text></g>)}<path d={`M${X(0)},${g} L${pts.map((p) => p.join(',')).join('L')} V${g}Z`} fill={NA} opacity={0.25} /><path d={'M' + pts.map((p) => p.join(',')).join('L')} stroke={NA} strokeWidth={12} fill="none" strokeLinejoin="round" />{A.map(([y], i) => <text key={y} x={X(i)} y={g + 50} textAnchor="middle" fontSize={36} fontWeight={800} fill="#fff" fontFamily="NotoJP">{i ? y : '2016'}</text>)}{k > 0.98 && <circle cx={X(9)} cy={Yy(56.1)} r={20} fill={C.tenjin} stroke="#fff" strokeWidth={6} />}</SV>
    <Tag x={1500} y={210} size={56} color="#fff" k={ease(t, at('s4a', 2) - 0.2)}>全線 1日56万人</Tag><Tag x={760} y={250} size={80} color={C.tenjin} k={b}>黒字額が過去最高</Tag><Tag x={760} y={350} size={44} color="#0e1f2f" fg="#fff" k={b}>2025年度（全線）</Tag><Head no="3" k={ease(t, at('s4a') - 0.1)}>経営にも追い風</Head><Foot>グラフは全線の1日平均輸送人員（年度・万人）。目盛りは20万から　出典：福岡市交通局</Foot></AbsoluteFill>;
};
const Crowd: React.FC = () => {
  const t = useT(), b = t > at('s4b', 4) - 0.3, h = t < at('s4b', 2) - 0.2 ? 4 : 7;
  return <AbsoluteFill style={{background: '#22303d'}}><SV><rect y={210} width={1920} height={60} fill="#33485c" />{!b ? <><Metro x={1560} y={770} c={NA} cars={4} s={1.55} heads={h} /><rect y={770} width={1920} height={20} fill="#16222d" /></> : Array.from({length: 4}).map((_, i) => { const k = ease(t, at('s4b', 5) - 0.1 + i * 0.35, 0.8), y = 395 + i * 125; return <g key={i}><line x1={380} x2={1800} y1={y + 2} y2={y + 2} stroke="#5d6b78" strokeWidth={8} /><Metro x={lerp(-900, 1630, k)} y={y} c={NA} cars={4} s={0.72} heads={4} /></g>; })}</SV>
    {!b ? <><Tag x={960} y={360} size={84} color={C.danger} k={ease(t, at('s4b', 2))}>朝の混雑</Tag>{t > at('s4b', 3) - 0.3 && <Tag x={1500} y={360} size={56} color="#fff" k={ease(t, at('s4b', 3))}>ダイヤを見直し</Tag>}</> : <Tag x={960} y={215} size={74} color={C.tenjin} k={ease(t, at('s4b', 4) - 0.1)}>2027年度までに　＋4編成</Tag>}
    <Head no="3" k={1}>新しい課題</Head><Foot>車内の様子はイメージ　出典：福岡市地下鉄長期ビジョン（2025年2月）</Foot></AbsoluteFill>;
};
const Moving: React.FC = () => {
  const t = useT(), g = 740, k = ease(t, at('s5a', 2));
  return <AbsoluteFill style={{background: '#dfe7ee'}}><SV><rect width={1920} height={170} fill="#a9b8c6" />{Array.from({length: 13}).map((_, i) => <rect key={i} x={i * 160 - ((t * 30) % 160)} y={60} width={110} height={26} rx={8} fill="#fff" />)}<rect x={0} y={170} width={430} height={g - 170} fill="#c9e8d2" /><rect x={1490} y={170} width={430} height={g - 170} fill="#ffdcc2" /><rect y={g} width={1920} height={350} fill="#8fa0b0" />
      <rect x={430} y={g - 8} width={1060} height={34} rx={17} fill="#33414e" />{Array.from({length: 24}).map((_, i) => <rect key={i} x={440 + ((i * 44 + t * 120) % 1040)} y={g - 2} width={6} height={20} fill="#c4d0da" />)}<rect x={430} y={g - 128} width={1060} height={16} rx={8} fill="#16222d" /><rect x={440} y={g - 112} width={1040} height={104} fill="#9cc8e0" opacity={0.45} />
      {Array.from({length: 12}).map((_, i) => { const x = ((i * 178 + t * 200) % 2100) - 80; return <Person key={i} x={x} y={x > 430 && x < 1490 ? g - 8 : g} s={1.75} c={['#1b4a6b', '#b5303a', '#2f7d4f', '#5a3a6a'][i % 4]} w={x > 430 && x < 1490 ? 0 : t * 8 + i} />; })}</SV>
    <Tag x={215} y={300} size={60} color={NA} k={ease(t, at('s5a', 4) - 0.4)}>七隈線</Tag><Tag x={1705} y={300} size={60} color={AP} k={ease(t, at('s5a', 4))}>空港線</Tag><Tag x={960} y={320} size={74} color="#0e1f2fee" fg="#fff" k={k}>博多駅の <span style={{color: C.tenjin}}>動く歩道</span></Tag><Head no="4" k={ease(t, at('s5a') - 0.1)}>歩く人の流れ</Head><Foot><span style={{color: '#16222d'}}>通路はイメージ　出典：福岡市地下鉄長期ビジョン</span></Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), cam = mixCam({c: [130.4108, 33.5903], s: 1.8}, {c: [130.378, 33.5705], s: 0.58}, smooth(t, at('s5b') + 0.6, 3)), P = proj(cam), sw: LL = [130.345, 33.553], u = (t * 0.16) % 1, p = P(...along(R.na, u)), a = ease(t, at('s5b', 1)), b = ease(t, at('s5b', 2));
  return <AbsoluteFill><BaseMap cam={cam} dim={0.52} /><SV><ellipse cx={P(...sw)[0] + 60} cy={P(...sw)[1]} rx={330} ry={130} fill={NA} opacity={0.22 * b} /><Route P={P} pts={R.na0} c={NA} w={20} /><Route P={P} pts={R.ext} c={C.tenjin} w={24} /><Dot P={P} p={ST('天神南')} c={NA} r={17} /><Dot P={P} p={HK} c={NA} r={17} /><circle cx={p[0]} cy={p[1]} r={17} fill="#fff" /></SV>
    <Tag x={P(...ST('天神南'))[0] - 105} y={P(...ST('天神南'))[1] - 35} size={56} k={a}>天神</Tag><Tag x={P(...HK)[0] + 95} y={P(...HK)[1]} size={56} color={C.hakata} k={a}>博多</Tag><Tag x={P(...sw)[0] + 30} y={P(...sw)[1] - 105} size={56} color={NA} k={b}>市の南西部</Tag><Tag x={1300} y={700} size={66} color="#0e1f2fee" fg="#fff" k={ease(t, at('s5b', 4))}>大切なのは、<span style={{color: C.tenjin}}>つながる場所</span></Tag><Foot>範囲はおおよそ　{SRC}</Foot>
    {t > CR - 0.1 && <CreditsCard at={CR} src="福岡市交通局（令和7年度決算資料、長期ビジョン2025年、事業概要 令和5年度）" next="博多駅前の陥没は、なぜ7日で直せたのか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No48: React.FC = () => <Film no="no48" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), Before], [s('s2b'), After], [s('s3a'), Count], [s('s4a'), Money], [s('s4b'), Crowd], [s('s5a'), Moving], [s('s5b'), End]]} />;
