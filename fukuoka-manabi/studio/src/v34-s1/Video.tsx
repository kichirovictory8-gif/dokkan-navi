import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Plane, Tag, Tower, ease, lerp, lin, smooth, sync, useT} from '../common';
import {VFilm, VHead, VNote} from '../vertical';
import timing from './timing.json';
const {at, endOf} = sync(timing), CR = endOf('d1') + 0.25, B = at('b1') - 0.3, D = at('c1') - 0.3, E = at('d1') - 0.3;
export const DURATION = Math.ceil((CR + 2) * 10) / 10;
const SKY = 'linear-gradient(#17395a, #2d5d83 70%)', Y = ({children}: {children: React.ReactNode}) => <span style={{color: C.tenjin}}>{children}</span>;
const G = 1250, P = (m: number) => G - m * 5; // 1m=5px
const Mast: React.FC<{x: number; body: number; tip: number; w: number; fill: string; hot: number; o?: number}> = ({x, body, tip, w, fill, hot, o = 1}) => <g opacity={o}><Tower x={x} y={G} w={w} h={body} fill={fill} />
  <path d={`M${x - 16},${G - body} L${x},${G - tip} L${x + 16},${G - body}Z`} fill={hot > 0 ? C.tenjin : '#c8d2dc'} />{hot > 0 && <circle cx={x} cy={G - tip} r={18 + 14 * Math.abs(Math.sin(hot * 4))} fill="none" stroke={C.tenjin} strokeWidth={7} />}</g>;

const Hook: React.FC = () => { const t = useT(), a = at('a1', 3) - 0.1, k = ease(t, a), line = smooth(t, 0.7, 1.1), y = P(130) + 120;
  return <AbsoluteFill style={{background: SKY}}><svg width={1080} height={1920}>
    <rect width={1080} height={lerp(0, y, line)} fill={C.danger} opacity={0.2} />
    {[[70, 250], [185, 330], [895, 300], [1010, 230]].map(([x, h]) => <Tower key={x} x={x} y={G} w={104} h={h} fill="#3f5f7c" />)}
    <Tower x={540} y={G} w={300} h={400} fill="#8fa9c0" />
    <path d={`M516,${G - 400} L540,${y - 50} L564,${G - 400}Z`} fill={k > 0 ? C.tenjin : '#c8d2dc'} />
    {k > 0 && <circle cx={540} cy={y - 50} r={24 + 20 * Math.abs(Math.sin((t - a) * 4))} fill="none" stroke={C.tenjin} strokeWidth={9} />}
    <line x1={0} x2={1080 * line} y1={y} y2={y} stroke={C.danger} strokeWidth={12} strokeDasharray="34 18" />
    <rect y={G - 2} width={1080} height={680} fill="#173248" /><Plane x={lin(t, 0, at('a1', 3) + 1, -40, 1300)} y={650} s={0.85} /></svg>
    <Tag x={215} y={y + 64} size={46} color={C.danger} k={line * (1 - k)}>高さ制限</Tag>
    <div style={{opacity: 1 - k}}><VHead small="空港に近い天神" size={100}>高さ制限を<br /><Y>ゆるめる目安</Y>は？</VHead></div>
    <VHead k={k} small="目安に使われたのは" size={150}><Y>避雷針</Y>の高さ</VHead>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1576, textAlign: 'center', fontSize: 25, color: '#e4eaf0'}}>図はイメージ</div></AbsoluteFill>; };

