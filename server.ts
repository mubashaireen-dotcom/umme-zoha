import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 16 * 1024 * 1024; // ~12 MB decoded image

interface GeminiDefectRaw {
  label: string;
  category: string;
  severity: 'Minor' | 'Moderate' | 'Severe';
  description: string;
  box_2d: number[];
}

interface GeminiInspectionRaw {
  isFoodProduct: boolean;
  nonFoodReason?: string;
  productName: string;
  variety: string;
  category: 'Fruit' | 'Vegetable' | 'Leafy Green' | 'Root & Tuber' | 'Grain & Legume' | 'Herb & Spice' | 'Other Food';
  grade: 'A' | 'B' | 'C' | 'D';
  freshnessScore: number;
  freshnessExplanation: string;
  ripenessStage: string;
  defects: GeminiDefectRaw[];
  qualityAssessment: string;
  wasteReductionAction: string;
  storageConditions: {
    temperatureRange: string;
    humidityRange: string;
    shelfLifeEstimate: string;
    ethyleneNote: string;
    storageSummary: string;
  };
  confidenceNote: string;
}

const GRADE_LABELS: Record<'A' | 'B' | 'C' | 'D', 'Premium' | 'Good' | 'Average' | 'Rejected'> = {
  A: 'Premium',
  B: 'Good',
  C: 'Average',
  D: 'Rejected',
};

function clampCoord(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1000, Math.round(val)));
}

