# MyVisit Patient Portal

A build-free SMART on FHIR R4 patient portal. MyVisit connects to the SMART Health IT sandbox via public-client OAuth 2.0 with PKCE (no client secret is stored), works with any patient returned by the sandbox, and provides optional clearly labeled supplemental clinic notes for three Family Medicine patient charts (`Abdul Koepp`, `Bret Abdul Hayes`, and `Luigi Wiegand`).

## Run Locally

From the repository root on Windows, install the development dependency and start the local server:

```powershell
npm install
npm run dev
```

Then open `http://localhost:8000/index.html`. The dev server disables caching so edits appear after refresh. SMART authorization requires an HTTP(S) origin; a `file://` URL cannot be used as an OAuth redirect.

## SMART Health IT Configuration

Click **Sign in with SMART on FHIR** on `index.html` for a one-click standalone OAuth 2.0 + PKCE launch pre-filtered to the three curated sandbox patients (**Abdul Koepp**, **Bret Abdul Hayes**, and **Luigi Wiegand**).

For external EHR launches from the SMART Health IT Launcher, use these settings:

| Setting | Value |
| --- | --- |
| App launch URL | `http://localhost:8000/launch.html` |
| Redirect URI | `http://localhost:8000/index.html` |
| Client ID | `myvisit-smart-app` (or the matching value set in `smartConfig.js`) |
| FHIR issuer | `https://launch.smarthealthit.org/v/r4/sim/WzMsIjAxOGY0MjhlLTM0ZjYtNDcwNy04MDA5LTVhZDc0MmY5MDFlNywyYTg5ZWU0MC02MDZmLTRkZjItOWU3Ny04MGFlYjEzMDRmNGYsMWFlMDYwNWQtZTViOC00ZDZkLWE5NmQtYzkzZGNiZDU3ZTA2IiwiIiwiQVVUTyIsMCwwLDAsIiIsIiIsIiIsIiIsIiIsIiIsIiIsMCwxLCIiXQ/fhir` |
| PKCE | Required (`S256`) |

Requested scope (standalone launch; EHR launches automatically substitute `launch` for `launch/patient`):

```text
launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read patient/DiagnosticReport.read patient/Appointment.read patient/CareTeam.read patient/Encounter.read
```

External browser bundles (`fhirclient@3.0.0` and `qrcode@1.5.1`) are lazy-loaded from jsDelivr with SHA-384 Subresource Integrity (`integrity`) verification.

## Clinical Dashboard, IPS & Encrypted QR Health Link

After authorization, MyVisit fetches `Patient`, `AllergyIntolerance`, vital-sign and laboratory `Observation`s, `DiagnosticReport`s, `Condition`s, active `MedicationRequest`s, `Immunization`s, `Appointment`s, `CareTeam`s, and `Encounter`s (gated on granted scopes):

- **Visit Diagnosis & Problem List:** Highlights only the current **Visit Diagnosis** in the main visit view and organizes all other ongoing (`Active`) and past (`Resolved`) conditions into the deduplicated **Problem List**.
- **Recent Vitals:** Displays the single latest reading per vital sign with age-aware clinical range interpretations (`↑ High`, `↓ Low`, `✓ Normal`) and a collapsible **Previous Vital Signs History**.
- **Lab Results & Previous Visits:** Combines blood work into a single **Lab Results** view (latest reading per test first, with collapsible **Previous Lab History**) and decodes prior History & Physical notes into **Previous Visits**.
- **Dynamic Care Team:** Resolves care team details from FHIR `CareTeam` → `Patient.generalPractitioner` / `managingOrganization` → latest `Encounter`.
- **Create Health Link (QR):** Assembles a valid FHIR R4 International Patient Summary (IPS) document `Bundle` in the browser, encrypts it with AES-256-GCM (RFC 7516 JWE), and generates an instant, self-contained scannable **QR code** that opens the built-in encrypted viewer (`summary.html`) with zero external server login required — alongside `.jwe` and `.json` IPS downloads.
- **Accessibility:** WCAG-aligned scalable typography (Title Case `1rem` / `16px` component headings and `0.875rem` / `14px` component text), High-Contrast Mode, Web Speech API Read Aloud, `prefers-reduced-motion` support, and `Ctrl+K` quick search.

## Limitations & Data Notice

MyVisit is informational and educational only, not for emergencies or clinical diagnosis. This portal is intended for synthetic and sandbox patient data only; do not configure production issuers or use real PHI. Signing out clears local session storage, removes stored OAuth tokens, and strips callback URL parameters; it does not request server-side token revocation.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | SMART sign-in, loading screen, clinical dashboard, connection inspector, and QR Health Link dialog. |
| `summary.html` | Built-in browser-decrypted International Patient Summary viewer opened by QR Health Links. |
| `launch.html` | SMART EHR launch entry point and standalone authorization page. |
| `styles.css` | Portal design system, responsive layout, High-Contrast theme, and WCAG scalable typography. |
| `app.js` | SMART session lifecycle, scope gating, FHIR R4 mapping, IPS assembly, search, and Read Aloud. |
| `clinicNotes.js` | Optional labeled synthetic Family Medicine visit supplements for Abdul Koepp, Bret Abdul Hayes, and Luigi Wiegand. |
| `smartConfig.js` | Public client ID, requested scopes, callback URI, 3-patient sandbox issuer, and SRI hashes. |
| `smart.js` | Lazy `fhirclient` loader with SRI check, dynamic OAuth launch, and session/URL cleanup. |
| `sharing.js` | Browser-side AES-256-GCM IPS JWE encryption, QR code generation, and `.jwe` / `.json` downloads. |
| `health.html` | Static hosting smoke check. |
| `favicon.svg` | Maroon stethoscope app icon. |
| `assets/assets-login-hero.jpeg` | Family Medicine exam-room sign-in hero photo. |
| `package.json` | Local Windows-friendly `http-server` development script (`npm run dev`). |
| `package-lock.json` | npm lockfile metadata for the local development server. |
| `.gitignore` | Excludes `node_modules/`. |
| `.nojekyll` | Serves static files as-is on GitHub Pages. |
