import express from 'express';
import cors from 'cors';
import { validateAnalyzeInput } from './inputValidation.js';
import { createAnalyzeRateLimiter } from './rateLimiter.js';
import { validateModelOutput } from './schema.js';
import {
  buildUserPrompt,
  callGeminiApi,
  LlmInvalidOutputError,
} from './llmAdapter.js';
import { verifyAllEvidence } from './evidenceVerifier.js';
import { applyClassificationRules } from './classificationRules.js';
import { detectRelevantGaps } from './gapDetector.js';

/**
 * Builds the Express application. Accepts optional llmClient for testing.
 */
export function createApp({ llmClient = callGeminiApi, enableRateLimit = true } = {}) {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (process.env.VERCEL_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (curl, server-to-server) or configured origins
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy.'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    const key = process.env.GEMINI_API_KEY;
    res.json({
      status: 'ok',
      service: 'briefready-api',
      geminiConfigured: Boolean(key && key !== 'your_gemini_api_key_here'),
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      timestamp: new Date().toISOString(),
    });
  });

  const analyzeMiddlewares = [];
  if (enableRateLimit) {
    analyzeMiddlewares.push(createAnalyzeRateLimiter());
  }
  analyzeMiddlewares.push(validateAnalyzeInput);

  app.post('/api/analyze', ...analyzeMiddlewares, async (req, res) => {
    const requestText = req.validatedRequestText;

    try {
      // 1. Initial LLM extraction + up to 1 repair retry on invalid JSON/Zod schema
      let rawOutput = await llmClient(buildUserPrompt(requestText));
      let validation = validateModelOutput(rawOutput);

      if (!validation.ok) {
        rawOutput = await llmClient(buildUserPrompt(requestText, validation.error));
        validation = validateModelOutput(rawOutput);
        if (!validation.ok) {
          throw new LlmInvalidOutputError(validation.error);
        }
      }

      const modelData = validation.data;

      // 2. Evidence verification (server computes offsets; unverified -> Needs review)
      const verifiedRequirements = verifyAllEvidence(requestText, modelData.requirements);

      // 3. Deterministic classification & ambiguity detection
      const { requirements, ambiguityFlags } = applyClassificationRules(
        requestText,
        verifiedRequirements
      );

      // 4. Context-aware gap detection
      const missingDecisions = detectRelevantGaps({
        projectType: modelData.projectType,
        requestText,
        requirements,
        modelGaps: modelData.gaps,
      });

      // 5. Deliverables with scope integrity (confirmed vs AI-suggested)
      const reqById = new Map(requirements.map((r) => [r.id, r]));
      const deliverables = (modelData.deliverables || []).map((del) => {
        const linked = del.sourceRequirementId ? reqById.get(del.sourceRequirementId) : null;
        const isConfirmed = Boolean(linked && linked.status === 'Confirmed');
        return {
          ...del,
          confirmed: isConfirmed,
          origin: isConfirmed ? 'extracted_from_client' : 'suggested_by_ai',
          completed: false,
        };
      });

      // 6. Prioritised client clarification questions
      const clarificationQuestions = [];
      for (const reqItem of requirements) {
        if ((reqItem.status === 'Unclear' || reqItem.status === 'Needs review') && reqItem.clarificationQuestion) {
          clarificationQuestions.push({
            id: `q-${reqItem.id}`,
            priority: reqItem.priority || 'MEDIUM',
            question: reqItem.clarificationQuestion,
            targetType: reqItem.status,
            targetId: reqItem.id,
            targetTitle: reqItem.statement,
          });
        }
      }
      for (const gap of missingDecisions) {
        clarificationQuestions.push({
          id: `q-${gap.id}`,
          priority: gap.priority || 'MEDIUM',
          question: gap.question,
          targetType: 'Missing',
          targetId: gap.id,
          targetTitle: gap.title,
        });
      }

      const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      clarificationQuestions.sort(
        (a, b) => (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1)
      );

      return res.json({
        originalRequest: requestText,
        projectType: modelData.projectType,
        projectOverview: modelData.projectOverview,
        requirements,
        missingDecisions,
        ambiguityFlags,
        deliverables,
        clarificationQuestions,
        meta: {
          analyzedAt: new Date().toISOString(),
          verifiedCount: requirements.filter((r) => r.evidenceStatus === 'verified').length,
          needsReviewCount: requirements.filter((r) => r.status === 'Needs review').length,
        },
      });
    } catch (err) {
      const status = err.statusCode || 500;
      return res.status(status).json({
        error: err.message || 'Unexpected error during analysis.',
        code: err.code || 'INTERNAL_ERROR',
      });
    }
  });

  // Error handler for malformed JSON body or CORS rejection
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.too.large') {
      return res.status(413).json({
        error: 'Request payload too large.',
        code: 'PAYLOAD_TOO_LARGE',
      });
    }
    if (err.message && err.message.includes('CORS')) {
      return res.status(403).json({
        error: err.message,
        code: 'CORS_FORBIDDEN',
      });
    }
    return res.status(400).json({
      error: err.message || 'Bad request.',
      code: 'BAD_REQUEST',
    });
  });

  return app;
}

export default createApp();
