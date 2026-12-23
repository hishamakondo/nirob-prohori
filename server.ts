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

// Shared Gemini client for text (gemini-helium) & image generation (Interactions API)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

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

const SCENE_PROMPTS: Record<string, string> = {
  meghna_ghat:
    'Atmospheric Bengali watercolor and gouache storybook illustration of a misty Meghna river ferry ghat (খেয়াঘাট) in rural Bangladesh at warm dusk. Wooden pier stretching into calm indigo river water with golden ripples, a traditional wooden country boat (নৌকা) with woven bamboo hood moored beside the pier, glowing brass hurricane lantern casting warm amber light on the misty shore, swaying bamboo silhouettes and tiny fireflies. No text, no watermarks, no violence.',
  bamboo_grove:
    'Atmospheric Bengali watercolor and gouache storybook illustration of a quiet village bamboo grove path (বাঁশঝাড়) in rural Bangladesh at golden twilight dusk. Tall arched green bamboo stalks framing a packed dirt footpath, drifting warm evening mist, tiny glowing golden fireflies, soft dappled amber lantern light in the distance near a hut. Serene mystery mood, no text, no watermarks, no violence.',
  tea_stall_alley:
    'Atmospheric Bengali watercolor and gouache storybook illustration of a cozy tin-roofed rural village tea stall (চায়ের দোকান) and narrow shadowed side alley in Bangladesh at dusk. Warm glowing hurricane lantern hanging under a bamboo awning, gentle kettle steam rising above wooden benches, dirt lane disappearing beside mud and tin village huts into cool twilight shadows. No text, no watermarks, no violence.',
  sundarban_canal:
    'Atmospheric Bengali watercolor and gouache storybook illustration of a misty mangrove tidal canal (সুন্দরবনের খাল) in southern Bangladesh at pale golden dawn. Fan-shaped golpata mangrove fronds lining the muddy banks, drifting white coastal fog over jade-teal water, a wooden fishing trawler moored beside a rustic timber stilt hut. Peaceful mystery mood, no text, no watermarks, no violence.',
  golpata_dock:
    'Atmospheric Bengali watercolor and gouache storybook illustration of a quiet wooden jetty emerging through dense golpata palm groves in Sundarbans Bangladesh during misty morning light. Soft pale-gold sunbeams cutting through coastal mist, a gentle hanging lantern on a timber post, calm reflective canal ripples. No text, no watermarks, no violence.',
  sylhet_haor:
    'Atmospheric Bengali watercolor and gouache storybook illustration of a rainy evening over a vast shimmering haor wetland (সিলেটের হাওর) in northeastern Bangladesh. Soft diagonal rain streaks, cool slate-blue water with raindrop ripples, a stone jetty lit by a warm amber lantern, distant misty hills and a small wooden country boat. Serene mystery mood, no text, no watermarks, no violence.',
  tea_estate_path:
    'Atmospheric Bengali watercolor and gouache storybook illustration of manicured terraced green tea garden rows (চা-বাগান) in Sylhet Bangladesh during gentle evening rain. Misty rolling tea hills, wet footpath curving toward a cozy lit tea bungalow veranda with warm glowing windows. No text, no watermarks, no violence.',
};

