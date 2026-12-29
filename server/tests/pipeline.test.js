import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { verifyQuoteAgainstSource } from '../src/evidenceVerifier.js';
import { validateModelOutput } from '../src/schema.js';
import { LlmTimeoutError } from '../src/llmAdapter.js';

function makeMockLlm(payload) {
  return async () => JSON.stringify(payload);
}

describe('BriefReady Backend API & Reliability Pipeline', () => {
  it('GET /api/health returns service status', async () => {
    const app = createApp({ enableRateLimit: false });
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('briefready-api');
  });

  it('T2: rejects empty input with 400', async () => {
    const app = createApp({ enableRateLimit: false, llmClient: makeMockLlm({}) });
    const res = await request(app).post('/api/analyze').send({ requestText: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('EMPTY_INPUT');
  });

  it('T3: rejects input exceeding 5,000 characters with 413', async () => {
    const app = createApp({ enableRateLimit: false, llmClient: makeMockLlm({}) });
    const res = await request(app)
      .post('/api/analyze')
      .send({ requestText: 'a'.repeat(5001) });
    expect(res.status).toBe(413);
    expect(res.body.code).toBe('INPUT_TOO_LONG');
  });

  it('T4: rejects gap objects containing evidence or evidenceQuote fields', () => {
    const badJson = JSON.stringify({
      projectType: 'portfolio',
      projectOverview: 'A portfolio site.',
      requirements: [],
      gaps: [
        {
          id: 'gap-1',
          title: 'Deadline',
          category: 'deadlines',
          reason: 'Missing',
          question: 'When?',
          priority: 'HIGH',
          evidenceQuote: 'invented',
        },
      ],
      deliverables: [],
    });
    const result = validateModelOutput(badJson);
    expect(result.ok).toBe(false);
  });

  it('T5: retries once on invalid JSON and returns 502 if repair also fails', async () => {
    let calls = 0;
    const app = createApp({
      enableRateLimit: false,
      llmClient: async () => {
        calls += 1;
        return '{ broken json';
      },
    });

    const res = await request(app)
      .post('/api/analyze')
      .send({ requestText: 'Build a simple website for my bakery.' });
    expect(res.status).toBe(502);
    expect(res.body.code).toBe('LLM_INVALID_OUTPUT');
    expect(calls).toBe(2);
  });

  it('returns 504 on LLM timeout', async () => {
    const app = createApp({
      enableRateLimit: false,
      llmClient: async () => {
        throw new LlmTimeoutError();
      },
    });

    const res = await request(app)
      .post('/api/analyze')
      .send({ requestText: 'Build a bakery website.' });
    expect(res.status).toBe(504);
    expect(res.body.code).toBe('LLM_TIMEOUT');
  });

  it('T6: marks invented AI quotations as Needs review and excludes from Confirmed', async () => {
    const requestText = 'Build a website for my bakery with online ordering.';
    const app = createApp({
      enableRateLimit: false,
      llmClient: makeMockLlm({
        projectType: 'ecommerce',
        projectOverview: 'Bakery website with online ordering.',
        requirements: [
          {
            id: 'req-1',
            category: 'features',
            statement: 'Online ordering functionality',
            status: 'Confirmed',
            polarity: 'inclusion',
            evidenceQuote: 'online ordering',
            priority: 'HIGH',
          },
          {
            id: 'req-2',
            category: 'features',
            statement: 'Apple Pay integration',
            status: 'Confirmed',
            polarity: 'inclusion',
            evidenceQuote: 'must support Apple Pay',
            priority: 'HIGH',
          },
        ],
        gaps: [],
        deliverables: [],
      }),
    });

    const res = await request(app).post('/api/analyze').send({ requestText });
    expect(res.status).toBe(200);
    const req1 = res.body.requirements.find((r) => r.id === 'req-1');
    const req2 = res.body.requirements.find((r) => r.id === 'req-2');
    expect(req1.status).toBe('Confirmed');
    expect(req1.evidenceStatus).toBe('verified');
    expect(req1.sourceSpan.quote).toBe('online ordering');

    expect(req2.status).toBe('Needs review');
    expect(req2.evidenceStatus).toBe('unverified');
    expect(req2.sourceSpan).toBeNull();
  });

  it('T7: normalizes curly quotes and extra spaces while preserving original offsets', () => {
    const source = 'We need a   “modern”  bakery   site.';
    const check = verifyQuoteAgainstSource(source, '"modern" bakery site');
    expect(check.verified).toBe(true);
    expect(check.sourceSpan.quote).toBe('“modern”  bakery   site');
    expect(source.slice(check.sourceSpan.start, check.sourceSpan.end)).toBe('“modern”  bakery   site');
  });

  it('T8 & T9 & T10: enforces hedging -> Unclear, negation -> exclusion, vague -> Unclear, conflict -> Unclear', async () => {
    const requestText =
      'Build a modern 5 pages site. Maybe add a gallery. No blog needed. Actually keep it just one page.';
    const app = createApp({
      enableRateLimit: false,
      llmClient: makeMockLlm({
        projectType: 'business',
        projectOverview: 'Business website request.',
        requirements: [
          {
            id: 'req-1',
            category: 'deliverables',
            statement: '5 pages website',
            status: 'Confirmed',
            polarity: 'inclusion',
            evidenceQuote: '5 pages site',
            priority: 'HIGH',
          },
          {
            id: 'req-2',
            category: 'features',
            statement: 'Image gallery',
            status: 'Confirmed', // Model mistakenly marked Confirmed despite "Maybe"
            polarity: 'inclusion',
            evidenceQuote: 'Maybe add a gallery',
            priority: 'LOW',
          },
          {
            id: 'req-3',
            category: 'features',
            statement: 'Blog',
            status: 'Confirmed',
            polarity: 'inclusion', // Model missed exclusion
            evidenceQuote: 'No blog needed',
            priority: 'LOW',
          },
          {
            id: 'req-4',
            category: 'deliverables',
            statement: 'Just one page',
            status: 'Confirmed',
            polarity: 'inclusion',
            evidenceQuote: 'just one page',
            priority: 'HIGH',
          },
        ],
        gaps: [],
        deliverables: [],
      }),
    });

    const res = await request(app).post('/api/analyze').send({ requestText });
    expect(res.status).toBe(200);

    const gallery = res.body.requirements.find((r) => r.id === 'req-2');
    expect(gallery.status).toBe('Unclear');

    const blog = res.body.requirements.find((r) => r.id === 'req-3');
    expect(blog.polarity).toBe('exclusion');

    const pages5 = res.body.requirements.find((r) => r.id === 'req-1');
    const page1 = res.body.requirements.find((r) => r.id === 'req-4');
    expect(pages5.status).toBe('Unclear');
    expect(page1.status).toBe('Unclear');

    expect(res.body.ambiguityFlags.some((f) => f.term === 'modern')).toBe(true);
  });

  it('T11: portfolio request does not receive irrelevant e-commerce gaps', async () => {
    const requestText = 'Create a personal portfolio for my photography work with a contact form.';
    const app = createApp({
      enableRateLimit: false,
      llmClient: makeMockLlm({
        projectType: 'portfolio',
        projectOverview: 'Personal photography portfolio.',
        requirements: [
          {
            id: 'req-1',
            category: 'features',
            statement: 'Contact form',
            status: 'Confirmed',
            polarity: 'inclusion',
            evidenceQuote: 'contact form',
            priority: 'MEDIUM',
          },
        ],
        gaps: [
          {
            id: 'gap-irrelevant',
            title: 'Refund policy',
            category: 'constraints',
            reason: 'Online stores need refunds.',
            question: 'What is your refund policy?',
            priority: 'LOW',
          },
        ],
        deliverables: [],
      }),
    });

    const res = await request(app).post('/api/analyze').send({ requestText });
    expect(res.status).toBe(200);
    const gapTitles = res.body.missingDecisions.map((g) => g.title.toLowerCase());
    expect(gapTitles.some((t) => t.includes('refund') || t.includes('payment') || t.includes('shipping'))).toBe(false);
  });

  it('T15: greeting-only request produces no invented requirements', async () => {
    const app = createApp({
      enableRateLimit: false,
      llmClient: makeMockLlm({
        projectType: 'other',
        projectOverview: 'Greeting with no project details provided.',
        requirements: [],
        gaps: [],
        deliverables: [],
      }),
    });

    const res = await request(app).post('/api/analyze').send({ requestText: 'Hi, are you available?' });
    expect(res.status).toBe(200);
    expect(res.body.requirements).toEqual([]);
    expect(res.body.missingDecisions.length).toBeGreaterThan(0);
  });
});
