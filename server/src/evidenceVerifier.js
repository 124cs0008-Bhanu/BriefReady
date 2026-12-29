/**
 * Normalizes text for deterministic substring matching while maintaining
 * a character-by-character index map back to the original string.
 */
export function normalizeWithMap(input) {
  let normalized = '';
  const indexMap = [];
  let prevWasSpace = false;

  for (let i = 0; i < input.length; i++) {
    let ch = input[i];

    // Normalize curly quotes and dashes
    if (ch === '\u2018' || ch === '\u2019' || ch === '\u201A' || ch === '\u201B') {
      ch = "'";
    } else if (ch === '\u201C' || ch === '\u201D' || ch === '\u201E' || ch === '\u201F') {
      ch = '"';
    } else if (ch === '\u2013' || ch === '\u2014') {
      ch = '-';
    }

    // NFKC normalize individual character
    ch = ch.normalize('NFKC').toLowerCase();

    if (/\s/.test(ch)) {
      if (!prevWasSpace && normalized.length > 0) {
        normalized += ' ';
        indexMap.push(i);
        prevWasSpace = true;
      }
      continue;
    }

    prevWasSpace = false;
    for (let j = 0; j < ch.length; j++) {
      normalized += ch[j];
      indexMap.push(i);
    }
  }

  // Trim trailing space if any
  if (normalized.endsWith(' ')) {
    normalized = normalized.slice(0, -1);
    indexMap.pop();
  }

  return { normalized, indexMap };
}

/**
 * Verifies a model-provided quotation against the original request text.
 * Never trusts model-provided offsets. Exact substring match after normalization.
 */
export function verifyQuoteAgainstSource(requestText, quote) {
  if (!quote || typeof quote !== 'string' || quote.trim().length === 0) {
    return { verified: false, sourceSpan: null };
  }

  const { normalized: normSource, indexMap } = normalizeWithMap(requestText);
  const { normalized: normQuote } = normalizeWithMap(quote);

  if (normQuote.length === 0) {
    return { verified: false, sourceSpan: null };
  }

  const matchIdx = normSource.indexOf(normQuote);
  if (matchIdx === -1) {
    return { verified: false, sourceSpan: null };
  }

  const startOffset = indexMap[matchIdx];
  const lastCharOriginalIdx = indexMap[matchIdx + normQuote.length - 1];
  const endOffset = lastCharOriginalIdx + 1;

  return {
    verified: true,
    sourceSpan: {
      start: startOffset,
      end: endOffset,
      quote: requestText.slice(startOffset, endOffset),
    },
  };
}

/**
 * Verifies all extracted requirements against the original requestText.
 * Unverified items are downgraded to 'Needs review' and excluded from Confirmed scope.
 */
export function verifyAllEvidence(requestText, requirements) {
  return requirements.map((req) => {
    const check = verifyQuoteAgainstSource(requestText, req.evidenceQuote);
    if (!check.verified) {
      return {
        ...req,
        status: 'Needs review',
        evidenceStatus: 'unverified',
        sourceSpan: null,
        origin: 'needs_review',
        ambiguityReason:
          req.ambiguityReason ||
          'Quoted evidence could not be verified verbatim in the original request. Review before confirming.',
      };
    }

    return {
      ...req,
      evidenceQuote: check.sourceSpan.quote,
      evidenceStatus: 'verified',
      sourceSpan: check.sourceSpan,
      origin: 'extracted_from_client',
    };
  });
}
