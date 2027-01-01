import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Head, Note, PT, Plane, Tag, Tower, ease, lerp, lin, smooth, sync, useT} from '../common';
import {Big, Box, CreditsCard, Film, Foot, Person, SKY, TiltMap, Tree, tiltView} from '../art';
import timing from './timing.json';
const {at, endOf} = sync(timing);
const CR = endOf('s5a') + 0.5;
export const DURATION = Math.ceil(CR + 4.5);

/* 1 街が建て替わる */
const LOTS = Array.from({length: 20}, (_, i) => ({i, c: i % 5, r: Math.floor(i / 5)})).sort((a, b) => a.c + a.r - b.c - b.r);
const City: React.FC = () => {
  const t = useT(), pan = lin(t, 0, 9, 0, -40);
  return <AbsoluteFill style={{background: SKY}}>
    <svg width={1920} height={1080}><g transform={`translate(${180 + pan},215) scale(0.8)`}>
      <Box x={980} y={1030} w={1130} d={930} h={26} c="#3a5468" />
      {LOTS.map(({i, c, r}) => { const x = 980 + (r - 0) * 196 - c * 192 + 5, y = 975 - r * 113 - c * 110, t0 = 1.5 + ((i * 7) % 20) * 0.27, neu = i % 3 !== 1;
        const dn = smooth(t, t0, 0.6), up = smooth(t, t0 + 0.55, 0.9), h0 = 90 + ((i * 37) % 60), h1 = 180 + ((i * 53) % 150), h = neu ? (up > 0 ? h1 * up : h0 * (1 - dn)) : h0;
        return h > 2 && <Box key={i} x={x} y={y} w={140} d={138} h={h} c={neu && up > 0 ? C.tenjin : '#8fa3b5'} fl={neu && up > 0 ? 20 : 17} />; })}
    </g></svg>
    <Tag x={960} y={125} size={104} k={ease(t, at('s1a', 3))}>天神ビッグバン</Tag>
    <Foot>図はイメージです</Foot>
  </AbsoluteFill>;
};
const Q: React.FC = () => {
  const t = useT(), a = at('s1b'), v = tiltView({c: PT.tenjin, s: lin(t, a - 0.5, a + 5, 1.75, 2.05)}, 50, 960, 690), g = ease(t, a, 1.2);
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.4} />
    <svg width={1920} height={1080} style={{position: 'absolute'}}><path d={v.ring(PT.tenjin, 500 * g)} fill={C.tenjin} fillOpacity={0.22} stroke={C.tenjin} strokeWidth={9} /></svg>
    <Tag x={v.G(PT.tenjin)[0]} y={v.G(PT.tenjin)[1]} size={50}>天神</Tag>
    <Big top={70} l1="天神ビッグバンは" l2={<><span style={{color: C.tenjin}}>何を変える</span>政策？</>} k1={ease(t, a)} k2={ease(t, at('s1b', 1))} />
    <Foot>円は対象の範囲：天神交差点から半径約500m　写真：国土地理院</Foot></AbsoluteFill>;
};