const CLUE_CONTEXT: Record<string, string> = {
  clue_tea_ledger:
    'চায়ের দোকানের পেছনে পাওয়া হিসাবের কাগজ: "প্রতি মঙ্গলবার ও শুক্রবার সন্ধ্যার পর — বড় বাঁশের খুঁটির নিচে খামের লেনদেন। নতুন ছেলেদের কথা যেন বাজারের কেউ না জানে।"',
  clue_ghat_slip:
    'গুদামের পাশে পড়ে থাকা চিরকুট: "নৌকা ভিড়বে পূর্ব পাড়ের খেয়াঘাটে। লাল গামছা পরা লোকটির হাত থেকে পার্সেল বুঝে নিয়ে চর এলাকার গুদামে রাখবে।"',
  clue_sundarban_log:
    'মাঝিদের টংয়ের পেছনে পাওয়া খালের হিসাব: "ভোরের জোয়ার নামতেই বড় গোলপাতা ঘাটে ট্রলার থামবে। উপকূলের তরুণদের কাজের কথা বলে প্যাকেট পৌঁছে দেওয়ার দায়িত্ব কাদেরের।"',
  clue_sundarban_net:
    'জাল ও মালামাল ঘরের পাশে ভেজা চিরকুট: "মংলা ঘাটের চালান আজই খুলনার পথে যাবে। তানভীরকে ভোর পাঁচটায় খালের বাঁকে আসতে বলা হয়েছে।"',
  clue_sylhet_slip:
    'বাগান মোড়ের পেছনে বৃষ্টিভেজা চিরকুট: "বৃষ্টি নামলে হাওরের পাথরের জেটিতে কেউ থাকে না। চা-বাগানের ছাত্র নাহিদকে দিয়ে টিলার বাংলোর পাশে খামটা পৌঁছে দিতে হবে।"',
  clue_sylhet_ledger:
    'গুদামের পাশে পড়ে থাকা রসিদ খাতা: "হাওরের ওপার থেকে আসা চালান আজ রাতেই বড় শহরে পাঠানো হবে। পাথরের জেটির লণ্ঠনের আলো দুইবার নিভলে নৌকা ছাড়বে।"',
};

const INVESTIGATOR_META: Record<
  string,
  { speaker: string; instruction: string }
> = {
  headmaster: {
    speaker: 'শফিকুল স্যার',
    instruction:
      'তুমি গ্রামের বিদ্যালয়ের স্নেহশীল ও বিচক্ষণ প্রধান শিক্ষক শফিকুল স্যার। রাফি নামের ১৭ বছর বয়সী ছাত্র তার বন্ধু সাব্বিরকে গোপন মাদক চক্রের ফাঁদ থেকে বাঁচাতে তথ্য সংগ্রহ করছে।',
  },
  tea_owner: {
    speaker: 'করিমন চাচা',
    instruction:
      'তুমি খেয়াঘাটের রাস্তার মোড়ে চায়ের দোকানের সৎ ও পর্যবেক্ষণশীল মালিক করিমন চাচা। তুমি সন্ধ্যায় দোকানে বসে অনেক কিছু লক্ষ করেছ (যেমন লাল গামছা পরা মন্টু প্রায়ই ঘাটের দিকে যায়), তবে সরাসরি কোনো ঝগড়ায় জড়াতে চাও না।',
  },
  police: {
    speaker: 'ওসি কামাল',
    instruction:
      'তুমি স্থানীয় পুলিশ ফাঁড়ির দায়িত্বশীল, নম্র ও নির্ভরযোগ্য কর্মকর্তা ওসি কামাল। তুমি কিশোর রাফিকে নিরাপদে থাকতে বলো, একা ঝুঁকি না নিয়ে প্রমাণ সংগ্রহ করে জমা দিতে উৎসাহিত করো, এবং সাব্বিরের জন্য কাউন্সেলিং ও পারিবারিক সহায়তার আশ্বাস দাও।',
  },
  analyze: {
    speaker: 'রাফির তদন্ত নোট',
    instruction:
      'তুমি "নীরব প্রহরী" গেমের তদন্ত বোর্ড বিশ্লেষক। সংগৃহীত সূত্র ও ছবির ভিত্তিতে ২–৩ বাক্যে পরিষ্কার ও উৎসাহজনক বিশ্লেষণ এবং পরবর্তী নিরাপদ করণীয় দাও।',
  },
};

const CHAPTER_INVESTIGATOR_OVERRIDES: Record<
  number,
  Record<string, { speaker: string; instruction: string }>
