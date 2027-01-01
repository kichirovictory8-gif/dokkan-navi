import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, LL, Note, Plane, Tag, ease, lerp, lin, smooth, sync, useT} from '../common';
import {Big, Box, Bus, Car, CreditsCard, Film, Foot, Person, SKY, TiltMap, Tree, tiltView} from '../art';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);
const GROUND = '#3c6650';

/* 1 導入 */
const Intro: React.FC = () => {
  const t = useT(), k = ease(t, 0.2, 0.7), q = ease(t, at('s1a', 2));
  return <AbsoluteFill style={{background: '#26394b'}}>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 250 + i * 50, top: 130 + i * 30, width: 1320, height: 700, background: '#f5f1e8', opacity: k, transform: `rotate(${[-5, 3, -1.5][i]}deg)`, boxShadow: '0 12px 50px #0008', boxSizing: 'border-box', padding: '48px 64px', color: '#1b2a3a'}}>
      {i === 2 && <><div style={{fontSize: 40, fontWeight: 800, borderBottom: '5px solid #1b2a3a', paddingBottom: 12}}>まちづくり</div><div style={{fontSize: 150, fontWeight: 800, lineHeight: 1.25, marginTop: 20, whiteSpace: 'nowrap'}}><span style={{background: `linear-gradient(transparent 62%, ${C.tenjin} 62%)`, backgroundSize: `${ease(t, at('s1a', 1), 0.8) * 100}% 100%`, backgroundRepeat: 'no-repeat'}}>容積率の緩和</span></div>
        {Array.from({length: 10}).map((_, j) => <div key={j} style={{position: 'absolute', left: 64 + (j % 2) * 610, top: 400 + Math.floor(j / 2) * 46, width: 560 - ((j * 37) % 120), height: 18, background: '#c9c2b2'}} />)}</>}</div>)}
    <Tag x={1000} y={600} size={100} color={C.air} k={q}>何の数字？</Tag></AbsoluteFill>;
};
const Q: React.FC = () => {
  const t = useT(), a = at('s1b'), g = smooth(t, a + 0.2, 2.8), pc = Math.round(lerp(800, 1200, g) / 10) * 10;
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}><rect y={640} width={1920} height={460} fill="#173248" />
    {[[300, 760, 180], [560, 860, 240], [1620, 760, 220], [1330, 880, 170]].map(([x, y, h], i) => <Box key={i} x={x} y={y} w={110} d={110} h={h} c="#4a6a86" fl={22} />)}<Box x={950} y={880} w={150} d={150} h={lerp(260, 390, g)} c={C.tenjin} fl={26} /></svg>
    <Big top={60} l1="容積率をゆるめると" l2={<><span style={{color: C.tenjin}}>街</span>はどう変わる？</>} k1={ease(t, a)} k2={ease(t, at('s1b', 1))} size={110} /><Tag x={1290} y={560} size={90} k={ease(t, a + 0.1)}>{pc}%</Tag></AbsoluteFill>;
};

