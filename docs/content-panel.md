# Content panel (`/admin/`)

A password-protected page where FTC members add and edit **publications, news and events** without touching the code. Address: `https://financialtransparency.org/admin/`.

## How it works

```
Member at /admin/  ──►  api.php on Hostinger  ──►  commit to GitHub (content/ + public/files/uploads/)
                                                        │
                      Hostinger public_html  ◄──  GitHub Action: build + rsync (3–5 min)
```

- One shared password. Each person types their name when signing in; it goes into every commit message, so the history shows who changed what.
- Changes publish directly. "Unpublish" sets `draft: true` (hidden, recoverable); "Delete" removes the Markdown file (still recoverable from Git history).
- Uploaded PDFs and images go to `public/files/uploads/<year>/`.
- Fields the panel does not show (`archive`, `legacyUrl`, `dateLabel`…) are kept when an item is edited.
- Code: `public/admin/` (page and `api.php`), `.github/workflows/deploy.yml` (build and publish).

## One-time set-up

### 1. GitHub token

GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token:

- Resource owner: **ftc-website**; repository access: only **ftc-website/website**
- Permissions: **Contents: Read and write**, **Actions: Read**
- Expiry: the longest allowed (note the date: the panel stops saving when it expires)

### 2. Password

On your computer, in the repository folder: `npm run admin-password`. Copy the `password_hash` line it prints.

### 3. Config file on Hostinger

hPanel → File Manager. Go to the folder that **contains** `public_html` (e.g. `domains/financialtransparency.org/`), create a folder `ftc-admin`, and inside it a file `config.php` based on `docs/admin-config.example.php`, with the token and the password hash. It must never be inside `public_html`.

### 4. PHP upload limits

hPanel → Advanced → PHP Configuration → PHP options: set `upload_max_filesize` and `post_max_size` to at least **64M** (the panel accepts files up to 40 MB; change `max_upload_mb` in the config if needed).

### 5. Automatic publishing (GitHub Action)

1. hPanel → Advanced → **SSH Access**: enable SSH and note host (IP), port (usually 65002) and username (`u…`).
2. On your computer: `ssh-keygen -t ed25519 -f ftc_deploy -N ""`. In hPanel → SSH Access → SSH keys, add the contents of `ftc_deploy.pub`.
3. GitHub → ftc-website/website → Settings → Secrets and variables → Actions:
   - **Secrets**: `HOSTINGER_SSH_KEY` (contents of `ftc_deploy`, the private key), `HOSTINGER_HOST`, `HOSTINGER_PORT`, `HOSTINGER_USER`, `HOSTINGER_PATH` (full path of public_html, e.g. `/home/u123456789/domains/financialtransparency.org/public_html`)
   - **Variables**: `NEXT_PUBLIC_PREVIEW` = `false`, `NEXT_PUBLIC_SITE_URL` = `https://financialtransparency.org`, plus `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` and `NEXT_PUBLIC_BREVO_FORM_URL` when available.
4. Actions → "Build and publish" → **Run workflow** once, and check that the site looks the same.

From then on, every push to `main` (yours or the panel's) rebuilds and publishes the site. Until the secrets exist, the Action builds but does not publish.

### 6. Test

Open `/admin/`, sign in, create a test news item as a **draft**, check that the top bar goes from "Publishing changes…" to "Website up to date", then delete it.

## Day-to-day notes

- To change the password: run `npm run admin-password` again and replace the line in `config.php`. Everyone with the old password is signed out at their next action.
- If the top bar says "Publishing failed", open GitHub → Actions to see the error.
- After 5 wrong passwords from the same connection the panel blocks sign-in for 15 minutes.
- Editing the code yourself works as before: push to `main` and the Action publishes it. Pull before you push, since the panel also commits to `main`.
