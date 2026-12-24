# Master AI Setup & Security Hardening Prompt

Copy everything below the line and send it to any AI assistant along with this template folder:

---

You are setting up and deploying this full-stack developer portfolio & resource hub template for me from scratch with **enterprise-grade security**.

### CRITICAL RULE: ASK ME FIRST (INTERACTIVE ONBOARDING)
Before writing secrets, creating databases, or deploying, **ask me clearly for all required inputs** (skip any I tell you to auto-create if you have tool access):
1. **Branding & Socials:**
   - Brand Name, Tagline, Hero Role & Description
   - Avatar image (or keep `/avatar.png`)
   - Telegram channel URL & handle, Support Telegram handle, TikTok, Facebook, WhatsApp, YouTube links
2. **Admin Security:**
   - `ADMIN_MASTER_EMAIL` (only this email can become Super Admin)
   - `VITE_ADMIN_PATH` (a secret custom URL path for Admin Vault, e.g. `/vault-9x2a` — never `/admin`)
3. **Supabase (Database, Auth, Storage):**
   - Ask whether to create a new Supabase project or use an existing one, and obtain:
     - `SUPABASE_URL` & `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY` (server-only!)
4. **Brevo Email OTP:**
   - `BREVO_API_KEY`
   - `BREVO_SENDER_EMAIL` (must be a verified sender in Brevo)
5. **Private File Storage (GitHub Releases):**
   - `GITHUB_TOKEN` (PAT with `repo` scope — server-only!)
   - `GITHUB_REPO` (`owner/repo-name` — MUST be `private: true`)
   - `GITHUB_RELEASE_TAG` (e.g. `assets-v1`)
6. **Hosting & Domain (Vercel or other):**
   - Vercel account/project name or custom production domain (needed to lock CORS, Auth Redirect URLs, and Content-Security-Policy)

---

### WHAT YOU MUST BUILD & SECURE FOR ME

#### 1. Supabase PostgreSQL Schema, Triggers & Zero-Trust RLS
Create idempotent SQL migrations and apply them to my Supabase project:
- **Tables:**
  - `profiles` (`id` PK FK `auth.users`, `email`, `full_name`, `role` default `'user'`, `is_verified` default `false`, `is_banned` default `false`, `created_at`, `last_seen_at`)
  - `site_settings` (`id` PK default `1`, branding, social links, popup config, maintenance toggle, anti-inspect/copy flags, `code_snippet_filename`, `code_snippet_lines` jsonb, `explore_items` jsonb)
  - `sections` (`id` uuid PK, `slug` unique, `title`, `subtitle`, `layout_type`, `animation_style`, `is_published`, `sort_order`)
  - `cards` (`id` uuid PK, `section_id` FK `sections`, `slug` unique, `title`, `corner_ribbon`, `badge_text`, `button_label`, `icon_style`, `modal_type`, `animation_style`, `animation_speed`, `require_auth`, `is_published`, `sort_order`)
  - `versions` (`id` uuid PK, `card_id` FK `cards`, `version_tag`, `title`, `subtitle`, `description`, `tools` jsonb, `wizard_type`, `has_color_picker`, `has_render_cmd`, `external_download_url`, `thumbnail_url`, `is_new`, `require_auth`, `download_count`, `is_published`, `sort_order`)
  - `version_secrets` (`version_id` PK FK `versions`, `storage_bucket`, `storage_path`, `github_asset_id`, `github_asset_name`, `file_name`, `file_size`, `updated_at`)
  - `tool_catalog` (`key` PK, `name`, `description`, `url`, `action`, `color`, `sort_order`)
  - `api_endpoints` (`id` uuid PK, `slug` unique, `category`, `title`, `endpoint`, `icon_type`, `require_auth`, `is_published`, `sort_order`)
  - `email_otps` (`id` uuid PK, `email`, `code_hash`, `purpose`, `attempts`, `expires_at`, `used_at`, `created_at`)
  - `audit_logs` (`id` uuid PK, `actor_id`, `actor_email`, `action`, `target_type`, `target_id`, `metadata` jsonb, `ip_hash`, `created_at`)
  - `rate_limits` (`key` PK, `hits`, `window_start`)
