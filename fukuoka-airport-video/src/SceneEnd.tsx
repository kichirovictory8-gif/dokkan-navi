import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BaseMap, C, Photo, at, ease, mixCam, smooth, useT} from './lib';

const P3: [string, string, string, string, number][] = [
  ['場所', '博多駅まで直線 約3km', '地下鉄で約5分の近さ', C.hakata, 1],
  ['歴史', '戦時中の飛行場が原点', '街が広がり、空港を取り囲んだ', C.air, 2],
  ['都市', '便利さと課題がとなり合う', '騒音対策・建物の高さ制限', C.tenjin, 3],
];
export const SceneEnd: React.FC = () => {
  const t = useT(); const a = at('s5a'); const cr = 116.3;
  const T = [at('s5a', 1), at('s5a', 2), at('s5a', 2) + 1.3];
  const cam = mixCam({c: [130.4300, 33.5880], s: 1.0}, {c: [130.40, 33.60], s: 0.3}, smooth(t, a - 0.5, 15));
  return <AbsoluteFill>
    {t < a + 2.9 && <Photo src="img/hakata.jpg" credit="博多駅（2017年） 写真：そらみみ／CC BY-SA 4.0" t={t} a={a} d={4} />}
    <AbsoluteFill style={{opacity: ease(t, a + 2.2, 0.6)}}>
      <BaseMap cam={cam} dim={0.66} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 64, textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 60}}>今日のポイント</div>
      {P3.map(([h, l1, l2, c, n], i) => { const k = ease(t, T[i], 0.6); return (
        <div key={h} style={{position: 'absolute', left: 190, width: 1540, top: 180 + i * 232, height: 206, background: '#0e1f2feb', borderRadius: 18, borderLeft: `18px solid ${c}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', opacity: k, transform: `translateX(${(1 - k) * 60}px)`}}>
          <div style={{width: 250, textAlign: 'center', color: c, fontWeight: 800}}><div style={{fontSize: 34, lineHeight: 1}}>{n}</div><div style={{fontSize: 76, lineHeight: 1.2}}>{h}</div></div>
          <div style={{color: '#fff'}}><div style={{fontWeight: 800, fontSize: 66, lineHeight: 1.25}}>{l1}</div><div style={{fontSize: 42, color: '#d5dfe8'}}>{l2}</div></div>
        </div>); })}
    </AbsoluteFill>
    <AbsoluteFill style={{background: C.bg, opacity: ease(t, cr, 0.5), color: '#fff', padding: '110px 110px', boxSizing: 'border-box'}}>
      <div style={{fontWeight: 800, fontSize: 50, color: C.air, marginBottom: 34}}>出典・クレジット</div>
      <div style={{fontSize: 35, lineHeight: 2}}>
        <b>資料</b>　国土交通省（大阪航空局・九州地方整備局）／内閣府 国家戦略特区／福岡市<br />
        <b>地図・空中写真</b>　国土地理院タイル（電子国土基本図・空中写真）を加工<br />
        　　Landsat 8画像（GSI, TSIC, GEO Grid/AIST）, Landsat 8画像（courtesy of the U.S. Geological Survey）<br />
        <b>行政区域</b>　国土数値情報（国土交通省）を加工<br />
        <b>写真</b>　Chihaya Sta（CC BY-SA 3.0）／そらみみ（CC BY-SA 4.0）／JKT-c（CC BY 3.0）／米空軍（PD）<br />
        <b>ナレーション</b>　VOICEVOX:九州そら<br />
        <b>調査時点</b>　2027年1月　　URL一覧は概要欄・sources.md
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};
