import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, loadFonts} from './common';
import {V34, DURATION as D34} from './v34/Video';
import {V34S1, DURATION as D34S1} from './v34-s1/Video';
loadFonts();
const ALL: [string, React.FC, number][] = [['v34', V34, D34], ['v34-s1', V34S1, D34S1]];
registerRoot(() => <>{ALL.map(([id, V, d]) => <Composition key={id} id={id} component={V} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(d * FPS)} />)}</>);