/* 2 容積率とは: 床を積む → 半分に切って積み直す */
const GX = 1260, GY = 900, S = 250, ST = 31;
const Formula: React.FC = () => {
  const t = useT(), lot = ease(t, at('s2a', 1)), fl = smooth(t, at('s2a', 2) - 0.1, 1.2);
  return <AbsoluteFill style={{background: C.bg}}><svg width={1920} height={1080}><Box x={GX + 40} y={820} w={S} d={S} h={16} c={GROUND} o={0.3 + 0.7 * lot} line={C.hakata} />
    {[0, 1, 2].map((i) => <Box key={i} x={GX + 40} y={lerp(800, 690 - i * 120, fl)} w={S * 0.86} d={S * 0.86} h={22} c={C.tenjin} o={ease(fl * 3, i, 1)} />)}</svg>
    <div style={{position: 'absolute', left: 120, top: 270, width: 760, color: '#fff', fontWeight: 800, textAlign: 'center'}}><div style={{fontSize: 92, color: C.tenjin, opacity: ease(t, at('s2a', 2))}}>床の合計</div><div style={{height: 12, background: '#fff', margin: '22px 60px', borderRadius: 6}} /><div style={{fontSize: 92, color: C.hakata, opacity: lot}}>敷地の広さ</div></div>
    <div style={{position: 'absolute', left: 120, top: 180, width: 760, textAlign: 'center', fontSize: 60, color: '#fff', fontWeight: 800}}>容積率 ＝</div>
    <Head no="1" k={ease(t, at('s2a') - 0.1)}>容積率とは</Head></AbsoluteFill>;
};
const Stack: React.FC = () => {
  const t = useT(), n = 1 + 7 * smooth(t, at('s2b', 2), 1.5), one = ease(t, at('s2b')), cut = smooth(t, at('s2c', 1), 1.1), lift = smooth(t, at('s2c', 2), 1.6), plaza = ease(t, at('s2c', 4)), half = t > at('s2c', 1) - 0.05;
  const H = S / 2, ax = GX, tot = t < at('s2b', 2) ? 100 : Math.min(8, Math.floor(n + 0.01)) * 100;
  /* 奥の半分(左奥)はそのまま。手前右の半分を切り離し、上へ積む */
  const bx = ax - H * 0.87, by = GY - H * 0.5;      // 残す半分の手前の角
  const mvx = lerp(0, -H * 0.87, lift) + 70 * cut * (1 - lift), mvy = lerp(0, -H * 0.5, lift) + 40 * cut * (1 - lift) - lift * 8 * ST - Math.sin(lift * Math.PI) * 60;
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}>
    <Box x={ax} y={GY + 14} w={S} d={S} h={14} c={GROUND} line={C.hakata} />
    {plaza > 0 && <g opacity={plaza}>{[[-10, -40], [80, -92], [150, -130]].map(([x, y], i) => <g key={i}><Tree x={ax + x} y={GY + y + 12} s={0.6} /><Person x={ax + x + 38} y={GY + y - 4} s={0.6} w={t * 5 + i} /></g>)}</g>}
    {!half ? Array.from({length: 8}).map((_, i) => { const o = ease(n, i, 1) * (i ? 1 : one); return o > 0 && <Box key={i} x={ax} y={GY - i * ST - (1 - o) * 60} w={S} d={S} h={ST * 0.68} c={C.tenjin} o={o} />; })
      : <>{Array.from({length: 8}).map((_, i) => <Box key={i} x={bx} y={by - i * ST} w={H} d={S} h={ST * 0.68} c={C.tenjin} />)}{Array.from({length: 8}).map((_, i) => <Box key={'b' + i} x={ax + mvx} y={GY - i * ST + mvy} w={H} d={S} h={ST * 0.68} c={lift > 0.98 ? C.tenjin : '#ffe29a'} />)}</>}
  </svg>
    <div style={{position: 'absolute', left: 110, top: 260, color: '#fff', fontWeight: 800}}><div style={{fontSize: 54}}>容積率</div><div style={{fontSize: 230, lineHeight: 1.1, color: C.tenjin, opacity: ease(t, at('s2b', 1)), whiteSpace: 'nowrap'}}>{tot}<span style={{fontSize: 120}}>%</span></div>
      <div style={{fontSize: 56, lineHeight: 1.4, marginTop: 10}}>{t < at('s2b', 2) ? '敷地いっぱいの床 × 1枚' : t < at('s2c', 1) ? '敷地いっぱいの床 × 8枚' : t < at('s2c', 2) ? '敷地の半分に建てると…' : '敷地の半分の床 × 16枚'}</div></div>
    <Tag x={1680} y={800} size={56} color={C.field} k={plaza}>広場</Tag><Tag x={1480} y={170} size={52} color="#fff" k={ease(t, at('s2c', 2) + 1.3)}>16階でも、床の合計は同じ</Tag>
    <Head no="1" k={1}>床を積んでみると</Head></AbsoluteFill>;
};
const Load: React.FC = () => {
  const t = useT(), up = smooth(t, at('s2d', 2) - 0.1, 1.6), n = Math.round(lerp(4, 13, up)), L = 2200;
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}><rect y={600} width={1920} height={500} fill="#31475a" /><Box x={560} y={650} w={150} d={150} h={lerp(150, 290, up)} c={C.tenjin} fl={27} /><Box x={1420} y={650} w={150} d={150} h={lerp(130, 250, up)} c="#9fc0d8" fl={27} />
    {Array.from({length: n}).map((_, i) => <Person key={i} x={(i * 173 + t * 60) % 1990 - 30} y={706 + (i % 2) * 14} s={0.85} w={t * 6 + i} />)}
    <rect y={726} width={1920} height={140} fill="#16222d" /><line x1={0} x2={1920} y1={796} y2={796} stroke="#fff" strokeWidth={5} strokeDasharray="50 40" opacity={0.6} />
    {Array.from({length: n}).map((_, i) => { const sp = lerp(190, 60, up); return <g key={i}><Car x={(i * (L / n) + t * sp) % L - 130} y={786} c={['#dfe7ee', '#ff8b3d', '#45d0c3'][i % 3]} /><Car x={L - 130 - ((i * (L / n) + 70 + t * sp) % L)} y={852} c={['#ffd15c', '#dfe7ee', '#ff6b6b'][i % 3]} flip /></g>; })}</svg>
    <Tag x={1270} y={95} size={56} color="#0e1f2fee" fg="#fff" k={ease(t, at('s2d', 1))}>建物と、道路などのバランスを守る</Tag><Head no="1" k={1}>なぜ上限がある？</Head><Foot>図はイメージ　出典：国土交通省</Foot></AbsoluteFill>;
};

