/* Public SMART on FHIR client settings. Register this client ID and redirect URI with your EHR. */
(() => {
  const redirectUri = new URL('./index.html', window.location.href).href;
  window.MyVisitSmartConfig = Object.freeze({
    clientId: 'myvisit-smart-app',
    scope: 'launch/patient openid fhirUser patient/Patient.read patient/Observation.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Appointment.read patient/DiagnosticReport.read',
    redirectUri,
    iss: 'https://launch.smarthealthit.org/v/r4/fhir',
    allowedIssuers: ['https://launch.smarthealthit.org/v/r4/fhir'],
    clientLibrary: 'https://cdn.jsdelivr.net/npm/fhirclient@3.0.0/bundle/fhir-client.min.js'
  });
})();
