const BASELINE_GAPS = [
  {
    id: 'gap-base-deadline',
    title: 'Target launch date / deadline',
    category: 'deadlines',
    reason: 'No concrete calendar date or milestone schedule is specified.',
    question: 'What is your target launch date, and are there any fixed milestones?',
    priority: 'HIGH',
    keywords: /\b(deadline|launch|due date|by\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2})|weeks?|months?|days?)\b/i,
  },
  {
    id: 'gap-base-content',
    title: 'Content & media ownership',
    category: 'responsibilities',
    reason: 'Unclear who will provide copy, product photos, logo, and brand assets.',
    question: 'Will you provide all text, images, and brand assets, or do you need copywriting/photography support?',
    priority: 'HIGH',
    keywords: /\b(content|copy|images?|photos?|assets?|logo|we will provide|client provides)\b/i,
  },
  {
    id: 'gap-base-acceptance',
    title: 'Acceptance criteria & Definition of Done',
    category: 'acceptance_criteria',
    reason: 'No measurable criteria defined for final sign-off and project completion.',
    question: 'What specific checks or sign-off criteria will define the project as complete?',
    priority: 'MEDIUM',
    keywords: /\b(acceptance|definition of done|sign[- ]off|testing criteria)\b/i,
  },
];

const PROJECT_TYPE_CATALOGUE = {
  ecommerce: [
    {
      id: 'gap-ecom-payment',
      title: 'Payment methods & gateway',
      category: 'features',
      reason: 'Online ordering/selling requires knowing which payment providers and currencies are needed.',
      question: 'Which payment methods (e.g., Stripe, Razorpay, PayPal, Cash on Delivery) do you need supported?',
      priority: 'HIGH',
      keywords: /\b(stripe|paypal|razorpay|upi|credit card|cash on delivery|payment gateway)\b/i,
    },
    {
      id: 'gap-ecom-shipping',
      title: 'Shipping & delivery rules',
      category: 'constraints',
      reason: 'Delivery zones, shipping fees, and pickup options affect checkout logic.',
      question: 'Will you offer local pickup, flat-rate shipping, or carrier-calculated delivery? Which regions?',
      priority: 'HIGH',
      keywords: /\b(shipping|delivery|pickup|courier|fulfillment)\b/i,
    },
    {
      id: 'gap-ecom-inventory',
      title: 'Inventory & catalog size',
      category: 'content_requirements',
      reason: 'Catalog size and stock tracking determine database and admin requirements.',
      question: 'Approximately how many products/variants will you launch with, and do you need live inventory tracking?',
      priority: 'MEDIUM',
      keywords: /\b(inventory|stock|sku|variants|catalog size)\b/i,
    },
    {
      id: 'gap-ecom-refunds',
      title: 'Refunds & cancellation policy',
      category: 'constraints',
      reason: 'Order cancellation and refund workflows should be defined before checkout implementation.',
      question: 'What is your return/refund policy and should customers be able to cancel orders online?',
      priority: 'LOW',
      keywords: /\b(refund|return policy|cancellation)\b/i,
    },
  ],
  portfolio: [
    {
      id: 'gap-port-sections',
      title: 'Page & section structure',
      category: 'deliverables',
      reason: 'Portfolio sites vary from a single-page showcase to multi-page case studies.',
      question: 'Which sections or pages do you want (e.g., Home, About, Projects, Resume, Contact)?',
      priority: 'HIGH',
      keywords: /\b(pages?|sections?|about|projects?|resume|case stud)\b/i,
    },
    {
      id: 'gap-port-content',
      title: 'Project case-study materials',
      category: 'content_requirements',
      reason: 'Portfolio quality depends on how many projects and media items are ready.',
      question: 'How many projects will be featured, and do you have descriptions and screenshots ready?',
      priority: 'MEDIUM',
      keywords: /\b(case stud|screenshots|write-?ups|featured projects)\b/i,
    },
    {
      id: 'gap-port-contact',
      title: 'Contact / inquiry method',
      category: 'features',
      reason: 'Unclear whether visitors should use a contact form, email link, or booking calendar.',
      question: 'How should visitors contact you (contact form, direct email link, or calendar booking)?',
      priority: 'MEDIUM',
      keywords: /\b(contact form|email link|calendly|booking)\b/i,
    },
  ],
  business: [
    {
      id: 'gap-biz-pages',
      title: 'Required pages & sitemap',
      category: 'deliverables',
      reason: 'Exact page count and navigation structure are needed for estimation.',
      question: 'Which specific pages do you need (e.g., Home, Services, About, Pricing, Contact)?',
      priority: 'HIGH',
      keywords: /\b(\d+\s*pages?|sitemap|home.*about.*contact)\b/i,
    },
    {
      id: 'gap-biz-audience',
      title: 'Target audience & positioning',
      category: 'content_requirements',
      reason: 'Messaging and visual hierarchy depend on who the site is targeting.',
      question: 'Who is your primary target audience and what action do you want them to take on the site?',
      priority: 'MEDIUM',
      keywords: /\b(target audience|customers?|b2b|b2c)\b/i,
    },
    {
      id: 'gap-biz-contact',
      title: 'Lead capture & contact details',
      category: 'features',
      reason: 'Unclear how customer inquiries or bookings should be routed.',
      question: 'Do you need a contact form, quote request form, map embed, or WhatsApp/phone integration?',
      priority: 'MEDIUM',
      keywords: /\b(contact form|lead|inquiry|booking|whatsapp)\b/i,
    },
  ],
  saas: [
    {
      id: 'gap-saas-auth',
      title: 'User roles & authentication',
      category: 'features',
      reason: 'Multi-user apps require clear role permissions and sign-in methods.',
      question: 'What user roles are needed (e.g., Admin, Member) and how should users sign in?',
      priority: 'HIGH',
      keywords: /\b(auth|login|roles?|permissions?|sso|oauth)\b/i,
    },
    {
      id: 'gap-saas-integrations',
      title: 'Third-party integrations & billing',
      category: 'features',
      reason: 'External APIs, analytics, or subscription billing significantly affect scope.',
      question: 'Do you require subscription billing, third-party API integrations, or email notifications?',
      priority: 'HIGH',
      keywords: /\b(stripe|billing|subscription|webhook|api integration)\b/i,
    },
  ],
  web_app: [
    {
      id: 'gap-webapp-auth',
      title: 'Authentication & data persistence',
      category: 'features',
      reason: 'Determines backend architecture, database schema, and security scope.',
      question: 'Does the app require user accounts/login and persistent database storage?',
      priority: 'HIGH',
      keywords: /\b(login|account|database|storage|auth)\b/i,
    },
  ],
  mobile_app: [
    {
      id: 'gap-mob-platforms',
      title: 'Target platforms (iOS / Android)',
      category: 'constraints',
      reason: 'Supporting iOS, Android, or both affects framework choice and store submission.',
      question: 'Do you need iOS, Android, or both platforms, and who owns the App Store / Play Store accounts?',
      priority: 'HIGH',
      keywords: /\b(ios|android|app store|play store|cross-platform)\b/i,
    },
  ],
};

