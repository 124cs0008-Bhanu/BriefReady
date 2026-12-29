import { z } from 'zod';

export const ProjectTypeSchema = z.enum([
  'ecommerce',
  'portfolio',
  'business',
  'saas',
  'mobile_app',
  'web_app',
  'other',
]);

export const RequirementCategorySchema = z.enum([
  'deliverables',
  'features',
  'constraints',
  'deadlines',
  'responsibilities',
  'content_requirements',
  'acceptance_criteria',
]);

export const PrioritySchema = z.enum(['HIGH', 'MEDIUM', 'LOW']);

export const ModelRequirementSchema = z.object({
  id: z.string().min(1),
  category: RequirementCategorySchema,
  statement: z.string().min(1),
  status: z.enum(['Confirmed', 'Unclear']),
  polarity: z.enum(['inclusion', 'exclusion']).default('inclusion'),
  evidenceQuote: z.string().min(1),
  ambiguityReason: z.string().nullable().optional().default(null),
  clarificationQuestion: z.string().nullable().optional().default(null),
  priority: PrioritySchema.default('MEDIUM'),
});

// Strict schema: gaps MUST NOT contain an evidence or evidenceQuote field.
export const ModelGapSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    category: RequirementCategorySchema,
    reason: z.string().min(1),
    question: z.string().min(1),
    priority: PrioritySchema.default('MEDIUM'),
  })
  .strict();

export const ModelDeliverableSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  sourceRequirementId: z.string().nullable().optional().default(null),
});

export const ModelExtractionSchema = z.object({
  projectType: ProjectTypeSchema,
  projectOverview: z.string().min(1),
  requirements: z.array(ModelRequirementSchema),
  gaps: z.array(ModelGapSchema),
  deliverables: z.array(ModelDeliverableSchema).optional().default([]),
});

/**
 * Parses and validates raw JSON text returned by the LLM.
 * @param {string} rawJsonText
 * @returns {{ ok: true, data: z.infer<typeof ModelExtractionSchema> } | { ok: false, error: string }}
 */
export function validateModelOutput(rawJsonText) {
  let parsed;
  try {
    const cleaned = rawJsonText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '');
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return {
      ok: false,
      error: `Invalid JSON from model: ${err.message}`,
    };
  }

  const result = ModelExtractionSchema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .join('; ');
    return {
      ok: false,
      error: `Schema validation failed: ${issues}`,
    };
  }

  return { ok: true, data: result.data };
}
