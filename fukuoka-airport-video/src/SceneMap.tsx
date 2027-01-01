import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BaseMap, C, Cam, Head, Note, PT, Photo, Pin, at, ease, mixCam, proj, smooth, span, useT} from './lib';
import wards from './wards.json';

const WIDE: Cam = {c: [130.33, 33.61], s: 0.105};
const MID: Cam = {c: [130.4245, 33.5868], s: 1.0};
const SUB: Cam = {c: [130.4250, 33.5900], s: 1.12};

const Path: React.FC<{pts: [number, number][]; k: number; color: string; w?: number; dash?: string}> = ({pts, k, color, w = 9, dash}) => {
  const d = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L');
  const id = 'm' + color.slice(1) + w;
  return <g>
    <mask id={id} maskUnits="userSpaceOnUse" x={-500} y={-500} width={3000} height={2200}><path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={w + 14} strokeDasharray="1 1" strokeDashoffset={1 - k} /></mask>
    <g mask={`url(#${id})`}><path d={d} fill="none" stroke="#0a1826" strokeWidth={w + 7} strokeLinejoin="round" /><path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" /></g>
  </g>;
};

// 地下鉄空港線(地理院地図をもとにした概略ルート)
const SUBWAY: [number, number][] = [[130.4484, 33.5972], [130.4386, 33.5977], [130.4355, 33.5966], [130.4310, 33.5901], [130.4281, 33.5885], [130.4225, 33.5897], [130.4196, 33.5902], [130.4170, 33.5930], [130.4140, 33.5938], [130.4068, 33.5944], [130.4040, 33.5930], [130.4012, 33.5916], [130.3989, 33.5914]];
const ST = {air: SUBWAY[0], hakata: SUBWAY[6], tenjin: SUBWAY[12]};

