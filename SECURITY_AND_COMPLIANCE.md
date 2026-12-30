# DEMARK — Security & Compliance
Status as of 28 Dec 2026. **Pre-launch audit. Not a penetration test, and the site is not "fully secure".**

## 1. Applicability assessment
| Requirement | Applicability | Reason | Status |
|---|---|---|---|
| SQL injection | Required | Database via Supabase client (parameterised) | Verified: no raw SQL from user input |
| XSS | Required | Reviews/descriptions are user text | React escapes; admin uses an escape helper; only one `dangerouslySetInnerHTML` (fixed icon set) |
| Broken access control / RLS | Required | Public site + admin | Verified by tests (section 3) |
| Privilege escalation | Required | `admin_users` table | Anonymous and signed-in users cannot write it (tested) |
| Mass assignment | Required | Reviews/newsletter inserts | Column-level grants: public can only set permitted columns (tested) |
| Rate limiting / abuse | Required | Public inserts, payments | Partial: DB throttles on reviews, payments, analytics; Turnstile NOT added (see risks) |
| File upload security | Required | Admin-only uploads | MIME allow-list, 5 MB limit (public bucket), private bucket for paid files, server-made names |
| Payment security | Required | Paystack | Amount from DB, server-side verification, signed webhook, idempotent, 5-download limit |
| Webhook security | Required | `paystack-webhook` | HMAC-SHA512 signature check, amount/currency match |
| Secrets | Required | Paystack key | Only in Supabase secrets; none found in project files |
| Security headers / CSP / HTTPS | Required | Public site | `public/_headers` written; HSTS included; **needs deploy test** |
| Cookie / tracking consent | Required | Analytics | Four separate switches, nothing recorded before a saved choice |
| Privacy policy | Required | Emails, payments, analytics | Draft written — REQUIRES HUMAN REVIEW |
| Terms and conditions | Required | Paid downloads, reviews | Draft written — REQUIRES HUMAN REVIEW |
| Refund policy | Required | Paid downloads and contributions | **Not written: needs your decision** |
| Email unsubscribe | Conditional | Only when bulk email is built | Pending: token column exists, no endpoint yet |
| Account deletion | Not applicable | No visitor accounts | Data requests handled by contact (privacy policy) |
| Session / password / MFA | Required (admin) | Supabase Auth | Pending external settings (section 4) |
| CSRF | Not applicable | Token-based auth, no cookie sessions | — |
| Backups | External | Supabase plan | Not verified |

## 2. What was fixed in this audit
- Anonymous users could call internal database functions (`is_admin`, `rls_auto_enable`, `published_project_count`): execute rights removed.
- Public (anon) role had write privileges on tables where policies were the only barrier: removed (least privilege).
- Added database checks so image/link columns accept only `https://` values.
- Added database throttles: payments (40/min), analytics (60/min per session).
- Admin page scripts and styles moved to separate files so a strict Content-Security-Policy can be used.
- Newsletter form no longer reveals whether an email is already subscribed; review and newsletter forms have a bot trap field.
- Added Privacy policy page; consent is granular and saved only on request.

- Added `trigger-rebuild` function: only a signed-in admin can start a site rebuild; the Cloudflare hook URL is stored as a server secret; 2-minute cooldown.

## 3. Tests run (against the live database, rolled back afterwards)
Public role: can insert analytics, a review and a newsletter signup (allowed). Public role **blocked** from: updating/inserting/deleting projects; setting a review's status or admin reply; reading reviewer emails, payments, newsletter list, download secrets, analytics rows, admin list; running `analytics_summary`; inserting into `admin_users`. Draft projects, hidden reviews and disabled social links are invisible to the public. No public table lacks row level security.
Not tested: signed-in non-admin accounts, load/abuse testing, the real Paystack flow, CSP in a browser.

## 4. External actions still pending (you must do these)
1. Supabase → Authentication → turn **off** "Allow new users to sign up" (only your admin account is needed).
2. Give your admin account a strong unique password; enable MFA if offered. Leaked-password protection needs a paid plan.
3. Supabase → Edge Functions → Secrets: add `PAYSTACK_SECRET_KEY` (test key first, live key at launch).
4. Paystack → Settings → API → Webhook URL: `https://rrarvdjrkiepwuqfzpyk.supabase.co/functions/v1/paystack-webhook`.
5. After deploy: in the Edge Functions, restrict CORS to your real domain (currently `*`).
6. Supabase backups: check what your plan includes; none verified.
7. Cloudflare: HTTPS is automatic; also turn on "Always Use HTTPS". Optional: Cloudflare Access on `/admin/`.
8. Run free scans on the **deployed** site: MDN HTTP Observatory, VulnRadar, OWASP ZAP (passive/baseline only). Run `npm audit` locally.

## 5. Human decisions pending
- Refund policy for paid downloads and contributions (the Terms currently say contributions are non-refundable: confirm or change).
- Data retention periods and business contact email.
- Legal review of Privacy, Terms and Cookies pages (NDPA 2023). Mark them approved only after review.

## 6. Known remaining risks
- **Review/analytics/newsletter spam**: no CAPTCHA yet; throttled only. Recommended next: Cloudflare Turnstile via an Edge Function. Reviews publish instantly, so abusive text appears until you hide it.
- Admin and storefront code are visible in the browser (normal); protection relies on login + database rules.
- Pasted external download links are shown to buyers as-is and can be shared.
- Consent choices are stored on the visitor's device only (no server-side record).
- Edge functions are public by design (`verify_jwt` off); they validate input and rate-limit by email only.
- `supawake_ping` function (not part of DEMARK) is callable by the public; left untouched in case another project uses it.
- Admin script loads supabase-js from jsDelivr (version pinned, no integrity hash).

## 7. How to re-test
Run the SQL checks in section 3 after any database change; log in as a non-admin test user and confirm no admin data; try a test payment with the Paystack test key; open the site console and look for CSP errors.
