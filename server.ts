import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const VOICE_PROFILES: Record<string, { voice: string; style: string }> = {
  rafi: {
    voice: 'Puck',
    style: 'Warm, determined 17-year-old Bangladeshi teenage boy speaking natural Bengali',
  },
  headmaster: {
    voice: 'Charon',
    style: 'Kind, wise, gentle elder Bangladeshi school headmaster speaking calm Bengali',
  },
  police: {
    voice: 'Fenrir',
    style: 'Calm, reassuring, trustworthy Bangladeshi police officer speaking clear Bengali',
  },
  narrator: {
    voice: 'Kore',
    style: 'Warm dusk storyteller narrating natural Bengali calmly',
  },
};

const app = express();
app.use(express.json({ limit: '200kb' }));

app.get('/api/tts/status', (_req, res) => {
  res.json({
    available: Boolean(process.env.GEMINI_API_KEY),
    model: 'gemini-3.8-flash-lite-tts',
  });
});

app.post('/api/tts', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'TTS_UNAVAILABLE',
      message: 'Server TTS key is not configured.',
    });
    return;
  }

  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const character =
    typeof req.body?.character === 'string' ? req.body.character : 'narrator';

  if (!rawText || rawText.length > 500) {
    res.status(400).json({
      error: 'INVALID_TEXT',
      message: 'Dialogue text must be between 1 and 500 characters.',
    });
    return;
  }

  const profile = VOICE_PROFILES[character] ?? VOICE_PROFILES.narrator;

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: rawText,
          annotations: [
            {
              type: 'speech_metadata',
              style: profile.style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'bn-BD',
            voice: profile.voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        error: 'EMPTY_AUDIO',
        message: 'No audio data returned by TTS model.',
      });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      voice: profile.voice,
    });
  } catch (err: unknown) {
    const status =
      typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : 'TTS request failed';
    if (status === 429 || message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({ error: 'RATE_LIMITED', message });
      return;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: 'TTS_FAILED',
      message,
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nirob Prohori server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