/* 2 主役と壁 */
const Who: React.FC = () => {
  const t = useT(), no = ease(t, at('s2a', 1) + 1.6), own = ease(t, at('s2a', 2)), dimL = lerp(1, 0.4, own);
  return <AbsoluteFill style={{background: C.bg}}><svg width={1920} height={1080}>
    <g opacity={dimL}><path d="M250,470 L480,350 L710,470Z" fill="#8fa9c0" /><rect x={270} y={480} width={420} height={270} fill="#8fa9c0" />{[310, 400, 490, 580].map((x) => <rect key={x} x={x} y={500} width={48} height={230} fill="#27425b" />)}<rect x={230} y={750} width={500} height={34} fill="#6b8aa5" /></g>
    {no > 0 && <path d="M270,330 L690,790 M690,330 L270,790" stroke={C.danger} strokeWidth={28} strokeLinecap="round" opacity={no * dimL} />}
    {[[1130, 240], [1380, 340], [1630, 280]].map(([x, h], i) => <g key={x}><Box x={x} y={800} w={110} d={110} h={h * ease(t, at('s2a', 2) + i * 0.25, 0.8)} c={C.tenjin} fl={24} o={own} /><Person x={x - 128} y={845} s={1.25} w={t * 4 + i} c={own > 0.5 ? '#fff' : '#fff0'} /></g>)}
  </svg>
    <Tag x={480} y={250} size={56} color="#8fa9c0" k={ease(t, at('s2a', 1)) * dimL}>市がビルを建てる？</Tag><Tag x={1380} y={250} size={60} k={own}>主役は、民間の持ち主</Tag><Head no="1" k={ease(t, at('s2a'))}>だれが建てる？</Head></AbsoluteFill>;
};
const Slabs: React.FC<{x: number; y: number; n: number; c: string; w?: number; d?: number; st?: number; o?: (i: number) => number}> = ({x, y, n, c, w = 190, d = 190, st = 44, o = () => 1}) => <>{Array.from({length: n}).map((_, i) => <Box key={i} x={x} y={y - i * st} w={w} d={d} h={st * 0.62} c={c} o={o(i)} />)}</>;
const Walls: React.FC = () => {
  const t = useT(), h = smooth(t, at('s2b', 2), 1.6), hit = ease(t, at('s2b', 3)), two = t > at('s2c') - 0.3, nw = smooth(t, at('s2c', 2), 1.2), lost = ease(t, at('s2c', 3));
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}>
    {!two ? <g><rect width={1920} height={400} fill={C.danger} opacity={0.22 * hit} /><line x1={0} x2={1920} y1={400} y2={400} stroke={C.danger} strokeWidth={12} strokeDasharray="34 18" opacity={Math.max(hit, 0.35)} />
      {[[200, 250], [420, 330], [1480, 300], [1720, 240]].map(([x, v]) => <Tower key={x} x={x} y={860} w={160} h={v} fill="#4a6a86" />)}<Tower x={960} y={860} w={260} h={lerp(200, 458, h) + (hit > 0 && hit < 1 ? 8 * Math.sin(t * 40) : 0)} fill={C.tenjin} />
      <rect x={830} y={170} width={260} height={230} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" opacity={hit * 0.6} /><rect y={858} width={1920} height={230} fill="#173248" /><Plane x={lin(t, at('s2b'), at('s2c'), 1700, 250)} y={250} s={0.9} flip /></g>
    : <g><rect y={700} width={1920} height={400} fill="#173248" /><Slabs x={520} y={890} n={10} c="#9fb2c3" />
      <path d="M850,600 H1030 m-44,-38 l44,38 l-44,38" stroke="#fff" strokeWidth={15} fill="none" strokeLinecap="round" opacity={nw} />
      <Slabs x={1380} y={890} n={8} c={C.tenjin} o={(i) => ease(nw * 9, i, 1)} />{lost > 0 && [8, 9].map((i) => <Box key={i} x={1380} y={890 - i * 44} w={190} d={190} h={27} c="#ff6b6b" o={0.35 * lost} line="#ffb3b3" />)}</g>}
  </svg>
    {!two ? <><Tag x={960} y={290} size={66} color={C.danger} k={hit}>これ以上は高くできない</Tag><Note>空港の近くは、航空法で建物の高さが制限される　出典：福岡市</Note></>
      : <><Tag x={520} y={205} size={50} color="#9fb2c3" k={ease(t, at('s2c', 1))}>昔のルールで建てたビル</Tag><Tag x={1380} y={205} size={50} k={nw}>今の決まりで建て直すと…</Tag><Tag x={1710} y={500} size={60} color={C.danger} k={lost}>床が減る</Tag><Foot>1973年の制度改正より前に建ったビルの一部。階数はイメージ　出典：福岡市</Foot></>}
    <Head no="1" k={1}>{two ? '壁 その2　床が減る' : '壁 その1　高さの制限'}</Head></AbsoluteFill>;
};
const Quake: React.FC = () => {
  const t = useT(), q = ease(t, at('s2d', 2)) * (1 - ease(t, at('s2d', 3) + 0.6, 1)), sh = (i: number) => Math.sin(t * 34 + i * 1.7) * 11 * q, hi = ease(t, at('s2d', 3));
  return <AbsoluteFill style={{background: 'linear-gradient(#2a3346, #4b5b73 75%)'}}><svg width={1920} height={1080}>
    {[[240, 300], [480, 410], [720, 340], [960, 450], [1200, 320], [1440, 420], [1680, 300]].map(([x, h], i) => <g key={x} transform={`translate(${sh(i)},0) skewX(${sh(i) * 0.12})`} style={{transformOrigin: `${x}px 800px`}}><Tower x={x} y={800} w={180} h={h} fill={i % 2 ? (hi ? C.danger : '#8fa3b5') : '#6f8499'} floor={28} /></g>)}
    <rect y={798} width={1920} height={290} fill="#1b2a3a" />
    {[0, 1, 2].map((i) => <path key={i} d={'M0,' + (850 + i * 24) + Array.from({length: 97}, (_, j) => ` L${j * 20},${850 + i * 24 + Math.sin(j * 0.9 + t * 20) * 15 * q * (1 - i * 0.25)}`).join('')} fill="none" stroke={C.danger} strokeWidth={6} opacity={(0.7 - i * 0.18) * ease(t, at('s2d', 2))} />)}
  </svg><Tag x={960} y={220} size={76} color={C.danger} k={ease(t, at('s2d', 2))}>警固断層による地震のリスク</Tag><Head no="1" k={1}>それでも、急ぐ理由</Head><Foot>図はイメージ　出典：福岡市</Foot></AbsoluteFill>;
};

