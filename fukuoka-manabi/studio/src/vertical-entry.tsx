import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, loadFonts} from './common';
import {V34, DURATION as D34} from './v34/Video';
loadFonts();
const ALL: [string, React.FC, number][] = [['v34', V34, D34]];
registerRoot(() => <>{ALL.map(([id, V, d]) => <Composition key={id} id={id} component={V} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(d * FPS)} />)}</>);
