import React from 'react';
import {Composition, Still} from 'remotion';
import {ThumbArt, THUMB_H, THUMB_W} from './video01/ThumbArt';
import {Video01} from './video01/Video01';
import timeline01 from './video01/timeline.json';
import {Video09} from './video09/Video09';
import timeline09 from './video09/timeline.json';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Video01" component={Video01} durationInFrames={timeline01.durationInFrames} fps={timeline01.fps} width={1920} height={1080} />
		<Composition id="Video09" component={Video09} durationInFrames={timeline09.durationInFrames} fps={timeline09.fps} width={1920} height={1080} />
		<Still id="Thumb01Art" component={ThumbArt} width={THUMB_W} height={THUMB_H} />
	</>
);