/* 3 ルールを変える */
const Rule: React.FC = () => {
  const t = useT(), a = smooth(t, at('s3a', 2) + 0.3, 1.6), b = smooth(t, at('s3a', 4), 1.4), g = 850, lim = lerp(470, 250, a), n = Math.round(lerp(8, 12, b));
  const Sl: React.FC<{y: number; k: number; l: string; s: string; c: string; on: number}> = ({y, k, l, s, c, on}) => <div style={{position: 'absolute', left: 110, top: y, width: 760, height: 250, background: '#0e1f2fee', border: `6px solid ${on ? c : '#48627a'}`, borderRadius: 22, boxSizing: 'border-box', padding: '22px 40px', color: '#fff', fontWeight: 800}}>
    <div style={{fontSize: 58, lineHeight: 1.1, color: on ? c : '#fff'}}>{l}</div><div style={{fontSize: 36, color: C.dim, marginTop: 8}}>{s}</div>
    <div style={{position: 'absolute', left: 44, right: 44, bottom: 46, height: 16, borderRadius: 8, background: '#3a5468'}}><div style={{width: `${lerp(18, 80, k)}%`, height: 16, borderRadius: 8, background: c}} /><div style={{position: 'absolute', left: `${lerp(18, 80, k)}%`, top: -20, width: 56, height: 56, marginLeft: -28, borderRadius: 28, background: '#fff', boxShadow: '0 4px 14px #0008'}} /></div></div>;
  return <AbsoluteFill style={{background: SKY}}><svg width={1920} height={1080}>
    <rect x={980} width={940} height={lim} fill={C.danger} opacity={0.2} /><line x1={980} x2={1920} y1={lim} y2={lim} stroke={C.danger} strokeWidth={11} strokeDasharray="32 18" /><rect y={700} width={1920} height={400} fill="#173248" />
    <Slabs x={1450} y={g} n={n} c={C.tenjin} w={170} d={170} st={36} /></svg>
    <Sl y={190} k={a} l="高さの制限をゆるめる" s="国の特区（国家戦略特区）" c={C.danger} on={ease(t, at('s3a', 2)) ? 1 : 0} /><Sl y={490} k={b} l="床を上乗せできる" s="市の制度（容積率の緩和）" c={C.tenjin} on={ease(t, at('s3a', 3)) ? 1 : 0} />
    <Head no="2" k={ease(t, at('s3a') - 0.2)}>変えたのは、ルール</Head><Foot>図はイメージ　出典：福岡市</Foot></AbsoluteFill>;
};
/** 街路の断面。kは広場・緑・地下通路の出方 */
const Street: React.FC<{k1: number; k2: number; k3: number; k4: number}> = ({k1, k2, k3, k4}) => {
  const t = useT(), g = 700;
  return <svg width={1920} height={1080} style={{position: 'absolute'}}>
    <rect y={g} width={1920} height={400} fill="#2b3b4b" /><Tower x={360} y={g} w={480} h={560} fill={C.tenjin} floor={40} /><rect x={120} y={g - 100} width={480} height={100} fill="#fff2cc" /><Tower x={1700} y={g} w={330} h={420} fill="#7f97ac" floor={34} />
    <rect x={610} y={g - 6} width={lerp(0, 900, k1)} height={22} fill="#e9dcc0" />
    {[720, 930, 1140, 1350].map((x, i) => <g key={x} opacity={ease(k2 * 4, i, 1)}><Tree x={x} y={g} s={1.25 * ease(k2 * 4, i, 1)} /></g>)}
    <g opacity={k3}><rect x={200} y={g + 52} width={1560} height={104} rx={8} fill="#e8eef4" /><rect x={200} y={g + 140} width={1560} height={16} fill="#9fb2c3" />{[640, 1480].map((x) => <path key={x} d={`M${x},${g} l90,110 h40 v44 h-170Z`} fill="#b9c8d6" />)}
      {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={230 + ((i * 320 + t * 70) % 1480)} y={g + 140} s={0.8} c="#1b4a6b" w={t * 6 + i} />)}</g>
    {k4 > 0 && [0, 1, 2, 3, 4, 5].map((i) => <g key={i} opacity={k4}><Person x={i % 2 ? 660 + ((i * 190 + t * 55) % 820) : 1480 - ((i * 170 + t * 48) % 820)} y={g} s={1.15} w={t * 6 + i} /></g>)}
  </svg>;
};
const Cond: React.FC = () => {
  const t = useT(), a = ease(t, at('s3b', 2), 0.8), b = smooth(t, at('s3b', 2) + 0.5, 1.2), c = ease(t, at('s3b', 3), 0.8);
  return <AbsoluteFill style={{background: 'linear-gradient(#3b7ba8, #9cc8e0 70%)'}}><Street k1={a} k2={b} k3={c} k4={ease(t, at('s3b', 4))} />
    <Tag x={1060} y={190} size={62} color="#0e1f2fee" fg="#fff" k={ease(t, at('s3b', 1))}>条件：街のためになる工夫</Tag>
    <Tag x={1060} y={400} size={52} color="#fff" k={a}>広場・緑</Tag><Tag x={1060} y={805} size={46} color={C.hakata} k={c}>歩きやすい通路</Tag>
    <Head no="2" k={1}>ただし、条件つき</Head><Foot>図はイメージ　出典：福岡市「天神ビッグバンボーナス」ほか</Foot></AbsoluteFill>;
};
const Trade: React.FC = () => {
  const t = useT(), a = ease(t, at('s3c')), b = ease(t, at('s3c', 2)), c = ease(t, at('s3c', 5)), f = (t * 1.2) % 1;
  const card = (x: number, co: string, h: string, l: string, k: number) => <div style={{position: 'absolute', left: x, top: 230, width: 640, height: 520, background: C.panel, borderTop: `18px solid ${co}`, borderRadius: 24, boxSizing: 'border-box', textAlign: 'center', paddingTop: 30, opacity: k, color: '#fff', fontWeight: 800}}><div style={{fontSize: 56, color: co}}>{h}</div><div style={{position: 'absolute', bottom: 30, left: 0, right: 0, fontSize: 52, lineHeight: 1.3, whiteSpace: 'pre-line'}}>{l}</div></div>;
  return <AbsoluteFill style={{background: C.bg}}>{card(110, C.tenjin, 'ビルの持ち主', '床を増やせる', a)}{card(1170, C.hakata, '街', '広場と、\n地震に強いビル', b)}
    <svg width={1920} height={1080} style={{position: 'absolute'}}><g opacity={a}><Slabs x={430} y={645} n={5} c="#8fa9c0" w={105} d={105} st={24} /><Slabs x={430} y={525} n={2} c={C.tenjin} w={105} d={105} st={24} /></g><g opacity={b}><Tree x={1360} y={570} s={1.3} /><Tower x={1510} y={570} w={130} h={200} fill={C.hakata} /><Person x={1620} y={570} s={1.1} w={t * 5} /></g>
      <g opacity={c} strokeWidth={18} strokeLinecap="round" fill="none"><path d="M790,410 H1120 m-44,-38 l44,38 l-44,38" stroke={C.hakata} /><path d="M1120,580 H790 m44,-38 l-44,38 l44,38" stroke={C.tenjin} /><circle cx={lerp(800, 1080, f)} cy={410} r={16} fill="#fff" /><circle cx={lerp(1110, 830, f)} cy={580} r={16} fill="#fff" /></g></svg>
    <Tag x={955} y={495} size={46} color="#fff" k={c}>両方の得をねらう</Tag><Head no="2" k={1}>交換のしくみ</Head></AbsoluteFill>;
};

