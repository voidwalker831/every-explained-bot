import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { LayoutMode, MascotEmotion, WordTimestampSchema } from '../types/schema';
import { z } from 'zod';
type WordTimestamp = z.infer<typeof WordTimestampSchema>;
interface Props { emotion: MascotEmotion; layout: LayoutMode; beatStartFrame: number; subtitles: WordTimestamp[]; }
export const ScribeMascot: React.FC<Props> = ({ emotion, layout, beatStartFrame, subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (layout === 'chapter_card') return null;
  const currentSec = frame / fps;
  const activeWord = subtitles.find((w) => currentSec >= w.startSec && currentSec <= w.endSec);
  const bounce = spring({ frame: frame - beatStartFrame, fps, config: { damping: 11, stiffness: 200 } });
  const baseScale = layout === 'scribe_center_punchline' ? 1.15 : layout === 'split_screen' ? 0.95 : 0.85;
  let talkScaleX = 1;
  let talkScaleY = 1;
  let tiltDeg = Math.sin(frame / 18) * 1.2;
  if (activeWord) {
    const wordDur = Math.max(0.05, activeWord.endSec - activeWord.startSec);
    const wordProgress = (currentSec - activeWord.startSec) / wordDur;
    const pulse = Math.sin(wordProgress * Math.PI);
    talkScaleY = 1 + pulse * 0.065;
    talkScaleX = 1 - pulse * 0.03;
    tiltDeg += Math.sin(frame * 0.9) * 2.2;
  } else {
    const breathe = Math.sin(frame / 14);
    talkScaleY = 1 + breathe * 0.015;
    talkScaleX = 1 - breathe * 0.008;
  }
  const entryScale = baseScale * (0.88 + 0.12 * bounce);
  const transformStr = (layout === 'scribe_center_punchline' ? 'translateX(-50%) ' : '') +
    'scale(' + (entryScale * talkScaleX) + ', ' + (entryScale * talkScaleY) + ') rotate(' + tiltDeg + 'deg)';
  const posStyle: React.CSSProperties = layout === 'scribe_center_punchline'
    ? { left: '50%', bottom: 50, transformOrigin: 'bottom center', transform: transformStr }
    : layout === 'split_screen'
    ? { right: 60, bottom: 60, transformOrigin: 'bottom center', transform: transformStr }
    : { right: 20, bottom: 10, transformOrigin: 'bottom center', transform: transformStr };
  return (
    <div style={{ position: 'absolute', ...posStyle }}>
      <Img src={staticFile('assets/mascot/' + emotion + '.png')} style={{ height: 500, objectFit: 'contain', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.35))' }} />
    </div>
  );
};