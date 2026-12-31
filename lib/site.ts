// Site-wide settings and navigation. Edit menu labels and links here.

export const site = {
  name: 'Financial Transparency Coalition',
  shortName: 'FTC',
  description:
    'An international coalition of civil society organisations working for financial transparency.',
  // Set NEXT_PUBLIC_SITE_URL in the hosting provider for production.
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://financialtransparency.org',
  // While this is "true" the site asks search engines not to index it (preview).
  isPreview: process.env.NEXT_PUBLIC_PREVIEW !== 'false',
  contactEmail: 'info@financialtransparency.org',
  // Cloudflare Web Analytics site token (NEXT_PUBLIC_CF_ANALYTICS_TOKEN). Empty: no analytics script.
  cfAnalyticsToken: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN || 'a995503bf65543399c0cccd8675c3a35',
};

// The main menu, footer and all interface texts, in every language, are in lib/i18n.ts.
