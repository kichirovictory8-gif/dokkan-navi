/** 全動画で使う共通部品。時刻はすべて実時間の秒 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const C = {
  bg: '#0e1f2f', panel: '#16304a', paper: '#f5f1e8', dim: '#a9b8c6',
  air: '#ff8b3d', hakata: '#45d0c3', tenjin: '#ffd15c', danger: '#ff6b6b', field: '#7fb069',
};
export const FPS = 30;
export const useT = () => useCurrentFrame() / FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** a秒からd秒かけて0→1 */
export const ease = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.bezier(0.22, 0.8, 0.3, 1)});
export const smooth = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lin = (t: number, a: number, b: number, x: number, y: number) => interpolate(t, [a, b], [x, y], clamp);

/* ---------- ナレーションとの同期 ---------- */
type Timing = {end: number; lines: {id: string; text: string; start: number; dur: number; segs: {text: string; at: number}[]; caps: {text: string; at: number}[]}[]};
/** at('文id', 句番号) = その句を読み始める時刻 */
export const sync = (timing: Timing) => {
  const get = (id: string) => { const l = timing.lines.find((x) => x.id === id); if (!l) throw new Error('文idがありません: ' + id); return l; };
  return {
    at: (id: string, seg = 0) => { const s = get(id).segs[seg]; if (!s) throw new Error(`句がありません: ${id}-${seg}`); return s.at; },
    endOf: (id: string) => get(id).start + get(id).dur,
  };
};
export const Narration: React.FC<{timing: Timing; dir: string}> = ({timing, dir}) => {
  const t = useT();
  const caps = timing.lines.flatMap((l) => l.caps.map((c, i) => ({...c, end: l.caps[i + 1]?.at ?? l.start + l.dur + 0.25})));
  const c = caps.find((x) => t >= x.at - 0.03 && t < x.end);
  return <>
    {timing.lines.map((l) => <Sequence key={l.id} from={Math.round(l.start * FPS)} layout="none"><Audio src={staticFile(`${dir}/audio/${l.id}.wav`)} /></Sequence>)}
    {c && <div style={{position: 'absolute', left: 0, right: 0, bottom: 48, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: '#081420e0', color: '#fff', fontWeight: 800, fontSize: 56, lineHeight: 1.25, padding: '12px 36px 18px', borderRadius: 12, whiteSpace: 'nowrap'}}>{c.text.replace(/。$/, '')}</div>
    </div>}
  </>;
};

export const loadFonts = () => {
  if (typeof document === 'undefined') return;
  const h = delayRender('fonts');
  Promise.all([['500', 'NotoSansJP_500Medium'], ['800', 'NotoSansJP_800ExtraBold']].map(async ([w, f]) => {
    document.fonts.add(await new FontFace('NotoJP', `url(${staticFile(`fonts/${f}.ttf`)})`, {weight: w}).load());
  })).then(() => continueRender(h));
};
/** a〜b秒の間だけ表示(入りだけ短いフェード) */
export const Range: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  if (t < a - 0.3 || t > b) return null;
  return <AbsoluteFill style={{opacity: a <= 0 ? 1 : lin(t, a - 0.3, a, 0, 1)}}>{children}</AbsoluteFill>;
};

/* ---------- 地図(Webメルカトル z15ピクセル座標) ---------- */
export type LL = [number, number];
export const W = (lon: number, lat: number): LL => {
  const n = 2 ** 15 * 256;
  return [((lon + 180) / 360) * n, ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n];
};
/** 福岡市付近での、z15の1ピクセルあたりのメートル */
export const M_PER_PX = (156543.034 * Math.cos((33.59 * Math.PI) / 180)) / 2 ** 15;
export const PT = {airport: [130.4503, 33.5860] as LL, hakata: [130.4206, 33.5898] as LL, tenjin: [130.3989, 33.5914] as LL};
export type Cam = {c: LL; s: number};
export const mixCam = (a: Cam, b: Cam, k: number): Cam => {
  const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), k));
  const kk = Math.abs(a.s - b.s) < 1e-6 ? k : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
  return {s, c: [lerp(a.c[0], b.c[0], kk), lerp(a.c[1], b.c[1], kk)]};
};
/** w,h は地図を置く面の大きさ */
export const proj = (cam: Cam, w = 1920, h = 1080) => {
  const [cx, cy] = W(...cam.c);
  return (lon: number, lat: number): LL => { const [x, y] = W(lon, lat); return [(x - cx) * cam.s + w / 2, (y - cy) * cam.s + h / 2]; };
};
const LAYERS: [string, number[], number[] | null][] = [
  ['map/wide12.jpg', [129.95, 33.85, 130.92, 33.38], null],
  ['map/mid14.webp', [130.25, 33.71863, 130.62, 33.46], [0.17, 0.3]],
  ['map/now15.webp', [130.365, 33.635, 130.487, 33.5558], [0.25, 0.5]],
  ['map/core17.webp', [130.386, 33.602, 130.434, 33.577], [1.05, 1.7]], // 都心(天神〜博多駅)
];
export const BaseMap: React.FC<{cam: Cam; dim?: number; w?: number; h?: number}> = ({cam, dim = 0.35, w = 1920, h = 1080}) => {
  const P = proj(cam, w, h);
  return <div style={{position: 'absolute', width: w, height: h, background: '#04285a', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, filter: 'saturate(0.75)'}}>
      {LAYERS.map(([src, b, f]) => { const [x0, y0] = P(b[0], b[1]), [x1, y1] = P(b[2], b[3]); return (
        <Img key={src} src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: x1 - x0, height: y1 - y0, transform: `translate(${x0}px,${y0}px)`, maxWidth: 'none', opacity: f ? lin(cam.s, f[0], f[1], 0, 1) : 1}} />); })}
    </div>
    <div style={{position: 'absolute', inset: 0, background: C.bg, opacity: dim}} />
  </div>;
};

