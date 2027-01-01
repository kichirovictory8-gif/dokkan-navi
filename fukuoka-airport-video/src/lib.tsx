import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timing from './timing.json';

export const C = {
  bg: '#0e1f2f', panel: '#16304a', paper: '#f5f1e8', dim: '#a9b8c6',
  air: '#ff8b3d', hakata: '#45d0c3', tenjin: '#ffd15c', danger: '#ff6b6b', field: '#7fb069',
};
export const FPS = 30;
/** 全体のテンポ。画面の動きはすべて「元の時間軸(秒)」で書き、ここでまとめて倍速にする */
export const TEMPO = 1.2;
/** 元の時間軸での長さ。実際の長さは DURATION / TEMPO = 102秒 */
export const DURATION = 122.4;
export const FRAMES = Math.round((DURATION / TEMPO) * FPS);

/** 元の時間軸での現在時刻(秒) */
export const useT = () => (useCurrentFrame() / useVideoConfig().fps) * TEMPO;
/** a秒からd秒かけて0→1 */
export const ease = (t: number, a: number, d = 0.6) =>
  interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 0.8, 0.3, 1)});
export const smooth = (t: number, a: number, d: number) =>
  interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
/** a〜b秒の間だけ表示(前後フェード) */
export const span = (t: number, a: number, b: number, f = 0.4) => Math.min(ease(t, a, f), 1 - ease(t, b - f, f));

const up = (v: number) => v * TEMPO;
export const lines = timing.lines.map((l) => ({
  ...l, start: up(l.start), dur: up(l.dur),
  segs: l.segs.map((s) => ({...s, at: up(s.at)})), caps: l.caps.map((c) => ({...c, at: up(c.at)})),
}));
/** ナレーションの文id(+句番号)の開始秒。図解はすべてこれに同期する */
export const at = (id: string, seg = 0) => lines.find((l) => l.id === id)!.segs[seg].at;
export const endOf = (id: string) => { const l = lines.find((x) => x.id === id)!; return l.start + l.dur; };

/* ---------- 地図(Webメルカトル z15ピクセル座標) ---------- */
export const W = (lon: number, lat: number): [number, number] => {
  const n = 2 ** 15 * 256;
  return [((lon + 180) / 360) * n, ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n];
};
export const PT = {
  airport: [130.4503, 33.5860] as [number, number], // 滑走路中央付近
  hakata: [130.4206, 33.5898] as [number, number],
  tenjin: [130.3989, 33.5914] as [number, number],
};
export type Cam = {c: [number, number]; s: number};
export const mixCam = (a: Cam, b: Cam, k: number): Cam => {
  const s = Math.exp(Math.log(a.s) * (1 - k) + Math.log(b.s) * k);
  // ズームしながら目標が自然に中心へ来るように補間
  const kk = Math.abs(a.s - b.s) < 1e-6 ? k : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
  return {s, c: [a.c[0] + (b.c[0] - a.c[0]) * kk, a.c[1] + (b.c[1] - a.c[1]) * kk]};
};
export const proj = (cam: Cam) => {
  const [cx, cy] = W(...cam.c);
  return (lon: number, lat: number): [number, number] => {
    const [x, y] = W(lon, lat);
    return [(x - cx) * cam.s + 960, (y - cy) * cam.s + 540];
  };
};
const WIDE = [129.95, 33.85, 130.92, 33.38];
const MIDBOX = [130.25, 33.71863, 130.62, 33.46];
export const CITY = [130.365, 33.635, 130.487, 33.5558];
export const Layer: React.FC<{cam: Cam; src: string; box: number[]; style?: React.CSSProperties}> = ({cam, src, box, style}) => {
  const P = proj(cam); const [x0, y0] = P(box[0], box[1]); const [x1, y1] = P(box[2], box[3]);
  return <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: x1 - x0, height: y1 - y0, transform: `translate(${x0}px,${y0}px)`, maxWidth: 'none', ...style}} />;
};
export const BaseMap: React.FC<{cam: Cam; dim?: number}> = ({cam, dim = 0.35}) => (
  <AbsoluteFill style={{background: '#04285a', overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'saturate(0.75)'}}>
      <Layer cam={cam} src="img/wide12.jpg" box={WIDE} />
      <Layer cam={cam} src="img/mid14.webp" box={MIDBOX} style={{opacity: interpolate(cam.s, [0.17, 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      <Layer cam={cam} src="img/now15.webp" box={CITY} style={{opacity: interpolate(cam.s, [0.25, 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: C.bg, opacity: dim}} />
  </AbsoluteFill>
);

export const Pin: React.FC<{x: number; y: number; color: string; label: string; k: number; side?: 'up' | 'down'; size?: number}> = ({x, y, color, label, k, side = 'up', size = 46}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: k}}>
    <div style={{position: 'absolute', width: 30, height: 30, left: -15, top: -15, borderRadius: 30, background: color, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${0.3 + 0.7 * k})`}} />
    <div style={{position: 'absolute', [side === 'up' ? 'bottom' : 'top']: 30 + (1 - k) * 20, left: 0, transform: 'translateX(-50%)', background: color, color: C.bg, fontWeight: 800, fontSize: size, lineHeight: 1, padding: '12px 22px 15px', borderRadius: 10, whiteSpace: 'nowrap', boxShadow: '0 4px 18px #0007'}}>{label}</div>
  </div>
);

/** 写真(ゆっくりズーム)+出典表示 */
export const Photo: React.FC<{src: string; credit: string; t: number; a: number; d: number; pos?: string; from?: number; to?: number; style?: React.CSSProperties}> = ({src, credit, t, a, d, pos = '50% 50%', from = 1.04, to = 1.12, style}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: C.bg, ...style}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${interpolate(t, [a, a + d], [from, to])})`}} />
    {credit && <Credit>{credit}</Credit>}
  </AbsoluteFill>
);
export const Credit: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', right: 28, top: 24, fontSize: 22, color: '#fff', background: '#0e1f2fbb', padding: '5px 14px 7px', borderRadius: 6}}>{children}</div>
);
export const Note: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: 60, bottom: 176, fontSize: 24, color: '#e4eaf0', background: '#0e1f2fcc', padding: '5px 14px 7px', borderRadius: 6, ...style}}>{children}</div>
);
export const Head: React.FC<{no: string; children: React.ReactNode; k: number}> = ({no, children, k}) => (
  <div style={{position: 'absolute', left: 48, top: 36, display: 'flex', alignItems: 'center', gap: 20, background: '#0e1f2fd0', padding: '10px 26px 12px 12px', borderRadius: 12, opacity: k, transform: `translateX(${(1 - k) * -40}px)`}}>
    <div style={{background: C.air, color: C.bg, fontWeight: 800, fontSize: 34, padding: '8px 18px 11px', borderRadius: 8, lineHeight: 1}}>{no}</div>
    <div style={{color: '#fff', fontWeight: 800, fontSize: 46, lineHeight: 1, textShadow: '0 2px 14px #000a'}}>{children}</div>
  </div>
);

export const Captions: React.FC = () => {
  const t = useT();
  const caps = lines.flatMap((l) => l.caps.map((c, i) => ({...c, end: l.caps[i + 1]?.at ?? l.start + l.dur + 0.25})));
  const c = caps.find((x) => t >= x.at - 0.03 && t < x.end);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 48, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: '#081420e0', color: '#fff', fontWeight: 800, fontSize: 56, lineHeight: 1.25, padding: '12px 36px 18px', borderRadius: 12, whiteSpace: 'nowrap'}}>{c.text.replace(/。$/, '')}</div>
    </div>
  );
};