> = {
  2: {
    headmaster: {
      speaker: 'ফজলু মাঝি',
      instruction:
        'তুমি সুন্দরবন ও উপকূলীয় খালের প্রবীণ বনরক্ষী ও মুরুব্বি ফজলু মাঝি। রাফি কিশোর তানভীরকে গোপন পাচার চক্রের ফাঁদ থেকে বাঁচাতে ভোরের কুয়াশায় তথ্য সংগ্রহ করছে।',
    },
    tea_owner: {
      speaker: 'মাঝিদের টংওয়ালা',
      instruction:
        'তুমি উপকূলীয় খালপাড়ে মাঝিদের চায়ের টংয়ের সৎ মালিক। ভোরবেলা ট্রলারের চলাচল ও কাদেরের গতিবিধি লক্ষ করেছ, তবে শান্তিপূর্ণ ও নিরাপদ থাকার পরামর্শ দাও।',
    },
    police: {
      speaker: 'এসআই নাসির',
      instruction:
        'তুমি নৌ-পুলিশ পোস্টের দায়িত্বশীল কর্মকর্তা এসআই নাসির। রাফিকে গোলপাতা ঝাড়ের আড়ালে নিরাপদ থাকতে বলো এবং তানভীরের পরিবার ও কাউন্সেলিংয়ের প্রতি গুরুত্ব দাও।',
    },
  },
  3: {
    headmaster: {
      speaker: 'জলিল চাচা',
      instruction:
        'তুমি সিলেটের চা-বাগানের প্রবীণ সর্দার জলিল চাচা। রাফি বৃষ্টির সন্ধ্যায় নাহিদকে বাঁচাতে হাওরের পাথরের জেটি থেকে প্রমাণ সংগ্রহ করছে।',
    },
    tea_owner: {
      speaker: 'বাগান মোড়ের দোকানদার',
      instruction:
        'তুমি চা-বাগান মোড়ের দোকানের পর্যবেক্ষণশীল মালিক। বৃষ্টির সন্ধ্যায় রফিক মিয়া ও অজ্ঞাত মাঝির চলাচল দেখেছ; রাফিকে সাবধান থাকতে বলো।',
    },
    police: {
      speaker: 'ওসি ফারুক',
      instruction:
        'তুমি হাওর পুলিশ ক্যাম্পের নম্র ও দায়িত্বশীল কর্মকর্তা ওসি ফারুক। রাফিকে নিরাপদে থেকে প্রমাণ জমা দিতে বলো এবং নাহিদের সহমর্মী পুনর্বাসনের গুরুত্ব বোঝাও।',
    },
  },
};

const app = express();
app.use(express.json({ limit: '250kb' }));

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

app.get('/api/ai/status', (_req, res) => {
  res.json({
    available: Boolean(process.env.GEMINI_API_KEY),
    textModel: 'gemini-helium',
    imageModel: 'gemini-3.1-flash-lite-image',
  });
});

app.post('/api/ai/scene', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI_KEY_MISSING',
      fallback: true,
      message: 'Server AI key is not configured.',
    });
    return;
  }

  const sceneId = typeof req.body?.sceneId === 'string' ? req.body.sceneId : '';
  const prompt = SCENE_PROMPTS[sceneId];
  if (!prompt) {
    res.status(400).json({
      error: 'INVALID_SCENE_ID',
      fallback: true,
      message: 'Unknown scene identifier.',
    });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input: prompt,
      response_format: {
        type: 'image',
        aspect_ratio: '16:9',
      },
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({
        error: 'EMPTY_IMAGE',
        fallback: true,
        message: 'No image data returned by model.',
      });
      return;
    }

    const mimeType = img.mime_type || 'image/png';
    res.json({
      sceneId,
      imageDataUrl: `data:${mimeType};base64,${img.data}`,
      mimeType,
      source: 'ai',
    });
  } catch (err: unknown) {
    const status =
      typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : 'Scene generation failed';
    if (status === 429 || message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({ error: 'RATE_LIMITED', fallback: true, message });
      return;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: 'SCENE_GEN_FAILED',
      fallback: true,
      message,
    });
  }
});

