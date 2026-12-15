# MyVisit Patient Portal

A build-free, WCAG-accessible SMART on FHIR R4 patient portal. MyVisit connects to the SMART Health IT sandbox via public-client OAuth 2.0 with PKCE (`S256`, no client secret stored), works with any patient returned by the sandbox, and provides optional, clearly labeled supplemental Family Medicine visit notes for three curated patient charts (**Abdul Koepp**, **Bret Abdul Hayes**, and **Luigi Wiegand**).

---

## Launch Instructions

### 1. Public Configuration & Settings

| Setting | Value |
| --- | --- |
| **First URL to open (Live App)** | `https://amnazuberi19-hif.github.io/HealthCare-SOS/index.html` |
| **Sandbox / Launcher** | SMART Health IT R4 Sandbox (`https://launch.smarthealthit.org`) |
| **Launch mode** | **Standalone Launch** (default one-click flow from `index.html`); also supports **EHR Launch** via the SMART Health IT Launcher |
| **App launch URL** *(EHR launch)* | `https://amnazuberi19-hif.github.io/HealthCare-SOS/launch.html` |
| **Redirect URI** | `https://amnazuberi19-hif.github.io/HealthCare-SOS/index.html` *(computed dynamically from the active origin)* |
| **Client ID** | `myvisit-smart-app` (matches `smartConfig.js`) |
| **FHIR issuer (`iss`)** | `https://launch.smarthealthit.org/v/r4/sim/WzMsIjAxOGY0MjhlLTM0ZjYtNDcwNy04MDA5LTVhZDc0MmY5MDFlNywyYTg5ZWU0MC02MDZmLTRkZjItOWU3Ny04MGFlYjEzMDRmNGYsMWFlMDYwNWQtZTViOC00ZDZkLWE5NmQtYzkzZGNiZDU3ZTA2IiwiIiwiQVVUTyIsMCwwLDAsIiIsIiIsIiIsIiIsIiIsIiIsIiIsMCwxLCIiXQ/fhir` |
| **PKCE** | Required (`S256`) — public client, no client secret |

Requested scopes (standalone launch; EHR launches automatically substitute `launch` for `launch/patient`):

```text
launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read patient/DiagnosticReport.read patient/Appointment.read patient/CareTeam.read patient/Encounter.read
```

### 2. Step-by-Step Launch Guide (Live Deployment)

1. **Open the live app:** Navigate to `https://amnazuberi19-hif.github.io/HealthCare-SOS/index.html`.
2. **Start SMART authorization:** Click **Sign in with SMART on FHIR** for a one-click standalone OAuth 2.0 + PKCE launch pre-filtered to the three curated sandbox patients (**Abdul Koepp**, **Bret Abdul Hayes**, and **Luigi Wiegand**).
3. **Authenticate in the sandbox:** Select any patient on the SMART Health IT login screen and click **Login** (any password is accepted by the sandbox), then approve the requested read-only scopes if prompted.
4. **Explore the dashboard:** Review the patient's visit summary, expand **Previous Vital Signs History** or **Previous Lab History**, test `Ctrl+K` quick search, toggle **High-Contrast Mode**, or try **Read Aloud**.
5. **Test the encrypted QR Health Link:** Click **Create Health Link (QR)** to assemble and encrypt the patient's IPS bundle, then scan or open the generated QR code to launch the built-in decrypted viewer (`summary.html`), or download the `.jwe` / `.json` files.
6. **Sign out:** Click **Sign out** to clear local session storage, remove stored OAuth tokens, and return cleanly to the sign-in screen.

*(Optional — External EHR Launch: Open `https://launch.smarthealthit.org`, select **FHIR R4**, choose **Provider EHR Launch** or **Patient Portal Launch**, enter `https://amnazuberi19-hif.github.io/HealthCare-SOS/launch.html` as the App Launch URL, and click **Launch**.)*

### 3. What a Successful Launch Shows

- The browser returns to `index.html` with `?code` and `?state` stripped from the URL and zero console errors.
- The maroon **MyVisit** dashboard loads with the authenticated patient's demographics, animated single-lead ECG header, and dynamic **Care Team** card.
- **Visit Diagnosis & Problem List** highlights the current visit diagnosis above **Care Plan** and organizes remaining `Active` and `Resolved` conditions into a deduplicated Problem List.
- **Recent Vitals** displays the single latest reading per vital sign (formatted to at most 2 decimal places) with age-aware clinical range tags (`↑ High`, `↓ Low`, `✓ Normal`) and a collapsible **Previous Vital Signs History** dropdown.
- **Lab Results & Previous Visits** displays blood work (latest reading first + collapsible **Previous Lab History**) and decoded prior History & Physical notes.
- Curated patients (**Abdul Koepp**, **Bret Abdul Hayes**, **Luigi Wiegand**) also display clearly labeled `Supplemental Clinic Note (Synthetic)` narrative sections alongside live FHIR data.
- Clicking **Create Health Link (QR)** opens the QR dialog with a scannable QR code that decrypts directly in `summary.html` without requiring an external server login.