/* 3 福岡市の上乗せ */
const ITEMS: [string, number, string][] = [['交通環境', 100, C.air], ['地震などへの強さ', 50, C.danger], ['賑わい・憩いの場', 50, C.field], ['環境への負荷を減らす', 50, '#8fd3ff'], ['国際競争力・感染症対応', 50, '#c6a5ff'], ['街区でのまちづくり', 100, C.hakata]];
const Add: React.FC = () => {
  const t = useT(), T = [at('s3b'), at('s3b', 1), at('s3b', 2), at('s3b', 3), at('s3b', 3) + 0.3, at('s3b', 3) + 0.6], g = 800, q = ease(t, T[1]), up = ease(t, at('s3a', 2), 1);
  return <AbsoluteFill style={{background: 'linear-gradient(#3b7ba8, #9cc8e0 70%)'}}><svg width={1920} height={1080}><rect y={700} width={1060} height={400} fill="#5b6f80" /><Box x={480} y={g - 40} w={210} d={230} h={290 + 90 * up} c={C.tenjin} fl={32} />
    {up > 0 && <Box x={480} y={g - 40 - 290} w={210} d={230} h={90 * up} c={C.air} fl={32} />}
    <g opacity={q} stroke={C.danger} strokeWidth={13} strokeLinecap="round" fill="none"><path d="M480,760 L662,425 M662,655 L480,530 M480,760 L315,455 M310,660 L480,530" /></g>
    {[[200, 830], [720, 790], [820, 835]].map(([x, y], i) => <g key={x} opacity={ease(t, T[2] + i * 0.2)}><Tree x={x} y={y} s={1.1} /></g>)}<rect y={850} width={1060} height={250} fill="#22303d" /><path d="M250,850 h430 l-40,44 h-350Z" fill={C.air} opacity={0.55 * ease(t, T[0])} /><Bus x={lin(t, T[0] - 0.2, T[0] + 1.3, -200, 470)} y={898} s={1.05} /></svg>
    <div style={{position: 'absolute', right: 0, top: 0, width: 860, height: 1080, background: '#0e1f2ff2'}} />
    <div style={{position: 'absolute', left: 1110, top: 60, width: 770, color: '#fff', fontWeight: 800}}><div style={{fontSize: 48, opacity: ease(t, at('s3a', 2))}}>取り組みごとの上乗せ</div>
      {ITEMS.map(([l, m, c], i) => { const k = ease(t, T[i]); return <div key={l} style={{opacity: 0.16 + 0.84 * k, marginTop: 17}}><div style={{display: 'flex', justifyContent: 'space-between', fontSize: 40, lineHeight: 1.25}}><span>{l}</span><span style={{color: c}}>最大{m}%</span></div><div style={{height: 30, borderRadius: 6, background: '#27425b', marginTop: 5}}><div style={{height: 30, borderRadius: 6, width: `${m * k}%`, background: c}} /></div></div>; })}</div>
    <Head no="2" k={ease(t, at('s3a') - 0.1)}>街への工夫で、上乗せ</Head><div style={{position: 'absolute', left: 1110, bottom: 158, fontSize: 24, color: '#d5dfe8'}}>主な項目の上限（2026年5月改定版）。図はイメージ　出典：福岡市</div></AbsoluteFill>;
};
const PARTS: [string, number, string][] = [['まちづくりの取り組み', 220, C.air], ['広場など（公開空地）', 160, C.field], ['敷地の外の整備', 10, '#8fd3ff'], ['エスカレーターなど', 10, '#c6a5ff']];
const Trial: React.FC = () => {
  const t = useT(), k = smooth(t, at('s3c', 2) - 0.2, 1.4), g = 820, sc = 0.47, ar = smooth(t, at('s3c', 4), 1.4); let y = g - 800 * sc;
  const label = [0, 0, 26, -14];
  return <AbsoluteFill style={{background: C.bg}}><svg width={1920} height={1080}><rect x={150} y={g - 800 * sc * ease(t, at('s3c', 1), 0.8)} width={300} height={800 * sc * ease(t, at('s3c', 1), 0.8)} fill="#6b8aa5" /><rect x={620} y={g - 800 * sc} width={300} height={800 * sc} fill="#6b8aa5" opacity={ease(t, at('s3c', 1))} />
    {PARTS.map(([l, v, c]) => { const h = v * sc * k; y -= h; return <rect key={l} x={620} y={y} width={300} height={Math.max(0, h - 1.5)} fill={c} />; })}<path d="M480,560 h100 m-32,-28 l32,28 l-32,28" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={k} /><rect x={110} y={g} width={850} height={6} fill="#fff" /></svg>
    {[[300, 800, ease(t, at('s3c', 1))], [770, 1200, k]].map(([x, v, o]) => <div key={x} style={{position: 'absolute', left: x, top: g - v * sc - 92, transform: 'translateX(-50%)', color: '#fff', fontWeight: 800, fontSize: 76, lineHeight: 1, opacity: o, whiteSpace: 'nowrap'}}>{v}%</div>)}
    <div style={{position: 'absolute', left: 980, top: 210, color: '#fff', fontWeight: 800, opacity: k}}>{PARTS.slice().reverse().map(([l, v, c], i) => <div key={l} style={{fontSize: 38, lineHeight: 1.5, whiteSpace: 'nowrap'}}><span style={{display: 'inline-block', width: 30, height: 30, background: c, borderRadius: 5, marginRight: 16, transform: `translateY(${label[0]}px)`}} />{l}　<span style={{color: c}}>約{v}%</span>{i < 0 && ''}</div>)}</div>
    <div style={{position: 'absolute', left: 980, top: 500, width: 840, background: C.panel, borderRadius: 20, padding: '24px 36px 30px', boxSizing: 'border-box', color: '#fff', fontWeight: 800, opacity: ease(t, at('s3c', 3))}}><div style={{fontSize: 40, color: C.dim}}>敷地 2,000㎡なら、床の合計は</div><div style={{fontSize: 76, lineHeight: 1.3, whiteSpace: 'nowrap'}}>16,000 → <span style={{color: C.tenjin}}>{(16000 + Math.round(80 * ar) * 100).toLocaleString()}</span>㎡</div><div style={{fontSize: 52, color: C.tenjin, opacity: ar}}>＋8,000㎡</div></div>
    <Head no="2" k={1}>市の試算例では</Head><Foot>市が示した計算例。実際の数値は、取り組みと審査で変わる　出典：福岡市</Foot></AbsoluteFill>;
};
const Sep: React.FC = () => {
  const t = useT(), g = 840, ln = 330, k = smooth(t, at('s3d', 1), 1.3), no = ease(t, at('s3d', 2) + 0.4), two = ease(t, at('s3d', 3));
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}><rect width={1920} height={ln} fill={C.danger} opacity={0.24} /><line x1={0} x2={1920} y1={ln} y2={ln} stroke={C.danger} strokeWidth={12} strokeDasharray="34 18" /><rect y={680} width={1920} height={420} fill="#173248" />
    <Plane x={lin(t, at('s3d') - 0.5, at('s5a') , 200, 1900)} y={170} s={0.95} />{Array.from({length: 11}).map((_, i) => { const o = ease(k * 11, i, 1); return <Box key={i} x={960} y={g - i * 25} w={lerp(190, 215, two)} d={lerp(190, 215, two)} h={17} c={i > 7 ? C.air : C.tenjin} o={i < 8 ? 1 : o} />; })}</svg>
    <Tag x={1480} y={ln - 62} size={58} color={C.danger} k={no}>高さの制限は、そのまま</Tag><Tag x={420} y={500} size={62} color={C.danger} k={two}>高さ<div style={{fontSize: 38}}>航空法</div></Tag><Tag x={1500} y={500} size={62} k={two}>床の合計<div style={{fontSize: 38}}>容積率</div></Tag>
    <Head no="2" k={1}>高さと床は、別のルール</Head><Foot>図はイメージ　出典：福岡市「都心部機能更新誘導方策」</Foot></AbsoluteFill>;
};

