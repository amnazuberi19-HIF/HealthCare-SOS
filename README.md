# MyVisit Patient Portal

A build-free patient portal teaching scaffold. MyVisit offers three synthetic demo charts and an optional SMART on FHIR R4 connection to the SMART Health IT sandbox. The live connection is a public OAuth client using PKCE; no client secret is stored.

## Demo logins

| Patient | Patient ID | Password |
| --- | --- | --- |
| Layla Mehmood | `layla.mehmood` | `123` |
| Joshua Lambert | `joshua.lambert` | `123` |
| Akash Sinha | `akash.sinha` | `123` |

Demo credentials are client-side examples and are not real authentication. All displayed demo records are fictional.

## Run the local demo

Open `index.html` in a browser to use demo mode. SMART authorization requires an HTTP(S) origin; a `file://` URL cannot be used as an OAuth redirect. From the repository root, start a static server, for example:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

## SMART Health IT Launcher

Register/configure the public client in the SMART Health IT Launcher with these values:

| Setting | Value |
| --- | --- |
| App launch URL | `http://localhost:8000/launch.html` |
| Redirect URI | `http://localhost:8000/index.html` |
| Client ID | `myvisit-smart-app` (or the matching value set in `smartConfig.js`) |
| FHIR issuer | `https://launch.smarthealthit.org/v/r4/fhir` |
| PKCE | Required |

The app callback is the root `index.html`; EHR launches enter through `launch.html` with `iss` and `launch` parameters. The login screen also has a standalone SMART authorization button.

Requested scope:

```text
launch/patient openid fhirUser patient/Patient.read patient/Observation.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Appointment.read patient/DiagnosticReport.read
```

The browser loads the official `fhirclient` 3.0.0 bundle from jsDelivr only when SMART is started. Demo mode does not request this external script. The accepted issuer list in `smartConfig.js` defaults to the SMART Health IT sandbox; add only approved synthetic test issuers there.

## Live data

After authorization, MyVisit requests Patient, vital-sign and laboratory Observations, DiagnosticReports, Conditions, active MedicationRequests, Immunizations, and Appointments from the launch patient compartment. The sidebar’s **FHIR Connection & Request Inspector** shows the active mode, server, granted scope, and request URLs.

FHIR resources do not guarantee a visit narrative, review of systems, physical examination, plan, or immunization schedule status. Missing visit narrative fields show an empty state. Vaccine entries show the FHIR administration status; MyVisit does not calculate whether a complete vaccine schedule is current. Always confirm care details with the connected care team.

## Limitations and data notice

MyVisit is informational and educational only, not for emergencies or clinical diagnosis. This demo is intended for synthetic and sandbox patient data only; do not configure production issuers or use real PHI. OAuth is a browser-based public client using PKCE with no stored client secret. Signing out clears the local SMART state and access token from browser storage; it does not request revocation from the authorization server.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Demo login, SMART login, patient dashboard, connection inspector, and data notice. |
| `styles.css` | Existing portal design and styles for SMART controls, launch page, and inspector. |
| `app.js` | Demo data and login, FHIR resource mapping, rendering, search, and accessibility behavior. |
| `smartConfig.js` | Public client ID, requested scopes, callback URI, sandbox issuer allowlist, and client bundle URL. |
| `smart.js` | Lazy browser-client loading, OAuth authorize/callback helpers, and SMART state cleanup. |
| `launch.html` | SMART EHR launch entry point and standalone authorization page. |
| `favicon.svg` | Maroon stethoscope app icon. |
| `health.html` | Static hosting smoke check. |
| `.nojekyll` | Serves files as-is on GitHub Pages. |
