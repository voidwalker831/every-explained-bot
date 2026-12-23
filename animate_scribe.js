
const fs = require('fs');

const files = {
  'src/components/ScribeMascot.tsx': [
    "import React from 'react';",
    "import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';",
    "import { LayoutMode, MascotEmotion, WordTimestampSchema } from '../types/schema';",
    "import { z } from 'zod';",
    "type WordTimestamp = z.infer<typeof WordTimestampSchema>;",
    "interface Props { emotion: MascotEmotion; layout: LayoutMode; beatStartFrame: number; subtitles: WordTimestamp[]; }",
    "export const ScribeMascot: React.FC<Props> = ({ emotion, layout, beatStartFrame, subtitles }) => {",
    "  const frame = useCurrentFrame();",
    "  const { fps } = useVideoConfig();",
    "  if (layout === 'chapter_card') return null;",
    "  const currentSec = frame / fps;",
    "  const activeWord = subtitles.find((w) => currentSec >= w.startSec && currentSec <= w.endSec);",
    "  const bounce = spring({ frame: frame - beatStartFrame, fps, config: { damping: 11, stiffness: 200 } });",
    "  const baseScale = layout === 'scribe_center_punchline' ? 1.15 : layout === 'split_screen' ? 0.95 : 0.85;",
    "  let talkScaleX = 1;",
    "  let talkScaleY = 1;",
    "  let tiltDeg = Math.sin(frame / 18) * 1.2;",
    "  if (activeWord) {",
    "    const wordDur = Math.max(0.05, activeWord.endSec - activeWord.startSec);",
    "    const wordProgress = (currentSec - activeWord.startSec) / wordDur;",
    "    const pulse = Math.sin(wordProgress * Math.PI);",
    "    talkScaleY = 1 + pulse * 0.065;",
    "    talkScaleX = 1 - pulse * 0.03;",
    "    tiltDeg += Math.sin(frame * 0.9) * 2.2;",
    "  } else {",
    "    const breathe = Math.sin(frame / 14);",
    "    talkScaleY = 1 + breathe * 0.015;",
    "    talkScaleX = 1 - breathe * 0.008;",
    "  }",
    "  const entryScale = baseScale * (0.88 + 0.12 * bounce);",
    "  const transformStr = (layout === 'scribe_center_punchline' ? 'translateX(-50%) ' : '') +",
    "    'scale(' + (entryScale * talkScaleX) + ', ' + (entryScale * talkScaleY) + ') rotate(' + tiltDeg + 'deg)';",
    "  const posStyle: React.CSSProperties = layout === 'scribe_center_punchline'",
    "    ? { left: '50%', bottom: 50, transformOrigin: 'bottom center', transform: transformStr }",
    "    : layout === 'split_screen'",
    "    ? { right: 60, bottom: 60, transformOrigin: 'bottom center', transform: transformStr }",
    "    : { right: 20, bottom: 10, transformOrigin: 'bottom center', transform: transformStr };",
    "  return (",
    "    <div style={{ position: 'absolute', ...posStyle }}>",
    "      <Img src={staticFile('assets/mascot/' + emotion + '.png')} style={{ height: 500, objectFit: 'contain', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.35))' }} />",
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
    "      <ScribeMascot emotion={currentBeat.mascotEmotion} layout={currentBeat.layout} beatStartFrame={beatStartFrame} subtitles={episode.subtitles} />",
    "      <KineticSubtitles subtitles={episode.subtitles} />",
    "    </ParchmentCanvas>",
    "  );",
    "};"
  ].join('\n')
};

for (const [p, c] of Object.entries(files)) {
  fs.writeFileSync(p, c, 'utf8');
  console.log('OK:', p);
}