/* ---------- 画面の部品 ---------- */
export const Tag: React.FC<{x: number; y: number; color?: string; fg?: string; size?: number; k?: number; children: React.ReactNode}> = ({x, y, color = C.tenjin, fg = C.bg, size = 48, k = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - k) * 18}px)`, opacity: k, background: color, color: fg, fontWeight: 800, fontSize: size, lineHeight: 1.15, padding: '0.16em 0.5em 0.28em', borderRadius: 12, whiteSpace: 'nowrap', textAlign: 'center', boxShadow: '0 4px 18px #0006'}}>{children}</div>
);
export const Photo: React.FC<{src: string; t: number; a: number; d: number; pos?: string; from?: number; to?: number}> = ({src, t, a, d, pos = '50% 50%', from = 1.04, to = 1.12}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: C.bg}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${interpolate(t, [a, a + d], [from, to])})`}} />
  </AbsoluteFill>
);
export const Credit: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', right: 28, top: 24, fontSize: 22, color: '#fff', background: '#0e1f2fbb', padding: '5px 14px 7px', borderRadius: 6}}>{children}</div>
);
export const Note: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 48, bottom: 170, fontSize: 24, color: '#e4eaf0', background: '#0e1f2fcc', padding: '5px 14px 7px', borderRadius: 6}}>{children}</div>
);
export const Head: React.FC<{no: string; children: React.ReactNode; k: number; color?: string}> = ({no, children, k, color = C.air}) => (
  <div style={{position: 'absolute', left: 48, top: 36, display: 'flex', alignItems: 'center', gap: 20, background: '#0e1f2fd0', padding: '10px 26px 12px 12px', borderRadius: 12, opacity: k, transform: `translateX(${(1 - k) * -40}px)`}}>
    <div style={{background: color, color: C.bg, fontWeight: 800, fontSize: 34, padding: '8px 18px 11px', borderRadius: 8, lineHeight: 1}}>{no}</div>
    <div style={{color: '#fff', fontWeight: 800, fontSize: 46, lineHeight: 1}}>{children}</div>
  </div>
);
/** 右向きの飛行機(SVGの中で使う) */
export const Plane: React.FC<{x: number; y: number; s?: number; r?: number; flip?: boolean}> = ({x, y, s = 1, r = 0, flip}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${flip ? -s : s},${s})`}>
    <path d="M-120,-44 L-92,-8 L-70,-12 L-98,-46Z" fill="#dfe7ee" /><path d="M-118,-6 Q-110,-20 -70,-20 L80,-20 Q116,-16 124,0 Q110,16 70,16 L-60,16 Q-104,12 -118,-6Z" fill="#fff" />
    <path d="M-16,4 L-64,48 L-40,48 L36,6Z" fill="#c4d0da" /><path d="M78,-18 L98,-15 L106,-7 L82,-7Z" fill={C.bg} />
    {[-50, -30, -10, 10, 30, 50].map((v) => <circle key={v} cx={v} cy={-6} r={4} fill={C.bg} />)}
  </g>
);
/** 窓つきのビル。x=中心, y=地面, w×h(px) */
export const Tower: React.FC<{x: number; y: number; w: number; h: number; fill: string; floor?: number; win?: string}> = ({x, y, w, h, fill, floor = 24, win = '#0e1f2f55'}) => (
  <g><rect x={x - w / 2} y={y - h} width={w} height={h} fill={fill} />
    {Array.from({length: Math.max(0, Math.floor((h - 10) / floor))}).map((_, i) => <rect key={i} x={x - w / 2 + 12} y={y - h + 10 + i * floor} width={w - 24} height={floor * 0.48} fill={win} />)}</g>
);