/* 4 博多駅の例 */
const KITTE: LL = [130.4191, 33.5889], JRJP: LL = [130.4189, 33.5883];
const Ex: React.FC = () => {
  const t = useT(), a = at('s4a') - 0.4, v = tiltView({c: [130.4203, 33.5893], s: lin(t, a, a + 4, 2.3, 3.1)}, 46, 640, 600, 1), A = ease(t, at('s4a', 2)), B = ease(t, at('s4a', 4));
  const pin = (p: LL, c: string, k: number, h: number) => { const q = v.G(p), u = v.G(p, h); return <g opacity={k}><line x1={q[0]} y1={q[1]} x2={u[0]} y2={u[1]} stroke={c} strokeWidth={8} /><circle cx={q[0]} cy={q[1]} r={14} fill={c} stroke="#fff" strokeWidth={4} /></g>; };
  const k1 = v.G(KITTE, 250), k2 = v.G(JRJP, 120), st = v.G([130.4210, 33.5902]);
  const bar = (y: number, l: string, n: number, c: string, k: number, k2: number) => <div style={{position: 'absolute', left: 1180, top: y, width: 680, color: '#fff', fontWeight: 800, opacity: k}}><div style={{fontSize: 52}}>{l}</div><div style={{position: 'relative', height: 70, marginTop: 8}}><div style={{position: 'absolute', height: 70, width: 800 * 0.42, background: '#6b8aa5', borderRadius: '8px 0 0 8px', fontSize: 40, lineHeight: '64px', paddingLeft: 20, boxSizing: 'border-box'}}>800%</div><div style={{position: 'absolute', left: 800 * 0.42, height: 70, width: (n - 800) * 0.42 * k2, background: c}} /></div><div style={{fontSize: 92, lineHeight: 1.2, color: c, opacity: k2}}>{n.toLocaleString()}<span style={{fontSize: 56}}>%</span></div></div>;
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.3} /><svg width={1920} height={1080} style={{position: 'absolute'}}>{pin(KITTE, C.tenjin, A, 250)}{pin(JRJP, C.hakata, B, 120)}</svg>
    <Tag x={st[0] + 40} y={st[1]} size={50} color="#fff" k={ease(t, at('s4a'))}>博多駅</Tag><Tag x={k1[0]} y={k1[1]} size={46} k={A}>KITTE博多</Tag><Tag x={k2[0] - 110} y={k2[1]} size={46} color={C.hakata} k={B}>JRJP博多ビル</Tag>
    <div style={{position: 'absolute', right: 0, top: 0, width: 800, height: 1080, background: '#0e1f2ff2'}} />{bar(170, 'KITTE博多', 1100, C.tenjin, A, ease(t, at('s4a', 3) + 0.6, 0.9))}{bar(500, 'JRJP博多ビル', 1140, C.hakata, B, ease(t, at('s4a', 5), 0.9))}
    <Head no="3" k={ease(t, a + 0.3)}>博多駅のすぐ横にも</Head><Foot>2016年4月にできたビル。位置は目安　出典：福岡市（2019年）　写真：国土地理院</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), g = 860, a = ease(t, at('s5a', 1)), b = ease(t, at('s5a', 2)), c = ease(t, at('s5a', 3));
  return <AbsoluteFill style={{background: 'linear-gradient(#3b7ba8, #9cc8e0 70%)'}}><svg width={1920} height={1080}><rect y={680} width={1920} height={420} fill="#4d6474" /><Box x={960} y={g + 20} w={420} d={420} h={18} c="#d9cdb2" />
    <Box x={790} y={g - 130} w={190} d={250} h={380} c={C.tenjin} fl={30} /><Box x={790} y={g - 510} w={190} d={250} h={90 * a} c={C.air} fl={30} o={a} />
    <g opacity={b}>{[[700, 780], [880, 840], [1060, 790], [1200, 730]].map(([x, y], i) => <Tree key={i} x={x} y={y} s={0.95} />)}{[0, 1, 2, 3].map((i) => <Person key={i} x={760 + i * 130 + Math.sin(t * 0.8 + i) * 30} y={830 - (i % 2) * 40} s={0.9} w={t * 5 + i} />)}</g></svg>
    <Tag x={480} y={330} size={66} color={C.air} k={a}>床を増やす</Tag><Tag x={1450} y={640} size={66} color={C.field} k={b}>街に役立つ場所</Tag><Tag x={1330} y={130} size={62} color="#0e1f2fee" fg="#fff" k={c}>ビルの足もとに「約束」がある</Tag><Note>図はイメージ</Note>
    {t > CR - 0.1 && <CreditsCard at={CR} src="福岡市（都心部機能更新誘導方策／博多コネクティッド）／国土交通省" next="博多コネクティッドは天神と何が違うか" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;

export const No36: React.FC = () => <Film no="no36" timing={timing} end={DURATION} scenes={[[0, Intro], [s('s1b'), Q], [s('s2a'), Formula], [s('s2b'), Stack], [s('s2d'), Load], [s('s3a'), Add], [s('s3c'), Trial], [s('s3d'), Sep], [s('s4a'), Ex], [s('s5a'), End]]} />;