const ECOMMERCE_TERMS_RE = /\b(payment|checkout|shipping|refund|inventory|cart|store|shop|sku)\b/i;

const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };

/**
 * Filters model-suggested gaps and merges project-type-specific catalogue gaps.
 * Caps output at 8 prioritized items.
 */
export function detectRelevantGaps({ projectType, requestText, requirements, modelGaps }) {
  const confirmedText = requirements
    .filter((r) => r.status === 'Confirmed')
    .map((r) => `${r.statement} ${r.evidenceQuote}`)
    .join(' ');

  const isEcommerceRequest =
    projectType === 'ecommerce' || /\b(order|ordering|sell|shop|store|cart|checkout|ecommerce|e-commerce)\b/i.test(requestText);

  // 1. Filter model gaps for relevance (e.g. portfolio should not get ecommerce questions)
  const filteredModelGaps = modelGaps.filter((gap) => {
    const text = `${gap.title} ${gap.reason} ${gap.question}`;
    if (!isEcommerceRequest && ECOMMERCE_TERMS_RE.test(text)) {
      return false;
    }
    return true;
  });

  // 2. Add catalogue gaps that are not already covered
  const typeGaps = PROJECT_TYPE_CATALOGUE[projectType] || [];
  const candidates = [...BASELINE_GAPS, ...typeGaps];

  const merged = [...filteredModelGaps];
  for (const candidate of candidates) {
    const alreadyCoveredByConfirmed = candidate.keywords.test(confirmedText);
    if (alreadyCoveredByConfirmed) continue;

    const alreadyInModel = merged.some(
      (g) =>
        g.title.toLowerCase() === candidate.title.toLowerCase() ||
        (g.category === candidate.category &&
          g.title.toLowerCase().split(' ').some((w) => w.length > 4 && candidate.title.toLowerCase().includes(w)))
    );
    if (!alreadyInModel) {
      merged.push({
        id: candidate.id,
        title: candidate.title,
        category: candidate.category,
        reason: candidate.reason,
        question: candidate.question,
        priority: candidate.priority,
      });
    }
  }

  // 3. Sort HIGH -> MEDIUM -> LOW and cap at 8
  merged.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1));

  return merged.slice(0, 8).map((gap) => ({
    ...gap,
    status: 'Missing',
    origin: 'awaiting_confirmation',
  }));
}
