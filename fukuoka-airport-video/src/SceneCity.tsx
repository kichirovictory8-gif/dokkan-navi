import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C, Credit, Head, Note, Photo, at, ease, smooth, useT} from './lib';

// 福岡市「福岡空港」2026年5月14日更新ページより(万人・暦年)
const PAX: [number, number][] = [[2010, 1634], [2011, 1539], [2012, 1742], [2013, 1895], [2014, 1970], [2015, 2097], [2016, 2199], [2017, 2380], [2018, 2464], [2019, 2468], [2020, 958], [2021, 848], [2022, 1482], [2023, 2408], [2024, 2676], [2025, 2840]];

const Pax: React.FC<{t: number}> = ({t}) => {
  const a = at('s4a', 0), hi = ease(t, at('s4a', 2), 0.6);
  const n = Math.round(interpolate(t, [at('s4a', 2), at('s4a', 3) + 0.9], [0, 2840], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const base = 790, sc = 0.172;
  return <AbsoluteFill style={{background: C.bg}}>
    <div style={{position: 'absolute', left: 90, top: 155, color: C.dim, fontSize: 38}}>福岡空港の乗降客数（年間）</div>
    <div style={{position: 'absolute', left: 90, top: 205, color: '#fff', opacity: ease(t, at('s4a', 2), 0.4), whiteSpace: 'nowrap'}}>
      <span style={{fontSize: 42, fontWeight: 800}}>2025年　約</span><span style={{fontSize: 150, fontWeight: 800, color: C.air, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString()}</span><span style={{fontSize: 60, fontWeight: 800}}>万人</span>
      <div style={{display: 'inline-block', marginLeft: 30, fontSize: 46, fontWeight: 800, color: C.bg, background: C.tenjin, borderRadius: 10, padding: '4px 22px 10px', opacity: hi, transform: 'translateY(-16px)'}}>過去最高</div>
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <line x1={80} x2={1840} y1={base} y2={base} stroke="#4a6580" strokeWidth={4} />
      {PAX.map(([y, v], i) => { const k = ease(t, a + i * 0.11, 0.7), last = y === 2025, h = v * sc * k, x = 100 + i * 108;
        return <g key={y}><rect x={x} y={base - h} width={80} height={h} rx={6} fill={last ? C.air : '#4f7191'} />
          {(y % 5 === 0) && <text x={x + 40} y={base + 42} textAnchor="middle" fontSize={34} fill={last ? C.air : C.dim} fontWeight={last ? 800 : 500}>{y}年</text>}</g>; })}
    </svg>
    <Note style={{bottom: 160, background: 'none', right: 60, left: 'auto', color: C.dim}}>出典：福岡市（2026年5月更新）／2020〜22年はコロナ禍の時期</Note>
  </AbsoluteFill>;
};

const Noise: React.FC<{t: number}> = ({t}) => {
  const a = at('s4b'), k7 = smooth(t, at('s4b', 2), 2), kb = ease(t, at('s4b', 3), 0.5);
  const px = interpolate(t, [a - 0.5, a + 11], [-300, 1050]), py = interpolate(t, [a - 0.5, a + 11], [190, 330]);
  const R = 150, cx = 1560, cy = 400;
  const arc = (h0: number, h1: number) => { const A = (h: number) => (h / 24) * 2 * Math.PI - Math.PI / 2; const p = (h: number) => `${cx + R * Math.cos(A(h))},${cy + R * Math.sin(A(h))}`; return `M${p(h0)}A${R},${R} 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${p(h1)}`; };
  const houses = [150, 330, 520, 720, 900, 1080];
  return <AbsoluteFill style={{background: 'linear-gradient(#17395a, #2d5d83 70%)'}}>
    <svg width={1920} height={1080}>
      {[260, 440, 610, 800, 980].map((x, i) => <rect key={x} x={x} y={600 - (i % 3) * 40} width={110} height={300} fill="#214766" />)}
      <rect y={820} width={1920} height={260} fill="#173248" />
      {[0, 1, 2, 3].map((i) => { const q = ((t * 0.55 + i / 4) % 1); return <path key={i} d={`M${px - 90 - q * 170},${py + 60 + q * 260} Q${px},${py + 130 + q * 360} ${px + 90 + q * 170},${py + 60 + q * 260}`} fill="none" stroke={C.danger} strokeWidth={9} opacity={(1 - q) * 0.9} strokeLinecap="round" />; })}
      <g transform={`translate(${px},${py}) rotate(5) scale(1.5)`}>
        <path d="M-120,-44 L-92,-8 L-70,-12 L-98,-46Z" fill="#dfe7ee" /><path d="M-118,-6 Q-110,-20 -70,-20 L80,-20 Q116,-16 124,0 Q110,16 70,16 L-60,16 Q-104,12 -118,-6Z" fill="#fff" />
        <path d="M-16,4 L-64,52 L-40,52 L36,6Z" fill="#c4d0da" /><path d="M78,-18 L98,-15 L106,-7 L82,-7Z" fill={C.bg} />
        {[-50, -30, -10, 10, 30, 50].map((x) => <circle key={x} cx={x} cy={-6} r={4} fill={C.bg} />)}
      </g>
      {houses.map((x, i) => <g key={x} transform={`translate(${x},${780})`}>
        <rect x={-58} y={-30} width={116} height={90} fill={C.paper} /><path d="M-78,-28 L0,-96 L78,-28Z" fill={['#b5654a', '#7a5c48', '#a8763e'][i % 3]} />
        <rect x={-34} y={-8} width={30} height={30} fill="#8fc3e0" /><rect x={10} y={-2} width={28} height={62} fill="#8a6a50" />
        <path d="M-96,62 V-34 L0,-120 L96,-34 V62" fill="none" stroke={C.hakata} strokeWidth={9} opacity={kb} strokeLinejoin="round" /></g>)}
      <g opacity={ease(t, at('s4b', 2) - 0.3)}>
        <circle cx={cx} cy={cy} r={R + 62} fill="#0e1f2fee" /><circle cx={cx} cy={cy} r={R} fill="none" stroke="#3b5570" strokeWidth={38} />
        <path d={arc(7, 7 + 15 * Math.max(k7, 0.01))} fill="none" stroke={C.tenjin} strokeWidth={38} />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={58} fontWeight={800} fill="#fff">7–22時</text><text x={cx} y={cy + 46} textAnchor="middle" fontSize={32} fill="#fff">利用時間</text>
      </g>
    </svg>
    <div style={{position: 'absolute', left: 615, top: 585, transform: 'translateX(-50%)', background: C.hakata, color: C.bg, fontWeight: 800, fontSize: 50, padding: '6px 26px 12px', borderRadius: 10, opacity: kb}}>住宅の防音工事・移転補償など</div>
    <Note style={{left: 'auto', right: 60, bottom: 180}}>出典：国土交通省・福岡市資料</Note>
  </AbsoluteFill>;
};

const Height: React.FC<{t: number}> = ({t}) => {
  // 制限表面: 4kmまで標高54.1m(水平表面)、その外側は1/50で標高160mまで(円錐表面)
  const X = (km: number) => 1720 - km * 218, Y = (m: number) => 790 - m * 3.3;
  const k = smooth(t, at('s4c', 1), 2.2), b = ease(t, at('s4c', 0), 0.7);
  const Lim = (km: number) => (km <= 4 ? 54.1 : 54.1 + (km - 4) * 20);
  const far = 7.6;
  const bl = (km: number, h: number, w: number, col: string) => <g key={km}><rect x={X(km) - w / 2} y={Y(5 + h * b)} width={w} height={h * b * 3.3 + 17} fill={col} />{Array.from({length: Math.floor(h / 9)}).map((_, i) => <rect key={i} x={X(km) - w / 2 + 10} y={Y(h - i * 9)} width={w - 20} height={9} fill="#ffffff30" opacity={b} />)}</g>;
  return <AbsoluteFill style={{background: 'linear-gradient(#17395a, #2d5d83 75%)'}}>
    <svg width={1920} height={1080}>
      <clipPath id="w"><rect x={1920 - 1920 * k} width={1920} height={1080} /></clipPath>
      <g clipPath="url(#w)">
        <path d={`M${X(0)},0 H${X(far) - 200} V${Y(Lim(far))} L${X(far)},${Y(Lim(far))} L${X(4)},${Y(54.1)} L${X(0.55)},${Y(54.1)} L${X(0.15)},${Y(6)} H1920 V0Z`} fill={C.danger} opacity={0.2} />
        <path d={`M${X(far)},${Y(Lim(far))} L${X(4)},${Y(54.1)} L${X(0.55)},${Y(54.1)} L${X(0.15)},${Y(6)}`} fill="none" stroke={C.danger} strokeWidth={9} strokeDasharray="26 14" />
      </g>
      <rect y={788} width={1920} height={300} fill="#173248" />
      {[6.9, 6.4, 5.9].map((k0, i) => bl(k0, [78, 66, 70][i], 76, '#54738f'))}
      {[5.2, 4.83, 4.45].map((k0, i) => bl(k0, [60, 65, 55][i], 76, C.tenjin))}
      {[3.15, 2.8, 2.45].map((k0, i) => bl(k0, [42, 49, 45][i], 76, C.hakata))}
      {[1.9, 1.5].map((k0, i) => bl(k0, [22, 16][i], 70, '#54738f'))}
      <rect x={X(0.35)} y={780} width={260} height={16} fill="#c8d2dc" />
      <g transform={`translate(${X(0.1)},740) rotate(-8) scale(.9)`}><path d="M-120,-44 L-92,-8 L-70,-12 L-98,-46Z" fill="#dfe7ee" /><path d="M-118,-6 Q-110,-20 -70,-20 L80,-20 Q116,-16 124,0 Q110,16 70,16 L-60,16 Q-104,12 -118,-6Z" fill="#fff" /><path d="M-16,4 L-64,40 L-40,40 L36,6Z" fill="#c4d0da" /></g>
      {([[4.83, '天神', C.tenjin], [2.8, '博多駅', C.hakata], [0.25, '空港', C.air]] as [number, string, string][]).map(([x, s, c]) => <text key={s} x={X(x)} y={852} fontSize={50} fontWeight={800} textAnchor="middle" fill={c}>{s}</text>)}
    </svg>
    <div style={{position: 'absolute', left: 1010, top: 300, color: '#fff', fontWeight: 800, fontSize: 50, opacity: ease(t, at('s4c', 1) + 0.5), whiteSpace: 'nowrap', textShadow: '0 2px 12px #0008'}}>この線より上には、原則建てられない</div>
    <div style={{position: 'absolute', left: X(2.8), top: 480, transform: 'translateX(-50%)', color: C.bg, background: C.hakata, fontWeight: 800, fontSize: 44, padding: '4px 20px 10px', borderRadius: 10, opacity: ease(t, at('s4c', 2)), whiteSpace: 'nowrap'}}>地上 約50mまで</div>
    <div style={{position: 'absolute', left: X(5.35), top: 395, transform: 'translateX(-50%)', color: C.bg, background: C.tenjin, fontWeight: 800, fontSize: 44, padding: '4px 20px 10px', borderRadius: 10, opacity: ease(t, at('s4c', 2) + 0.8), whiteSpace: 'nowrap'}}>約65〜75mまで</div>
    <Note style={{bottom: 160, top: 'auto'}}>2014年時点（福岡市資料）をもとにした模式図。高さは強調</Note>
  </AbsoluteFill>;
};

const Relax: React.FC<{t: number}> = ({t}) => {
  const a = at('s4d'), b = at('s4d', 1);
  const k1 = ease(t, a, 0.6), k2 = smooth(t, b - 1.2, 1.6);
  const sc = 4.1, base = 800, h = 67 + (115 - 67) * k2;
  return <AbsoluteFill>
    <Photo src="img/tenjin.jpg" credit="" t={t} a={a} d={7} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #0e1f2f40, #0e1f2fd8 55%)'}} />
    <Credit>天神・渡辺通り（2008年） 写真：JKT-c／CC BY 3.0</Credit>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <rect x={1040} y={base - 67 * sc * k1} width={210} height={67 * sc * k1} fill="#7f97ad" />
      <rect x={1450} y={base - h * sc * k1} width={210} height={h * sc * k1} fill={C.tenjin} opacity={k2} />
      <path d={`M1275,${base - 67 * sc / 2} H1400 m-28,-24 l30,24 l-30,24`} stroke="#fff" strokeWidth={10} fill="none" opacity={k2} strokeLinecap="round" />
      <line x1={980} x2={1740} y1={base} y2={base} stroke="#fff" strokeWidth={5} />
      <g fontWeight={800} textAnchor="middle" fill="#fff">
        <text x={1145} y={base - 67 * sc - 24} fontSize={64} opacity={k1}>約67m</text><text x={1555} y={base - h * sc - 24} fontSize={76} fill={C.tenjin} opacity={k2}>最大 約115m</text>
        <text x={1145} y={base + 52} fontSize={40} opacity={k1}>緩和前</text><text x={1555} y={base + 52} fontSize={40} opacity={k2}>2017年〜</text>
      </g>
    </svg>
    <div style={{position: 'absolute', left: 90, top: 400, color: '#fff', fontWeight: 800, fontSize: 64, lineHeight: 1.35, textShadow: '0 2px 18px #000', opacity: k1}}>天神の高さ制限を<br /><span style={{color: C.tenjin}}>段階的に緩和</span></div>
    <Note style={{bottom: 176}}>天神明治通り地区の例（115mは渡辺通り西側）　出典：福岡市</Note>
  </AbsoluteFill>;
};

export const SceneCity: React.FC = () => {
  const t = useT();
  const cut = (x: number) => interpolate(t, [x - 0.3, x], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const n = at('s4b') - 0.15, h = at('s4c') - 0.15, r = at('s4d') - 0.15;
  return <AbsoluteFill>
    <Pax t={t} />
    {t > n - 0.3 && <AbsoluteFill style={{opacity: cut(n)}}><Noise t={t} /></AbsoluteFill>}
    {t > h - 0.3 && <AbsoluteFill style={{opacity: cut(h)}}><Height t={t} /></AbsoluteFill>}
    {t > r - 0.3 && <AbsoluteFill style={{opacity: cut(r)}}><Relax t={t} /></AbsoluteFill>}
    <Head no="3" k={ease(t, at('s4a') - 0.3)}>{t < n ? '近さの強み' : t < h ? '課題① 騒音' : '課題② 建物の高さ'}</Head>
  </AbsoluteFill>;
};
