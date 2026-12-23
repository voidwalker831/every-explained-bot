import React, { useState } from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { LayoutMode } from '../types/schema';
interface Props { episodeId: string; imageFile?: string; layout: LayoutMode; cameraMotion: 'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right' | 'static'; beatStartFrame: number; beatDurationFrames: number; }
export const SceneVisual: React.FC<Props> = ({ episodeId, imageFile, layout, cameraMotion, beatStartFrame, beatDurationFrames }) => {
  const frame = useCurrentFrame();
  const [imgErr, setImgErr] = useState(false);
  if (!imageFile || layout === 'scribe_center_punchline' || layout === 'chapter_card') return null;
  const p = interpolate(frame - beatStartFrame, [0, Math.max(1, beatDurationFrames)], [0, 1], { extrapolateRight: 'clamp' });
  let transform = 'scale(1.05)';
  if (cameraMotion === 'zoom_in') transform = 'scale(' + interpolate(p, [0, 1], [1.0, 1.12]) + ')';
  if (cameraMotion === 'zoom_out') transform = 'scale(' + interpolate(p, [0, 1], [1.12, 1.0]) + ')';
  if (cameraMotion === 'pan_left') transform = 'scale(1.1) translateX(' + interpolate(p, [0, 1], [25, -25]) + 'px)';
  if (cameraMotion === 'pan_right') transform = 'scale(1.1) translateX(' + interpolate(p, [0, 1], [-25, 25]) + 'px)';
  const boxStyle: React.CSSProperties = layout === 'split_screen'
    ? { position: 'absolute', left: 70, top: 110, width: 920, height: 680, border: '8px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', overflow: 'hidden', backgroundColor: '#d5c29f' }
    : { position: 'absolute', inset: 60, border: '8px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', overflow: 'hidden', backgroundColor: '#d5c29f' };
  return (
    <div style={boxStyle}>
      {!imgErr ? <Img src={staticFile('episodes/' + episodeId + '/' + imageFile)} onError={() => setImgErr(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform }} />
        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'serif', fontSize: 34, color: '#3b2b1a' }}>[ENGRAVING: {imageFile}]</div>}
    </div>
  );
};