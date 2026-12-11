# MyVisit Patient Portal

A build-free, static patient portal teaching scaffold for GitHub Pages. MyVisit includes three fictional sample patient records, a demo sign-in screen, an animated ECG header, and a responsive patient dashboard. No FHIR server connection is configured.

## Demo logins

| Patient | Patient ID | Password |
| --- | --- | --- |
| Layla Mehmood | `layla.mehmood` | `123` |
| Joshua Lambert | `joshua.lambert` | `123` |
| Akash Sinha | `akash.sinha` | `123` |

These credentials are for a client-side demonstration only. They do not provide real authentication or protect real health information. All patient details are fictional. Layla's example is an acute influenza visit, Joshua's is a routine physical, and Akash's is a pediatric well-child visit. Dr. Mike Hounshell is the attending physician at the Family Medicine Clinic in each example.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Login and MyVisit patient dashboard. |
| `styles.css` | Branding, animated header background, high-contrast theme, status indicators, keyboard focus styles, and responsive portal styles. |
| `app.js` | Fictional patient profiles, demo login/session, accessible status labels, persisted contrast preference, read-aloud controls, rendering, lab result ordering, and search. |
| `favicon.svg` | Maroon stethoscope app icon. |
| `assets/ecg-lead.svg` | Seamlessly tiled ECG lead artwork animated behind the patient header. Replace this file with the downloaded reference SVG to use that artwork; keep the same filename and path. |
| `health.html` | Static hosting smoke check. |
| `launch.html` | Future SMART launch placeholder. |
| `.nojekyll` | Serves files as-is on GitHub Pages. |

## Dashboard layout

The top summary row shows latest vitals, care plan, and next appointment. The main column displays HPI, vitals, review of systems, examination, and plan in that order. Current medications, immunizations, appointments, lab orders and in-clinic tests, and problem list are collapsible sections in the side panel. Positive or abnormal results are listed first and expanded by default. The patient header shows the signed-in patient's name, gender, and age in a pill. The sidebar collapses to an icon rail, with Sign out available in either state.

The reference link used for the ECG artwork could not be fetched in this environment. To use it, save/download its SVG to `assets/ecg-lead.svg`, replacing the included generic lead illustration. The header already tiles and continuously animates that file while maintaining a translucent contrast layer behind the patient information.

## Accessibility

Clinical statuses include a text label and icon, and the sidebar includes a persistent high-contrast setting. Keyboard users can reach a skip link, the collapsible sidebar, and native details/summary controls with visible focus indicators. Read aloud uses the browser's built-in speech synthesis for the full visit or individual clinical sections, with play/resume, pause, stop, and speed controls. No audio starts automatically; browsers without speech synthesis display an availability message.

## Local use and publishing

Open `index.html` in a browser to use the static demo. To publish it, serve the repository root with GitHub Pages. `health.html` is a static hosting check; `launch.html` remains a placeholder for future SMART authorization.

This application is a teaching demo, not medical advice. Do not enter real patient information.
