import React from 'react';
import {
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EpisodeData } from './types/schema';
import { ParchmentCanvas } from './components/ParchmentCanvas';
import { SceneVisual } from './components/SceneVisual';
import { ScribeMascot } from './components/ScribeMascot';
import { ChapterTitleCard } from './components/ChapterTitleCard';
import { KineticSubtitles } from './components/KineticSubtitles';

export const MainComp: React.FC<{ episode: EpisodeData }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;

  const currentBeat =
    episode.beats.find((b) => currentSec >= b.startSec && currentSec < b.endSec) ||
    episode.beats[episode.beats.length - 1];

  const beatStartFrame = Math.round(currentBeat.startSec * fps);
  const beatDurationFrames = Math.max(
    1,
    Math.round((currentBeat.endSec - currentBeat.startSec) * fps)
  );

  // Делим ролик на 3 акта для удержания внимания и обрубаем музыку на карточках глав/панчлайнах
  const actDuration = Math.ceil(durationInFrames / 3);
  const isMusicMuted =
    currentBeat.layout === 'chapter_card' ||
    currentBeat.layout === 'scribe_center_punchline';

  return (
    <ParchmentCanvas>
      {/* 1. Харизматичный голос персонажа */}
      {episode.voiceoverFile && (
        <Audio src={staticFile(episode.voiceoverFile)} volume={1} />
      )}

      {/* 2. Трёхактная фоновая музыка с авто-тишиной на шутках (Music Cut) */}
      <Sequence from={0} durationInFrames={actDuration}>
        <Audio
          src={staticFile('bgm_1.mp3')}
          volume={isMusicMuted ? 0 : 0.09}
          loop
        />
      </Sequence>

      <Sequence from={actDuration} durationInFrames={actDuration}>
        <Audio
          src={staticFile('bgm_2.mp3')}
          volume={isMusicMuted ? 0 : 0.09}
          loop
        />
      </Sequence>

      <Sequence from={actDuration * 2} durationInFrames={durationInFrames - actDuration * 2}>
        <Audio
          src={staticFile('bgm_3.mp3')}
          volume={isMusicMuted ? 0 : 0.09}
          loop
        />
      </Sequence>

      {/* 3. Визуальные сцены */}
      {currentBeat.layout === 'chapter_card' ? (
        <ChapterTitleCard
          title={currentBeat.chapterTitle}
          beatStartFrame={beatStartFrame}
        />
      ) : (
        <SceneVisual
          episodeId={episode.episodeId}
          imageFile={currentBeat.imageFile}
          layout={currentBeat.layout}
          cameraMotion={currentBeat.cameraMotion}
          beatStartFrame={beatStartFrame}
          beatDurationFrames={beatDurationFrames}
        />
      )}

      <ScribeMascot
        emotion={currentBeat.mascotEmotion}
        layout={currentBeat.layout}
        beatStartFrame={beatStartFrame}
        subtitles={episode.subtitles}
      />

      <KineticSubtitles subtitles={episode.subtitles} />
    </ParchmentCanvas>
  );
};
