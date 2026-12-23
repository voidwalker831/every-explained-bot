import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { WordTimestampSchema } from '../types/schema';
import { z } from 'zod';
type WordTimestamp = z.infer<typeof WordTimestampSchema>;
export const KineticSubtitles: React.FC<{ subtitles: WordTimestamp[] }> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;
  const activeIdx = subtitles.findIndex((w) => currentSec >= w.startSec && currentSec <= w.endSec + 0.15);
  if (activeIdx === -1) return null;
  const startIdx = Math.max(0, activeIdx - 2);
  const visibleWords = subtitles.slice(startIdx, startIdx + 5);
  return (
    <div style={{ position: 'absolute', bottom: 65, left: 80, right: 80, display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', pointerEvents: 'none' }}>
      {visibleWords.map((item, idx) => {
        const isCurrent = startIdx + idx === activeIdx;
        return (
          <span key={item.word + item.startSec} style={{ fontFamily: 'Impact, Arial Black, sans-serif', fontSize: 58, color: isCurrent ? '#ffd13b' : '#ffffff', backgroundColor: 'rgba(20, 14, 8, 0.85)', padding: '4px 14px', borderRadius: 10, textTransform: 'uppercase', textShadow: '3px 3px 0px #000', transform: isCurrent ? 'scale(1.08)' : 'scale(1)' }}>
            {item.word}
          </span>
        );
      })}
    </div>
  );
};