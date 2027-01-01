import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {FPS, FRAMES} from './lib';
export const Root = () => <Composition id="FukuokaAirport" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={FRAMES} />;
