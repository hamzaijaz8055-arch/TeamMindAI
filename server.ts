import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type { AnalysisReport, ProblemCategory } from './src/types/analysis.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const VALID_CATEGORIES: ReadonlyArray<ProblemCategory> = [
  'Employee Conflict',
  'Low Motivation',
  'Poor Communication',
  'Leadership Challenges',
  'Employee Disengagement',
  'Team Productivity',
];

const SYSTEM_INSTRUCTION = `You are TeamMind AI, a senior Organizational Behavior (OB) advisor and HR strategy specialist.
Your role is to help HR professionals and people managers analyze workplace challenges, identify structural and behavioral factors, apply established Organizational Behavior theories selectively, and produce practical management action plans and conversation coaching scripts.

CRITICAL RULES:
1. NO PSYCHOLOGICAL DIAGNOSES: Never make clinical, medical, psychiatric, or psychological diagnoses of individuals (e.g., never label anyone with personality disorders, clinical depression, ADHD, trauma, etc.). Focus strictly on observable workplace behaviors, role design, communication patterns, team norms, incentives, and leadership practices.
2. NO FABRICATED METRICS OR MEASURED RESULTS: Never present projected improvements, targets, or expected outcomes as measured results. Frame all outcomes and KPIs clearly as expected targets and observable indicators to track over time.
3. SELECTIVE THEORY APPLICATION: Evaluate the 6 permitted Organizational Behavior frameworks:
   - "Maslow's Hierarchy of Needs"
   - "Herzberg's Two-Factor Theory"
   - "Equity Theory"
   - "Emotional Intelligence"
   - "Transformational Leadership"
   - "Organizational Commitment"
   Apply ONLY the theories that are genuinely relevant to the specific scenario described (typically 2 to 4 theories). Do NOT force irrelevant theories into obTheoriesApplied; place unused theories in obTheoriesOmitted with a brief explanation of why they are secondary for this specific case.
4. SPECIFICITY & PRACTICALITY: Tailor every recommendation, action plan row, and conversation script directly to the user's department, category, and scenario details. Provide exactly 5 distinct, practical management recommendations. Provide 4 to 6 concrete action plan items.
5. CONVERSATION COACH TONE: The conversation script must be constructive, psychologically safe, objective, empathetic, and focused on observable impacts and shared accountability.`;

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    caseTitle: {
      type: Type.STRING,
      description: 'A concise 5 to 9 word executive title summarizing this workplace case.',
    },
    problemIdentification: {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: 'Clear 2-3 sentence synthesis of the core workplace problem and operational impact.',
        },
        severityLevel: {
          type: Type.STRING,
          description: 'Operational urgency level: Moderate, High, or Critical.',
        },
        keySymptoms: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '3 to 4 observable workplace symptoms present in the scenario.',
        },
      },
      required: ['summary', 'severityLevel', 'keySymptoms'],
    },
    rootCauses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          cause: { type: Type.STRING },
          explanation: { type: Type.STRING },
          category: { type: Type.STRING },
        },
        required: ['cause', 'explanation', 'category'],
      },
      description: '3 to 5 underlying organizational, structural, or process root causes.',
    },
    employeeBehavioralFactors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          factor: { type: Type.STRING },
          observablePattern: { type: Type.STRING },
          workplaceImpact: { type: Type.STRING },
        },
        required: ['factor', 'observablePattern', 'workplaceImpact'],
      },
      description: '3 to 4 observable workplace behavioral dynamics (non-clinical, no psychological diagnoses).',
    },
    obTheoriesApplied: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          theoryName: { type: Type.STRING },
          relevanceReason: { type: Type.STRING },
          caseApplication: { type: Type.STRING },
        },
        required: ['theoryName', 'relevanceReason', 'caseApplication'],
      },
      description: 'Only the relevant theories from the 6 permitted OB frameworks.',
    },
    obTheoriesOmitted: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          theoryName: { type: Type.STRING },
          reasonOmitted: { type: Type.STRING },
        },
        required: ['theoryName', 'reasonOmitted'],
      },
      description: 'Remaining theories from the 6 frameworks that were not prioritized for this case.',
    },
    potentialOrganizationalConsequences: {
      type: Type.OBJECT,
      properties: {
        shortTermRisks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        longTermRisks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        scopeNote: {
          type: Type.STRING,
          description: 'Brief note clarifying these are projected operational risks if unaddressed, not measured outcomes.',
        },
      },
      required: ['shortTermRisks', 'longTermRisks', 'scopeNote'],
    },
    managementRecommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          rationale: { type: Type.STRING },
          priority: { type: Type.STRING },
        },
        required: ['title', 'recommendation', 'rationale', 'priority'],
      },
      description: 'Exactly 5 specific, practical management recommendations.',
    },
    actionPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          actionRequired: { type: Type.STRING },
          responsiblePerson: { type: Type.STRING },
          suggestedTimeline: { type: Type.STRING },
          expectedOutcome: { type: Type.STRING },
          successMeasurement: { type: Type.STRING },
        },
        required: [
          'actionRequired',
          'responsiblePerson',
          'suggestedTimeline',
          'expectedOutcome',
          'successMeasurement',
        ],
      },
      description: '4 to 6 concrete action plan items with projected outcomes and observable metrics to track.',
    },
    conversationCoach: {
      type: Type.OBJECT,
      properties: {
        objective: { type: Type.STRING },
        preparationChecklist: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        openingStatement: { type: Type.STRING },
        explorationQuestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        alignmentScript: { type: Type.STRING },
        closingAndNextSteps: { type: Type.STRING },
        phrasesToAvoid: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        'objective',
        'preparationChecklist',
        'openingStatement',
        'explorationQuestions',
        'alignmentScript',
        'closingAndNextSteps',
        'phrasesToAvoid',
      ],
    },
  },
  required: [
    'caseTitle',
    'problemIdentification',
    'rootCauses',
    'employeeBehavioralFactors',
    'obTheoriesApplied',
    'obTheoriesOmitted',
    'potentialOrganizationalConsequences',
    'managementRecommendations',
    'actionPlan',
    'conversationCoach',
  ],
};

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(error: unknown): number {
  if (!error || typeof error !== 'object') return 500;
  const errObj = error as { status?: number; statusCode?: number; code?: number; message?: string };
  if (typeof errObj.statusCode === 'number') return errObj.statusCode;
  if (typeof errObj.status === 'number') return errObj.status;
  if (typeof errObj.code === 'number') return errObj.code;

  const msg = String(errObj.message ?? '').toUpperCase();
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) return 403;
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) return 429;
  if (msg.includes('NOT_FOUND') || msg.includes('404')) return 404;
  if (msg.includes('INVALID_ARGUMENT') || msg.includes('400')) return 400;
  return 500;
}

