import { z } from 'zod';
export const MascotEmotionSchema = z.enum(["sleeping","detective","counting","mind_blown","facepalm_double","cheers","writing","wine_sip","peeking","stamping","burning","awarding","pointing","laughing","sneaky","crying","idea","whispering"]);
export const LayoutModeSchema = z.enum(['engraving_corner_scribe', 'scribe_center_punchline', 'split_screen', 'chapter_card']);
export const WordTimestampSchema = z.object({ word: z.string(), startSec: z.number(), endSec: z.number() });
export const VisualBeatSchema = z.object({
  id: z.string(), startSec: z.number(), endSec: z.number(), layout: LayoutModeSchema,
  imageFile: z.string().optional(), chapterTitle: z.string().optional(),
  mascotEmotion: MascotEmotionSchema, sfxFile: z.string().optional(),
  cameraMotion: z.enum(['zoom_in', 'zoom_out', 'pan_left', 'pan_right', 'static']).default('zoom_in'),
});
export const EpisodeSchema = z.object({
  episodeId: z.string(), title: z.string(), fps: z.number().default(30),
  totalDurationSec: z.number(), voiceoverFile: z.string(),
  bgmFile: z.string().default('bgm_medieval_dark.mp3'),
  beats: z.array(VisualBeatSchema), subtitles: z.array(WordTimestampSchema),
});
export type MascotEmotion = z.infer<typeof MascotEmotionSchema>;
export type LayoutMode = z.infer<typeof LayoutModeSchema>;
export type VisualBeat = z.infer<typeof VisualBeatSchema>;
export type EpisodeData = z.infer<typeof EpisodeSchema>;