import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Cam, M_PER_PX, PT, Photo, Plane, Tag, Tower, ease, lerp, lin, mixCam, smooth, sync, useT} from '../common';
import {TiltMap, tiltView} from '../art';
import {VFilm, VHead, VNote} from '../vertical';
import timing from './timing.json';
const {at, endOf} = sync(timing), s = (id: string, i = 0) => at(id, i) - 0.3, CR = endOf('g1') + 0.3;
export const DURATION = Math.ceil((CR + 3) * 10) / 10;
const SKY = 'linear-gradient(#17395a, #2d5d83 70%)', Y = ({children}: {children: React.ReactNode}) => <span style={{color: C.tenjin}}>{children}</span>;

const Hook: React.FC = () => { const t = useT(), k = smooth(t, at('a1', 2) - 0.2, 1), y = lerp(0, 760, k), a2 = ease(t, at('a2') - 0.1, 0.4);
  return <AbsoluteFill><Photo src="v34/tenjin.jpg" t={t} a={0} d={8} pos="58% 50%" from={1.02} to={1.12} /><AbsoluteFill style={{background: 'linear-gradient(#0e1f2fd0, #0e1f2f44 50%, #0e1f2fb0)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: y, background: `${C.danger}66`, borderBottom: k > 0 ? `12px dashed ${C.danger}` : 'none'}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}><Plane x={lin(t, at('a2') - 0.4, at('a2') + 2.6, -320, 1400)} y={lin(t, at('a2') - 0.4, at('a2') + 2.6, 900, 690)} s={1.9} r={-8} /></svg>
    <div style={{opacity: 1 - a2}}><VHead small="なぜ、天神のビルは" size={124}><Y>高くできなかった</Y><br />のか？</VHead></div>
    <VHead k={a2} small="理由は" size={200}><Y>空</Y>にある</VHead>
    <Tag x={540} y={y + 75} size={50} color={C.danger} k={k * (1 - a2)}>ここから上は、自由に建てられない</Tag>
    <VNote>天神・渡辺通り（2008年）　線はイメージ<br />写真：JKT-c／CC BY 3.0（加工して使用）</VNote></AbsoluteFill>; };

const C0: Cam = {c: [130.4246, 33.5887], s: 0.56}, C1: Cam = {c: PT.airport, s: 0.235};
const Bowl: React.FC = () => { const t = useT(), z = smooth(t, s('b2'), 1.8), cam = mixCam(C0, C1, z), v = tiltView(cam, 58 * smooth(t, at('b2', 1) - 0.4, 2), 540, lerp(900, 1130, z), 2.6);
  const A = v.G(PT.airport), T = v.G(PT.tenjin), kd = smooth(t, at('b1', 1) - 0.2, 1.2), d = 1 - ease(t, s('b2'), 0.4), kc = smooth(t, at('b2', 2) - 0.1, 2), H = Array.from({length: 20}, (_, i) => 54 + i * 106 / 19), R = (h: number) => v.ring(PT.airport, 4000 + (h - 54) * 50, h);
  const q = t * 0.6, r = (2300 / M_PER_PX) * cam.s, [ax, ay] = v.P0(...PT.airport), pl = v.V(ax + r * Math.cos(q), ay + r * Math.sin(q), 150), bar = ease(t, at('b2', 3) + 0.4, 0.8), T2 = v.G(PT.tenjin, 70);
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}><TiltMap v={v} dim={0.4} /><AbsoluteFill style={{background: 'linear-gradient(#0b1a28 22%, #0b1a2800 36%)', opacity: z}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <g opacity={d}>{([[22, '#0a1826'], [12, C.tenjin]] as [number, string][]).map(([w, c]) => <line key={c} x1={T[0]} y1={T[1]} x2={lerp(T[0], A[0], kd)} y2={lerp(T[1], A[1], kd)} stroke={c} strokeWidth={w} />)}</g>
      {kc > 0 && H.slice(1).map((h, i) => { const on = ease(kc * 21, i, 2); return <path key={h} d={R(h) + R(H[i])} fillRule="evenodd" fill={i % 2 ? '#ff8f7a' : C.danger} fillOpacity={0.34 * on} stroke={C.danger} strokeWidth={1.5} strokeOpacity={0.5 * on} />; })}
      <path d={R(54)} fill={C.danger} fillOpacity={0.3} stroke="#fff" strokeWidth={5} opacity={ease(t, at('b2', 1) + 0.6)} />
      <line x1={T[0]} y1={T[1]} x2={T[0]} y2={lerp(T[1], T2[1], bar)} stroke={C.tenjin} strokeWidth={24} opacity={bar} />
      <g opacity={ease(t, at('b2') + 1.4)}><Plane x={pl[0]} y={pl[1]} s={0.6} flip={Math.sin(q) > 0} /></g></svg>
    <Tag x={T[0]} y={T[1] + lerp(-80, 62, z)} size={lerp(66, 50, z)} k={ease(t, at('b1') - 0.1)}>天神</Tag><Tag x={A[0]} y={A[1] + lerp(-80, 58, z)} size={lerp(66, 50, z)} color={C.air} k={ease(t, at('b1', 3) - 0.1)}>福岡空港</Tag>
    <div style={{opacity: d}}><VHead k={ease(t, at('b1', 1) - 0.1)} small="天神から、直線で" size={170}>約<Y>5km</Y></VHead></div>
    <VHead k={ease(t, at('b2', 1))} small="空港のまわりは" size={98}>建物の高さが<br /><Y>すり鉢の形</Y>に制限</VHead>
    <VNote>{z < 0.5 ? '距離は地図上で計測　空中写真：国土地理院' : '高さを強調した概略図　出典：福岡市・国土交通省　空中写真：国土地理院'}</VNote></AbsoluteFill>; };

const Limit: React.FC = () => { const t = useT(), g = 1270, h = 560, k = smooth(t, s('c1'), 1.3), line = ease(t, at('c1', 1) - 0.1, 0.6), n = Math.round(15 * smooth(t, at('c1', 2) - 0.1, 1.2)), fl = h / 15;
  return <AbsoluteFill style={{background: SKY}}><svg width={1080} height={1920}>
    <rect width={1080} height={g - h} fill={C.danger} opacity={0.2 * line} />{[[90, 300], [215, 380], [860, 350], [995, 270]].map(([x, b]) => <Tower key={x} x={x} y={g} w={112} h={b} fill="#3f5f7c" />)}
    <rect x={370} y={g - h * k} width={340} height={h * k} fill={C.tenjin} />{Array.from({length: 15}).map((_, i) => { const y = g - (i + 1) * fl; return y >= g - h * k - 1 && <rect key={i} x={392} y={y + 7} width={296} height={fl * 0.52} fill={i < n ? '#0e1f2f' : '#0e1f2f44'} />; })}
    <line x1={0} x2={1080 * line} y1={g - h} y2={g - h} stroke={C.danger} strokeWidth={12} strokeDasharray="34 18" /><rect y={g - 2} width={1080} height={660} fill="#173248" /></svg>
    <VHead k={ease(t, s('c1') + 0.2)} small="2014年まで、天神の中心部は" size={170}>約<Y>67m</Y></VHead>
    <Tag x={540} y={g - h - 80} size={54} color={C.danger} k={line}>ここから上は ✕</Tag><Tag x={880} y={860} size={64} color="#fff" k={ease(t, at('c1', 2))}>約{Math.max(1, n)}階</Tag>
    <VNote>天神明治通り地区の緩和前の値　建物はイメージ　出典：福岡市</VNote></AbsoluteFill>; };

const Mast: React.FC<{x: number; g: number; body: number; tip: number; w: number; fill: string; hot: number}> = ({x, g, body, tip, w, fill, hot}) => <g><Tower x={x} y={g} w={w} h={body} fill={fill} /><path d={`M${x - 18},${g - body} L${x},${g - tip} L${x + 18},${g - body}Z`} fill={hot ? C.tenjin : '#c8d2dc'} />{hot > 0 && <circle cx={x} cy={g - tip} r={18 + 16 * Math.abs(Math.sin(hot * 5))} fill="none" stroke={C.tenjin} strokeWidth={7} />}</g>;
const Relax: React.FC = () => { const t = useT(), g = 1250, sc = 5, a = smooth(t, at('d3', 2) - 0.1, 1.1), b = smooth(t, at('d4', 2) - 0.1, 1.3), P = (m: number) => g - m * sc, e = lerp(67, 76, a), w = lerp(e, 115, b), hot = Math.max(0, t - at('d2', 2)), x0 = 560;
  const big = t < at('d2') - 0.1, h1 = ease(t, at('d1') - 0.1) * (1 - ease(t, at('d2') - 0.3, 0.3)), h2 = ease(t, at('d2')) * (1 - ease(t, at('d3') - 0.3, 0.3)), h3 = ease(t, at('d3')) * (1 - ease(t, at('d4') - 0.3, 0.3)), h4 = ease(t, at('d4'));
  return <AbsoluteFill style={{background: SKY}}><svg width={1080} height={1920}>
    <path d={`M0,0V${P(w)}H${x0}V${P(e)}H1080V0Z`} fill={C.danger} opacity={0.2} /><path d={`M0,${P(w)}H${x0}V${P(e)}H1080`} fill="none" stroke={C.danger} strokeWidth={11} strokeDasharray="32 18" />
    {[[60, 190], [175, 270], [480, 240], [610, 200], [1010, 250]].map(([x, h]) => <Tower key={x} x={x} y={g} w={100} h={h} fill="#3f5f7c" />)}
    <Mast x={325} g={g} body={325} tip={115 * sc} w={160} fill="#6b8aa5" hot={hot} /><Mast x={810} g={g} body={295} tip={76 * sc} w={220} fill="#8fa9c0" hot={hot} /><rect y={g - 2} width={1080} height={680} fill="#173248" />
    <g fontWeight={800} fontSize={40} textAnchor="middle" fill="#fff"><text x={325} y={g + 54}>NTTのビル</text><text x={810} y={g + 54}>福岡市役所</text></g></svg>
    <Tag x={810} y={P(67) - 60} size={50} color={C.danger} k={big ? 1 : 1 - ease(t, at('d3') - 0.2, 0.3)}>約67mまで</Tag><Tag x={810} y={P(76) - 100} size={72} k={ease(t, at('d3', 2))}>約76m</Tag><Tag x={325} y={P(115) - 100} size={72} k={ease(t, at('d4', 2))}>約115m</Tag>
    <VHead k={h1} small="2014年" size={112}><Y>国家戦略特区</Y>に</VHead><VHead k={h2} small="新しい高さの目安は" size={170}><Y>避雷針</Y></VHead><VHead k={h3} small="まずは" size={92}><Y>市役所の避雷針</Y><br />と同じ高さへ</VHead><VHead k={h4} small="2017年、西側は" size={76}><Y>NTTのビルの避雷針</Y>と同じ</VHead>
    <VNote>位置や建物の形はイメージ　東側の一部は約100mまで段階的に緩和<br />出典：福岡市・内閣府・国土交通省</VNote></AbsoluteFill>; };

const Count: React.FC = () => { const t = useT(), n = Math.round(85 * smooth(t, at('f1', 1), at('f1', 2) + 0.7 - at('f1', 1)));
  return <AbsoluteFill style={{background: C.bg}}><svg width={1080} height={1920}>{Array.from({length: 85}).map((_, i) => <Tower key={i} x={92 + (i % 17) * 56} y={800 + Math.floor(i / 17) * 118} w={42} h={54 + ((i * 7) % 5) * 9} fill={i < n ? C.tenjin : '#27425b'} floor={14} />)}</svg>
    <VHead k={ease(t, s('f1') + 0.1)} small="約11年で完成したビル" size={250}><Y>{n}</Y><span style={{fontSize: 110}}>棟</span></VHead><VNote>2015年2月〜2026年3月、天神交差点から半径約500mの区域　出典：福岡市</VNote></AbsoluteFill>; };

const End: React.FC = () => { const t = useT(), a = s('g1'), px = lin(t, a, DURATION, -150, 1150);
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #bfe3f7, #4a9bd0 70%)'}}><svg width={1080} height={1920}>
    {[[330, 620], [700, 860], [480, 1040]].map(([x, y]) => <g key={y} fill="#fff" opacity={0.8} transform={`translate(${x + (t - a) * 12},${y})`}><ellipse rx={130} ry={36} /><ellipse cx={-50} cy={-22} rx={64} ry={36} /><ellipse cx={36} cy={-32} rx={74} ry={46} /></g>)}
    <Plane x={px} y={lin(t, a, DURATION, 1000, 640)} s={1.5} r={-13} />
    <path d="M0,0 L230,520 L200,1250 L0,1920Z" fill="#2c4a66" /><path d="M1080,0 L850,520 L880,1250 L1080,1920Z" fill="#34566f" /><path d="M0,1920 L200,1250 L880,1250 L1080,1920Z" fill="#22394f" />
    {[0.2, 0.4, 0.58, 0.74, 0.88].map((q) => <g key={q} stroke="#9fd0ee" strokeWidth={15 * (1 - q) + 4} opacity={0.6}><line x1={230 * q} y1={520 * q + 70 * (1 - q)} x2={200 * q} y2={1920 - 670 * q - 70 * (1 - q)} /><line x1={1080 - 230 * q} y1={520 * q + 70 * (1 - q)} x2={1080 - 200 * q} y2={1920 - 670 * q - 70 * (1 - q)} /></g>)}</svg>
    <VHead k={ease(t, at('g1', 1) - 0.2)} small="天神を歩くときは" size={104}>ビルの上の<span style={{color: C.tenjin}}>空</span>も<br />見上げてみよう</VHead>
    <div style={{position: 'absolute', left: 90, width: 900, top: 1290, boxSizing: 'border-box', background: '#0e1f2fee', borderRadius: 18, padding: '22px 36px 28px', color: '#fff', fontSize: 31, lineHeight: 1.6, opacity: ease(t, CR, 0.4)}}><b style={{color: C.tenjin}}>出典</b>　福岡市／内閣府／国土交通省（調査：2027年1月）<br /><b>写真</b>　JKT-c（CC BY 3.0、加工）　<b>空中写真</b>　国土地理院<br /><b>声</b>　VOICEVOX:青山龍星</div></AbsoluteFill>; };

export const V34: React.FC = () => <VFilm no="v34" timing={timing} end={DURATION} scenes={[[0, Hook], [s('b1'), Bowl], [s('c1'), Limit], [s('d1'), Relax], [s('f1'), Count], [s('g1'), End]]} />;