/** 地区と、その近くの2つの建物。b1〜d1で使い続ける */
const X0 = 290, XM = 540, X1 = 790, EAST = [100, 92, 84, 76];
const Area: React.FC = () => { const t = useT(), up = smooth(t, at('b1', 4) - 0.1, 1.2), w = smooth(t, at('c1', 5) - 0.1, 1.4), split = ease(t, at('c1', 2) - 0.1), end = ease(t, E + 0.1), base = lerp(67, 76, up);
  const hall = Math.max(0, t - at('b1', 3)) * (t < at('c1') || t > E ? 1 : 0), ntt = Math.max(0, t - at('c1', 4)), h1 = Math.max(0, t - E), zone = ease(t, at('b1', 1) - 0.1);
  const west = lerp(base, 115, w), st = (X1 - XM) / 4, east = `M${XM},${P(west)}` + EAST.map((m, i) => `V${P(lerp(base, m, w))}H${XM + st * (i + 1)}`).join('');
  const inB = 1 - ease(t, D, 0.3), guide = (x: number, x2: number, m: number, k: number) => <line x1={x} x2={lerp(x, x2, k)} y1={P(m)} y2={P(m)} stroke={C.tenjin} strokeWidth={6} strokeDasharray="6 12" strokeLinecap="round" opacity={k > 0 ? 1 : 0} />;
  return <AbsoluteFill style={{background: SKY}}><svg width={1080} height={1920}>
    <g opacity={zone}><path d={`M${X0},560V${P(west)}H${XM}` + east.slice(east.indexOf('V')) + 'V560Z'} fill={C.danger} opacity={0.2} />
      <rect x={X0} y={P(west)} width={XM - X0} height={west * 5} fill={C.tenjin} opacity={0.16 * split * (1 - end)} /></g>
    {[[345, 205], [450, 230], [632, 190], [736, 220]].map(([x, h], i) => <Tower key={x} x={x} y={G} w={88} h={h} fill={i < 2 ? '#5d7f9d' : '#4b6b88'} />)}
    <Mast x={148} body={325} tip={575} w={165} fill="#6b8aa5" hot={Math.max(ntt, h1)} o={lerp(0.45, 1, ease(t, at('c1', 4) - 0.2))} />
    <Mast x={930} body={295} tip={380} w={185} fill="#8fa9c0" hot={Math.max(hall, h1)} o={t < D ? 1 : lerp(1, lerp(0.45, 1, end), ease(t, D))} />
    {guide(930, X1, 76, ease(t, at('b1', 3) + 0.5, 0.8) * Math.max(inB, end))}{guide(148, X0, 115, ease(t, at('c1', 4) + 0.5, 0.8))}
    <g opacity={zone} fill="none" stroke={C.danger} strokeWidth={11} strokeDasharray="26 14"><path d={`M${X0},${P(west)}H${XM}`} /><path d={east} /></g>
    <line x1={XM} x2={XM} y1={G} y2={lerp(G, P(115), split)} stroke="#fff" strokeWidth={5} strokeDasharray="14 12" opacity={split * 0.85} />
    <rect y={G - 2} width={1080} height={680} fill="#173248" />
    <g opacity={zone}><path d={`M${X0},${G + 8}v14H${X1}v-14`} fill="none" stroke={C.tenjin} strokeWidth={6} /></g>
    <g fontWeight={800} fontSize={36} textAnchor="middle" fill="#fff"><text x={148} y={G + 62}>NTTのビル</text><text x={930} y={G + 62}>福岡市役所</text><text x={XM} y={G + 62} fill={C.tenjin} opacity={zone}>天神明治通り地区</text></g></svg>
    <Tag x={XM} y={P(67) + 62} size={42} color={C.danger} k={zone * (1 - ease(t, at('b1', 4) - 0.3, 0.3))}>これまで 約67m</Tag>
    <Tag x={XM} y={P(76) + 72} size={62} k={ease(t, at('b1', 4) + 0.2) * inB}>目安 約76m</Tag>
    <Tag x={922} y={P(76) - 78} size={30} color="#fff" k={ease(t, at('b1', 3)) * Math.max(inB, end)}>地区の近くの建物</Tag>
    <Tag x={150} y={P(115) - 66} size={30} color="#fff" k={ease(t, at('c1', 4))}>地区の近くの建物</Tag>
    <Tag x={XM} y={G - 48} size={32} color="#fff" k={split}>渡辺通り</Tag>
    <Tag x={415} y={P(115) + 250} size={60} color="#0e1f2fdd" fg="#fff" k={split * (1 - w)}>西側</Tag>
    <Tag x={415} y={P(115) + 105} size={50} k={w}>西側の目安<br />約115m</Tag>
    <Tag x={668} y={P(76) + 78} size={34} color="#dfe7ee" k={ease(t, at('c1', 5) + 1)}>東側は<br />約76〜100m</Tag>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: end}}><Plane x={lin(t, E, DURATION, 410, 760)} y={612} s={0.75} /></svg>
    <VHead k={ease(t, B + 0.2) * (1 - ease(t, at('b1', 3) - 0.3, 0.3))} small="2014年" size={104}>天神<Y>明治通り</Y>地区</VHead>
    <VHead k={ease(t, at('b1', 3)) * inB} small="目安は" size={92}><Y>市役所の避雷針</Y><br />と同等の高さ</VHead>
    <VHead k={ease(t, D + 0.2) * (1 - ease(t, at('c1', 4) - 0.3, 0.3))} small="2017年、同じ地区の" size={100}>渡辺通りより<Y>西側</Y></VHead>
    <VHead k={ease(t, at('c1', 4)) * (1 - ease(t, E, 0.3))} small="目安は" size={84}><Y>NTTのビルの避雷針</Y><br />と同等の高さ</VHead>
    <VHead k={end} small="もとにしたのは" size={120}><Y>すでにある建物</Y></VHead>
    <div style={{opacity: 1 - ease(t, CR, 0.3)}}><VNote>高さは地区の目安。図はイメージ{t > D && <><br />東側は約76〜100m（空港からの距離による）</>}　出典：福岡市</VNote></div>
    <div style={{position: 'absolute', left: 90, width: 900, top: 1345, boxSizing: 'border-box', background: '#0e1f2fee', borderRadius: 18, padding: '22px 36px 28px', color: '#fff', fontSize: 32, lineHeight: 1.6, opacity: ease(t, CR, 0.4)}}><b style={{color: C.tenjin}}>出典</b>　福岡市・内閣府・国土交通省（2027年1月調べ）<br /><b style={{color: C.tenjin}}>声</b>　VOICEVOX:青山龍星</div></AbsoluteFill>; };

export const V34S1: React.FC = () => <VFilm no="v34-s1" timing={timing} end={DURATION} scenes={[[0, Hook], [B, Area]]} />;
