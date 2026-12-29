export const VAGUE_TERMS = [
  {
    term: 'modern',
    pattern: /\bmodern\b/i,
    reason: '“Modern” is subjective and can mean minimalist, dark-mode, animated, or editorial.',
    question: 'Can you share 2–3 reference websites that represent the "modern" look you want?',
  },
  {
    term: 'simple',
    pattern: /\bsimple\b/i,
    reason: '“Simple” does not define how many pages, sections, or features are excluded.',
    question: 'What specific pages or features should be included vs. left out to keep it simple?',
  },
  {
    term: 'user-friendly',
    pattern: /\buser[- ]friendly\b/i,
    reason: '“User-friendly” has no testable acceptance criteria on its own.',
    question: 'Are there specific accessibility, mobile, or navigation standards users need?',
  },
  {
    term: 'professional',
    pattern: /\bprofessional\b/i,
    reason: '“Professional” depends on brand guidelines, tone, and visual assets.',
    question: 'Do you have existing brand colors, fonts, or logos we should follow?',
  },
  {
    term: 'quickly',
    pattern: /\bquickly\b/i,
    reason: '“Quickly” has no concrete target date or milestone.',
    question: 'What is your exact target launch date or hard deadline?',
  },
  {
    term: 'soon',
    pattern: /\bsoon\b/i,
    reason: '“Soon” does not establish a measurable delivery date.',
    question: 'What specific calendar date or week do you need this launched by?',
  },
  {
    term: 'asap',
    pattern: /\basap\b/i,
    reason: '“ASAP” creates schedule ambiguity and prevents realistic sprint planning.',
    question: 'What is the earliest acceptable delivery date and is there a fixed event driving it?',
  },
  {
    term: 'affordable',
    pattern: /\baffordable\b/i,
    reason: '“Affordable” does not specify a budget range or cost ceiling.',
    question: 'What is your target budget range for this project?',
  },
  {
    term: 'premium',
    pattern: /\bpremium\b/i,
    reason: '“Premium” is aesthetic and subjective without visual references.',
    question: 'Which brands or websites exemplify the "premium" feel you are aiming for?',
  },
  {
    term: 'attractive',
    pattern: /\battractive\b/i,
    reason: '“Attractive” cannot be verified objectively without design references.',
    question: 'What visual style, color palette, or sample sites match your taste?',
  },
];

const HEDGE_PATTERNS = [
  /\bmaybe\b/i,
  /\bpossibly\b/i,
  /\bif possible\b/i,
  /\bmight\b/i,
  /\bcould we\b/i,
  /\bperhaps\b/i,
  /\bprobably\b/i,
  /\bideally\b/i,
  /\bwould be nice\b/i,
  /\boptional(?:ly)?\b/i,
  /\bnot sure\b/i,
];

const EXCLUSION_PATTERNS = [
  /\bno\s+[a-z]+\s+(?:needed|required|wanted)\b/i,
  /\bwithout\s+/i,
  /\bdo not need\b/i,
  /\bdon't need\b/i,
  /\bexclude\b/i,
  /\bskip\s+/i,
  /\bnot needed\b/i,
];

/**
 * Scans the original request text for vague terms and returns ambiguity flags.
 */
export function detectVagueExpressions(requestText) {
  const flags = [];
  for (const entry of VAGUE_TERMS) {
    const match = entry.pattern.exec(requestText);
    if (match) {
      flags.push({
        id: `amb-${entry.term.replace(/\s+/g, '-')}`,
        term: entry.term,
        matchedText: match[0],
        start: match.index,
        end: match.index + match[0].length,
        reason: entry.reason,
        suggestedQuestion: entry.question,
      });
    }
  }
  return flags;
}

/**
 * Checks if a quote or surrounding context contains hedging language.
 */
function hasHedge(text, requestText, sourceSpan) {
  if (HEDGE_PATTERNS.some((re) => re.test(text))) {
    return true;
  }
  if (sourceSpan && requestText) {
    const windowStart = Math.max(0, sourceSpan.start - 25);
    const windowEnd = Math.min(requestText.length, sourceSpan.end + 25);
    const contextSlice = requestText.slice(windowStart, windowEnd);
    return HEDGE_PATTERNS.some((re) => re.test(contextSlice));
  }
  return false;
}

/**
 * Detects simple numeric/polarity contradictions across requirements.
 * e.g. "5 pages" vs "just one page", or inclusion vs exclusion on same keyword.
 */
function detectContradictions(requirements) {
  const conflictIds = new Set();
  const conflictNotes = new Map();

  // Page count contradiction check
  const pageItems = requirements.filter((r) =>
    /\b(pages?|one-page|single page|landing page)\b/i.test(`${r.statement} ${r.evidenceQuote}`)
  );
  if (pageItems.length >= 2) {
    const counts = pageItems.map((item) => {
      const txt = `${item.statement} ${item.evidenceQuote}`.toLowerCase();
      if (/\b(one|single|1)\b/.test(txt)) return '1';
      const numMatch = txt.match(/\b(\d+)\s*pages?\b/);
      return numMatch ? numMatch[1] : null;
    });
    const distinct = new Set(counts.filter(Boolean));
    if (distinct.size > 1) {
      for (const item of pageItems) {
        conflictIds.add(item.id);
        conflictNotes.set(
          item.id,
          `Conflicting page count detected (${Array.from(distinct).join(' vs ')}). Clarify with client.`
        );
      }
    }
  }

  return { conflictIds, conflictNotes };
}

/**
 * Applies deterministic classification rules after evidence verification.
 */
export function applyClassificationRules(requestText, verifiedRequirements) {
  const ambiguityFlags = detectVagueExpressions(requestText);
  const { conflictIds, conflictNotes } = detectContradictions(verifiedRequirements);

  const classified = verifiedRequirements.map((req) => {
    // Unverified items stay Needs review
    if (req.status === 'Needs review' || req.evidenceStatus !== 'verified') {
      return req;
    }

    let status = req.status;
    let polarity = req.polarity || 'inclusion';
    let ambiguityReason = req.ambiguityReason || null;
    let clarificationQuestion = req.clarificationQuestion || null;

    // Rule 1: Preserve negative requirements as exclusions
    if (EXCLUSION_PATTERNS.some((re) => re.test(req.evidenceQuote) || re.test(req.statement))) {
      polarity = 'exclusion';
    }

    // Rule 2: Hedged statements MUST be Unclear
    if (hasHedge(req.evidenceQuote, requestText, req.sourceSpan)) {
      status = 'Unclear';
      ambiguityReason =
        ambiguityReason || 'Contains hedging language ("maybe", "if possible", etc.) rather than a firm commitment.';
      clarificationQuestion =
        clarificationQuestion || `Please confirm whether "${req.statement}" is required for launch or optional.`;
    }

    // Rule 3: Vague terms inside the evidence quote force Unclear
    const matchedVague = VAGUE_TERMS.find((v) => v.pattern.test(req.evidenceQuote));
    if (matchedVague) {
      status = 'Unclear';
      ambiguityReason = ambiguityReason || matchedVague.reason;
      clarificationQuestion = clarificationQuestion || matchedVague.question;
    }

    // Rule 4: Contradictions force Unclear
    if (conflictIds.has(req.id)) {
      status = 'Unclear';
      ambiguityReason = conflictNotes.get(req.id);
      clarificationQuestion =
        clarificationQuestion || 'Your request mentions conflicting page counts. Which structure should we build?';
    }

    return {
      ...req,
      status,
      polarity,
      ambiguityReason,
      clarificationQuestion,
    };
  });

  return {
    requirements: classified,
    ambiguityFlags,
  };
}