export const SceneMap: React.FC<{part: 'intro' | 'geo'}> = ({part}) => {
  const t = useT();
  if (part === 'intro') {
    const cam = mixCam(WIDE, MID, smooth(t, 1.0, 3.6));
    const P = proj(cam);
    const o = 1 - ease(t, 3.0, 0.8);
    return <AbsoluteFill>
      <BaseMap cam={cam} dim={0.2} />
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: ease(t, 0.2, 0.5) * o}}>
        {(wards as [number, number][][]).map((w, i) => <path key={i} d={'M' + w.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z'} fill={C.air} fillOpacity={0.16} stroke="#fff" strokeWidth={2.5} />)}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 96, textShadow: '0 4px 30px #000', opacity: o * ease(t, 0.2, 0.5)}}>福岡市</div>
      <Pin {...xy(P(...PT.airport))} color={C.air} label="福岡空港" k={ease(t, 2.0)} side="down" size={56} />
      <Pin {...xy(P(...PT.hakata))} color={C.hakata} label="博多駅" k={ease(t, 3.2)} size={50} />
      <Pin {...xy(P(...PT.tenjin))} color={C.tenjin} label="天神" k={ease(t, 3.9)} size={50} />
      <Gsi>写真：国土地理院</Gsi>
    </AbsoluteFill>;
  }
  const s = at('s2b');
  const cam = mixCam(MID, SUB, smooth(t, s - 0.5, 1.4));
  const P = proj(cam);
  const A = P(...PT.airport), H = P(...PT.hakata), T = P(...PT.tenjin);
  const dist = span(t, at('s2a') - 1, s - 0.05, 0.4), sub = ease(t, s - 0.1, 0.5);
  const kh = smooth(t, at('s2a', 1), 1.6), kt = smooth(t, at('s2a', 2), 1.4);
  const big = (x: number, y: number, txt: string, n: string, u: string, color: string, k: number) => (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * k})`, opacity: k, background: '#0e1f2fe8', border: `4px solid ${color}`, borderRadius: 16, padding: '10px 28px 18px', color: '#fff', textAlign: 'center', whiteSpace: 'nowrap'}}>
      <span style={{fontSize: 34}}>{txt}</span><span style={{fontSize: 88, fontWeight: 800, color, lineHeight: 1, margin: '0 6px'}}>{n}</span><span style={{fontSize: 42, fontWeight: 800}}>{u}</span>
    </div>);
  const pts = SUBWAY.map((p) => P(...p)), iH = 6;
  const a5 = at('s2b', 1), a11 = at('s2b', 2);
  return <AbsoluteFill>
    <BaseMap cam={cam} dim={0.42} />
    <Head no="1" k={ease(t, at('s2a') - 0.3)}>空港は、どれくらい近い？</Head>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <g opacity={dist}>
        <Path pts={[[A[0], A[1] + 14], [T[0], T[1] + 14]]} k={kt} color={C.tenjin} w={8} />
        <Path pts={[A, H]} k={kh} color={C.hakata} w={10} />
      </g>
      <g opacity={sub}>
        <Path pts={pts.slice(iH)} k={smooth(t, a11, 1.3)} color={C.tenjin} w={14} />
        <Path pts={pts.slice(0, iH + 1)} k={smooth(t, s, a5 - s + 1)} color={C.hakata} w={13} />
      </g>
    </svg>
    <div style={{opacity: dist}}>
      <Pin {...xy(A)} color={C.air} label="福岡空港" k={1} size={54} side="up" />
      <Pin {...xy(H)} color={C.hakata} label="博多駅" k={1} size={50} />
      <Pin {...xy(T)} color={C.tenjin} label="天神" k={1} size={50} />
      {big((A[0] + H[0]) / 2 + 20, 700, '空港から直線 約', '3', 'km', C.hakata, ease(t, at('s2a', 1) + 1))}
      {big((A[0] + T[0]) / 2 - 360, 700, '空港から直線 約', '5', 'km', C.tenjin, ease(t, at('s2a', 2) + 0.8))}
    </div>
    <div style={{opacity: sub}}>
      <Pin {...xy(P(...ST.air))} color={C.air} label="福岡空港駅" k={1} size={48} />
      <Pin {...xy(P(...ST.hakata))} color={C.hakata} label="博多駅" k={1} size={50} side="down" />
      <Pin {...xy(P(...ST.tenjin))} color={C.tenjin} label="天神駅" k={1} size={50} side="down" />
      {big(1330, 700, '空港から地下鉄 約', '5', '分', C.hakata, ease(t, a5 + 0.6))}
      {big(600, 730, '空港から地下鉄 約', '11', '分', C.tenjin, ease(t, a11 + 0.6))}
    </div>
    <Note style={{opacity: ease(t, at('s2a') + 1)}}>{t < s ? '距離：滑走路中央から各駅までの直線（地図上で計測）' : '所要時間：内閣府 国家戦略特区資料（2017年）／路線は概略'}</Note>
    <Gsi>写真：国土地理院</Gsi>
  </AbsoluteFill>;
};
const Gsi: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', right: 28, top: 24, fontSize: 22, color: '#fff', background: '#0e1f2fbb', padding: '5px 14px 7px', borderRadius: 6}}>{children}</div>;
const xy = (p: [number, number]) => ({x: p[0], y: p[1]});

export const SceneQuestion: React.FC = () => {
  const t = useT(); const a = at('s1b'); const k = ease(t, a, 0.5), k2 = ease(t, at('s1b', 2), 0.5);
  return <AbsoluteFill>
    <Photo src="img/runway.jpg" credit="" t={t} a={a} d={7} from={1.02} to={1.14} />
    <AbsoluteFill style={{background: 'linear-gradient(#0e1f2fe6, #0e1f2fc8 42%, #0e1f2f22 64%)'}} />
    <Gsi>福岡空港の滑走路と市街地（2013年） 写真：Chihaya Sta／CC BY-SA 3.0</Gsi>
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', color: '#fff', fontWeight: 800, textShadow: '0 4px 24px #000a'}}>
      <div style={{fontSize: 92, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>なぜ福岡空港は</div>
      <div style={{fontSize: 120, lineHeight: 1.3, opacity: k2, transform: `translateY(${(1 - k2) * 30}px)`}}><span style={{color: C.air}}>都心のすぐ近く</span>にあるのか？</div>
    </div>
  </AbsoluteFill>;
};
