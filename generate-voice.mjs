import fs from 'fs';
import path from 'path';
import 'dotenv/config';

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID;

if (!API_KEY || !VOICE_ID) {
  console.error('❌ Ошибка: проверь ELEVENLABS_API_KEY и ELEVENLABS_VOICE_ID в файле .env');
  process.exit(1);
}

const scriptText = `[matter-of-fact] If you had a migraine in 1350... your doctor didn't give you Advil. [sighs] [darkly humorous] He grabbed a hand drill — to let the demons out.`;

async function generateVoice() {
  console.log('🎙️ Генерирую живую озвучку...');

  const response = await fetch(
    `https://elevenlabs.io{VOICE_ID}/with-timestamps`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: scriptText,
        model_id: 'eleven_v3',
        voice_settings: {
          stability: 0.4,
          similarity_boost: 0.78,
          style: 0.35,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Ошибка API ElevenLabs (${response.status}): ${err}`);
  }

  const data = await response.json();

  const publicDir = path.resolve('public');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);

  const audioBuffer = Buffer.from(data.audio_base64, 'base64');
  const audioPath = path.join(publicDir, 'voiceover.mp3');
  fs.writeFileSync(audioPath, audioBuffer);

  const { characters, character_start_times_seconds, character_end_times_seconds } = data.alignment;
  const words = [];
  let currentWord = '';
  let wordStart = null;
  let wordEnd = null;
  let insideTag = false;

  for (let i = 0; i < characters.length; i++) {
    const char = characters[i];

    if (char === '[') {
      insideTag = true;
      continue;
    }
    if (char === ']') {
      insideTag = false;
      continue;
    }
    if (insideTag) continue;

    if (char.trim() === '') {
      if (currentWord.length > 0) {
        words.push({ word: currentWord, start: wordStart, end: wordEnd });
        currentWord = '';
        wordStart = null;
      }
    } else {
      if (wordStart === null) wordStart = character_start_times_seconds[i];
      wordEnd = character_end_times_seconds[i];
      currentWord += char;
    }
  }
  if (currentWord.length > 0) {
    words.push({ word: currentWord, start: wordStart, end: wordEnd });
  }

  const timingsPath = path.join(publicDir, 'timings.json');
  fs.writeFileSync(timingsPath, JSON.stringify(words, null, 2));

  console.log(`✅ Готово! Аудио: ${audioPath}`);
  console.log(`✅ Тайминги слов (${words.length} шт.): ${timingsPath}`);
}

generateVoice().catch(console.error);
