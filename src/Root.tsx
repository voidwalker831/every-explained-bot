import React from 'react';
import { Composition } from 'remotion';
import { MainComp } from './MainComp';
import { EpisodeSchema } from './types/schema';
import ep01Raw from './episodes/ep01.json';
const episode = EpisodeSchema.parse(ep01Raw);
export const RemotionRoot: React.FC = () => {
  return <Composition id='MainComp' component={MainComp} durationInFrames={Math.round(episode.totalDurationSec * episode.fps)} fps={episode.fps} width={1920} height={1080} defaultProps={{ episode }} />;
};