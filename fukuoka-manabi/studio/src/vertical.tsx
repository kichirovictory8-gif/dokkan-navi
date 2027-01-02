/** 縦型(1080×1920)の入口と共通部品。アプリの操作ボタンに隠れる、下400px・右下130pxには文字を置かない */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {C, FPS, Narration, Range, lin, useT} from './common';

export const VCaps: React.FC<{timing: React.ComponentProps<typeof Narration>['timing']; dir: string}> = ({timing, dir}) => {
  const t = useT(), caps = timing.lines.flatMap((l) => l.caps.map((c, i) => ({...c, end: l.caps[i + 1]?.at ?? l.start + l.dur + 0.25}))), c = caps.find((x) => t >= x.at - 0.03 && t < x.end);
  return <>
    {timing.lines.map((l) => <Sequence key={l.id} from={Math.round(l.start * FPS)} layout="none"><Audio src={staticFile(`${dir}/audio/${l.id}.wav`)} /></Sequence>)}
    {c && <div style={{position: 'absolute', left: 90, width: 900, top: 1330, height: 190, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div lang="ja" style={{background: '#081420e6', color: '#fff', fontWeight: 800, fontSize: 60, lineHeight: 1.3, padding: '12px 34px 18px', borderRadius: 16, textAlign: 'center', wordBreak: 'auto-phrase' as 'normal', textWrap: 'balance' as 'wrap'}}>{c.text.replace(/[。、]$/, '').split(/(福岡空港|福岡市役所|国の特区|避雷針|[0-9]+メートル)/).map((x, i) => i % 2 ? <span key={i} style={{whiteSpace: 'nowrap'}}>{x}</span> : x)}</div></div>}
  </>;
};
export const VFilm: React.FC<{no: string; timing: React.ComponentProps<typeof Narration>['timing']; end: number; scenes: [number, React.FC][]}> = ({no, timing, end, scenes}) => {
  const t = useT();
  return <AbsoluteFill style={{background: C.bg, fontFamily: 'NotoJP', fontWeight: 500}}>
    {scenes.map(([a, S], i) => <Range key={i} a={a} b={scenes[i + 1]?.[0] ?? end}><S /></Range>)}
    <VCaps timing={timing} dir={no} /><Audio src={staticFile(`${no}/bgm.mp3`)} volume={0.5} />
    <AbsoluteFill style={{background: '#000', opacity: lin(t, end - 0.4, end, 0, 1)}} />
  </AbsoluteFill>;
};
/** 上の見出し */
export const VHead: React.FC<{k?: number; top?: number; small?: React.ReactNode; children: React.ReactNode; size?: number}> = ({k = 1, top = 250, small, children, size = 104}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top, textAlign: 'center', color: '#fff', fontWeight: 800, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: '0 4px 26px #000b'}}>
    {small && <div style={{fontSize: 58, marginBottom: 6}}>{small}</div>}<div style={{fontSize: size, lineHeight: 1.22}}>{children}</div></div>
);
export const VNote: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', left: 0, right: 0, top: 1538, textAlign: 'center', fontSize: 25, lineHeight: 1.4, color: '#e4eaf0', textShadow: '0 0 6px #0e1f2f, 0 0 6px #0e1f2f'}}>{children}</div>;
