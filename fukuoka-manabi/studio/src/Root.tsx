import React from 'react';
import {Composition} from 'remotion';
import {FPS, loadFonts} from './common';
import {No34, DURATION as D34} from './no34/Video';
loadFonts();
export const Root = () => <>
  <Composition id="no34" component={No34} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(D34 * FPS)} />
</>;
