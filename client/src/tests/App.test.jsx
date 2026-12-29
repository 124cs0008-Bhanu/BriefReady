import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import App from '../App.jsx';

const MOCK_RESPONSE = {
  originalRequest:
    'Build a modern e-commerce website for a clothing brand. Include product listings and online payments. It should be ready soon and look premium.',
  projectType: 'ecommerce',
  projectOverview: 'E-commerce website for a clothing brand with product listings and online payments.',
  requirements: [
    {
      id: 'req-1',
      category: 'features',
      statement: 'Product listings catalog',
      status: 'Confirmed',
      polarity: 'inclusion',
      evidenceQuote: 'product listings',
      evidenceStatus: 'verified',
      sourceSpan: { start: 63, end: 79, quote: 'product listings' },
      origin: 'extracted_from_client',
      priority: 'HIGH',
    },
    {
      id: 'req-2',
      category: 'deadlines',
      statement: 'Ready soon',
      status: 'Unclear',
      polarity: 'inclusion',
      evidenceQuote: 'ready soon',
      evidenceStatus: 'verified',
      sourceSpan: { start: 112, end: 122, quote: 'ready soon' },
      origin: 'extracted_from_client',
      ambiguityReason: '“Soon” does not establish a measurable delivery date.',
      clarificationQuestion: 'What specific calendar date do you need this launched by?',
      priority: 'HIGH',
    },
  ],
  missingDecisions: [
    {
      id: 'gap-ecom-shipping',
      title: 'Shipping & delivery rules',
      category: 'constraints',
      reason: 'Delivery zones and shipping fees affect checkout logic.',
      question: 'Will you offer flat-rate shipping or local pickup?',
      priority: 'HIGH',
      status: 'Missing',
      origin: 'awaiting_confirmation',
    },
  ],
  ambiguityFlags: [
    {
      id: 'amb-modern',
      term: 'modern',
      matchedText: 'modern',
      start: 8,
      end: 14,
      reason: '“Modern” is subjective.',
      suggestedQuestion: 'Share 2–3 reference sites.',
    },
  ],
  deliverables: [
    {
      id: 'del-1',
      title: 'Product Catalog UI',
      description: 'Responsive product listings page',
      confirmed: true,
      origin: 'extracted_from_client',
      completed: false,
    },
  ],
  clarificationQuestions: [
    {
      id: 'q-req-2',
      priority: 'HIGH',
      question: 'What specific calendar date do you need this launched by?',
      targetType: 'Unclear',
      targetId: 'req-2',
      targetTitle: 'Ready soon',
    },
  ],
};

describe('BriefReady Frontend Workflow', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('populates example request, analyzes, displays 3 statuses, edits, and copies', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => MOCK_RESPONSE,
    });

    render(<App />);

    // Click Try an example
    fireEvent.click(screen.getByRole('button', { name: /Try an example/i }));
    const textarea = screen.getByLabelText(/Paste Client Project Request/i);
    expect(textarea.value).toContain('clothing brand');

    // Click Analyze Request
    fireEvent.click(screen.getByRole('button', { name: /Analyze Request/i }));

    await waitFor(() => {
      expect(screen.getByText(/Confirmed Requirements \(1\)/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Unclear & Needs Review \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing Decisions \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Editable Project Brief \(9 Sections\)/i)).toBeInTheDocument();

    // Copy Complete Brief
    fireEvent.click(screen.getByRole('button', { name: /Copy Complete Brief/i }));
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });
    const copiedMarkdown = navigator.clipboard.writeText.mock.calls[0][0];
    expect(copiedMarkdown).toContain('# Project Brief (ECOMMERCE)');
    expect(copiedMarkdown).toContain('To be confirmed');
  });

  it('preserves original input when backend analysis fails', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'GEMINI_API_KEY is not configured on the server.' }),
    });

    render(<App />);
    const textarea = screen.getByLabelText(/Paste Client Project Request/i);
    fireEvent.change(textarea, { target: { value: 'Build a custom CRM.' } });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Request/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/GEMINI_API_KEY/i);
    });

    expect(textarea.value).toBe('Build a custom CRM.');
  });
});
