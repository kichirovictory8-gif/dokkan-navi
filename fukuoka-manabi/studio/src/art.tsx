/** 立体図・人・木など、絵の部品と、最後のクレジット画面 */
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {BaseMap, C, Cam, LL, M_PER_PX, Narration, Range, ease, lin, proj, useT} from './common';

export const SKY = 'linear-gradient(#17395a, #2d5d83 75%)';
const P = (...a: LL[]) => a.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
/** 立体の箱。x,y=手前の角(画面px)、w=左奥への長さ、d=右奥への長さ、h=高さ、fl=階の高さ(0なら窓なし) */
export const Box: React.FC<{x: number; y: number; w: number; d: number; h: number; c: string; fl?: number; o?: number; line?: string}> = ({x, y, w, d, h, c, fl = 0, o = 1, line}) => {
  const L: LL = [x - w * 0.87, y - w * 0.5], R: LL = [x + d * 0.87, y - d * 0.5], B: LL = [x + (d - w) * 0.87, y - (d + w) * 0.5], F: LL = [x, y], u = ([a, b]: LL, k = h): LL => [a, b - k];
  const n = fl ? Math.floor((h - 4) / fl) : 0;
  return <g opacity={o} stroke={line} strokeWidth={line ? 3 : 0} strokeLinejoin="round">
    <polygon points={P(F, L, u(L), u(F))} fill={c} /><polygon points={P(F, L, u(L), u(F))} fill="#08182a" opacity={0.26} />
    <polygon points={P(F, R, u(R), u(F))} fill={c} /><polygon points={P(F, R, u(R), u(F))} fill="#08182a" opacity={0.46} />
    <polygon points={P(u(F), u(L), u(B), u(R))} fill={c} />
    {Array.from({length: n}).map((_, i) => { const a = 5 + i * fl, b = a + fl * 0.5, m = (p: LL, q: LL, k: number): LL => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; return <g key={i} fill="#08182a" opacity={0.4} stroke="none">
      <polygon points={P(u(m(F, L, 0.08), a), u(m(F, L, 0.92), a), u(m(F, L, 0.92), b), u(m(F, L, 0.08), b))} /><polygon points={P(u(m(F, R, 0.08), a), u(m(F, R, 0.92), a), u(m(F, R, 0.92), b), u(m(F, R, 0.08), b))} /></g>; })}
  </g>;
};
export const Person: React.FC<{x: number; y: number; s?: number; c?: string; w?: number}> = ({x, y, s = 1, c = '#fff', w = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={c} strokeWidth={11} strokeLinecap="round" fill={c}><circle cy={-82} r={13} stroke="none" /><path d={`M0,-60 V-32 M0,-32 L${-10 - 7 * Math.sin(w)},0 M0,-32 L${10 + 7 * Math.sin(w)},0 M0,-54 L${-14 * Math.cos(w)},-34 M0,-54 L${14 * Math.cos(w)},-34`} fill="none" strokeWidth={9} /><path d="M0,-60V-34" strokeWidth={18} /></g>
);
export const Tree: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-7} y={-60} width={14} height={60} fill="#8a6a4a" /><circle cy={-96} r={48} fill={C.field} /><circle cx={-30} cy={-72} r={30} fill="#6a9a5c" /><circle cx={30} cy={-74} r={32} fill="#93c283" /></g>;
export const Bus: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.danger}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-130} y={-112} width={260} height={96} rx={14} fill={c} /><rect x={-114} y={-96} width={228} height={38} rx={5} fill="#dff1fb" />{[-60, -4, 52].map((v) => <rect key={v} x={v} y={-96} width={7} height={38} fill={c} />)}<circle cx={-78} cy={-14} r={18} fill="#0b1a28" /><circle cx={78} cy={-14} r={18} fill="#0b1a28" /></g>;
export const Car: React.FC<{x: number; y: number; c?: string; flip?: boolean}> = ({x, y, c = '#dfe7ee', flip}) => <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}><path d="M-56,-12 V-32 L-34,-36 L-16,-58 H22 L40,-36 L56,-30 V-12Z" fill={c} /><path d="M-20,-38 L-10,-51 H18 L28,-38Z" fill="#2c4a66" /><circle cx={-30} cy={-11} r={11} fill="#0b1a28" /><circle cx={32} cy={-11} r={11} fill="#0b1a28" /></g>;

