import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CATEGORIES = [
  'Foundations',
  'Prompting',
  'Models',
  'Data',
  'Architecture',
] as const;

const ARCHITECTURE_LAYERS = [
  'application-interface',
  'control-generation',
  'model-core',
  'foundations-tokens',
  'data-knowledge',
] as const;

const ZOOM_LEVELS = ['function', 'concept', 'bigPicture'] as const;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getSafeErrorMessage(error: unknown): {status: number; message: string} {
  if (error instanceof Error) {
    const msg = error.message || 'Unexpected AI service error.';
    if (msg.includes('API_KEY_INVALID') || msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
      return {
        status: 502,
        message: 'Gemini API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.',
      };
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      return {
        status: 429,
        message: 'AI rate limit reached. Please wait a moment and try again.',
      };
    }
    return {status: 502, message: msg};
  }
  return {status: 502, message: 'Failed to reach AI definition service.'};
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/define', async (req: Request, res: Response) => {
    const rawTerm = typeof req.body?.term === 'string' ? req.body.term.trim() : '';
    if (rawTerm.length < 2 || rawTerm.length > 80) {
      res.status(400).json({
        error: 'Please enter an AI term between 2 and 80 characters.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Secrets. You can still browse and zoom through all saved and seeded terms offline.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Define the AI term or concept: "${rawTerm}"`,
        config: {
          thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
          systemInstruction:
            'You are Definity, a calm, beginner-friendly AI dictionary for non-technical readers. ' +
            'Write clear, warm, jargon-free English without hype. ' +
            'Keep the definition to 2-3 concise sentences that anyone can understand on first read. ' +
            'Pick the single best category, 2-4 lowercase single-word or hyphenated tags, and the most accurate architectureLayer.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              term: {
                type: Type.STRING,
                description: 'Canonical display name of the AI term.',
              },
              category: {
                type: Type.STRING,
                enum: [...CATEGORIES],
                description: 'Best matching Definity category.',
              },
              tags: {
                type: Type.ARRAY,
                items: {type: Type.STRING},
                description: '2 to 4 short lowercase search tags without #.',
              },
              architectureLayer: {
                type: Type.STRING,
                enum: [...ARCHITECTURE_LAYERS],
                description: 'The AI stack layer where this concept lives.',
              },
              definition: {
                type: Type.STRING,
                description: 'Plain-English 2-3 sentence definition for non-technical readers.',
              },
            },
            required: ['term', 'category', 'tags', 'architectureLayer', 'definition'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        term?: string;
        category?: string;
        tags?: string[];
        architectureLayer?: string;
        definition?: string;
      };

      const category: string =
        typeof parsed.category === 'string' &&
        CATEGORIES.includes(parsed.category as (typeof CATEGORIES)[number])
          ? parsed.category
          : 'Foundations';

      const architectureLayer: string =
        typeof parsed.architectureLayer === 'string' &&
        ARCHITECTURE_LAYERS.includes(
          parsed.architectureLayer as (typeof ARCHITECTURE_LAYERS)[number],
        )
          ? parsed.architectureLayer
          : 'model-core';

      const cleanTags = Array.isArray(parsed.tags)
        ? parsed.tags
            .map((t) => String(t).trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-'))
            .filter(Boolean)
            .slice(0, 4)
        : [];

      if (!parsed.definition?.trim()) {
        res.status(502).json({error: 'AI returned an empty definition. Please try again.'});
        return;
      }

      res.json({
        term: parsed.term?.trim() || rawTerm,
        category,
        tags: cleanTags.length > 0 ? cleanTags : [category.toLowerCase()],
        architectureLayer,
        definition: parsed.definition.trim(),
      });
    } catch (error) {
      const {status, message} = getSafeErrorMessage(error);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/expand', async (req: Request, res: Response) => {
    const term = typeof req.body?.term === 'string' ? req.body.term.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Foundations';
    const definition = typeof req.body?.definition === 'string' ? req.body.definition.trim() : '';
    const level = typeof req.body?.level === 'string' ? req.body.level.trim() : '';

    if (
      term.length < 2 ||
      definition.length < 5 ||
      !ZOOM_LEVELS.includes(level as (typeof ZOOM_LEVELS)[number])
    ) {
      res.status(400).json({
        error: 'Valid term, definition, and zoom level (function, concept, or bigPicture) are required.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Secrets. Zoom expansion for new terms requires a configured API key.',
      });
      return;
    }

    try {
      if (level === 'bigPicture') {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents:
            `Term: "${term}" (${category})\nBase definition: "${definition}"\n` +
            'Provide Level 4 (36,000-foot Big Picture) insight: one concrete everyday real-world example and one clear architecture note explaining how this connects to the rest of an AI system.',
          config: {
            thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
            systemInstruction:
              'You are Definity, explaining AI concepts at a 36,000-foot systems level to curious beginners. ' +
              'Be concrete, friendly, and crystal clear without jargon.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                example: {
                  type: Type.STRING,
                  description: 'A concrete 2-3 sentence real-world product or everyday example.',
                },
                architectureNote: {
                  type: Type.STRING,
                  description:
                    'A 2-3 sentence 36,000-foot explanation of where this fits in the full AI stack and what other layers it works with.',
                },
              },
              required: ['example', 'architectureNote'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          example?: string;
          architectureNote?: string;
        };

        if (!parsed.example?.trim() || !parsed.architectureNote?.trim()) {
          res.status(502).json({error: 'AI returned an incomplete big-picture view. Please retry.'});
          return;
        }

        res.json({
          level: 'bigPicture',
          content: {
            example: parsed.example.trim(),
            architectureNote: parsed.architectureNote.trim(),
          },
        });
        return;
      }

      const levelGuidance =
        level === 'function'
          ? 'Provide Level 2 (Function): explain how it actually works step-by-step in everyday life using a simple analogy. Write 2-3 clear sentences.'
          : 'Provide Level 3 (Concept): explain why this idea matters, what problem it solves, and how it shapes modern AI behavior. Write 2-3 clear sentences.';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Term: "${term}" (${category})\nBase definition: "${definition}"\n${levelGuidance}`,
        config: {
          thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
          systemInstruction:
            'You are Definity, a beginner-friendly AI dictionary. Keep explanations crisp, warm, and jargon-free.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              content: {
                type: Type.STRING,
                description: 'Plain-English explanation for the requested zoom level.',
              },
            },
            required: ['content'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {content?: string};
      if (!parsed.content?.trim()) {
        res.status(502).json({error: 'AI returned an empty expansion. Please retry.'});
        return;
      }

      res.json({
        level,
        content: parsed.content.trim(),
      });
    } catch (error) {
      const {status, message} = getSafeErrorMessage(error);
      res.status(status).json({error: message});
    }
  });

  const httpServer = app.listen(port, '0.0.0.0', () => {
    console.log(`Definity server listening on http://0.0.0.0:${port}`);
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({error: 'API route not found.'});
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(500).send('Production build not found. Run npm run build first.');
      }
    });
  } else {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vitePromise = import('vite').then(({createServer: createViteServer}) =>
      createViteServer({
        server: {
          middlewareMode: true,
          ws: {server: httpServer},
          hmr: disableHmr ? false : {server: httpServer},
        },
        appType: 'spa',
      }),
    );

    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start Definity server:', err);
  process.exit(1);
});