function normalizeBox(box: number[]): [number, number, number, number] {
  if (!Array.isArray(box) || box.length < 4) {
    return [250, 250, 750, 750];
  }
  const ymin = clampCoord(box[0]);
  const xmin = clampCoord(box[1]);
  const ymax = clampCoord(box[2]);
  const xmax = clampCoord(box[3]);
  return [
    Math.min(ymin, ymax),
    Math.min(xmin, xmax),
    Math.max(ymin, ymax, ymin + 35),
    Math.max(xmin, xmax, xmin + 35),
  ];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
    });
  });

  app.post('/api/inspect', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        res.status(503).json({
          error: 'AI image analysis service is not configured on this server.',
          aiUnavailable: true,
          code: 'API_KEY_MISSING',
        });
        return;
      }

      const { imageBase64, mimeType, productHint, batchCode } = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        productHint?: unknown;
        batchCode?: unknown;
      };

      if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photo.',
          aiUnavailable: false,
          code: 'INVALID_MIME_TYPE',
        });
        return;
      }

      if (typeof imageBase64 !== 'string' || imageBase64.length < 32 || imageBase64.length > MAX_BASE64_LENGTH) {
        res.status(400).json({
          error: 'Image payload is missing or exceeds the 12 MB limit.',
          aiUnavailable: false,
          code: 'INVALID_IMAGE_SIZE',
        });
        return;
      }

      const sanitizedHint =
        typeof productHint === 'string' ? productHint.trim().slice(0, 80) : '';
      const sanitizedBatch =
        typeof batchCode === 'string' && batchCode.trim().length > 0
          ? batchCode.trim().slice(0, 32)
          : `FG-${Date.now().toString().slice(-6)}`;

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = [
        'Perform an agricultural and food quality visual inspection on the attached image.',
        sanitizedHint ? `Operator note / suspected produce: "${sanitizedHint}". Verify visually.` : '',
        'First determine whether the image actually shows a fruit, vegetable, agricultural crop, or edible food product.',
        'If it is NOT a food or agricultural product, set isFoodProduct=false and explain briefly in nonFoodReason.',
        'If it IS a food or agricultural product:',
        '1. Identify productName, specific variety/cultivar (or "Standard Variety" if uncertain), and category.',
        '2. Carefully inspect visible surface cues: bruising, discoloration, mold, decay, skin splits, stem condition, wilting, dehydration, sugar spots, pest marks, and color uniformity.',
        '3. Assign an estimated grade strictly using this rubric:',
        '   - A (Premium): Excellent visual uniformity, vibrant natural color, intact skin, virtually zero visible defects (freshnessScore 85-100).',
        '   - B (Good): Minor cosmetic surface blemishes or slight ripeness variation, structurally sound for retail sale (freshnessScore 68-84).',
        '   - C (Average): Noticeable bruising, spotting, wilting, or uneven ripeness; prioritize for immediate culinary/processing use (freshnessScore 45-67).',
        '   - D (Rejected): Severe mold, rot, deep splits, or advanced spoilage; unsuitable for fresh market (freshnessScore 0-44).',
        '4. For every visible defect or imperfection, return its bounding box box_2d as [ymin, xmin, ymax, xmax] normalized from 0 to 1000 relative to the image. Be precise so markers land directly on the visible blemish/bruise/spot. If no visible defects exist, return an empty array.',
        '5. Provide practical cold-chain storage conditions (temperatureRange in °C and °F, humidityRange in %, realistic shelfLifeEstimate, ethyleneNote, and concise storageSummary) and a food-waste-reduction action.',
        '6. Remember visual inspection is an estimate; state what is visually observable without claiming lab measurements.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a precision agricultural quality assurance specialist. Return strictly accurate, grounded visual assessments in the requested JSON schema. Never fabricate defects that are not visible, and never miss clear bruises, mold, or skin splits.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isFoodProduct: { type: Type.BOOLEAN },
              nonFoodReason: { type: Type.STRING },
              productName: { type: Type.STRING },
              variety: { type: Type.STRING },
              category: {
                type: Type.STRING,
                enum: [
                  'Fruit',
                  'Vegetable',
                  'Leafy Green',
                  'Root & Tuber',
                  'Grain & Legume',
                  'Herb & Spice',
                  'Other Food',
                ],
              },
              grade: {
                type: Type.STRING,
                enum: ['A', 'B', 'C', 'D'],
              },
              freshnessScore: { type: Type.INTEGER },
              freshnessExplanation: { type: Type.STRING },
              ripenessStage: { type: Type.STRING },
              defects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    category: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      enum: ['Minor', 'Moderate', 'Severe'],
                    },
                    description: { type: Type.STRING },
                    box_2d: {
                      type: Type.ARRAY,
                      items: { type: Type.INTEGER },
                    },
                  },
                  required: ['label', 'category', 'severity', 'description', 'box_2d'],
                },
              },
              qualityAssessment: { type: Type.STRING },
              wasteReductionAction: { type: Type.STRING },
              storageConditions: {
                type: Type.OBJECT,
                properties: {
                  temperatureRange: { type: Type.STRING },
                  humidityRange: { type: Type.STRING },
                  shelfLifeEstimate: { type: Type.STRING },
                  ethyleneNote: { type: Type.STRING },
                  storageSummary: { type: Type.STRING },
                },
                required: [
                  'temperatureRange',
                  'humidityRange',
                  'shelfLifeEstimate',
                  'ethyleneNote',
                  'storageSummary',
                ],
              },
              confidenceNote: { type: Type.STRING },
            },
            required: [
              'isFoodProduct',
              'productName',
              'variety',
              'category',
              'grade',
              'freshnessScore',
              'freshnessExplanation',
              'ripenessStage',
              'defects',
              'qualityAssessment',
              'wasteReductionAction',
              'storageConditions',
              'confidenceNote',
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'AI model returned an empty inspection response.',
          aiUnavailable: true,
          code: 'EMPTY_MODEL_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as GeminiInspectionRaw;

      if (!parsed.isFoodProduct) {
        res.status(422).json({
          error:
            parsed.nonFoodReason ||
            'The uploaded image does not appear to contain a fruit, vegetable, or agricultural food product.',
          aiUnavailable: false,
          code: 'NOT_FOOD_PRODUCT',
        });
        return;
      }

      const grade = parsed.grade in GRADE_LABELS ? parsed.grade : 'B';
      const clampedScore = Math.max(0, Math.min(100, Math.round(parsed.freshnessScore ?? 75)));

      const defects = Array.isArray(parsed.defects)
        ? parsed.defects.map((d, idx) => ({
            id: `def-${idx + 1}`,
            label: d.label || 'Surface Imperfection',
            category: d.category || 'Surface Defect',
            severity: d.severity || 'Minor',
            description: d.description || 'Visible surface irregularity detected during inspection.',
            box_2d: normalizeBox(d.box_2d),
          }))
        : [];

      const report = {
        id: `insp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        batchCode: sanitizedBatch,
        productName: parsed.productName || 'Agricultural Produce',
        variety: parsed.variety || 'Standard Variety',
        category: parsed.category || 'Other Food',
        grade,
        gradeLabel: GRADE_LABELS[grade],
        freshnessScore: clampedScore,
        freshnessExplanation:
          parsed.freshnessExplanation ||
          'Freshness estimated from visible color vibrancy, skin tension, and surface condition.',
        ripenessStage: parsed.ripenessStage || 'Ripe',
        defects,
        qualityAssessment:
          parsed.qualityAssessment ||
          'Visual surface quality inspection completed based on observable color, texture, and defect indicators.',
        wasteReductionAction:
          parsed.wasteReductionAction || 'Route according to grade tier and storage guidance.',
        storageConditions: parsed.storageConditions,
        inspectedAt: new Date().toISOString(),
        isDemoData: false,
        confidenceNote:
          parsed.confidenceNote ||
          'Image-based grading is an automated visual estimate and does not replace physical firmness or laboratory testing.',
      };

      res.json({ report });
    } catch (err) {
      console.error('Inspection API error:', err);
      const message = err instanceof Error ? err.message : 'Unexpected AI inspection error.';
      const status =
        message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') ? 503 : 502;
      res.status(status).json({
        error: 'Unable to complete AI image analysis right now. Please verify service availability or try again.',
        details: message,
        aiUnavailable: true,
        code: 'AI_SERVICE_ERROR',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FoodGrade AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