/** 傾けた地図。V(x,y,h)=地図の点→画面 */
export const tiltView = (cam: Cam, deg: number, ox: number, oy: number, ex = 1) => {
  const q = (deg * Math.PI) / 180, PERS = 2400, P0 = proj(cam, 0, 0);
  const V = (x: number, y: number, h = 0): LL => { const z = h * ex, y2 = y * Math.cos(q) - z * Math.sin(q), z2 = y * Math.sin(q) + z * Math.cos(q), f = PERS / (PERS - z2); return [ox + x * f, oy + y2 * f]; };
  const G = (p: LL, h = 0) => V(...P0(...p), h);
  /** 地面の円。r=メートル */
  const ring = (p: LL, r: number, h = 0) => { const [cx, cy] = P0(...p), rr = (r / M_PER_PX) * cam.s; return 'M' + Array.from({length: 73}, (_, i) => V(cx + rr * Math.cos((i / 36) * Math.PI), cy + rr * Math.sin((i / 36) * Math.PI), h).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z'; };
  return {V, G, ring, P0, deg, ox, oy, cam};
};
export const TiltMap: React.FC<{v: ReturnType<typeof tiltView>; dim?: number}> = ({v, dim = 0.42}) => {
  const W = 4400; return <div style={{position: 'absolute', left: v.ox - W / 2, top: v.oy - W / 2, width: W, height: W, transform: `perspective(2400px) rotateX(${v.deg}deg)`}}><BaseMap cam={v.cam} w={W} h={W} dim={dim} /></div>;
};
/** 大きな問いの文字 */
export const Big: React.FC<{top?: number; l1: string; l2: React.ReactNode; k1: number; k2: number; size?: number}> = ({top = 110, l1, l2, k1, k2, size = 124}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', color: '#fff', fontWeight: 800, textShadow: '0 4px 24px #0009'}}>
    <div style={{fontSize: 84, opacity: k1}}>{l1}</div><div style={{fontSize: size, lineHeight: 1.3, opacity: k2, transform: `translateY(${(1 - k2) * 26}px)`}}>{l2}</div></div>
);
export const Foot: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', right: 32, bottom: 10, fontSize: 24, color: '#fff', textShadow: '0 0 6px #0e1f2f, 0 0 6px #0e1f2f, 0 1px 3px #0e1f2f', whiteSpace: 'nowrap'}}>{children}</div>;
export const CreditsCard: React.FC<{at: number; src: string; map?: boolean; photo?: string; next: string; fig?: string}> = ({at, src, map = true, photo, next, fig = '自作（建物の形はイメージ）'}) => {
  const t = useT();
  return <AbsoluteFill style={{background: C.bg, opacity: ease(t, at, 0.4), color: '#fff', padding: '96px 110px', boxSizing: 'border-box'}}>
    <div style={{fontWeight: 800, fontSize: 50, color: C.tenjin, marginBottom: 26}}>出典・クレジット</div>
    <div style={{fontSize: 36, lineHeight: 1.95}}><b>資料</b>　{src}<br />
      {map && <><b>空中写真</b>　国土地理院タイルを加工<br /></>}{photo && <><b>写真</b>　{photo}<br /></>}
      <b>ナレーション</b>　VOICEVOX:青山龍星<br /><b>図解</b>　{fig}<br /><b>調査時点</b>　2027年1月</div>
    <div style={{marginTop: 40, fontSize: 44, fontWeight: 800}}><span style={{background: C.tenjin, color: C.bg, borderRadius: 8, padding: '4px 20px 10px', marginRight: 24}}>次のテーマ</span>{next}</div>
  </AbsoluteFill>;
};
/** 場面を並べて、ナレーションとBGMを重ねる */
export const Film: React.FC<{no: string; timing: React.ComponentProps<typeof Narration>['timing']; end: number; scenes: [number, React.FC][]}> = ({no, timing, end, scenes}) => {
  const t = useT();
  return <AbsoluteFill style={{background: C.bg, fontFamily: 'NotoJP', fontWeight: 500}}>
    {scenes.map(([a, S], i) => <Range key={i} a={a} b={scenes[i + 1]?.[0] ?? end}><S /></Range>)}
    <Narration timing={timing} dir={no} /><Audio src={staticFile(`${no}/bgm.mp3`)} volume={0.5} />
    <AbsoluteFill style={{background: '#000', opacity: Math.max(lin(t, 0, 0.25, 1, 0), lin(t, end - 0.5, end, 0, 1))}} />
  </AbsoluteFill>;
};