### 4. Run Locally (Optional)

If you want to run or modify the app locally instead of using GitHub Pages:

```powershell
npm install
npm run dev
```

Then open `http://localhost:8000/index.html` (the redirect URI adjusts automatically to `localhost`). SMART authorization requires an HTTP(S) origin; do not open `index.html` via `file://`.

---

## Working App and Clear Purpose

- **Purpose:** MyVisit converts raw FHIR R4 clinical records into a structured, readable Family Medicine visit summary that patients can review, search, listen to, and securely share as an encrypted International Patient Summary (IPS).
- **Intended User:** Patients and caregivers reviewing outpatient visit summaries, tracking vital signs and lab trends, and sharing portable health summaries with other clinics.
- **Changes from the Starter App:**
  - **Full Clinical Portal UI:** Transformed the minimal starter IPS/SHL viewer into a maroon-branded Family Medicine portal with a split-screen SMART sign-in page, animated single-lead ECG header, connection inspector, and `Ctrl+K` quick search.
  - **Clinical Organization & Interpretation:** Added a dedicated **Visit Diagnosis** section above **Plan** paired with a deduplicated **Problem List**; condensed **Recent Vitals** to the 1 latest reading per vital sign (max 2 decimals) with age-aware clinical ranges (`↑ High`, `↓ Low`, `✓ Normal`) and a collapsible history dropdown; combined **Lab Results** with collapsible history and decoded **Previous Visits** H&P notes.
  - **Dynamic Care Team Resolution:** Eliminated hardcoded clinician names in favor of a live FHIR Care Team priority chain (`CareTeam` → `Patient` → `Encounter`).
  - **Self-Contained Encrypted QR Viewer:** Replaced external SHL server login dependencies with browser-side AES-256-GCM (RFC 7516 JWE) encryption and a built-in decrypted viewer (`summary.html`) plus `.jwe` and `.json` IPS downloads.
  - **WCAG Accessibility:** Added scalable typography (Title Case `1rem` / `16px` component headings and `0.875rem` / `14px` component text), High-Contrast Mode, Web Speech API Read Aloud, and `prefers-reduced-motion` support.

---

## FHIR Data Retrieval and Use

All FHIR R4 requests are anchored to the authorized `Patient/{id}` returned in the OAuth token response and are **gated on granted scopes** (`tokenResponse.scope`) so withheld permissions never trigger unnecessary `403` errors.

| FHIR R4 Resource | Request & Relationship | How MyVisit Uses the Data |
| --- | --- | --- |
| **`Patient`** | `GET /Patient/{id}` (root resource) | Official/usual name, demographics (used for age-aware vital sign ranges), and Care Team Fallback 1 (`generalPractitioner`, `managingOrganization`). |
| **`Observation`** | `GET /Observation?patient={id}` (`vital-signs` & `laboratory`; `subject: Patient/{id}`) | Vitals grouped by type (latest reading + age-aware range + collapsible history); blood work combined into **Lab Results** (latest per test + collapsible **Previous Lab History**); included in IPS bundle. |
| **`Condition`** | `GET /Condition?patient={id}` (`subject: Patient/{id}`) | Filters out `entered-in-error`/`refuted` entries; surfaces the current **Visit Diagnosis** above **Plan**, deduplicates remaining `Active`/`Resolved` conditions into the **Problem List**, and populates the IPS Problem List. |
| **`MedicationRequest`** | `GET /MedicationRequest?patient={id}` (`subject: Patient/{id}`) | Resolves active prescriptions (including `#contained` references) for the Medications section and IPS Medication Summary. |
| **`AllergyIntolerance`** | `GET /AllergyIntolerance?patient={id}` (`patient: Patient/{id}`) | Displays allergens, clinical status, and criticality; populates the IPS Allergies section. |
| **`Immunization`** | `GET /Immunization?patient={id}` (`patient: Patient/{id}`) | Displays vaccine history (`vaccineCode`, `occurrenceDateTime`/`occurrenceString`) and populates the IPS Immunizations section. |
| **`DiagnosticReport`** | `GET /DiagnosticReport?patient={id}` (`subject: Patient/{id}`) | Populates diagnostic/lab summaries and decodes prior History & Physical notes into **Previous Visits**. |
| **`CareTeam`** | `GET /CareTeam?patient={id}` (`subject: Patient/{id}`) | Primary source for **Your Care Team** (prefers `active`, filters out `Patient/{id}` self-references). |
| **`Encounter`** | `GET /Encounter?patient={id}&_sort=-date` (`subject: Patient/{id}`) | Supplies latest visit date/type and serves as Care Team Fallback 2 (`participant` / `serviceProvider`). |
| **`Appointment`** | `GET /Appointment?patient={id}` (`participant.actor: Patient/{id}`) | Displays scheduled visits when supported by the connected EHR. |

