const fs = require('fs');

const files = {
  'src/components/ParchmentCanvas.tsx': [
    "import React, { useState } from 'react';",
    "import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';",
    "export const ParchmentCanvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {",
    "  const frame = useCurrentFrame();",
    "  const [imgError, setImgError] = useState(false);",
    "  const s = interpolate(Math.sin(frame / 45), [-1, 1], [1.02, 1.04]);",
    "  const x = interpolate(Math.sin(frame / 60), [-1, 1], [-6, 6]);",
    "  const y = interpolate(Math.cos(frame / 50), [-1, 1], [-4, 4]);",
    "  return (",
    "    <AbsoluteFill style={{ backgroundColor: '#e6d5b8', overflow: 'hidden' }}>",
    "      {!imgError && <Img src={staticFile('assets/bg/parchment_base.jpg')} onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(' + s + ') translate(' + x + 'px, ' + y + 'px)' }} />}",
    "      <AbsoluteFill style={{ background: 'radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(45,28,12,0.45) 100%)', pointerEvents: 'none' }} />",
    "      {children}",
    "    </AbsoluteFill>",
    "  );",
    "};"
  ].join('\n'),

  'src/components/ChapterTitleCard.tsx': [
    "import React from 'react';",
    "import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';",
    "export const ChapterTitleCard: React.FC<{ title?: string; beatStartFrame: number }> = ({ title, beatStartFrame }) => {",
    "  const frame = useCurrentFrame();",
    "  const { fps } = useVideoConfig();",
    "  const scale = spring({ frame: frame - beatStartFrame, fps, config: { damping: 14, stiffness: 160 } });",
    "  return (",
    "    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 100 }}>",
    "      <div style={{ transform: 'scale(' + scale + ')', backgroundColor: '#1f160e', color: '#f5e8c8', border: '10px solid #fff', padding: '50px 70px', boxShadow: '0 18px 40px rgba(0,0,0,0.5)', fontFamily: 'Georgia, serif', fontSize: 64, fontWeight: 'bold', textAlign: 'center', maxWidth: 1400 }}>",
    "        {title || 'Chapter'}",
    "      </div>",
    "    </AbsoluteFill>",
    "  );",
    "};"
  ].join('\n'),

  'src/components/ScribeMascot.tsx': [
    "import React, { useState } from 'react';",
    "import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';",
    "import { InkBlotShape, LayoutMode, MascotEmotion } from '../types/schema';",
    "interface Props { emotion: MascotEmotion; inkShape: InkBlotShape; layout: LayoutMode; beatStartFrame: number; }",
    "export const ScribeMascot: React.FC<Props> = ({ emotion, inkShape, layout, beatStartFrame }) => {",
    "  const frame = useCurrentFrame();",
    "  const { fps } = useVideoConfig();",
    "  const [scribeErr, setScribeErr] = useState(false);",
    "  const [inkErr, setInkErr] = useState(false);",
    "  if (layout === 'chapter_card') return null;",
    "  const bounce = spring({ frame: frame - beatStartFrame, fps, config: { damping: 12, stiffness: 180 } });",
    "  const baseScale = layout === 'scribe_center_punchline' ? 1.15 : layout === 'split_screen' ? 0.95 : 0.85;",
    "  const animScale = baseScale * (0.9 + 0.1 * bounce);",
    "  const posStyle: React.CSSProperties = layout === 'scribe_center_punchline'",
    "    ? { left: '50%', bottom: 60, transform: 'translateX(-50%) scale(' + animScale + ')' }",
    "    : layout === 'split_screen'",
    "    ? { right: 80, bottom: 70, transform: 'scale(' + animScale + ')' }",
    "    : { right: 30, bottom: 20, transform: 'scale(' + animScale + ')' };",
    "  return (",
    "    <div style={{ position: 'absolute', display: 'flex', alignItems: 'flex-end', ...posStyle }}>",
    "      {!scribeErr ? <Img src={staticFile('assets/mascot/' + emotion + '.png')} onError={() => setScribeErr(true)} style={{ height: 480, objectFit: 'contain' }} />",
    "        : <div style={{ width: 280, height: 380, background: '#2b2118', color: '#f4e8d1', borderRadius: 24, border: '6px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'serif', fontSize: 28, fontWeight: 'bold' }}>SCRIBE: {emotion.toUpperCase()}</div>}",
    "      {!inkErr ? <Img src={staticFile('assets/mascot/' + inkShape + '.png')} onError={() => setInkErr(true)} style={{ height: 150, marginLeft: -30, marginBottom: 180, objectFit: 'contain' }} />",
    "        : <div style={{ padding: '12px 18px', marginLeft: -20, marginBottom: 200, background: '#111', color: '#fff', borderRadius: '50%', border: '4px solid #fff', fontSize: 16 }}>{inkShape}</div>}",
    "    </div>",
    "  );",
    "};"
  ].join('\n')
};

for (const [p, c] of Object.entries(files)) {
  fs.writeFileSync(p, c, 'utf8');
  console.log('OK:', p);
}
