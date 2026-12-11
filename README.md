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
| `styles.css` | Branding, ECG animation, and responsive portal styles. |
| `app.js` | Fictional patient profiles, demo login/session, rendering, and search. |
| `favicon.svg` | Maroon stethoscope app icon. |
| `health.html` | Static hosting smoke check. |
| `launch.html` | Future SMART launch placeholder. |
| `.nojekyll` | Serves files as-is on GitHub Pages. |

## Dashboard layout

The top summary row shows latest vitals, care plan, and next appointment. The main column displays HPI, vitals, review of systems, examination, and plan in that order. Current medications, immunizations, appointments, and problem list are collapsible sections in the side panel. The pinned header shows the signed-in patient's name, gender, and age. Sign out clears the demo session and returns to login.

## Local use and publishing

Open `index.html` in a browser to use the static demo. To publish it, serve the repository root with GitHub Pages. `health.html` is a static hosting check; `launch.html` remains a placeholder for future SMART authorization.

This application is a teaching demo, not medical advice. Do not enter real patient information.