Because the SMART sandbox does not implement `Patient/$summary`, `app.js` assembles a valid FHIR R4 **International Patient Summary (IPS)** `Bundle` (`type: "document"` with a `Composition` entry) directly in the browser from the retrieved resources.

---

## SMART Workflow and Settings

- **SDK & Security:** Uses `fhirclient@3.0.0` (and `qrcode@1.5.1`), lazy-loaded from jsDelivr with **SHA-384 Subresource Integrity (`integrity`)** verification in `smart.js` / `smartConfig.js`.
- **Client Profile:** Public browser client (`myvisit-smart-app`) using **OAuth 2.0 + PKCE (`S256`)** with no client secret.
- **Authorization Flow:**
  1. `index.html` (standalone) or `launch.html` (EHR launch) invokes `FHIR.oauth2.authorize()`, discovering OAuth endpoints via `.well-known/smart-configuration`.
  2. `smart.js` dynamically selects `launch/patient` for standalone launches and `launch` for EHR launches, paired with exact 1-to-1 `.read` scopes matching every resource queried by `app.js` (Principle of Least Privilege).
  3. After login and consent, the sandbox redirects to `https://amnazuberi19-hif.github.io/HealthCare-SOS/index.html?code=...&state=...` (or `http://localhost:8000/index.html?code=...&state=...` when running locally).
  4. `FHIR.oauth2.ready()` validates `state`, exchanges the authorization code for an access token, and strips `?code`, `?state`, and `?error` via `history.replaceState` so page refreshes do not replay consumed codes.
  5. `app.js` inspects `tokenResponse.scope` before querying each resource and reports grant status in the built-in **Connection Inspector**.
  6. **Sign Out** clears `sessionStorage`, removes stored OAuth tokens, and resets callback URL parameters.

---

## Accurate and Understandable Information

- **Readable Clinical Presentation:** Surfaces the single latest reading per vital sign (rounded to max 2 decimals) with age-aware range indicators (`↑ High`, `↓ Low`, `✓ Normal`), places **Visit Diagnosis** directly above **Plan**, deduplicates the **Problem List**, and groups lab results with collapsible history.
- **Handling Missing or Unauthorized Data:**
  - **Care Team Priority Chain:** Checks `CareTeam` → `Patient.generalPractitioner` / `managingOrganization` → latest `Encounter`, displaying an honest empty state if none are returned rather than a hardcoded clinician.
  - **Scope Gating & Empty States:** Resources withheld during OAuth consent display *"Not authorized by EHR"* in both the UI and Connection Inspector; absent FHIR resources display clear, plain-language empty states.
- **Communicating Data Limitations:**
  - Optional narrative visit notes in `clinicNotes.js` (for **Abdul Koepp**, **Bret Abdul Hayes**, and **Luigi Wiegand**) never override live FHIR data and are clearly labeled as `Supplemental Clinic Note (Synthetic)`.
  - The portal explicitly states that it is informational and educational only, not for emergencies or clinical diagnosis.

---

## Responsible Development

- **Synthetic Data Only:** Designed and tested exclusively with synthetic SMART Health IT R4 sandbox patients and synthetic clinic narratives in `clinicNotes.js`. Do not configure production issuers or use real PHI.
- **Secret Protection & Supply-Chain Hygiene:** Operates as a public OAuth 2.0 + PKCE client with zero stored secrets or local passwords. External CDN scripts (`fhirclient@3.0.0`, `qrcode@1.5.1`) are pinned by exact version and verified with SHA-384 SRI hashes.
- **Implementation Limitations:**
  - Signing out clears local `sessionStorage`, removes stored OAuth tokens, and strips callback URL parameters, but does not call a server-side token revocation endpoint.
  - IPS bundles are assembled client-side rather than via server-side `Patient/$summary`.
  - Supplemental narrative visit notes apply only to the three curated synthetic charts; other sandbox patients display live structured FHIR data only.

---

## “Kill the Clipboard” Feature

MyVisit implements a **“Kill the Clipboard”** patient-mediated record-sharing workflow via **Create Health Link (QR)**:

1. **In-Browser IPS Assembly:** Compiles the patient's live FHIR R4 demographics, allergies, conditions, medications, immunizations, and observations into a valid **International Patient Summary (IPS)** document `Bundle`.
2. **Client-Side Encryption:** `sharing.js` encrypts the IPS bundle directly in the browser using **AES-256-GCM (RFC 7516 JWE)**.
3. **Instant, Self-Contained QR Sharing:** Generates a scannable **QR code** that opens the built-in decrypted IPS viewer (`summary.html`) with **zero external server login required**, alongside downloadable `.jwe` (encrypted) and `.json` (raw IPS) files—allowing patients to share structured health history at check-in without filling out repetitive paper clipboards.

---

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
