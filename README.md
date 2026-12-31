# Financial Transparency Coalition website

Next.js site built as static files (`out/`), so it can be served by Vercel or by any plain web host such as Hostinger.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # writes the static site to out/
```

## Where the content lives

All text is in Markdown files under `content/`. Each file starts with a header between `---` lines, then the body text.

| Folder | What it holds | URL |
|---|---|---|
| `content/pages/` | Institutional pages (about, strategy, members, contact…) | `/about/`, `/contact/`… |
| `content/projects/` | Global Charter and the three projects | `/our-work/<file name>/` |
| `content/publications/` | Reports, briefings, statements | `/publications/<file name>/` |
| `content/news/` | News and statements | `/news/<file name>/` |
| `content/events/` | Events | `/events/` |

PDFs and images go in `public/files/` and are linked as `/files/<name>`.

### A new publication

Create `content/publications/my-report.md`:

```markdown
---
title: My report
date: 2026-11-15
type: report            # report, briefing, strategy, statement or factsheet
summary: One or two sentences shown in lists.
project: peoples-fiscal-monitor   # optional: a file name from content/projects
pillars: [B, G]                   # optional: letters of the ABC-DEFG
cover: /files/my-report-cover.jpg # optional
languages:
  - { lang: en, label: English, file: /files/my-report-en.pdf }
  - { lang: es, label: Español, file: /files/my-report-es.pdf }
---

Body text of the publication page.
```

Add `draft: true` to keep an entry off the site.

### A news item

`content/news/<name>.md` with `title`, `date`, `summary` and optional `kind: statement`.

### An event

`content/events/<name>.md` with `title`, `date`, `start` (YYYY-MM-DD), optional `end`, `place`, `link`, `summary`.

## Old WordPress addresses

Any content file can carry `legacyUrl: "/old/address/"`. Before each build, `scripts/redirects.mjs` turns these into permanent redirects in `vercel.json` (Vercel) and `public/.htaccess` (Hostinger/Apache), plus section-level rules for `/reports/`, `/materials/`, `/issues/`, `/conferences/`, `/category/` and `/tag/`.

Files from the old site keep their original address under `public/wp-content/uploads/YYYY/MM/`, so existing links to PDFs keep working.

## Languages

The site is in English (at the root: `/about/`, `/news/`…) and Spanish (under `/es/`: `/es/about/`, `/es/news/`…).
French is planned; the structure is ready for it.

- **Interface texts** (menu, footer, buttons, filters, labels) for every language are in `lib/i18n.ts`.
- **Translated content** lives in a folder named after the language inside each content folder,
  with the same file name as the original:

  | Original | Spanish translation |
  |---|---|
  | `content/pages/about.md` | `content/pages/es/about.md` |
  | `content/projects/global-charter.md` | `content/projects/es/global-charter.md` |
  | `content/news/<name>.md` | `content/news/es/<name>.md` |
  | `content/publications/<name>.md` | `content/publications/es/<name>.md` |

  A translation's header only needs what changes (`title`, `summary`…); date, type, files and the rest come from the original.
  Its body replaces the original body. Links inside a Spanish text should point to Spanish pages (`/es/…`).
- **Anything not translated** is shown in its original language on the Spanish site, with a short note.
- A news item or publication written in Spanish (`lang: es` in its header) appears as Spanish on both sites.
- Search engines get the links between language versions (hreflang) and a sitemap with every language.

To add French: add `'fr'` to `locales` in `lib/i18n.ts` (and remove it from `plannedLocales`), add its interface texts there, and translate content into `content/<type>/fr/`.

## Menu

The main menu and its submenus are in `lib/i18n.ts`, in every language.

## Settings (environment variables)

| Variable | Use |
|---|---|
| `NEXT_PUBLIC_PREVIEW` | Leave unset while in preview: search engines are asked not to index. Set to `false` at launch. |
| `NEXT_PUBLIC_SITE_URL` | Public address, e.g. `https://financialtransparency.org` |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | Cloudflare Web Analytics site token; enables cookie-free visit statistics |
| `NEXT_PUBLIC_BREVO_FORM_URL` | Action URL of the Brevo sign-up form; enables the newsletter form |

## Content panel

Members add and edit publications, news and events at `/admin/` with a shared password; each save is a commit to `main`. Set-up and operation: [docs/content-panel.md](docs/content-panel.md).

## Publishing

- **Automatic (Hostinger):** `.github/workflows/deploy.yml` builds and publishes on every push to `main`. See docs/content-panel.md, step 5.

- **Vercel:** import the GitHub repository; framework Next.js, no other settings needed. Every push publishes a new version.
- **Hostinger or another host:** run `npm run build` and upload the contents of `out/` to `public_html/`.

## Identity

Logo files are in `public/brand/`; colours and type are defined at the top of `app/globals.css` (Archivo; navy `#263866`, FTC blue `#3D86AE`, amber `#F2B233` for buttons only).
