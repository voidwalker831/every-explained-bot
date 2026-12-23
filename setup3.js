const fs = require('fs');

const files = {
  'src/components/SceneVisual.tsx': [
    "import React, { useState } from 'react';",
    "import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';",
    "import { LayoutMode } from '../types/schema';",
    "interface Props { episodeId: string; imageFile?: string; layout: LayoutMode; cameraMotion: 'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right' | 'static'; beatStartFrame: number; beatDurationFrames: number; }",
    "export const SceneVisual: React.FC<Props> = ({ episodeId, imageFile, layout, cameraMotion, beatStartFrame, beatDurationFrames }) => {",
    "  const frame = useCurrentFrame();",
    "  const [imgErr, setImgErr] = useState(false);",
    "  if (!imageFile || layout === 'scribe_center_punchline' || layout === 'chapter_card') return null;",
    "  const p = interpolate(frame - beatStartFrame, [0, Math.max(1, beatDurationFrames)], [0, 1], { extrapolateRight: 'clamp' });",
    "  let transform = 'scale(1.05)';",
    "  if (cameraMotion === 'zoom_in') transform = 'scale(' + interpolate(p, [0, 1], [1.0, 1.12]) + ')';",
    "  if (cameraMotion === 'zoom_out') transform = 'scale(' + interpolate(p, [0, 1], [1.12, 1.0]) + ')';",
    "  if (cameraMotion === 'pan_left') transform = 'scale(1.1) translateX(' + interpolate(p, [0, 1], [25, -25]) + 'px)';",
    "  if (cameraMotion === 'pan_right') transform = 'scale(1.1) translateX(' + interpolate(p, [0, 1], [-25, 25]) + 'px)';",
    "  const boxStyle: React.CSSProperties = layout === 'split_screen'",
    "    ? { position: 'absolute', left: 70, top: 110, width: 920, height: 680, border: '8px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', overflow: 'hidden', backgroundColor: '#d5c29f' }",
    "    : { position: 'absolute', inset: 60, border: '8px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', overflow: 'hidden', backgroundColor: '#d5c29f' };",
    "  return (",
    "    <div style={boxStyle}>",
    "      {!imgErr ? <Img src={staticFile('episodes/' + episodeId + '/' + imageFile)} onError={() => setImgErr(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform }} />",
    "        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'serif', fontSize: 34, color: '#3b2b1a' }}>[ENGRAVING: {imageFile}]</div>}",
    "    </div>",
    "  );",
    "};"
  ].join('\n'),

  'src/components/KineticSubtitles.tsx': [
    "import React from 'react';",
    "import { useCurrentFrame, useVideoConfig } from 'remotion';",
    "import { WordTimestampSchema } from '../types/schema';",
    "import { z } from 'zod';",
    "type WordTimestamp = z.infer<typeof WordTimestampSchema>;",
    "export const KineticSubtitles: React.FC<{ subtitles: WordTimestamp[] }> = ({ subtitles }) => {",
    "  const frame = useCurrentFrame();",
    "  const { fps } = useVideoConfig();",
    "  const currentSec = frame / fps;",
    "  const activeIdx = subtitles.findIndex((w) => currentSec >= w.startSec && currentSec <= w.endSec + 0.15);",
    "  if (activeIdx === -1) return null;",
    "  const startIdx = Math.max(0, activeIdx - 2);",
    "  const visibleWords = subtitles.slice(startIdx, startIdx + 5);",
    "  return (",
    "    <div style={{ position: 'absolute', bottom: 65, left: 80, right: 80, display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', pointerEvents: 'none' }}>",
    "      {visibleWords.map((item, idx) => {",
    "        const isCurrent = startIdx + idx === activeIdx;",
    "        return (",
    "          <span key={item.word + item.startSec} style={{ fontFamily: 'Impact, Arial Black, sans-serif', fontSize: 58, color: isCurrent ? '#ffd13b' : '#ffffff', backgroundColor: 'rgba(20, 14, 8, 0.85)', padding: '4px 14px', borderRadius: 10, textTransform: 'uppercase', textShadow: '3px 3px 0px #000', transform: isCurrent ? 'scale(1.08)' : 'scale(1)' }}>",
    "            {item.word}",
    "          </span>",
    "        );",
    "      })}",
    "    </div>",
    "  );",
    "};"
  ].join('\n'),

  'src/MainComp.tsx': [
    "import React from 'react';",
    "import { useCurrentFrame, useVideoConfig } from 'remotion';",
    "import { EpisodeData } from './types/schema';",
    "import { ParchmentCanvas } from './components/ParchmentCanvas';",
    "import { SceneVisual } from './components/SceneVisual';",
    "import { ScribeMascot } from './components/ScribeMascot';",
    "import { ChapterTitleCard } from './components/ChapterTitleCard';",
    "import { KineticSubtitles } from './components/KineticSubtitles';",
    "export const MainComp: React.FC<{ episode: EpisodeData }> = ({ episode }) => {",
    "  const frame = useCurrentFrame();",
    "  const { fps } = useVideoConfig();",
    "  const currentSec = frame / fps;",
    "  const currentBeat = episode.beats.find((b) => currentSec >= b.startSec && currentSec < b.endSec) || episode.beats[episode.beats.length - 1];",
    "  const beatStartFrame = Math.round(currentBeat.startSec * fps);",
    "  const beatDurationFrames = Math.max(1, Math.round((currentBeat.endSec - currentBeat.startSec) * fps));",
    "  return (",
    "    <ParchmentCanvas>",
    "      {currentBeat.layout === 'chapter_card' ? <ChapterTitleCard title={currentBeat.chapterTitle} beatStartFrame={beatStartFrame} />",
    "        : <SceneVisual episodeId={episode.episodeId} imageFile={currentBeat.imageFile} layout={currentBeat.layout} cameraMotion={currentBeat.cameraMotion} beatStartFrame={beatStartFrame} beatDurationFrames={beatDurationFrames} />}",
    "      <ScribeMascot emotion={currentBeat.mascotEmotion} inkShape={currentBeat.inkShape} layout={currentBeat.layout} beatStartFrame={beatStartFrame} />",
    "      <KineticSubtitles subtitles={episode.subtitles} />",
    "    </ParchmentCanvas>",
    "  );",
    "};"
  ].join('\n'),

  'src/Root.tsx': [
    "import React from 'react';",
    "import { Composition } from 'remotion';",
    "import { MainComp } from './MainComp';",
    "import { EpisodeSchema } from './types/schema';",
    "import ep01Raw from './episodes/ep01.json';",
    "const episode = EpisodeSchema.parse(ep01Raw);",
    "export const RemotionRoot: React.FC = () => {",
    "  return <Composition id='MainComp' component={MainComp} durationInFrames={Math.round(episode.totalDurationSec * episode.fps)} fps={episode.fps} width={1920} height={1080} defaultProps={{ episode }} />;",
    "};"
  ].join('\n')
};

for (const [p, c] of Object.entries(files)) {
  fs.writeFileSync(p, c, 'utf8');
  console.log('OK:', p);
}