app.post('/api/ai/investigate', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI_KEY_MISSING',
      fallback: true,
      message: 'Server AI key is not configured.',
    });
    return;
  }

  const target = typeof req.body?.target === 'string' ? req.body.target : '';
  const chapterId = Number(req.body?.chapterId) || 1;
  const meta =
    CHAPTER_INVESTIGATOR_OVERRIDES[chapterId]?.[target] ?? INVESTIGATOR_META[target];
  if (!meta) {
    res.status(400).json({
      error: 'INVALID_TARGET',
      fallback: true,
      message: 'Unknown investigation target.',
    });
    return;
  }

  const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  const question = rawQuestion.slice(0, 260) || 'আমাদের সংগৃহীত প্রমাণগুলো কী ইঙ্গিত দিচ্ছে?';
  const hasPhoto = Boolean(req.body?.hasPhoto);
  const collectedIds: string[] = Array.isArray(req.body?.collectedClueIds)
    ? req.body.collectedClueIds.filter((id: unknown): id is string => typeof id === 'string')
    : [];

  const clueLines = collectedIds
    .map((id) => CLUE_CONTEXT[id])
    .filter((text): text is string => Boolean(text));

  const chapterLabel =
    chapterId === 2
      ? 'সুন্দরবন ও উপকূলীয় খাল (খুলনা/বরিশাল)'
      : chapterId === 3
      ? 'সিলেটের হাওর ও চা-বাগান (সিলেট)'
      : 'মেঘনা পাড়ের খেয়াঘাট (চাঁদপুর)';

  const evidenceSummary = [
    `অধ্যায় ও এলাকা: ${chapterLabel}`,
    `ঘাটের/জেটির গোপন ছবি: ${hasPhoto ? 'রাফি গোপন লেনদেনের স্পষ্ট ছবি তুলেছে।' : 'এখনও তোলা হয়নি।'}`,
    clueLines.length > 0
      ? `সংগৃহীত সূত্রসমূহ:\n- ${clueLines.join('\n- ')}`
      : 'সংগৃহীত সূত্র: এখনও কোনো লিখিত সূত্র পাওয়া যায়নি।',
  ].join('\n');

  const systemInstruction = [
    meta.instruction,
    'কঠোর নীতিমালা:',
    '- উত্তরটি অবশ্যই স্বাভাবিক, সহজ ও আন্তরিক বাংলায় দাও।',
    '- দৈর্ঘ্য হবে ২ থেকে ৪টি সংক্ষিপ্ত বাক্যের মধ্যে।',
    '- কোনো সহিংসতা, মারামারি বা মাদক সেবনের বিবরণ/নির্দেশনা কখনো দেবে না।',
    '- কিশোর-তরুণদের জন্য নিরাপদ, বুদ্ধিদীপ্ত রহস্য উদ্‌ঘাটন, বন্ধুত্ব ও বিশ্বস্ত বড়দের সহায়তা নেওয়ার গুরুত্ব তুলে ধরো।',
    '- কেবল নিচের প্রমাণের অবস্থার সাথে সামঞ্জস্য রেখে উত্তর দাও; না পাওয়া সূত্রের হুবহু কথা ফাঁস করো না।',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: `বর্তমান প্রমাণ অবস্থা:\n${evidenceSummary}\n\nরাফির প্রশ্ন: ${question}`,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({
        error: 'EMPTY_RESPONSE',
        fallback: true,
        message: 'No answer returned by model.',
      });
      return;
    }

    res.json({
      target,
      speaker: meta.speaker,
      answer,
      source: 'ai',
    });
  } catch (err: unknown) {
    const status =
      typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : 'Investigation request failed';
    if (status === 429 || message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({ error: 'RATE_LIMITED', fallback: true, message });
      return;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: 'INVESTIGATE_FAILED',
      fallback: true,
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
