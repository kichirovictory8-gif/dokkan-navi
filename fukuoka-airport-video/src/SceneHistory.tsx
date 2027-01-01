import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import {C, CITY, Cam, Credit, Head, Layer, PT, Photo, at, ease, proj, smooth, span, useT} from './lib';

const Fields: React.FC<{t: number}> = ({t}) => {
  // 1944年のイメージ図: 田畑と家 → 飛行場
  const k = smooth(t, at('s3b', 2), 2.2), gone = smooth(t, at('s3b', 1) + 0.9, 1.2);
  const plots = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 13; c++) {
    const x = c * 160 - 60 + (r % 2) * 40, y = r * 135 + 40;
    plots.push(<rect key={`${r}-${c}`} x={x} y={y} width={150} height={125} rx={4} fill={['#6f9e5c', '#86b06a', '#9dbb6c', '#7aa765'][(r * 5 + c * 3) % 4]} />);
  }
  const houses = [[420, 330], [520, 400], [980, 300], [1080, 600], [700, 620], [1330, 420], [1420, 500], [860, 470]];
  return <AbsoluteFill style={{background: '#5c8450'}}>
    <svg width={1920} height={1080}>
      {plots}
      <path d="M-20,720 C400,640 600,800 1000,740 S1600,660 1950,760" stroke="#6fb3d6" strokeWidth={26} fill="none" opacity={1 - k * 0.6} />
      {houses.map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) scale(${1.35})`} opacity={1 - ease(gone * 2 - i * 0.12, 0, 0.6)}>
        <rect x={-26} y={-4} width={52} height={34} fill="#f0e3c8" /><path d="M-36,-2 L0,-34 L36,-2Z" fill="#8a5a3c" /><rect x={-7} y={10} width={14} height={20} fill="#6b4a35" /></g>)}
      <g transform="translate(930,440) rotate(14)">
        <rect x={-800 * k} y={-105} width={1600 * k} height={210} fill="#c9b48a" />
        <rect x={-740 * k} y={-52} width={1480 * k} height={104} fill="#5b626b" />
        <line x1={-700 * k} x2={700 * k} y1={0} y2={0} stroke="#fff" strokeWidth={7} strokeDasharray="50 34" />
      </g>
    </svg>
    <AbsoluteFill style={{background: 'linear-gradient(#0e1f2faa, #0e1f2f10 35%)'}} />
    <Credit>イメージ図（配置は実際と異なります）</Credit>
    <div style={{position: 'absolute', left: 960, top: 245, transform: 'translateX(-50%)', opacity: span(t, at('s3b', 1) - 0.1, at('s3b', 2) + 0.1), ...tag, background: C.field}}>家や田畑を強制的に収用</div>
    <div style={{position: 'absolute', left: 960, top: 180, transform: 'translateX(-50%)', textAlign: 'center', opacity: ease(t, at('s3b', 2) + 0.2), ...tag, background: C.air}}>
      <div style={{fontSize: 30, lineHeight: 1}}>むしろだ</div>席田飛行場</div>
  </AbsoluteFill>;
};
const tag: React.CSSProperties = {color: C.bg, fontWeight: 800, fontSize: 64, lineHeight: 1.15, padding: '14px 34px 20px', borderRadius: 14, whiteSpace: 'nowrap', boxShadow: '0 6px 24px #0006'};

const EV: [number, string, string, string, number][] = [
  [0.07, '1944年', '着工', 's3a', 0], [0.345, '1945年', '米軍が接収', 's3c', 0], [0.62, '1951年', '民間路線が開設', 's3c', 1], [0.89, '1972年', '返還・福岡空港に', 's3d', 0],
];
const Timeline: React.FC<{t: number}> = ({t}) => {
  const T = EV.map((e) => at(e[3], e[4]));
  T[2] = at('s3c', 1) + 1.5;
  const p = interpolate(t, [T[0] - 0.4, T[0] + 0.3, T[1] - 0.3, T[1] + 0.3, T[2] - 0.3, T[2] + 0.3, T[3] - 0.2, T[3] + 0.5], [0, .07, .07, .345, .345, .62, .62, .89], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const X = (v: number) => 120 + v * 1750;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 690, height: 390, background: C.bg}}>
    <svg width={1920} height={218} style={{position: 'absolute'}}>
      <line x1={60} x2={1860} y1={48} y2={48} stroke="#4a6580" strokeWidth={8} strokeLinecap="round" />
      <line x1={60} x2={X(p)} y1={48} y2={48} stroke={C.air} strokeWidth={10} strokeLinecap="round" />
      {EV.map((e, i) => <circle key={i} cx={X(e[0])} cy={48} r={16} fill={t > T[i] ? C.air : '#4a6580'} stroke="#fff" strokeWidth={t > T[i] ? 5 : 0} />)}
    </svg>
    {EV.map((e, i) => { const k = ease(t, T[i], 0.5); const cur = i === EV.length - 1 || t < T[i + 1]; return (
      <div key={i} style={{position: 'absolute', left: X(e[0]), top: 76, transform: `translate(-50%,${(1 - k) * 20}px)`, opacity: k * (cur ? 1 : 0.6), textAlign: 'center', whiteSpace: 'nowrap', color: '#fff'}}>
        <div style={{fontSize: 56, fontWeight: 800, lineHeight: 1.1, color: cur ? C.air : '#fff'}}>{e[1]}</div><div style={{fontSize: 36, fontWeight: 800}}>{e[2]}</div>
      </div>); })}
  </div>;
};

const CMP: Cam = {c: [130.4395, 33.5862], s: 1.12};
const CMP2: Cam = {c: [130.4395, 33.5862], s: 1.2};
const Compare: React.FC<{t: number}> = ({t}) => {
  const a = at('s3e');
  const k = smooth(t, a, 14);
  const cam: Cam = {c: CMP.c, s: CMP.s + (CMP2.s - CMP.s) * k};
  const wipe = smooth(t, at('s3f'), 3.4);
  const P = proj(cam), A = P(...PT.airport), H = P(...PT.hakata);
  const fl = ease(t, at('s3e', 1)) * (1 - ease(t, at('s3f') + 0.2, 0.5));
  // 農地が写っている範囲(1961-69年の空中写真で確認)
  const spots: [number, number, number, number][] = [[130.4362, 33.5965, 190, 130], [130.4405, 33.5785, 180, 110]];
  const lab: React.CSSProperties = {position: 'absolute', top: 140, fontWeight: 800, fontSize: 60, padding: '8px 30px 14px', borderRadius: 12, lineHeight: 1.1, whiteSpace: 'nowrap'};
  return <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
    <Layer cam={cam} src="img/old15.jpg" box={CITY} />
    <div style={{...lab, left: 48, background: C.paper, color: C.bg}}>1960年代</div>
    <svg width={1920} height={1080} style={{position: 'absolute', opacity: fl}}>
      {spots.map(([lo, la, rx, ry], i) => { const [x, y] = P(lo, la); return <ellipse key={i} cx={x} cy={y} rx={rx * 0.8} ry={ry * 0.8} fill={C.field} fillOpacity={0.28} stroke={C.field} strokeWidth={6} strokeDasharray="18 12" />; })}
    </svg>
    {spots.map(([lo, la], i) => { const [x, y] = P(lo, la); return <div key={i} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: fl, color: '#fff', fontWeight: 800, fontSize: 48, textShadow: '0 0 12px #000, 0 0 12px #000'}}>農地</div>; })}
    <AbsoluteFill style={{clipPath: `inset(0 0 0 ${(1 - wipe) * 100}%)`}}>
      <Layer cam={cam} src="img/now15.jpg" box={CITY} />
      <div style={{...lab, right: 60, background: C.air, color: C.bg}}>現在</div>
    </AbsoluteFill>
    {wipe > 0 && wipe < 1 && <div style={{position: 'absolute', left: (1 - wipe) * 1920 - 4, top: 0, bottom: 0, width: 8, background: '#fff'}} />}
    <div style={{position: 'absolute', left: A[0] + 24, top: A[1] - 20, transform: 'translate(-50%,-50%)', ...tag, fontSize: 48, padding: '8px 22px 13px', background: C.air, opacity: ease(t, a + 0.4)}}>空港</div>
    <div style={{position: 'absolute', left: H[0], top: H[1], transform: 'translate(-50%,-50%)', ...tag, fontSize: 48, padding: '8px 22px 13px', background: C.hakata, opacity: ease(t, a + 0.8)}}>博多駅</div>
    <div style={{position: 'absolute', right: 48, top: 130, width: 500, height: 406, borderRadius: 14, overflow: 'hidden', border: `8px solid ${C.field}`, opacity: fl, boxShadow: '0 8px 30px #000a'}}>
      <Img src={staticFile('img/field60s.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, background: C.field, color: C.bg, fontWeight: 800, fontSize: 34, padding: '4px 18px 8px'}}>拡大：空港の北西側</div></div>
    <Credit>空中写真：国土地理院（1961〜1969年／最新）</Credit>
  </AbsoluteFill>;
};

export const SceneHistory: React.FC = () => {
  const t = useT();
  const c = at('s3c') - 0.2, d = at('s3d') - 0.2, e = at('s3e') - 0.3;
  const f = (x: number) => interpolate(t, [x - 0.3, x], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill>
    <Fields t={t} />
    {t > c - 0.3 && <AbsoluteFill style={{opacity: f(c)}}><Photo src="img/f80.jpg" credit="板付基地の米軍機（1950年） 写真：米空軍" t={t} a={c} d={5} pos="50% 35%" style={{height: 690, filter: 'sepia(.15)'}} />
      <div style={{position: 'absolute', left: 60, top: 540, ...tag, fontSize: 56, background: C.paper, opacity: span(t, at('s3c', 1), d + 0.3)}}>米軍 板付基地<span style={{fontSize: 32}}>（いたづけ）</span></div></AbsoluteFill>}
    {t > d - 0.3 && <AbsoluteFill style={{opacity: f(d)}}><Photo src="img/runway.jpg" credit="福岡空港の滑走路と市街地（2013年） 写真：Chihaya Sta／CC BY-SA 3.0" t={t} a={d} d={7} pos="50% 60%" style={{height: 690}} />
      <div style={{position: 'absolute', left: 960, top: 130, transform: 'translateX(-50%)', ...tag, fontSize: 76, background: C.air, opacity: ease(t, at('s3d', 1))}}>「福岡空港」誕生</div></AbsoluteFill>}
    <Timeline t={t} />
    {t > e - 0.3 && <AbsoluteFill style={{opacity: f(e)}}><Compare t={t} /></AbsoluteFill>}
    <Head no="2" k={ease(t, at('s3a') - 0.3)}>{t < e ? 'はじまりは戦時中' : '街が空港を取り囲んだ'}</Head>
  </AbsoluteFill>;
};
