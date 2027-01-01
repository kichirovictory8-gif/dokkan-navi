import React from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile} from 'remotion';
import {C, Captions, DURATION, FPS, TEMPO, lines, at, useT} from './lib';
import {SceneMap, SceneQuestion} from './SceneMap';
import {SceneHistory} from './SceneHistory';
import {SceneCity} from './SceneCity';
import {SceneEnd} from './SceneEnd';

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all([['500', 'NotoSansJP_500Medium'], ['800', 'NotoSansJP_800ExtraBold']].map(async ([w, f]) => {
    const ff = new FontFace('NotoJP', `url(${staticFile(`fonts/${f}.ttf`)})`, {weight: w});
    document.fonts.add(await ff.load());
  })).then(() => continueRender(h));
}

/** シーン境界(ナレーションの切れ目から計算) */
const B = {q: at('s1b') - 0.25, geo: at('s2a') - 0.5, hist: at('s3a') - 0.5, city: at('s4a') - 0.5, end: at('s5a') - 0.5};

const Range: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  if (t < a - 0.35 || t > b) return null;
  return <AbsoluteFill style={{opacity: a === 0 ? 1 : interpolate(t, [a - 0.35, a], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;
};

export const Video: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: C.bg, fontFamily: 'NotoJP', fontWeight: 500}}>
      <Range a={0} b={B.q}><SceneMap part="intro" /></Range>
      <Range a={B.q} b={B.geo}><SceneQuestion /></Range>
      <Range a={B.geo} b={B.hist}><SceneMap part="geo" /></Range>
      <Range a={B.hist} b={B.city}><SceneHistory /></Range>
      <Range a={B.city} b={B.end}><SceneCity /></Range>
      <Range a={B.end} b={DURATION}><SceneEnd /></Range>
      <Captions />
      {lines.map((l) => <Sequence key={l.id} from={Math.round((l.start / TEMPO) * FPS)} layout="none"><Audio src={staticFile(`audio/${l.id}.wav`)} /></Sequence>)}
      <Audio src={staticFile('bgm.mp3')} volume={0.5} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 0.3, DURATION - 0.6, DURATION], [1, 0, 0, 1])}} />
    </AbsoluteFill>
  );
};
