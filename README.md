# MyVisit Patient Portal

A build-free SMART on FHIR R4 patient portal. MyVisit connects to the SMART Health IT sandbox via public-client OAuth 2.0 with PKCE (no client secret is stored) and works with any patient returned by the sandbox, with optional clearly labeled supplemental clinic notes for three synthetic Family Medicine charts (`clinicNotes.js`).

## Run locally

From the repository root on Windows, install the development dependency and start the local server:

```powershell
npm install
npm run dev
```

Then open `http://localhost:8000/index.html`. The dev server disables caching so edits appear after refresh. SMART authorization requires an HTTP(S) origin; a `file://` URL cannot be used as an OAuth redirect.

## SMART Health IT Launcher

Register/configure the public client in the SMART Health IT Launcher with these values:

| Setting | Value |
| --- | --- |
| App launch URL | `http://localhost:8000/launch.html` |
| Redirect URI | `http://localhost:8000/index.html` |
| Client ID | `myvisit-smart-app` (or the matching value set in `smartConfig.js`) |
| FHIR issuer | `https://launch.smarthealthit.org/v/r4/sim/WzMsIjAxOGY0MjhlLTM0ZjYtNDcwNy04MDA5LTVhZDc0MmY5MDFlNywyYTg5ZWU0MC02MDZmLTRkZjItOWU3Ny04MGFlYjEzMDRmNGYsMWFlMDYwNWQtZTViOC00ZDZkLWE5NmQtYzkzZGNiZDU3ZTA2IiwiIiwiQVVUTyIsMCwwLDAsIiIsIiIsIiIsIiIsIiIsIiIsIiIsMCwxLCIiXQ/fhir` |
| PKCE | Required |

The app callback is the root `index.html`; EHR launches enter through `launch.html` with `iss` and `launch` parameters. The login screen's SMART button navigates to the standalone `launch.html` flow.

Requested scope (standalone launch; EHR launches automatically substitute `launch` for `launch/patient`):

```text
launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read patient/DiagnosticReport.read patient/Appointment.read patient/CareTeam.read patient/Encounter.read
```

The browser loads the official `fhirclient` 3.0.0 bundle from jsDelivr when SMART authorization starts or resumes. The accepted issuer list in `smartConfig.js` defaults to the SMART Health IT sandbox; add only approved synthetic test issuers there. Optional supplemental synthetic visit histories for matching sandbox patient names are editable in `clinicNotes.js`.

## Live data

After authorization, MyVisit requests Patient, AllergyIntolerance, vital-sign and laboratory Observations, DiagnosticReports, Conditions, active MedicationRequests, Immunizations, Appointments, CareTeams, and Encounters (gated on granted scopes) from the launch patient compartment. It assembles an IPS FHIR document Bundle locally from the returned resources. The sidebar’s **FHIR Connection & Request Inspector** shows the active mode, server, granted scope, and request URLs.

In SMART mode, **Create Health Link** builds an A256GCM JWE in the browser and submits only the encrypted document to the configured SHL demo host (`shlCreateEndpoint` in `smartConfig.js`). The viewer URL and decryption key are carried in the resulting `shlink:/` URI. The hosting API must be reachable and accept the configured JSON upload contract; the local static app does not host public links itself.

FHIR resources do not guarantee a visit narrative, review of systems, physical examination, plan, or immunization schedule status. Missing visit narrative fields show an empty state. Vaccine entries show the FHIR administration status; MyVisit does not calculate whether a complete vaccine schedule is current. Always confirm care details with the connected care team.

## Limitations and data notice

MyVisit is informational and educational only, not for emergencies or clinical diagnosis. This demo is intended for synthetic and sandbox patient data only; do not configure production issuers or use real PHI. OAuth is a browser-based public client using PKCE with no stored client secret. Signing out clears the local SMART state and access token from browser storage; it does not request revocation from the authorization server.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Demo login, SMART login, patient dashboard, connection inspector, and data notice. |
| `styles.css` | Existing portal design and styles for SMART controls, launch page, and inspector. |
| `app.js` | Demo login, FHIR resource mapping, rendering, search, hybrid note matching, and accessibility behavior. |
| `clinicNotes.js` | Editable synthetic visit histories and chart resources for Abdul Koepp, Bret Abdul Hayes, and Luigi Wiegand. |
| `smartConfig.js` | Public client ID, requested scopes, callback URI, sandbox issuer allowlist, and client bundle URL. |
| `smart.js` | Lazy browser-client loading, OAuth authorize/callback helpers, and SMART state cleanup. |
| `sharing.js` | Browser-side IPS JWE encryption, SHL host upload, QR generation, copy, and viewer link controls. |
| `launch.html` | SMART EHR launch entry point and standalone authorization page. |
| `package.json` | Windows-friendly local development server command and `http-server` dependency. |
| `package-lock.json` | npm lockfile metadata for the local development dependency. |
| `.gitignore` | Excludes installed `node_modules/` packages. |
| `favicon.svg` | Maroon stethoscope app icon. |
| `health.html` | Static hosting smoke check. |
| `.nojekyll` | Serves files as-is on GitHub Pages. |
