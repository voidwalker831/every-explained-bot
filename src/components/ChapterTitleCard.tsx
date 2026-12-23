import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
export const ChapterTitleCard: React.FC<{ title?: string; beatStartFrame: number }> = ({ title, beatStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame: frame - beatStartFrame, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 100 }}>
      <div style={{ transform: 'scale(' + scale + ')', backgroundColor: '#1f160e', color: '#f5e8c8', border: '10px solid #fff', padding: '50px 70px', boxShadow: '0 18px 40px rgba(0,0,0,0.5)', fontFamily: 'Georgia, serif', fontSize: 64, fontWeight: 'bold', textAlign: 'center', maxWidth: 1400 }}>
        {title || 'Chapter'}
      </div>
    </AbsoluteFill>
  );
};