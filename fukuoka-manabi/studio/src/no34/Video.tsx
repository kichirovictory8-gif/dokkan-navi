import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {BaseMap, C, Cam, Credit, Head, LL, M_PER_PX, Narration, Note, PT, Photo, Plane, Range, Tag, Tower, ease, lerp, lin, mixCam, proj, smooth, sync, useT} from '../common';
import timing from './timing.json';

const {at, endOf} = sync(timing);
export const DURATION = 115.5;
const CR = endOf('s5a') + 0.5;
const B = {q: at('s1b') - 0.3, map: at('s2a') - 0.45, limit: at('s2d') - 0.3, relax: at('s3a') - 0.45, sky: at('s4a') - 0.45, floor: at('s4b') - 0.2, count: at('s4c') - 0.2, end: at('s5a') - 0.45};
const SKY = 'linear-gradient(#17395a, #2d5d83 75%)';

/* ---------- 1 導入 ---------- */
const Intro: React.FC = () => {
  const t = useT(), k = smooth(t, at('s1a', 3) - 0.1, 1.1), y = lerp(-20, 330, k);
  return <AbsoluteFill>
    <Photo src="no34/tenjin.jpg" t={t} a={0} d={9} from={1.0} to={1.1} />
    <AbsoluteFill style={{background: 'linear-gradient(#0e1f2f66, #0e1f2f11 50%, #0e1f2f88)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(0, y), background: `${C.danger}55`, borderBottom: `12px dashed ${C.danger}`}} />
    <Tag x={960} y={430} size={120} k={ease(t, at('s1a', 1)) * (1 - ease(t, at('s1a', 3) - 0.3, 0.3))}>天神</Tag>
    <Tag x={960} y={y - 130} size={76} color={C.danger} k={k}>ここから上は、自由に建てられない</Tag>
    <Credit>天神・渡辺通り（2008年）※線はイメージ　写真：JKT-c／CC BY 3.0</Credit>
  </AbsoluteFill>;
};
const Question: React.FC = () => {
  const t = useT(), a = B.q, k = ease(t, a, 0.5), k2 = ease(t, at('s1b', 1), 0.5);
  const hs = [230, 300, 262, 318, 285, 322, 300, 316, 240, 320, 275, 310, 225];
  return <AbsoluteFill style={{background: SKY}}>
    <svg width={1920} height={1080}>
      <rect width={1920} height={560} fill={C.danger} opacity={0.14} /><line x1={0} x2={1920} y1={560} y2={560} stroke={C.danger} strokeWidth={10} strokeDasharray="34 20" />
      {hs.map((h, i) => <Tower key={i} x={75 + i * 148} y={900} w={122} h={h * ease(t, a + i * 0.04, 0.6)} fill={['#54738f', '#6b8aa5', C.tenjin, '#45647f'][(i * 3) % 4]} />)}
      <rect y={898} width={1920} height={190} fill="#173248" />
      <Plane x={lin(t, a, a + 5, 250, 1750)} y={480} s={0.9} />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', color: '#fff', fontWeight: 800}}>
      <div style={{fontSize: 92, opacity: k}}>なぜ天神のビルは</div>
      <div style={{fontSize: 124, lineHeight: 1.3, opacity: k2, transform: `translateY(${(1 - k2) * 26}px)`}}><span style={{color: C.tenjin}}>高くできなかった</span>のか？</div>
    </div>
  </AbsoluteFill>;
};

/* ---------- 2 空のすり鉢(立体) ---------- */
const CAM0: Cam = {c: [130.4246, 33.5845], s: 0.95}, CAM1: Cam = {c: PT.airport, s: 0.262};
const PW = 3000, PERS = 2400;
const RINGS = Array.from({length: 22}, (_, i) => 54.1 + i * (160 - 54.1) / 21);
const Bowl: React.FC = () => {
  const t = useT();
  const z = smooth(t, at('s2b') - 0.2, 2.2), tilt = smooth(t, at('s2b', 1) - 0.2, 2.6) * 57 * Math.PI / 180;
  const cam = mixCam(CAM0, CAM1, z), ox = lerp(960, 1010, z), oy = lerp(540, 730, z), ex = 2.3; // ex=高さの強調(px/m)
  const P0 = proj(cam, 0, 0);
  /** 地面の座標(px)+高さ(m) → 画面 */
  const V = (x: number, y: number, h = 0): LL => { const zz = h * ex, y2 = y * Math.cos(tilt) - zz * Math.sin(tilt), z2 = y * Math.sin(tilt) + zz * Math.cos(tilt), f = PERS / (PERS - z2); return [ox + x * f, oy + y2 * f]; };
  const G = (p: LL, h = 0) => V(...P0(...p), h);
  const [ax, ay] = P0(...PT.airport);
  const ring = (h: number, grow = 1) => { const r = ((4000 + (h - 54.1) * 50) / M_PER_PX) * cam.s * grow; return 'M' + Array.from({length: 73}, (_, i) => { const q = (i / 72) * 2 * Math.PI; return V(ax + r * Math.cos(q), ay + r * Math.sin(q), h).map((v) => v.toFixed(1)).join(','); }).join('L') + 'Z'; };
  const kd = smooth(t, at('s2a', 1), 1.7), A = G(PT.airport), T = G(PT.tenjin), dist = 1 - ease(t, at('s2b') - 0.1, 0.4);
  const k0 = ease(t, at('s2b', 1) + 0.4, 1), kc = smooth(t, at('s2c', 1) - 0.3, 2.0), lab = ease(t, at('s2b', 2) + 0.3);
  const hT = 54.1 + (4800 - 4000) / 50, T2 = G(PT.tenjin, hT), bar = ease(t, at('s2c', 4) + 0.4, 0.8);
  const mid = V(ax, ay, 54.1), top = V(ax - ((4000 + 105.9 * 50) / M_PER_PX) * cam.s * 0.7071, ay - ((4000 + 105.9 * 50) / M_PER_PX) * cam.s * 0.7071, 160);
  return <AbsoluteFill style={{background: '#0b1a28', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: ox - PW / 2, top: oy - PW / 2, width: PW, height: PW, transform: `perspective(${PERS}px) rotateX(${tilt}rad)`, WebkitMaskImage: `radial-gradient(circle, #000 ${lerp(70, 40, z)}%, transparent ${lerp(75, 62, z)}%)`}}>
      <BaseMap cam={cam} w={PW} h={PW} dim={0.42} />
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <g opacity={dist}>
        <line x1={T[0]} y1={T[1]} x2={lerp(T[0], A[0], kd)} y2={lerp(T[1], A[1], kd)} stroke="#0a1826" strokeWidth={20} /><line x1={T[0]} y1={T[1]} x2={lerp(T[0], A[0], kd)} y2={lerp(T[1], A[1], kd)} stroke={C.tenjin} strokeWidth={11} />
      </g>
      {/* 円すい面: 奥から塗って、線を重ねる */}
      {kc > 0 && RINGS.slice(1).map((h, i) => { const on = ease(kc * 23, i, 2); return <path key={h} d={ring(h) + ring(RINGS[i])} fillRule="evenodd" fill={i % 2 ? '#ff8f7a' : C.danger} fillOpacity={0.3 * on} stroke={C.danger} strokeWidth={1.5} strokeOpacity={0.55 * on} />; })}
      <path d={ring(54.1, k0)} fill={C.danger} fillOpacity={0.3 * k0} stroke="#fff" strokeWidth={5} strokeOpacity={k0} />
      {kc > 0.95 && <path d={ring(160)} fill="none" stroke="#fff" strokeWidth={4} opacity={ease(kc, 0.95, 0.05)} />}
      <line x1={T[0]} y1={T[1]} x2={T[0]} y2={lerp(T[1], T2[1], bar)} stroke={C.tenjin} strokeWidth={26} opacity={bar} />
      {z > 0.9 && (() => { const q = (t - at('s2b')) * 0.32, [px, py] = V(ax + 250 * Math.cos(q), ay + 250 * Math.sin(q), 150); return <g opacity={ease(t, at('s2b') + 1.9)}><Plane x={px} y={py} s={0.62} flip={Math.sin(q) > 0} /></g>; })()}
    </svg>
    <div style={{opacity: 1 - lab * 0}}>
      <Tag x={A[0]} y={A[1] + (z < 0.5 ? -64 : 44)} color={C.air} size={lerp(56, 40, z)} k={ease(t, at('s2a', 4) - 0.3)}>福岡空港</Tag>
      <Tag x={T[0]} y={T[1] + (z < 0.5 ? -64 : 50)} size={lerp(60, 40, z)} k={ease(t, at('s2a', 1) - 0.4)}>天神</Tag>
      <div style={{opacity: dist}}><Tag x={(A[0] + T[0]) / 2} y={(A[1] + T[1]) / 2 + 160} size={84} color="#0e1f2fee" fg="#fff" k={ease(t, at('s2a', 2))}>直線で約<span style={{color: C.tenjin, fontSize: 130}}>5</span>km</Tag></div>
    </div>
    <Tag x={mid[0]} y={mid[1]} size={42} color="#fff" k={ease(t, at('s2c', 2))}>半径4kmまでは一律</Tag>
    <Tag x={top[0] + 60} y={top[1] + 30} size={46} color={C.danger} k={ease(t, at('s2c', 4))}>離れるほど高い</Tag>
    <Tag x={1600} y={110} size={44} color="#0e1f2fee" fg="#fff" k={lab}>航空法による高さ制限<div style={{fontSize: 32, fontWeight: 500, color: '#d5dfe8'}}>この面より上には、原則建てられない</div></Tag>
    <Head no="1" k={ease(t, B.map + 0.2)}>答えは「空」にある</Head>
    {t < at('s2b') ? <Note>距離：天神駅付近から滑走路中央まで（地図上で計測）　写真：国土地理院</Note> : <Note>福岡市資料（2014年）をもとにした概略図。高さは強調　写真：国土地理院</Note>}
  </AbsoluteFill>;
};

/* ---------- 2d 天神の限度 ---------- */
const Limit: React.FC = () => {
  const t = useT(), g = 850, sc = 5.5, k = smooth(t, at('s2d') - 0.1, 1.5), line = ease(t, at('s2d', 1) - 0.2, 0.7), h = 67 * sc, fl = h / 15;
  const n = Math.round(15 * smooth(t, at('s2d', 2) - 0.1, 1.5));
  return <AbsoluteFill style={{background: SKY}}>
    <svg width={1920} height={1080}>
      <rect width={1920} height={g - h} fill={C.danger} opacity={0.2 * line} />
      {[[180, 250], [330, 318], [1590, 290], [1725, 340], [1860, 230]].map(([x, v]) => <Tower key={x} x={x} y={g} w={125} h={v} fill="#3f5f7c" />)}
      <g opacity={line * 0.9}><rect x={720} y={g - 115 * sc} width={340} height={(115 - 67) * sc} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" opacity={0.55} /></g>
      <rect x={720} y={g - h * k} width={340} height={h * k} fill={C.tenjin} />
      {Array.from({length: 15}).map((_, i) => { const y = g - (i + 1) * fl; return y >= g - h * k - 1 && <g key={i}><rect x={740} y={y + 6} width={300} height={fl * 0.5} fill={i < n ? '#0e1f2f' : '#0e1f2f44'} /></g>; })}
      <line x1={0} x2={1920 * line} y1={g - h} y2={g - h} stroke={C.danger} strokeWidth={11} strokeDasharray="34 18" />
      <rect y={g - 2} width={1920} height={240} fill="#173248" />
      <path d={`M1110,${g} V${g - h} M1090,${g} H1130 M1090,${g - h} H1130`} stroke="#fff" strokeWidth={6} opacity={line} />
    </svg>
    <div style={{position: 'absolute', left: 1140, top: 590, color: '#fff', fontWeight: 800, fontSize: 64, opacity: line, whiteSpace: 'nowrap'}}>約<span style={{fontSize: 150, color: C.tenjin, lineHeight: 1}}>67</span>m</div>
    <Tag x={545} y={700} size={60} color="#fff" k={ease(t, at('s2d', 2))}>地上{Math.max(1, n)}階</Tag>
    <Tag x={890} y={300} size={60} color={C.danger} k={ease(t, at('s2d', 1) + 0.5)}>✕ 建てられない</Tag>
    <Head no="1" k={1}>天神の限度は？</Head><Note>天神明治通り地区の緩和前（2014年10月まで）の値　出典：福岡市</Note>
  </AbsoluteFill>;
};

/* ---------- 3 避雷針が目安 ---------- */
const Mast: React.FC<{x: number; g: number; body: number; tip: number; w: number; fill: string; hot: number}> = ({x, g, body, tip, w, fill, hot}) => <g>
  <Tower x={x} y={g} w={w} h={body} fill={fill} />
  <path d={`M${x - 16},${g - body} L${x},${g - tip} L${x + 16},${g - body}Z`} fill={hot ? C.tenjin : '#c8d2dc'} />
  <circle cx={x} cy={g - tip} r={15 + 14 * Math.abs(Math.sin(hot * 5))} fill="none" stroke={C.tenjin} strokeWidth={6} opacity={hot ? 1 : 0} /></g>;
const Relax: React.FC = () => {
  const t = useT(), g = 840, sc = 5.2;
  const k76 = smooth(t, at('s3b', 4) - 0.2, 1.4), k115 = smooth(t, at('s3c', 3) - 0.1, 1.6);
  const Y = (m: number) => g - m * sc, both = lerp(67, 76, k76), west = lerp(both, 115, k115), on = ease(t, at('s3a') + 0.3, 0.6);
  const steps = [100, 92, 84, 76], hall = Math.max(0, t - at('s3b', 3)), ntt = Math.max(0, t - at('s3c', 2)), x0 = 1010, sw = (1920 - x0) / 4;
  const east = `M${x0},${Y(lerp(both, steps[0], k115))}` + steps.map((m, i) => `V${Y(lerp(both, m, k115))}H${x0 + (i + 1) * sw}`).join('');
  return <AbsoluteFill style={{background: SKY}}>
    <svg width={1920} height={1080}>
      <g opacity={on}>
        <path d={`M0,0V${Y(west)}H${x0}V0Z`} fill={C.danger} opacity={0.2} /><path d={east + `V0H${x0}Z`} fill={C.danger} opacity={0.2} />
      </g>
      {[[110, 200], [250, 300], [400, 250], [790, 318], [1130, 290], [1270, 240], [1700, 300], [1850, 210]].map(([x, h]) => <Tower key={x} x={x} y={g} w={118} h={h} fill="#3f5f7c" />)}
      <Mast x={600} g={g} body={325} tip={115 * sc} w={150} fill="#6b8aa5" hot={ntt} />
      <Mast x={1490} g={g} body={300} tip={76 * sc} w={210} fill="#8fa9c0" hot={hall} />
      <g opacity={on} fill="none" strokeWidth={10} strokeDasharray="32 18" stroke={C.danger}><path d={`M0,${Y(west)}H${x0}`} /><path d={east} /></g>
      <rect y={g - 2} width={1920} height={250} fill="#173248" /><rect x={920} y={g - 2} width={150} height={16} fill="#8b98a5" />
      <g fontWeight={800} fontSize={34} textAnchor="middle" fill="#fff"><text x={995} y={g + 52}>渡辺通り</text><text x={600} y={g + 52}>NTTのビル</text><text x={1490} y={g + 52}>福岡市役所</text>
        <text x={130} y={g + 52} fill={C.dim}>← 西</text><text x={1800} y={g + 52} fill={C.air}>空港 →</text></g>
    </svg>
    <Tag x={1060} y={160} size={70} color={C.air} k={ease(t, at('s3a', 1)) * (1 - ease(t, at('s3b') - 0.2, 0.3))}>2014年　国家戦略特区に</Tag>
    <Tag x={300} y={Y(67) - 50} size={48} color={C.danger} k={on * (1 - ease(t, at('s3b', 3), 0.3))}>これまで 約67m</Tag>
    <Tag x={1490} y={Y(76) - 84} size={60} k={ease(t, at('s3b', 4)) * (1 - ease(t, at('s3c') - 0.1, 0.3))}>避雷針と同じ 約76m</Tag>
    <Tag x={600} y={Y(115) - 62} size={60} k={ease(t, at('s3c', 3))}>避雷針と同じ 約115m</Tag>
    <Tag x={1500} y={Y(100) - 70} size={44} color="#fff" k={ease(t, at('s3c', 3) + 1.2)}>東側は 約76〜100m</Tag>
    <div style={{position: 'absolute', left: 1120, top: 32, opacity: ease(t, at('s3d', 1)), color: '#fff', fontWeight: 800, fontSize: 48, lineHeight: 1.3}}>「<span style={{color: C.tenjin}}>今ある建物</span>」が、高さの目安</div>
    <Head no="2" k={ease(t, B.relax + 0.2)}>{t < at('s3c') - 0.2 ? '決め手は、避雷針' : '西側は、さらに高く'}</Head>
    <div style={{position: 'absolute', right: 40, bottom: 20, fontSize: 24, color: '#e4eaf0'}}>位置や建物の形はイメージ（天神明治通り地区）　出典：福岡市・内閣府・国土交通省</div>
  </AbsoluteFill>;
};

/* ---------- 4 変わる街 ---------- */
// 福岡市「天神ビッグバンボーナス認定ビル」より 建物高さ(m)・竣工年
const BL: [string, string, number, number][] = [
  ['天神ビジネス', 'センター', 89, 2021], ['福岡大名', 'ガーデンシティ', 111, 2023], ['ヒューリック', 'スクエア福岡天神', 92, 2024], ['ONE FUKUOKA', 'BLDG.', 97, 2024], ['天神', 'ブリッククロス', 86, 2025], ['天神住友生命FJ', 'ビジネスセンター', 113, 2025]];
const Skyline: React.FC = () => {
  const t = useT(), g = 800, sc = 4.7, T0 = [at('s4a', 2), at('s4a', 3)], later = at('s4a', 3) + 2.0;
  return <AbsoluteFill style={{background: 'linear-gradient(#1c4468, #3f7ba6 75%)'}}>
    <svg width={1920} height={1080}>
      {BL.map(([a, , m], i) => { const k = ease(t, T0[i] ?? later + (i - 2) * 0.28, 0.9); return <Tower key={a} x={190 + i * 308} y={g} w={170} h={m * sc * k} fill={i < 2 ? C.tenjin : '#9fc0d8'} floor={22} />; })}
      <line x1={0} x2={1920} y1={g - 67 * sc} y2={g - 67 * sc} stroke={C.danger} strokeWidth={8} strokeDasharray="30 18" />
      <rect y={g - 2} width={1920} height={290} fill="#173248" />
    </svg>
    {BL.map(([a, b, m, y], i) => { const k = ease(t, (T0[i] ?? later + (i - 2) * 0.28) + 0.4), x = 190 + i * 308; return <React.Fragment key={a}>
      <div style={{position: 'absolute', left: x, top: g - m * sc - 92, transform: 'translateX(-50%)', color: '#fff', fontWeight: 800, fontSize: i < 2 ? 72 : 58, lineHeight: 1, opacity: k, whiteSpace: 'nowrap'}}>{m}<span style={{fontSize: 36}}>m</span></div>
      <div style={{position: 'absolute', left: x, top: g + 8, transform: 'translateX(-50%)', color: '#fff', fontSize: 27, lineHeight: 1.25, fontWeight: 800, textAlign: 'center', opacity: k, whiteSpace: 'nowrap'}}><span style={{color: C.tenjin, fontSize: 34}}>{y}年</span><br />{a}<br />{b}</div></React.Fragment>; })}
    <Tag x={1690} y={110} size={40} color={C.danger} k={ease(t, B.sky + 0.5)}>- - 以前の目安 約67m</Tag>
    <Head no="3" k={ease(t, B.sky + 0.2)}>街の姿が変わり始めた</Head>
    <div style={{position: 'absolute', left: 48, top: 130, fontSize: 24, color: '#fff'}}>天神ビッグバンボーナス認定ビル（2025年までに完成した6棟）　出典：福岡市</div>
  </AbsoluteFill>;
};
const Floor: React.FC = () => {
  const t = useT(), g = 800, k = smooth(t, at('s4b', 1) - 0.1, 1.6);
  const slab = (x: number, i: number, c: string, o = 1, dy = 0) => { const y = g - 24 - i * 62 - dy; return <g key={`${x}-${i}`} opacity={o}><path d={`M${x - 200},${y} l90,-48 h310 l-90,48Z`} fill={c} /><path d={`M${x - 200},${y} h310 v40 h-310Z`} fill={c} style={{filter: 'brightness(.78)'}} /><path d={`M${x + 110},${y} l90,-48 v40 l-90,48Z`} fill={c} style={{filter: 'brightness(.6)'}} /></g>; };
  return <AbsoluteFill style={{background: C.bg}}>
    <svg width={1920} height={1080}>
      {[520, 1400].map((x) => <path key={x} d={`M${x - 290},${g + 32} l140,-84 h440 l-140,84Z`} fill={C.field} opacity={0.75} />)}
      {[0, 1, 2, 3, 4].map((i) => slab(520, i, '#8fa9c0'))}{[0, 1, 2, 3, 4].map((i) => slab(1400, i, '#8fa9c0'))}
      {[5, 6].map((i) => { const q = ease(k * 2, i - 5, 1); return slab(1400, i, C.tenjin, q, (1 - q) * 90); })}
      <path d="M850,560 H1040 m-40,-36 l40,36 l-40,36" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={k} />
    </svg>
    <Tag x={520} y={370} size={48} color="#8fa9c0" k={ease(t, B.floor)}>本来の床面積</Tag>
    <Tag x={1400} y={245} size={56} k={ease(t, at('s4b', 1) + 0.5)}>上乗せできる床</Tag>
    <Tag x={960} y={215} size={44} color="#fff" k={ease(t, at('s4b', 2) - 0.3)}>市独自の<br />容積率緩和</Tag>
    <Head no="3" k={1}>高さだけではない</Head><Note>緑化やデザインなどの条件を満たすビルが対象。図はイメージ　出典：福岡市</Note>
  </AbsoluteFill>;
};
const Count: React.FC = () => {
  const t = useT(), n = Math.round(85 * smooth(t, at('s4c') + 0.6, at('s4c', 1) + 1.2 - at('s4c')));
  return <AbsoluteFill style={{background: C.bg}}>
    <svg width={1920} height={1080}>
      {Array.from({length: 85}).map((_, i) => { const c = i % 17, r = Math.floor(i / 17), h = 52 + ((i * 7) % 5) * 9; return <Tower key={i} x={830 + c * 62} y={330 + r * 118} w={44} h={h} fill={i < n ? C.tenjin : '#27425b'} floor={14} />; })}
    </svg>
    <div style={{position: 'absolute', left: 90, top: 250, color: '#fff', fontWeight: 800}}>
      <div style={{fontSize: 42, lineHeight: 1.4, color: C.dim}}>2015年2月〜2026年3月<br />天神で完成したビル</div>
      <div style={{whiteSpace: 'nowrap', marginTop: 14}}><span style={{fontSize: 300, lineHeight: 1, color: C.tenjin}}>{n}</span><span style={{fontSize: 100}}>棟</span></div>
    </div>
    <Head no="3" k={1}>進む建て替え</Head><Note>天神交差点から半径約500mの区域（2026年3月末時点）　出典：福岡市</Note>
  </AbsoluteFill>;
};

/* ---------- 5 まとめ:見上げる空 ---------- */
const End: React.FC = () => {
  const t = useT(), up = smooth(t, at('s5a', 3) - 0.3, 1.2), a = B.end;
  const card = (x: number, c: string, h: string, l: string, k: number) => <div style={{position: 'absolute', left: x, top: 300, width: 800, height: 380, background: '#0e1f2fee', borderRadius: 24, borderTop: `18px solid ${c}`, boxSizing: 'border-box', textAlign: 'center', paddingTop: 54, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}><div style={{color: c, fontWeight: 800, fontSize: 84, lineHeight: 1.2}}>{h}</div><div style={{color: '#fff', fontWeight: 800, fontSize: 46, lineHeight: 1.45, marginTop: 18, whiteSpace: 'pre-line'}}>{l}</div></div>;
  const px = lin(t, at('s5a', 3), CR + 1, -150, 1500);
  return <AbsoluteFill>
    <Photo src="no34/tenjin.jpg" t={t} a={a} d={8} /><AbsoluteFill style={{background: '#0e1f2fa8'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 72, opacity: ease(t, a + 0.2)}}>天神のビルの高さを決めてきたもの</div>
    {card(120, C.danger, '空港の近さ', '飛行機の安全のための\n高さ制限', ease(t, at('s5a', 1)))}{card(1000, C.tenjin, '街づくりの工夫', '特区での緩和と\n市独自の制度', ease(t, at('s5a', 2)))}
    <Credit>天神・渡辺通り（2008年） 写真：JKT-c／CC BY 3.0</Credit>
    {/* ビルの谷間から見上げた空 */}
    <AbsoluteFill style={{opacity: up, background: 'radial-gradient(circle at 50% 45%, #bfe3f7, #4a9bd0 70%)'}}>
      <svg width={1920} height={1080}>
        {[[300, 260], [900, 200], [1450, 330]].map(([x, y], i) => <g key={i} fill="#fff" opacity={0.75} transform={`translate(${x + (t - a) * 14},${y + 90})`}><ellipse rx={120} ry={34} /><ellipse cx={-50} cy={-20} rx={60} ry={34} /><ellipse cx={34} cy={-30} rx={70} ry={44} /></g>)}
        <Plane x={px} y={lin(t, at('s5a', 3), CR + 1, 610, 330)} s={1.3} r={-9} />
        {([['M0,0 L640,330 L600,760 L0,1080Z', '#2c4a66'], ['M1920,0 L1290,330 L1330,760 L1920,1080Z', '#34566f'], ['M0,1080 L600,760 L1330,760 L1920,1080Z', '#22394f']] as const).map(([d, f]) => <path key={d} d={d} fill={f} />)}
        {[[940, 772, 40, 34], [930, 830, 60, 46], [915, 910, 90, 66]].map(([x, y, w, h]) => <rect key={y} x={x + 5} y={y} width={w} height={h} fill="#dfe7ee" opacity={0.7} />)}
        {[0.16, 0.32, 0.47, 0.61, 0.74, 0.86].map((q) => <g key={q} stroke="#9fd0ee" strokeWidth={16 * (1 - q) + 3} opacity={0.65}>
          <line x1={640 * q} y1={330 * q + 46 * (1 - q)} x2={600 * q} y2={1080 - 320 * q - 46 * (1 - q)} /><line x1={1920 - 630 * q} y1={330 * q + 46 * (1 - q)} x2={1920 - 590 * q} y2={1080 - 320 * q - 46 * (1 - q)} /></g>)}
      </svg>
      <Tag x={960} y={130} size={80} color="#0e1f2fe8" fg="#fff" k={ease(t, at('s5a', 4) - 0.2)}>ビルの上の空も、見上げてみよう</Tag>
    </AbsoluteFill>
    <AbsoluteFill style={{background: C.bg, opacity: ease(t, CR, 0.4), color: '#fff', padding: '96px 110px', boxSizing: 'border-box'}}>
      <div style={{fontWeight: 800, fontSize: 50, color: C.tenjin, marginBottom: 26}}>出典・クレジット</div>
      <div style={{fontSize: 36, lineHeight: 1.95}}>
        <b>資料</b>　福岡市（航空法の高さ制限の緩和／天神ビッグバン）／内閣府 国家戦略特区／国土交通省<br />
        <b>地図・空中写真</b>　国土地理院タイルを加工<br /><span style={{fontSize: 28}}>　　Landsat 8画像（GSI, TSIC, GEO Grid/AIST）, Landsat 8画像（courtesy of the U.S. Geological Survey）</span><br />
        <b>写真</b>　JKT-c（CC BY 3.0、加工して使用）<br />
        <b>ナレーション</b>　VOICEVOX:玄野武宏<br />
        <b>調査時点</b>　2027年1月
      </div>
      <div style={{marginTop: 34, fontSize: 44, fontWeight: 800}}><span style={{background: C.tenjin, color: C.bg, borderRadius: 8, padding: '4px 20px 10px', marginRight: 24}}>次のテーマ</span>天神ビッグバンは何を変える政策か</div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

export const No34: React.FC = () => {
  const t = useT();
  return <AbsoluteFill style={{background: C.bg, fontFamily: 'NotoJP', fontWeight: 500}}>
    <Range a={0} b={B.q}><Intro /></Range><Range a={B.q} b={B.map}><Question /></Range><Range a={B.map} b={B.limit}><Bowl /></Range><Range a={B.limit} b={B.relax}><Limit /></Range>
    <Range a={B.relax} b={B.sky}><Relax /></Range><Range a={B.sky} b={B.floor}><Skyline /></Range><Range a={B.floor} b={B.count}><Floor /></Range><Range a={B.count} b={B.end}><Count /></Range><Range a={B.end} b={DURATION}><End /></Range>
    <Narration timing={timing} dir="no34" /><Audio src={staticFile('no34/bgm.mp3')} volume={0.5} />
    <AbsoluteFill style={{background: '#000', opacity: Math.max(lin(t, 0, 0.25, 1, 0), lin(t, DURATION - 0.5, DURATION, 0, 1))}} />
  </AbsoluteFill>;
};