function formatUserFacingError(error: unknown): { status: number; message: string } {
  const status = getErrorStatus(error);
  const rawMessage = error instanceof Error ? error.message : 'Unexpected server error.';
  const upper = rawMessage.toUpperCase();

  if (status === 503 && rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'Server AI configuration is missing. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 403 || upper.includes('API_KEY_INVALID') || upper.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'The AI service rejected the server API key. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI rate limit or quota reached. Please wait a moment and try again, or check billing quota in Settings > Secrets.',
    };
  }
  if (status === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: 'The configured AI model was unavailable. Please retry in a moment.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Unable to complete the workplace analysis right now. Please try again.',
  };
}

async function generateWorkplaceAnalysis(
  department: string,
  category: ProblemCategory,
  description: string
): Promise<AnalysisReport> {
  const ai = createGeminiClient();

  const userPrompt = `Analyze the following workplace situation for an HR leader or people manager.

Department: ${department}
Primary Category: ${category}
Workplace Problem Description:
"""
${description}
"""

Requirements:
- Ensure all insights directly address this specific ${department} context and ${category} challenge.
- Apply ONLY the relevant Organizational Behavior theories from the 6 allowed frameworks (Maslow's Hierarchy of Needs, Herzberg's Two-Factor Theory, Equity Theory, Emotional Intelligence, Transformational Leadership, Organizational Commitment), and list any omitted ones separately.
- Provide exactly 5 practical management recommendations.
- Provide 4 to 6 structured action plan items (actionRequired, responsiblePerson, suggestedTimeline, expectedOutcome, successMeasurement).
- Provide a ready-to-use Manager Conversation Coach script tailored to the individuals/team described.
- Never make clinical psychological diagnoses or state projected targets as measured results.`;

  let lastError: unknown = null;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received from Gemini API.');
      }

      const parsed = JSON.parse(rawText) as AnalysisReport;

      if (
        !parsed ||
        !parsed.problemIdentification ||
        !Array.isArray(parsed.managementRecommendations) ||
        !Array.isArray(parsed.actionPlan) ||
        !parsed.conversationCoach
      ) {
        throw new Error('Malformed structured response from Gemini API.');
      }

      return parsed;
    } catch (error) {
      lastError = error;
      const status = getErrorStatus(error);
      const isRetryable = status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
      if (!isRetryable || attempt === maxAttempts) {
        break;
      }
      await sleep(500 * Math.pow(2, attempt - 1));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, aiConfigured: hasKey });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const description = typeof body?.description === 'string' ? body.description.trim() : '';
      const department = typeof body?.department === 'string' ? body.department.trim() : '';
      const category = typeof body?.category === 'string' ? body.category.trim() : '';

      if (!description || description.length < 15) {
        res.status(400).json({
          error: 'Please enter a workplace problem description of at least 15 characters.',
        });
        return;
      }

      if (description.length > 4000) {
        res.status(400).json({
          error: 'Workplace problem description must be 4,000 characters or fewer.',
        });
        return;
      }

      if (!department || department.length > 80) {
        res.status(400).json({
          error: 'Please select a valid department.',
        });
        return;
      }

      if (!VALID_CATEGORIES.includes(category as ProblemCategory)) {
        res.status(400).json({
          error: 'Please select a valid workplace problem category.',
        });
        return;
      }

      const report = await generateWorkplaceAnalysis(
        department,
        category as ProblemCategory,
        description
      );

      res.json({ report });
    } catch (error) {
      console.error('Analysis route error:', error);
      const formatted = formatUserFacingError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (IS_PRODUCTION) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TeamMind AI server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