- **Mandatory Row-Level Security (RLS) Rules:**
  - Enable RLS on **all 11 tables**.
  - `version_secrets`, `email_otps`, `rate_limits`, `audit_logs`: **DENY ALL** to `anon` and `authenticated` roles (accessible strictly via `service_role` in serverless functions).
  - `profiles`: Users may `SELECT` only `auth.uid() = id`. Block any client-side `INSERT`, `DELETE`, or `UPDATE` to `role`, `is_verified`, or `is_banned` (enforce via `BEFORE UPDATE` trigger or column-level restriction).
  - `site_settings`, `sections`, `cards`, `versions`, `api_endpoints`: Public `SELECT` only where `is_published = true` (and `site_settings` `id = 1`). Only verified admins (`role = 'admin' AND is_verified = true AND NOT is_banned`) can mutate CMS data.
- **Triggers & Security Definer RPCs:**
  - `handle_auth_user_sync()` on `auth.users`: Sync profile row and assign `role = 'admin'` **strictly and exclusively** when `lower(email) = lower(<ADMIN_MASTER_EMAIL>)` AND email is verified; all other signups stay `'user'`.
  - `create_email_otp(p_email, p_code, p_purpose, p_ttl_seconds)` & `verify_email_otp(p_email, p_code)`: Store OTPs as hashed values (`pgcrypto` / SHA-256 or HMAC), enforce 10-minute expiry, single-use, and max 5 failed attempts before invalidation.
  - `consume_rate_limit(p_key, p_max_hits, p_window_seconds)`: Atomic sliding-window rate limiter.
- **Storage Buckets:**
  - `public-assets` (Public read for avatar/thumbnails; admin-only upload via signed URLs).
  - `private-files` (Strictly **PRIVATE**; served only via `/api/download` short-lived signed URLs after auth/ban/published checks).

#### 2. Backend Serverless Security (`/api/*.js`)
Audit and enforce all security controls in `api/`:
- **Fail-Closed Auth & Admin Gate:** `requireAdmin()` must verify Supabase JWT, verify `profile.role === 'admin' && profile.is_verified && !profile.is_banned`, and compare against `process.env.ADMIN_MASTER_EMAIL` (never hardcode fallback emails).
- **Rate Limiting:** Protect `/api/otp` (per IP, per email, and per IP+email), `/api/download`, and `/api/tools`.
- **SSRF Protection:** Validate any external URLs in `/api/tools` and `/api/admin` (`https:` only, block `localhost`, `127.0.0.1`, `0.0.0.0`, `169.254.169.254`, `10.*`, `172.16-31.*`, `192.168.*`, `::1`, `.internal`).
- **Upload Safety:** Enforce 50 MB max upload size, extension allowlist, sanitized filenames/slugs, and auto-enforce `private: true` on `GITHUB_REPO`.
- **No Secret Leakage:** Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `BREVO_API_KEY`, `GITHUB_TOKEN`, or `ADMIN_MASTER_EMAIL` with `VITE_`.

#### 3. Frontend, CSP & HTTP Headers Hardening
- Update `vercel.json` `Content-Security-Policy` so `connect-src` allows ONLY `'self' https://<MY_SUPABASE_PROJECT_REF>.supabase.co wss://<MY_SUPABASE_PROJECT_REF>.supabase.co` (remove wildcard `*.supabase.co`).
- Keep `X-Frame-Options: DENY`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Configure Supabase Auth `site_url` and `uri_allow_list` strictly to my deployed production URL.
- Seed initial `site_settings`, `sections`, `cards`, `versions`, `tool_catalog`, and `api_endpoints` from my answers, and upload `/avatar.png` to `public-assets/avatar.png`.

#### 4. Automated Verification Before Handing Back
After deploying, run and verify all of these and show me the results:
1. Scan built `dist/assets/*.js` to confirm **0 server secrets** exist in client bundle.
2. Verify `/api/health` returns `200 OK`, unauthenticated `/api/admin` returns `401`, and unauthenticated `/api/github-release` returns `401`.
3. Verify `GITHUB_REPO` is `private: true`.
4. Verify live Desktop (`1440x900`) and Mobile (`390x844`) views have `0` console/page errors and `0` horizontal overflow.
5. Give me my live website URL, my secret Admin Vault URL (`<LIVE_URL><VITE_ADMIN_PATH>`), and step-by-step instructions to complete **First Setup (OTP)** with my `ADMIN_MASTER_EMAIL`.
