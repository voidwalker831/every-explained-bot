const fs = require('fs');

const emotions = [
  'sleeping', 'detective', 'counting', 'mind_blown', 'facepalm_double', 'cheers',
  'writing', 'wine_sip', 'peeking', 'stamping', 'burning', 'awarding',
  'pointing', 'laughing', 'sneaky', 'crying', 'idea', 'whispering'
];

const files = {
  'src/types/schema.ts': [
    "import { z } from 'zod';",
    `export const MascotEmotionSchema = z.enum(${JSON.stringify(emotions)});`,
    "export const LayoutModeSchema = z.enum(['engraving_corner_scribe', 'scribe_center_punchline', 'split_screen', 'chapter_card']);",
    "export const WordTimestampSchema = z.object({ word: z.string(), startSec: z.number(), endSec: z.number() });",
    "export const VisualBeatSchema = z.object({",
    "  id: z.string(), startSec: z.number(), endSec: z.number(), layout: LayoutModeSchema,",
    "  imageFile: z.string().optional(), chapterTitle: z.string().optional(),",
    "  mascotEmotion: MascotEmotionSchema, sfxFile: z.string().optional(),",
    "  cameraMotion: z.enum(['zoom_in', 'zoom_out', 'pan_left', 'pan_right', 'static']).default('zoom_in'),",
    "});",
    "export const EpisodeSchema = z.object({",
    "  episodeId: z.string(), title: z.string(), fps: z.number().default(30),",
    "  totalDurationSec: z.number(), voiceoverFile: z.string(),",
    "  bgmFile: z.string().default('bgm_medieval_dark.mp3'),",
    "  beats: z.array(VisualBeatSchema), subtitles: z.array(WordTimestampSchema),",
    "});",
    "export type MascotEmotion = z.infer<typeof MascotEmotionSchema>;",
    "export type LayoutMode = z.infer<typeof LayoutModeSchema>;",
    "export type VisualBeat = z.infer<typeof VisualBeatSchema>;",
    "export type EpisodeData = z.infer<typeof EpisodeSchema>;"
  ].join('\n'),

  'src/components/ScribeMascot.tsx': [
    "import React from 'react';",
    "import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';",
    "import { LayoutMode, MascotEmotion } from '../types/schema';",
    "interface Props { emotion: MascotEmotion; layout: LayoutMode; beatStartFrame: number; }",
    "export const ScribeMascot: React.FC<Props> = ({ emotion, layout, beatStartFrame }) => {",
    "  const frame = useCurrentFrame();",
    "  const { fps } = useVideoConfig();",
    "  if (layout === 'chapter_card') return null;",
    "  const bounce = spring({ frame: frame - beatStartFrame, fps, config: { damping: 12, stiffness: 180 } });",
    "  const baseScale = layout === 'scribe_center_punchline' ? 1.15 : layout === 'split_screen' ? 0.95 : 0.85;",
    "  const animScale = baseScale * (0.9 + 0.1 * bounce);",
    "  const posStyle: React.CSSProperties = layout === 'scribe_center_punchline'",
    "    ? { left: '50%', bottom: 50, transform: 'translateX(-50%) scale(' + animScale + ')' }",
    "    : layout === 'split_screen'",
    "    ? { right: 60, bottom: 60, transform: 'scale(' + animScale + ')' }",
    "    : { right: 20, bottom: 10, transform: 'scale(' + animScale + ')' };",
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
    "      <ScribeMascot emotion={currentBeat.mascotEmotion} layout={currentBeat.layout} beatStartFrame={beatStartFrame} />",
    "      <KineticSubtitles subtitles={episode.subtitles} />",
    "    </ParchmentCanvas>",
    "  );",
    "};"
  ].join('\n'),

  'src/episodes/ep01.json': JSON.stringify({
    episodeId: "ep01_medieval_cures",
    title: "Every Bizarre Medieval Medical Cure Explained",
    fps: 30,
    totalDurationSec: 22.0,
    voiceoverFile: "voiceover.mp3",
    bgmFile: "bgm_medieval_dark.mp3",
    beats: [
      { id: "beat_01_hook", startSec: 0.0, endSec: 4.2, layout: "engraving_corner_scribe", imageFile: "img_01_plague_doctor.png", mascotEmotion: "sneaky", cameraMotion: "zoom_in" },
      { id: "beat_02_punchline", startSec: 4.2, endSec: 8.5, layout: "scribe_center_punchline", mascotEmotion: "facepalm_double", cameraMotion: "static" },
      { id: "beat_03_chapter1", startSec: 8.5, endSec: 10.5, layout: "chapter_card", chapterTitle: "1. Drilling Holes In Your Skull (Trepanation)", mascotEmotion: "mind_blown", cameraMotion: "zoom_out" },
      { id: "beat_04_explanation", startSec: 10.5, endSec: 16.0, layout: "split_screen", imageFile: "img_02_skull_drill.png", mascotEmotion: "detective", cameraMotion: "pan_right" },
      { id: "beat_05_joke", startSec: 16.0, endSec: 22.0, layout: "scribe_center_punchline", mascotEmotion: "laughing", cameraMotion: "zoom_in" }
    ],
    subtitles: [
      { word: "If", startSec: 0.0, endSec: 0.2 }, { word: "you", startSec: 0.2, endSec: 0.4 },
      { word: "had", startSec: 0.4, endSec: 0.6 }, { word: "a", startSec: 0.6, endSec: 0.7 },
      { word: "migraine", startSec: 0.7, endSec: 1.3 }, { word: "in", startSec: 1.3, endSec: 1.5 },
      { word: "1350,", startSec: 1.5, endSec: 2.2 }, { word: "your", startSec: 2.4, endSec: 2.6 },
      { word: "doctor", startSec: 2.6, endSec: 3.0 }, { word: "didn't", startSec: 3.0, endSec: 3.4 },
      { word: "give", startSec: 3.4, endSec: 3.6 }, { word: "you", startSec: 3.6, endSec: 3.8 },
      { word: "Advil.", startSec: 3.8, endSec: 4.2 }, { word: "He", startSec: 4.4, endSec: 4.6 },
      { word: "grabbed", startSec: 4.6, endSec: 5.0 }, { word: "a", startSec: 5.0, endSec: 5.1 },
      { word: "hand", startSec: 5.1, endSec: 5.5 }, { word: "drill", startSec: 5.5, endSec: 6.0 },
      { word: "to", startSec: 6.2, endSec: 6.4 }, { word: "let", startSec: 6.4, endSec: 6.7 },
      { word: "the", startSec: 6.7, endSec: 6.9 }, { word: "demons", startSec: 6.9, endSec: 7.5 },
      { word: "out.", startSec: 7.5, endSec: 8.2 }
    ]
  }, null, 2)
};

for (const [p, c] of Object.entries(files)) {
  fs.writeFileSync(p, c, 'utf8');
  console.log('OK:', p);
}
