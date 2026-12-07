import { socials, type SocialNetwork } from '@/lib/site';

// Platform marks (paths from Simple Icons, CC0), drawn in the current text colour.
const paths: Record<SocialNetwork, string> = {
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  bluesky:
    'M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026',
  youtube:
    'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
};

export function SocialIcon({ id, size = 20 }: { id: SocialNetwork; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={paths[id]} />
    </svg>
  );
}

// A row of round icon links. `tone` sets colours for light or dark backgrounds.
export function SocialLinks({ tone = 'light', size = 18 }: { tone?: 'light' | 'dark'; size?: number }) {
  return (
    <ul className={`social-links social-${tone}`}>
      {socials.map((s) => (
        <li key={s.id}>
          <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`FTC on ${s.label}`} title={s.label}>
            <SocialIcon id={s.id} size={size} />
          </a>
        </li>
      ))}
    </ul>
  );
}

// Home page block: one card per network, with its name and handle.
export function SocialCards() {
  return (
    <div className="social-cards">
      {socials.map((s) => (
        <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer" className={`social-card social-card-${s.id}`}>
          <span className="social-card-icon"><SocialIcon id={s.id} size={26} /></span>
          <span className="stack" style={{ gap: 2, minWidth: 0 }}>
            <strong>{s.label}</strong>
            <span className="social-card-handle">{s.handle}</span>
          </span>
          <svg className="social-card-cta" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M6 4h8v8M14 4L4 14" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </a>
      ))}
    </div>
  );
}
