/* Public SMART on FHIR client settings. Register this client ID and redirect URI with your EHR. */
(() => {
  const redirectUri = new URL('./index.html', window.location.href).href;
  // SMART Health IT R4 sandbox locked to our 3 patients: Abdul Koepp, Bret Abdul Hayes, and Luigi Wiegand.
  const defaultIssuer = 'https://launch.smarthealthit.org/v/r4/sim/WzMsIjAxOGY0MjhlLTM0ZjYtNDcwNy04MDA5LTVhZDc0MmY5MDFlNywyYTg5ZWU0MC02MDZmLTRkZjItOWU3Ny04MGFlYjEzMDRmNGYsMWFlMDYwNWQtZTViOC00ZDZkLWE5NmQtYzkzZGNiZDU3ZTA2IiwiIiwiQVVUTyIsMCwwLDAsIiIsIiIsIiIsIiIsIiIsIiIsIiIsMCwxLCIiXQ/fhir';
  const legacySandboxIssuer = 'https://launch.smarthealthit.org/v/r4/sim/WzMsIiIsIiIsIkFVVE8iLDAsMCwwLCIiLCIiLCIiLCIiLCIiLCIiLCIiLDAsMSwiIl0/fhir';
  window.MyVisitSmartConfig = Object.freeze({
    clientId: 'myvisit-smart-app',
    scope: 'launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read patient/DiagnosticReport.read patient/Appointment.read patient/CareTeam.read patient/Encounter.read',
    redirectUri,
    iss: defaultIssuer,
    allowedIssuers: [defaultIssuer, legacySandboxIssuer, 'https://launch.smarthealthit.org/v/r4/fhir'],
    shlCreateEndpoint: '',
    shlViewer: 'https://myhealthsummary.demo.cirg.uw.edu/ips#',
    clientLibrary: 'https://cdn.jsdelivr.net/npm/fhirclient@3.0.0/bundle/fhir-client.min.js'
  });
})();
