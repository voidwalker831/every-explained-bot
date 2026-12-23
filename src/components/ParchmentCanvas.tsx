import React, { useState } from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
export const ParchmentCanvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const [imgError, setImgError] = useState(false);
  const s = interpolate(Math.sin(frame / 45), [-1, 1], [1.02, 1.04]);
  const x = interpolate(Math.sin(frame / 60), [-1, 1], [-6, 6]);
  const y = interpolate(Math.cos(frame / 50), [-1, 1], [-4, 4]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#e6d5b8', overflow: 'hidden' }}>
      {!imgError && <Img src={staticFile('assets/bg/parchment_base.jpg')} onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(' + s + ') translate(' + x + 'px, ' + y + 'px)' }} />}
      <AbsoluteFill style={{ background: 'radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(45,28,12,0.45) 100%)', pointerEvents: 'none' }} />
      {children}
    </AbsoluteFill>
  );
};