/* 4 今どこまで */
const Prog: React.FC = () => {
  const t = useT(), v = tiltView({c: PT.tenjin, s: 1.9}, 48, 960, 640), n = Math.round(85 * smooth(t, at('s4a', 1), at('s4a', 2) - at('s4a', 1) + 0.4)), m = ease(t, at('s4a', 4), 1), X = (k: number) => 130 + (1660 * k) / 120;
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.62} /><svg width={1920} height={1080} style={{position: 'absolute'}}><path d={v.ring(PT.tenjin, 500)} fill={C.tenjin} fillOpacity={0.12} stroke={C.tenjin} strokeWidth={5} />
    {Array.from({length: 120}).map((_, i) => <rect key={i} x={X(i) + 1.5} y={640} width={10.5} height={110} fill={i < n ? C.tenjin : '#ffffff'} opacity={i < n ? 1 : lerp(0.14, 0.5, m)} />)}</svg>
    <div style={{position: 'absolute', left: 130, top: 290, color: '#fff', fontWeight: 800, whiteSpace: 'nowrap'}}><span style={{fontSize: 44}}>2026年3月末までに完成</span><br /><span style={{fontSize: 250, lineHeight: 1.05, color: C.tenjin}}>{n}</span><span style={{fontSize: 90}}>棟</span></div>
    <div style={{position: 'absolute', right: 130, top: 360, color: '#fff', fontWeight: 800, textAlign: 'right', opacity: m, whiteSpace: 'nowrap'}}><span style={{fontSize: 44}}>2030年代までの予定</span><br /><span style={{fontSize: 52}}>約</span><span style={{fontSize: 170, lineHeight: 1.1}}>120</span><span style={{fontSize: 70}}>棟</span></div>
    <div style={{position: 'absolute', left: 130, top: 762, fontSize: 36, color: '#fff', fontWeight: 800}}>2015年2月 始動</div>
    <Head no="3" k={ease(t, at('s4a') - 0.1)}>今、どこまで？</Head><Foot>出典：福岡市「天神ビッグバンの進捗」　写真：国土地理院</Foot></AbsoluteFill>;
};
const Eco: React.FC = () => {
  const t = useT(), k = smooth(t, at('s4b', 1), 2.4), v = Math.round(18900 * k / 100) * 100, st = ease(t, at('s4b', 4) - 0.1, 0.25);
  return <AbsoluteFill style={{background: C.bg}}><svg width={1920} height={1080}>{Array.from({length: 11}).map((_, i) => <Tower key={i} x={210 + i * 150} y={800} w={110} h={(130 + ((i * 47) % 110)) * ease(t, at('s4b') + i * 0.14, 0.7)} fill={i < 7 ? '#3f5f7c' : '#2c4862'} />)}</svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', color: '#fff', fontWeight: 800}}><div style={{fontSize: 52}}>11の計画が、すべて開業した場合の波及効果</div>
      <div style={{fontSize: 190, lineHeight: 1.25, color: C.tenjin, opacity: ease(t, at('s4b', 1)), whiteSpace: 'nowrap'}}><span style={{fontSize: 80, color: '#fff'}}>約</span>{v >= 10000 ? <>1<span style={{fontSize: 110}}>兆</span></> : null}{v >= 10000 ? v - 10000 || '' : v}<span style={{fontSize: 110}}>億円</span></div></div>
    {st > 0 && <div style={{position: 'absolute', left: 1490, top: 470, transform: `rotate(-10deg) scale(${lerp(1.7, 1, st)})`, opacity: st, border: `12px solid ${C.danger}`, color: C.danger, background: '#0e1f2fee', borderRadius: 18, fontWeight: 800, fontSize: 92, padding: '4px 40px 18px'}}>推計</div>}
    <Head no="3" k={1}>経済への効果は？</Head><Foot>（公財）福岡アジア都市研究所の推計（2026年4月）。経済活動による波及効果</Foot></AbsoluteFill>;
};
const End: React.FC = () => {
  const t = useT(), two = ease(t, at('s5a', 2) - 0.2, 0.6);
  return <AbsoluteFill style={{background: 'linear-gradient(#3b7ba8, #9cc8e0 70%)'}}><Street k1={1} k2={1} k3={1} k4={1} />
    <AbsoluteFill style={{background: '#0e1f2f', opacity: 0.62 * (1 - two)}} />
    <div style={{opacity: 1 - two}}><Big top={250} l1="天神ビッグバンが変えたのは" l2={<span style={{color: C.tenjin}}>建て替えのルール</span>} k1={ease(t, at('s5a'))} k2={ease(t, at('s5a', 1))} size={140} /></div>
    <Tag x={1060} y={250} size={70} color="#0e1f2fee" fg="#fff" k={ease(t, at('s5a', 3) - 0.1)}>足もとの、広場や緑も見てみよう</Tag>
    {t > CR - 0.1 && <CreditsCard at={CR} src="福岡市（天神ビッグバン／都心部機能更新誘導方策）／福岡アジア都市研究所" next="容積率の緩和とは何か" />}</AbsoluteFill>;
};
const s = (id: string, k = 0) => at(id, k) - 0.4;
export const No35: React.FC = () => <Film no="no35" timing={timing} end={DURATION} scenes={[[0, City], [s('s1b'), Q], [s('s2a'), Who], [s('s2b'), Walls], [s('s2d'), Quake], [s('s3a'), Rule], [s('s3b'), Cond], [s('s3c'), Trade], [s('s4a'), Prog], [s('s4b'), Eco], [s('s5a'), End]]} />;
