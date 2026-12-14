/* SMART on FHIR R4 patient portal logic, FHIR mapping, IPS assembly, and accessibility. */
const clinicNotes = window.MyVisitClinicNotes || [];
const clinicNotesByName = new Map(clinicNotes.map((patient) => [normalizePatientName(patient.name), patient]));

const $ = (selector) => document.querySelector(selector);
const MODE_KEY = 'myvisit.mode';
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
function normalizePatientName(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
    .replace(/\b(mr|mrs|ms|miss|dr)\.?\s*/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
function cleanPersonName(value) {
  return String(value || '').replace(/\b([A-Za-zÀ-ÖØ-öø-ÿ]{2,})\d{1,4}\b/g, '$1').replace(/\s+/g, ' ').trim();
}
function cleanNoteSyntheticNames(value) {
  return String(value || '').replace(/\b([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+)\d{1,4}\b/g, '$1');
}
function cleanClinicalLabel(value) {
  return String(value || '')
    .replace(/\s*\((?:disorder|finding|procedure|situation|regime\/therapy|morphologic abnormality|physical object|qualifier value|observable entity|event)\)\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function safeUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
  else for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const speech = { utterance: null, paused: false };
const contrastKey = 'myvisit.highContrast';
let activeMode = null;
let activeSmartClient = null;
let activePatientRecord = null;
let fetchedEndpoints = [];
let liveIpsBundle = null;

function statusBadge(status, kind = '') {
  const value = String(status).toLocaleLowerCase();
  let icon = 'ⓘ';
  let type = 'info';
  if (value === 'high') { icon = '↑'; type = 'high'; }
  else if (value === 'low') { icon = '↓'; type = 'low'; }
  else if (['positive','abnormal','due','review'].includes(value)) { icon = '⚠'; type = 'warning'; }
  else if (['negative','normal','in range','up to date','resolved'].includes(value)) { icon = '✓'; type = 'success'; }
  else if (value === 'active') { icon = 'ⓘ'; type = 'info'; }
  else if (value === 'pending') { icon = '◷'; type = 'pending'; }
  const safeKind = String(kind || '').replace(/[^a-z0-9_-]/gi, '');
  return `<span class="status-badge status-${type}${safeKind ? ` ${safeKind}` : ''}" aria-label="${escapeHTML(status)}"><span class="status-icon" aria-hidden="true">${icon}</span><span>${escapeHTML(status)}</span></span>`;
}

function showLoading(message = 'Finishing your secure SMART on FHIR connection and loading your chart.') {
  document.documentElement.classList.add('smart-loading');
  $('#skip-link').href = '#smart-loading-screen';
  $('#app-shell').classList.add('screen-hidden');
  $('#login-screen').classList.add('screen-hidden');
  $('#smart-loading-screen').classList.remove('screen-hidden');
  $('#smart-loading-message').textContent = message;
}

function showLogin(message = '') {
  document.documentElement.classList.remove('smart-loading');
  $('#skip-link').href = '#login-screen';
  $('#smart-loading-screen').classList.add('screen-hidden');
  $('#app-shell').classList.add('screen-hidden');
  $('#login-screen').classList.remove('screen-hidden');
  $('#login-error').textContent = message;
  const launchButton = $('#smart-launch');
  if (launchButton) {
    launchButton.disabled = false;
    launchButton.focus();
  }
}

function showPortal(patient) {
  activePatientRecord = patient;
  document.documentElement.classList.remove('smart-loading');
  $('#skip-link').href = '#main-content';
  $('#smart-loading-screen').classList.add('screen-hidden');
  $('#login-screen').classList.add('screen-hidden');
  $('#app-shell').classList.remove('screen-hidden');
  renderPatient(patient);
  $('#mode-tag').textContent = 'SANDBOX';
  $('#create-health-link').hidden = false;
  if ($('#topbar-create-health-link')) $('#topbar-create-health-link').hidden = false;
  $('.privacy-label').innerHTML = '<span class="lock" aria-hidden="true">▣</span> Connected SMART sandbox';
  document.querySelectorAll('#side-nav a').forEach((item) => item.classList.toggle('active', item.getAttribute('href') === '#overview'));
  $('#patient-name').focus();
}

function renderCareTeam(careTeam, skipped = false) {
  if (careTeam?.members?.length) {
    return `<div class="care-team-list">${careTeam.members.map((member) => {
      const meta = [member.role, member.organization].filter(Boolean).join(' · ');
      return `<div class="care-team-member"><strong>${escapeHTML(member.name)}</strong>${meta ? `<span class="care-team-meta">${escapeHTML(meta)}</span>` : ''}</div>`;
    }).join('')}</div>`;
  }
  if (careTeam?.organization) {
    return `<div class="care-team-list"><div class="care-team-member"><strong>${escapeHTML(careTeam.organization)}</strong><span class="care-team-meta">Managing organization</span></div></div>`;
  }
  return `<p class="appointment-empty">${escapeHTML(skipped ? 'Access to care team records was not granted by the connected EHR.' : 'No care team details were returned by the connected EHR.')}</p>`;
}

function formatAttendingLine(careTeam, skipped = false) {
  if (careTeam?.members?.length) {
    const summary = careTeam.members
      .slice(0, 2)
      .map((member) => [member.name, member.role || member.organization].filter(Boolean).join(' · '))
      .join('; ');
    return `Care team: ${summary}`;
  }
  if (careTeam?.organization) return `Care organization: ${careTeam.organization}`;
  return skipped ? 'Access to care team records was not granted by the connected EHR.' : 'No care team details were returned by the connected EHR.';
}

function renderPatient(patient) {
  const emptyMessage = (section, skipped = false) =>
    skipped ? `Access to ${section} records was not granted by the connected EHR.` : `No ${section} records were returned by the connected EHR.`;
  const skipped = patient.skippedSections || {};
  $('#patient-name').textContent = patient.name;
  $('#patient-demographics').textContent = `${patient.gender || 'Gender not recorded'} · ${Number.isFinite(patient.age) ? `${patient.age} years old` : 'Age not recorded'}`;
  $('#patient-initials').textContent = patient.initials || '—';
  $('#first-name').textContent = patient.firstName ? `, ${patient.firstName}` : '';
  $('#visit-date').textContent = patient.visitDate;
  $('#encounter-detail').textContent = patient.encounter;
  for (const [id, enabled] of Object.entries({
    'hpi-source': !!patient.supplementalNote,
    'ros-source': !!patient.supplementalNote,
    'exam-source': !!patient.supplementalNote,
    'plan-source': !!patient.supplementalNote,
    'vitals-source': patient.vitalsSource === 'synthetic'
  })) $(`#${id}`).hidden = !enabled;
  $('#hpi-content').innerHTML = patient.hpi.length
    ? patient.hpi.map((paragraph) => `<p class="hpi-paragraph">${escapeHTML(paragraph)}</p>`).join('')
    : `<p class="hpi-paragraph">${escapeHTML(emptyMessage('visit narrative'))}</p>`;
  const currentVitals = (patient.vitals || []).map((vital) => {
    if (!Array.isArray(vital)) return vital;
    const [label, value, unit, note, badge] = vital;
    return { label, value: String(value).split('/').map(formatVitalNumber).join('/'), unit, note, badge, date: patient.vitalsDate || 'Date not recorded' };
  });
  const historicalVitals = patient.vitalHistory || [];
  const vitalDateLabel = patient.vitalsSource === 'synthetic'
    ? `No FHIR vitals returned · synthetic note readings recorded ${patient.vitalsDate}`
    : !currentVitals.length
      ? (skipped.vitals ? 'Vital sign access was not granted by the connected EHR' : 'No vital readings returned by the connected EHR')
      : `Latest readings recorded ${patient.vitalsDate}`;
  $('#vitals-recorded').textContent = vitalDateLabel;
  $('#summary-vitals-date').textContent = vitalDateLabel;
  $('#summary-vitals').textContent = currentVitals.length ? `${currentVitals[0].value} ${currentVitals[0].unit} ${currentVitals[0].label.toLocaleLowerCase()}` : 'No recent vitals returned';
  $('#summary-plan').textContent = patient.careSummary;
  const upcoming = patient.appointments.find((appointment) => appointment.upcoming);
  $('#summary-next').textContent = upcoming ? upcoming.reason : 'No upcoming appointment';
  $('#summary-next-date').textContent = upcoming ? `${upcoming.date} · ${upcoming.time}` : 'See your care team when needed';
  $('#vitals-grid').innerHTML = currentVitals.length ? currentVitals.map((vital) => {
    const inferredBadge = /in range|expected for age|typical|healthy/i.test(vital.note)
      ? 'Normal'
      : /low|below|slower/i.test(vital.note)
        ? 'Low'
        : /high|above|fever|fast|elevated|overweight/i.test(vital.note)
          ? 'High'
          : '';
    const badge = vital.badge !== undefined ? vital.badge : inferredBadge;
    return `<div class="vital"><span class="vital-label">${escapeHTML(vital.label)}</span><strong>${escapeHTML(vital.value)} <span>${escapeHTML(vital.unit)}</span></strong>${badge ? statusBadge(badge) : ''}<span class="vital-note">${escapeHTML(vital.note || '')}</span><time class="vital-date">${escapeHTML(vital.date || patient.vitalsDate || 'Date not recorded')}</time></div>`;
  }).join('') : `<p class="appointment-empty">${escapeHTML(emptyMessage('vital sign', skipped.vitals))}</p>`;
  $('#vitals-history-content').innerHTML = historicalVitals.length
    ? `<div class="vitals-history-list">${historicalVitals.map((vital) => `<div class="vitals-history-row"><strong>${escapeHTML(vital.label)}</strong><span>${escapeHTML(vital.value)} ${escapeHTML(vital.unit)}</span><time>${escapeHTML(vital.date || 'Date not recorded')}</time></div>`).join('')}</div>`
    : '<p class="appointment-empty">No previous vital sign readings recorded.</p>';
  $('#ros-list').innerHTML = patient.ros.length
    ? patient.ros.map(([system, note, state]) => `<div class="finding-row"><div><div class="finding-system">${escapeHTML(system)}</div><span class="finding-note">${escapeHTML(note)}</span></div>${statusBadge(state)}</div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(emptyMessage('review-of-systems'))}</p>`;
  $('#exam-list').innerHTML = patient.exam.length
    ? patient.exam.map(([system, note]) => `<div class="exam-row"><strong class="exam-system">${escapeHTML(system)}</strong><span class="exam-note">${escapeHTML(note)}</span></div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(emptyMessage('physical examination'))}</p>`;
  const diagnoses = patient.diagnoses || [];
  $('#diagnosis-source').hidden = !diagnoses.some((diagnosis) => diagnosis.synthetic);
  $('#diagnosis-list').innerHTML = diagnoses.length
    ? diagnoses.map((diagnosis) => `<div class="condition-row visit-diagnosis-highlight"><div><div class="condition-name">${escapeHTML(diagnosis.name)}</div><span class="condition-meta">${escapeHTML(diagnosis.date || 'Date not recorded')}</span></div>${statusBadge(diagnosis.status || 'Visit Diagnosis')}</div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(skipped.conditions ? 'Access to diagnosis records was not granted by the connected EHR.' : 'No visit diagnosis was returned by the connected EHR.')}</p>`;
  const assessmentMarkup = patient.assessment ? `<p class="plan-paragraph assessment-paragraph"><strong>Assessment:</strong> ${escapeHTML(patient.assessment)}</p>` : '';
  const planMarkup = patient.plan.length ? patient.plan.map((paragraph) => `<p class="plan-paragraph">${escapeHTML(paragraph)}</p>`).join('') : '';
  $('#plan-content').innerHTML = assessmentMarkup + planMarkup || `<p class="plan-paragraph">${escapeHTML(emptyMessage('care plan'))}</p>`;
  $('#plan-followup').textContent = patient.followup;
  $('#attending-line').textContent = formatAttendingLine(patient.careTeam, skipped.careTeams);
  $('#care-team-content').innerHTML = renderCareTeam(patient.careTeam, skipped.careTeams);
  $('#medication-list').innerHTML = patient.medications.length
    ? patient.medications.map(([name, dose, frequency, instruction, prescriber]) => `<div class="med-row"><div class="med-name">${escapeHTML(name)}</div><span class="med-detail">${escapeHTML(dose)} · ${escapeHTML(frequency)}</span><div class="med-instruction">${escapeHTML(instruction)}</div><span class="med-prescriber">Prescribed by ${escapeHTML(prescriber)}</span></div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(emptyMessage('medication', skipped.medications))}</p>`;
  $('#vaccine-list').innerHTML = patient.vaccines.length
    ? patient.vaccines.map(([name, date, status]) => `<div class="vaccine-row"><div><div class="vaccine-name">${escapeHTML(name)}</div><span class="vaccine-date">${escapeHTML(date)}</span></div>${statusBadge(status)}</div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(emptyMessage('immunization', skipped.immunizations))}</p>`;
  $('#condition-list').innerHTML = patient.conditions.length
    ? patient.conditions.map(([name, onset, status]) => `<div class="condition-row resolved-row">${statusBadge(status || 'Resolved')}<div><div class="condition-name">${escapeHTML(name)}</div><span class="condition-meta">${escapeHTML(onset)}</span></div></div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(skipped.conditions ? 'Access to problem list records was not granted by the connected EHR.' : 'No additional conditions were returned by the connected EHR.')}</p>`;
  $('#allergy-list').innerHTML = patient.allergies.length
    ? patient.allergies.map(([name, reaction, status]) => `<div class="condition-row"><div><div class="condition-name">${escapeHTML(name)}</div><span class="condition-meta">${escapeHTML(reaction)}</span></div>${statusBadge(status)}</div>`).join('')
    : `<p class="appointment-empty">${escapeHTML(emptyMessage('allergy or intolerance', skipped.allergies))}</p>`;
  $('#appointment-content').innerHTML = `<h4 class="list-label">Upcoming Appointments</h4>${renderAppointments(patient.appointments.filter((item) => item.upcoming), emptyMessage('upcoming appointment', skipped.appointments))}<h4 class="list-label previous-label">Previous Appointments</h4>${renderAppointments(patient.appointments.filter((item) => !item.upcoming), emptyMessage('previous appointment', skipped.appointments))}`;
  $('#lab-test-content').innerHTML = renderLabResults(patient.tests, Boolean(skipped.labs && skipped.reports), patient.labHistory || []);
  $('#previous-visit-content').innerHTML = renderPreviousVisits(patient.previousVisits || [], Boolean(skipped.reports && skipped.encounters));
  document.querySelectorAll('.accordion').forEach(syncAccordionState);
  addReadSectionButtons();
  stopReading(false);
  document.querySelectorAll('.accordion').forEach((accordion) => { accordion.open = false; });
  $('#lab-tests').open = true;
  document.querySelectorAll('.accordion').forEach(syncAccordionState);
  $('#portal-search').value = '';
  applySearch('');
}

function renderLabRow(test) {
  const statusLower = String(test.status || '').toLocaleLowerCase();
  const resultClass = statusLower === 'pending' ? 'pending' : (['positive','abnormal','high'].includes(statusLower) ? 'positive' : '');
  return `<article class="test-row"><div><div class="test-name">${escapeHTML(test.name)}</div><span class="test-detail">${escapeHTML(test.detail)}</span><span class="test-date">${escapeHTML(test.date)}</span></div>${test.status ? statusBadge(test.status, resultClass) : ''}</article>`;
}

function renderLabResults(tests, skipped = false, history = []) {
  if (skipped && !tests.length) {
    return '<p class="appointment-empty">Access to blood work records was not granted by the connected EHR.</p>';
  }
  if (!tests.length) {
    return '<p class="appointment-empty">No blood work results were returned by the connected EHR.</p>';
  }
  const readHidden = !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance;
  const rows = tests.map(renderLabRow).join('');
  const historyMarkup = history.length
    ? `<details class="accordion vitals-history lab-history"><summary aria-expanded="false">Previous Lab History (${history.length})</summary><div class="accordion-content"><div class="result-list combined-lab-list">${history.map(renderLabRow).join('')}</div></div></details>`
    : '';
  return `<button class="read-section lab-read" type="button" data-read-section="lab-tests" aria-label="Read lab results aloud" ${readHidden ? 'hidden' : ''}><span aria-hidden="true">◖))</span> Read section</button><div class="result-list combined-lab-list">${rows}</div>${historyMarkup}`;
}

function formatClinicalNoteHtml(rawText) {
  const cleanedText = cleanNoteSyntheticNames(cleanClinicalLabel(rawText));
  const lines = String(cleanedText || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let bullets = [];
  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push(`<ul class="note-bullets">${bullets.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`);
    bullets = [];
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushBullets();
      continue;
    }
    if (/^#+\s+/.test(line)) {
      flushBullets();
      blocks.push(`<h5 class="note-section-heading">${escapeHTML(line.replace(/^#+\s+/, ''))}</h5>`);
    } else if (/^[-*•]\s+/.test(line)) {
      bullets.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(line)) {
      continue;
    } else {
      flushBullets();
      blocks.push(`<p class="note-paragraph">${escapeHTML(line)}</p>`);
    }
  }
  flushBullets();
  return blocks.join('') || '<p class="note-paragraph">No additional narrative text included.</p>';
}

function renderPreviousVisits(visits, skipped = false) {
  if (skipped && !visits.length) {
    return '<p class="appointment-empty">Access to previous visit notes was not granted by the connected EHR.</p>';
  }
  if (!visits.length) {
    return '<p class="appointment-empty">No previous visit notes were returned by the connected EHR.</p>';
  }
  const readHidden = !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance;
  const items = visits.map((visit) => {
    const meta = [visit.date, visit.clinician, visit.organization].filter(Boolean).join(' · ');
    if (visit.noteText) {
      return `<details class="previous-visit-item"><summary aria-expanded="false"><div><strong class="previous-visit-title">${escapeHTML(visit.title)}</strong><span class="previous-visit-meta">${escapeHTML(meta)}</span></div><span class="previous-visit-toggle"><span class="when-closed">View note</span><span class="when-open">Hide note</span></span></summary><div class="previous-visit-body">${formatClinicalNoteHtml(visit.noteText)}</div></details>`;
    }
    return `<article class="previous-visit-card"><strong class="previous-visit-title">${escapeHTML(visit.title)}</strong><span class="previous-visit-meta">${escapeHTML(meta)}</span></article>`;
  }).join('');
  return `<button class="read-section lab-read" type="button" data-read-section="previous-visits" aria-label="Read previous visits aloud" ${readHidden ? 'hidden' : ''}><span aria-hidden="true">◖))</span> Read section</button><div class="previous-visit-list">${items}</div>`;
}

function syncAccordionState(details) {
  const summary = details.querySelector(':scope > summary');
  if (summary) summary.setAttribute('aria-expanded', String(details.open));
}

function addReadSectionButtons() {
  const sections = [
    ['visit','hpi-heading','History of Presenting Illness'],['vitals','vitals-heading','Vitals'],['ros','ros-heading','Review of Systems'],
    ['examination','examination-heading','Examination'],['diagnosis','diagnosis-heading','Visit Diagnosis'],['plan','plan-heading','Plan']
  ];
  sections.forEach(([sectionId, headingId, label]) => {
    const section = document.getElementById(sectionId);
    if (!section || section.querySelector('.read-section')) return;
    const heading = document.getElementById(headingId);
    if (heading) section.setAttribute('aria-labelledby', headingId);
    const button = document.createElement('button');
    button.className = 'read-section';
    button.type = 'button';
    button.dataset.readSection = sectionId;
    button.setAttribute('aria-label', `Read ${label} aloud`);
    button.innerHTML = '<span aria-hidden="true">◖))</span> Read section';
    button.hidden = !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance;
    const cardHeading = section.querySelector('.card-heading');
    cardHeading.append(button);
  });
}

function sectionText(sectionId) {
  const contentText = (id) => {
    const element = document.getElementById(id);
    if (!element) return '';
    const copy = element.cloneNode(true);
    copy.querySelectorAll('button,[aria-hidden="true"],[hidden]').forEach((decorative) => decorative.remove());
    return copy.textContent;
  };
  if (sectionId === 'visit-summary') {
    const parts = [
      ['History of presenting illness', contentText('hpi-content')],
      ['Vitals', `${contentText('vitals-grid')} Previous Vital Signs History. ${contentText('vitals-history-content')}`],
      ['Review of systems', contentText('ros-list')],
      ['Examination', contentText('exam-list')],
      ['Visit diagnosis', contentText('diagnosis-list')],
      ['Care plan', `${contentText('plan-content')} ${contentText('plan-followup')} ${contentText('attending-line')}`.trim()],
      ['Allergies and intolerances', contentText('allergy-list')],
      ['Current medications', contentText('medication-list')],
      ['Immunizations', contentText('vaccine-list')],
      ['Appointments', contentText('appointment-content')],
      ['Problem list', contentText('condition-list')],
      ['Lab results', contentText('lab-test-content')],
      ['Previous visits', contentText('previous-visit-content')],
      ['Care team', contentText('care-team-content')]
    ];
    return parts.map(([label, text]) => `${label}. ${text}`).join('. ');
  }
  if (sectionId === 'vitals') return `${contentText('vitals-grid')} Previous Vital Signs History. ${contentText('vitals-history-content')}`;
  return contentText(sectionId);
}

function startReading(sectionId = 'visit-summary') {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
  speech.utterance = null;
  window.speechSynthesis.cancel();
  const text = sectionText(sectionId).replace(/Read section/g, '').trim();
  speech.section = sectionId;
  const utterance = new SpeechSynthesisUtterance(text);
  speech.utterance = utterance;
  utterance.rate = Number($('#speech-speed').value);
  utterance.onstart = () => { if (speech.utterance !== utterance) return; speech.paused = false; $('#accessibility-status').textContent = 'Reading aloud.'; $('#speech-play').textContent = 'Resume'; };
  utterance.onend = utterance.onerror = () => { if (speech.utterance !== utterance) return; speech.paused = false; speech.utterance = null; $('#accessibility-status').textContent = 'Read aloud finished.'; $('#speech-play').textContent = 'Play'; };
  utterance.onpause = () => { if (speech.utterance !== utterance) return; speech.paused = true; $('#accessibility-status').textContent = 'Reading paused.'; };
  window.speechSynthesis.speak(utterance);
  $('#accessibility-status').textContent = 'Starting read aloud.';
}

function stopReading(announce = true) {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  speech.utterance = null;
  speech.paused = false;
  if ($('#speech-play')) $('#speech-play').textContent = 'Play';
  if (announce) $('#accessibility-status').textContent = 'Read aloud stopped.';
}

function initializeAccessibility() {
  let contrastEnabled = false;
  try { contrastEnabled = localStorage.getItem(contrastKey) === 'true'; } catch {}
  document.documentElement.classList.toggle('high-contrast', contrastEnabled);
  $('#contrast-toggle').setAttribute('aria-pressed', String(contrastEnabled));
  $('#contrast-toggle').setAttribute('aria-label', `${contrastEnabled ? 'Disable' : 'Enable'} high contrast mode`);
  document.querySelectorAll('details').forEach(syncAccordionState);
  document.addEventListener('toggle', (event) => {
    if (event.target instanceof HTMLDetailsElement) {
      syncAccordionState(event.target);
      if ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.paused)) stopReading(false);
    }
  }, true);
  $('#contrast-toggle').addEventListener('click', () => {
    const enabled = !document.documentElement.classList.contains('high-contrast');
    document.documentElement.classList.toggle('high-contrast', enabled);
    try { localStorage.setItem(contrastKey, String(enabled)); } catch {}
    $('#contrast-toggle').setAttribute('aria-pressed', String(enabled));
    $('#contrast-toggle').setAttribute('aria-label', `${enabled ? 'Disable' : 'Enable'} high contrast mode`);
    $('#accessibility-status').textContent = `High contrast mode ${enabled ? 'on' : 'off'}.`;
  });
  document.querySelectorAll('#side-nav a').forEach((link) => link.addEventListener('click', () => {
    document.querySelectorAll('#side-nav a').forEach((item) => item.classList.toggle('active', item === link));
    stopReading(false);
  }));
  window.addEventListener('pagehide', () => stopReading(false));
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) {
    document.querySelectorAll('.read-section,#read-aloud-controls').forEach((control) => control.hidden = true);
    $('#accessibility-status').textContent = 'Read aloud is unavailable in this browser.';
    return;
  }
  $('#speech-play').addEventListener('click', () => {
    if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); speech.paused = false; $('#accessibility-status').textContent = 'Reading resumed.'; }
    else if (window.speechSynthesis.speaking) $('#accessibility-status').textContent = 'Reading aloud.';
    else startReading();
  });
  $('#speech-pause').addEventListener('click', () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) { window.speechSynthesis.pause(); speech.paused = true; $('#accessibility-status').textContent = 'Reading paused.'; }
  });
  $('#speech-stop').addEventListener('click', () => stopReading());
  $('#speech-speed').addEventListener('change', () => {
    const currentSection = speech.section;
    if (window.speechSynthesis.speaking || window.speechSynthesis.paused) startReading(currentSection || 'visit-summary');
    $('#accessibility-status').textContent = `Speech speed set to ${$('#speech-speed').selectedOptions[0].textContent}.`;
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-read-section]');
    if (button) startReading(button.dataset.readSection);
  });
}

function renderAppointments(appointments, emptyText) {
  if (!appointments.length) return `<p class="appointment-empty">${escapeHTML(emptyText)}</p>`;
  return `<div class="appointment-list">${appointments.map((appointment) => {
    const month = appointment.month || 'DATE';
    const day = appointment.day ?? '—';
    return `<article class="appointment"><div class="appointment-date"><strong>${escapeHTML(day)}</strong>${escapeHTML(month)}</div><div class="appointment-details"><strong>${escapeHTML(appointment.reason)} · ${escapeHTML(appointment.time)}</strong><p>${escapeHTML(appointment.provider)} · ${escapeHTML(appointment.clinic)}</p><p>${escapeHTML(appointment.date)}</p></div></article>`;
  }).join('')}</div>`;
}

function applySearch(query) {
  const term = query.trim().toLocaleLowerCase();
  let matches = 0;
  document.querySelectorAll('.searchable').forEach((section) => {
    const matched = !term || `${section.dataset.search} ${section.textContent}`.toLocaleLowerCase().includes(term);
    section.classList.toggle('search-hidden', !matched);
    section.classList.toggle('search-match', Boolean(term && matched));
    if (term && matched) matches += 1;
    if (section.matches('details') && term && matched) section.open = true;
  });
  $('#search-status').textContent = term ? (matches ? `${matches} section${matches === 1 ? '' : 's'} match “${query.trim()}”.` : `No sections match “${query.trim()}”. Try another term.`) : '';
}

const resourceEntries = (result) => {
  if (Array.isArray(result)) return result.filter((resource) => resource && resource.resourceType && resource.resourceType !== 'OperationOutcome');
  if (Array.isArray(result?.entry)) return result.entry.map((entry) => entry.resource).filter((resource) => resource && resource.resourceType !== 'OperationOutcome');
  return [];
};
const displayCoding = (concept, fallback = '') => concept?.text || concept?.coding?.find((coding) => coding.display)?.display || fallback;
const resourceDate = (value) => {
  if (!value) return 'Date not provided by EHR';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Date not provided by EHR' : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
const referenceDisplay = (reference) => reference?.display || reference?.reference?.split('/').at(-1) || '';

function parseGrantedScopes(client) {
  const scopeText = client?.state?.tokenResponse?.scope;
  if (typeof scopeText !== 'string' || !scopeText.trim()) return null;
  return scopeText.trim().split(/\s+/);
}

function scopeAllows(grantedScopes, resourceType, category = '', isReadById = false) {
  if (!grantedScopes) return true;
  return grantedScopes.some((scope) => {
    const [base, query = ''] = scope.split('?');
    const match = base.match(/^(?:patient|user)\/([A-Za-z*]+)\.([A-Za-z*]+)$/);
    if (!match) return false;
    const [, type, permission] = match;
    if (type !== '*' && type !== resourceType) return false;
    const allowedPermission = permission === '*'
      || permission === 'read'
      || (/^[cruds]+$/.test(permission) && (isReadById ? (permission.includes('r') || permission.includes('s')) : permission.includes('s')));
    if (!allowedPermission) return false;
    if (!query || !category) return true;
    const scopeParams = new URLSearchParams(query);
    const scopeCategories = scopeParams.getAll('category').map((value) => value.split('|').at(-1).toLocaleLowerCase());
    return !scopeCategories.length || scopeCategories.includes(category.toLocaleLowerCase());
  });
}

function extractPatientIdentity(patient) {
  const names = Array.isArray(patient?.name) ? patient.name : [];
  const rank = (name) => name.use === 'official' ? 0 : name.use === 'usual' ? 1 : name.use === 'old' ? 3 : 2;
  const sorted = [...names].sort((a, b) => rank(a) - rank(b));
  const candidateStrings = sorted.flatMap((name) => [
    [...(name.given || []), name.family].filter(Boolean).join(' '),
    name.text,
    [...(name.prefix || []), ...(name.given || []), name.family].filter(Boolean).join(' '),
    [name.family, ...(name.given || [])].filter(Boolean).join(' ')
  ]).filter(Boolean);
  const primary = sorted[0];
  const rawFullName = primary
    ? ([...(primary.given || []), primary.family].filter(Boolean).join(' ') || primary.text || candidateStrings[0] || '')
    : (candidateStrings[0] || '');
  const fullName = cleanPersonName(rawFullName);
  const firstName = cleanPersonName(primary?.given?.[0] || (fullName ? fullName.split(/\s+/)[0] : ''));
  const initials = fullName
    ? fullName.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    : '—';
  const cleanedCandidates = candidateStrings.map(cleanPersonName).filter(Boolean);
  return {
    fullName: fullName || 'Name not provided by EHR',
    firstName,
    initials,
    candidateStrings: [...new Set([...cleanedCandidates, ...candidateStrings])]
  };
}

function calculatedAge(birthDate) {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const born = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(born.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  if (today.getMonth() < born.getMonth() || (today.getMonth() === born.getMonth() && today.getDate() < born.getDate())) age -= 1;
  return age >= 0 ? age : null;
}

function valueFromObservation(observation) {
  const quantity = observation.valueQuantity;
  if (quantity && quantity.value !== undefined) return { value: String(quantity.value), unit: quantity.unit || quantity.code || '' };
  if (observation.valueString) return { value: observation.valueString, unit: '' };
  if (observation.valueCodeableConcept) return { value: displayCoding(observation.valueCodeableConcept, 'Result recorded'), unit: '' };
  return { value: '', unit: '' };
}

function observationAbnormal(observation) {
  const components = observation.component || [];
  const interpretations = [...(observation.interpretation || []), ...components.flatMap((component) => component.interpretation || [])];
  return interpretations.some((concept) => (concept.coding || []).some((coding) => ['A','AA','H','HH','L','LL'].includes(String(coding.code).toUpperCase()) || /abnormal|positive|high|low|detected/i.test(coding.display || '')) || /abnormal|positive|detected/i.test(concept.text || ''));
}

function observationNormal(observation) {
  const components = observation.component || [];
  const interpretations = [...(observation.interpretation || []), ...components.flatMap((component) => component.interpretation || [])];
  return interpretations.some((concept) => (concept.coding || []).some((coding) => ['N','NEG'].includes(String(coding.code).toUpperCase()) || /normal|negative|not detected/i.test(coding.display || '')) || /normal|negative|not detected/i.test(concept.text || ''));
}

function isNegativeResult(value) {
  return /\bnegative\b|not detected|not seen|no growth|no abnormality|no evidence of/i.test(String(value || ''));
}

function isPositiveResult(value) {
  const text = String(value || '');
  if (isNegativeResult(text)) return false;
  return /\bpositive\b|\babnormal\b|\bdetected\b/i.test(text);
}

function formatVitalNumber(value) {
  if (typeof value === 'number' || (typeof value === 'string' && /^[-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?$/i.test(value.trim()))) {
    const number = Number(value);
    if (Number.isFinite(number)) return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, useGrouping: false }).format(number);
  }
  return String(value ?? '');
}

function observationRecordedAt(observation) {
  return observation.effectiveDateTime || observation.effectivePeriod?.end || observation.effectivePeriod?.start || observation.issued || observation.meta?.lastUpdated || '';
}

function mapDemoVitals(readings, recordedAt) {
  return (readings || []).map(([label, value, unit, note, badge]) => ({
    key: String(label).toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-'),
    label,
    value: String(value).split('/').map(formatVitalNumber).join('/'),
    unit,
    note,
    badge,
    recordedAt: recordedAt || '',
    date: recordedAt || 'Date not recorded'
  }));
}

function displayVitalDate(value) {
  if (!value) return 'Date not recorded';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Date not recorded' : parsed.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function interpretBloodPressure(systolic, diastolic, age) {
  const sys = Number(systolic);
  const dia = Number(diastolic);
  const hasSys = Number.isFinite(sys);
  const hasDia = Number.isFinite(dia);
  if (!hasSys && !hasDia) return ['Body measurement', ''];
  if (Number.isFinite(age) && age < 13) {
    if ((hasSys && sys > 115) || (hasDia && dia > 75)) return ['Above typical for age', 'High'];
    if ((hasSys && sys < 80) || (hasDia && dia < 50)) return ['Below typical for age', 'Low'];
    return ['Expected for age', 'Normal'];
  }
  if ((hasSys && sys >= 130) || (hasDia && dia >= 80)) return ['Above typical range', 'High'];
  if ((hasSys && sys < 90) || (hasDia && dia < 60)) return ['Below typical range', 'Low'];
  if (hasSys && sys >= 120 && sys < 130 && (!hasDia || dia < 80)) return ['Slightly elevated', 'High'];
  return ['In typical range', 'Normal'];
}

function interpretVitalReading(key, rawValue, unit, age) {
  const value = Number(rawValue);
  if (!Number.isFinite(value)) return ['Body measurement', ''];
  const unitText = String(unit || '').toLocaleLowerCase();
  const isChild = Number.isFinite(age) && age < 12;
  switch (key) {
    case 'heart-rate': {
      const low = isChild ? 70 : 60;
      const high = isChild ? 120 : 100;
      if (value < low) return [isChild ? 'Slower than typical for age' : 'Slower than typical', 'Low'];
      if (value > high) return [isChild ? 'Faster than typical for age' : 'Faster than typical', 'High'];
      return [isChild ? 'Expected for age' : 'In typical range', 'Normal'];
    }
    case 'temperature': {
      const celsius = /f/.test(unitText) ? ((value - 32) * 5) / 9 : value;
      if (celsius >= 38.0) return ['Fever range', 'High'];
      if (celsius >= 37.3) return ['Mildly elevated', 'High'];
      if (celsius < 36.1) return ['Below typical range', 'Low'];
      return ['In typical range', 'Normal'];
    }
    case 'respiratory-rate': {
      const low = isChild ? 18 : 12;
      const high = isChild ? 30 : 20;
      if (value < low) return [isChild ? 'Slower than typical for age' : 'Slower than typical', 'Low'];
      if (value > high) return [isChild ? 'Faster than typical for age' : 'Faster than typical', 'High'];
      return [isChild ? 'Expected for age' : 'In typical range', 'Normal'];
    }
    case 'oxygen-saturation': {
      if (value >= 95 && value <= 100) return ['In typical range', 'Normal'];
      if (value >= 90 && value < 95) return ['Slightly low — check with care team', 'Low'];
      return ['Low oxygen level', 'Low'];
    }
    case 'bmi': {
      if (Number.isFinite(age) && age < 20) {
        if (value < 13.5) return ['Below typical for age — check growth chart', 'Low'];
        if (value > (age < 12 ? 19.5 : 25)) return ['Above typical for age — check growth chart', 'High'];
        return ['Expected for age — check growth chart', 'Normal'];
      }
      if (value < 18.5) return ['Below typical range', 'Low'];
      if (value < 25) return ['Healthy weight range', 'Normal'];
      if (value < 30) return ['Overweight range', 'High'];
      return ['Above typical range — discuss with care team', 'High'];
    }
    case 'systolic-bp':
      return interpretBloodPressure(value, NaN, age);
    case 'diastolic-bp':
      return interpretBloodPressure(NaN, value, age);
    case 'height':
    case 'weight':
      return [Number.isFinite(age) && age < 20 ? 'Track on growth chart' : 'Body measurement', ''];
    default:
      return ['Body measurement', ''];
  }
}

function observationHigh(observation) {
  const components = observation.component || [];
  const interpretations = [...(observation.interpretation || []), ...components.flatMap((component) => component.interpretation || [])];
  return interpretations.some((concept) => (concept.coding || []).some((coding) => ['H','HH'].includes(String(coding.code).toUpperCase()) || /\bhigh\b/i.test(coding.display || '')) || /\bhigh\b/i.test(concept.text || ''));
}

function observationLow(observation) {
  const components = observation.component || [];
  const interpretations = [...(observation.interpretation || []), ...components.flatMap((component) => component.interpretation || [])];
  return interpretations.some((concept) => (concept.coding || []).some((coding) => ['L','LL'].includes(String(coding.code).toUpperCase()) || /\blow\b/i.test(coding.display || '')) || /\blow\b/i.test(concept.text || ''));
}

function mapVitals(observations, age = null) {
  const vitals = [];
  const labels = {
    '8867-4': ['heart-rate', 'Heart rate', 'bpm'],
    '8310-5': ['temperature', 'Temperature', '°C'],
    '9279-1': ['respiratory-rate', 'Respiratory rate', 'breaths/min'],
    '59408-5': ['oxygen-saturation', 'SpO₂', '%'],
    '2708-6': ['oxygen-saturation', 'SpO₂', '%'],
    '39156-5': ['bmi', 'BMI', 'kg/m²'],
    '8302-2': ['height', 'Height', 'cm'],
    '29463-7': ['weight', 'Weight', 'kg'],
    '8480-6': ['systolic-bp', 'Systolic blood pressure', 'mmHg'],
    '8462-4': ['diastolic-bp', 'Diastolic blood pressure', 'mmHg']
  };
  const rangeStatus = (observation, fallback) => observationHigh(observation)
    ? ['Above typical range', 'High']
    : observationLow(observation)
      ? ['Below typical range', 'Low']
      : observationNormal(observation)
        ? ['In typical range', 'Normal']
        : fallback;
  for (const observation of observations) {
    const codings = [...new Set((observation.code?.coding || []).map((coding) => coding.code).filter(Boolean))];
    const components = observation.component || [];
    const systolic = components.find((item) => item.code?.coding?.some((coding) => coding.code === '8480-6'))?.valueQuantity?.value;
    const diastolic = components.find((item) => item.code?.coding?.some((coding) => coding.code === '8462-4'))?.valueQuantity?.value;
    const recordedAt = observationRecordedAt(observation);
    if (systolic !== undefined || diastolic !== undefined) {
      const [note, badge] = rangeStatus(observation, interpretBloodPressure(systolic, diastolic, age));
      vitals.push({
        key: 'blood-pressure',
        label: 'Blood pressure',
        value: `${systolic === undefined ? '—' : formatVitalNumber(systolic)}/${diastolic === undefined ? '—' : formatVitalNumber(diastolic)}`,
        unit: components.find((item) => item.code?.coding?.some((coding) => ['8480-6', '8462-4'].includes(coding.code)))?.valueQuantity?.unit || 'mmHg',
        note,
        badge,
        recordedAt,
        date: displayVitalDate(recordedAt)
      });
      continue;
    }
    for (const code of codings) {
      const label = labels[code];
      const value = valueFromObservation(observation);
      if (!label || !value.value) continue;
      const unit = value.unit || label[2];
      const [note, badge] = rangeStatus(observation, interpretVitalReading(label[0], value.value, unit, age));
      vitals.push({
        key: label[0],
        label: label[1],
        value: formatVitalNumber(value.value),
        unit,
        note,
        badge,
        recordedAt,
        date: displayVitalDate(recordedAt)
      });
      break;
    }
  }
  const byType = new Map();
  for (const vital of vitals) {
    if (!byType.has(vital.key)) byType.set(vital.key, []);
    byType.get(vital.key).push(vital);
  }
  const current = [];
  const history = [];
  const newestFirst = (a, b) => (Date.parse(b.recordedAt) || 0) - (Date.parse(a.recordedAt) || 0);
  for (const readings of byType.values()) {
    readings.sort(newestFirst);
    current.push(readings[0]);
    history.push(...readings.slice(1));
  }
  current.sort(newestFirst);
  history.sort(newestFirst);
  return { current, history };
}

const NON_BLOOD_PATTERN = /\b(note|history and physical|questionnaire|phq|gad|audit-c|survey|urine|urinalysis|stool|fecal|swab|nasal|throat|sputum|saliva|imaging|x-ray|ct\b|mri|ultrasound|vision|hearing)\b/i;
const BLOOD_WORK_PATTERN = /\b(blood|serum|plasma|erythrocyte|leukocyte|platelet|hemoglobin|hematocrit|mcv|mch|mchc|rdw|cbc|hemogram|cholesterol|triglyceride|hdl|ldl|lipid|glucose|a1c|potassium|sodium|chloride|calcium|co2|bicarbonate|creatinine|urea|bun|albumin|protein|bilirubin|alkaline phosphatase|ast|alt|inr|prothrombin|ptt|ferritin|iron|tsh|thyroid|troponin|bnp|d-dimer|crp|esr|metabolic)\b/i;
const CLINICAL_NOTE_CODES = new Set(['34117-2', '11488-4', '34109-9', '51847-2', '18842-5', '28570-0']);

function isClinicalNoteReport(report) {
  const codes = [
    ...(report.code?.coding || []).map((c) => c.code),
    ...(report.category || []).flatMap((cat) => (cat.coding || []).map((c) => c.code))
  ].filter(Boolean);
  if (codes.some((code) => CLINICAL_NOTE_CODES.has(String(code)))) return true;
  const name = displayCoding(report.code, '');
  if (/history and physical|\bclinical note\b|\bvisit note\b|\bprogress note\b|\bconsult note\b|\bdischarge summary\b/i.test(name)) return true;
  if (Array.isArray(report.presentedForm) && report.presentedForm.some((form) => form?.data && /text\//i.test(form.contentType || ''))) return true;
  return false;
}

function isBloodWorkName(name) {
  const text = String(name || '');
  if (!text || NON_BLOOD_PATTERN.test(text)) return false;
  return BLOOD_WORK_PATTERN.test(text);
}

function interpretBloodWorkStatus(observation, readingValue, unitText, nameText) {
  if (observationHigh(observation)) return 'High';
  if (observationLow(observation)) return 'Low';
  const ref = observation.referenceRange?.[0];
  const numeric = Number(readingValue);
  if (Number.isFinite(numeric) && ref) {
    if (Number.isFinite(Number(ref.high?.value)) && numeric > Number(ref.high.value)) return 'High';
    if (Number.isFinite(Number(ref.low?.value)) && numeric < Number(ref.low.value)) return 'Low';
    if (ref.low?.value !== undefined || ref.high?.value !== undefined) return 'Normal';
  }
  const interp = displayCoding(observation.interpretation?.[0]);
  const finding = `${interp} ${readingValue}`;
  if (isPositiveResult(finding)) return 'Positive';
  if (observationAbnormal(observation)) return 'Abnormal';
  if (isNegativeResult(finding)) return 'Negative';
  if (observationNormal(observation)) return 'Normal';
  if (['registered', 'preliminary'].includes(observation.status)) return 'Pending';
  if (!Number.isFinite(numeric)) return '';

  // Standard typical reference checks when the sandbox omits reference ranges
  const n = String(nameText || '').toLocaleLowerCase();
  const u = String(unitText || '').toLocaleLowerCase();
  const check = (low, high) => (numeric < low ? 'Low' : numeric > high ? 'High' : 'Normal');
  if (/\btriglyceride/.test(n) && /mg\/dl/.test(u)) return check(0, 149.99);
  if (/\bhdl\b|high density lipoprotein/.test(n) && /mg\/dl/.test(u)) return numeric < 40 ? 'Low' : 'Normal';
  if (/\bldl\b|low density lipoprotein/.test(n) && /mg\/dl/.test(u)) return check(0, 129.99);
  if (/cholesterol/.test(n) && /mg\/dl/.test(u)) return check(0, 199.99);
  if (/\bglucose\b/.test(n) && /mg\/dl/.test(u)) return check(70, 99.99);
  if (/\bpotassium\b/.test(n) && /mmol|meq/.test(u)) return check(3.5, 5.1);
  if (/\bhemoglobin\b/.test(n) && !/a1c/.test(n) && /g\/dl/.test(u)) return check(12.0, 17.5);
  if (/\bhematocrit\b/.test(n) && /%/.test(u)) return check(36, 52);
  if (/\bleukocytes\b|\bwbc\b/.test(n)) return check(4.0, 11.0);
  if (/\berythrocytes\b|\brbc\b/.test(n) && !/width/.test(n)) return check(4.0, 5.9);
  if (/\bplatelets\b/.test(n) && !/volume|width/.test(n)) return check(150, 450);
  if (/\bmcv\b/.test(n)) return check(80, 100);
  if (/\bmch\b/.test(n) && !/mchc/.test(n)) return check(27, 33);
  if (/\bmchc\b/.test(n)) return check(32, 36);
  if (/\binr\b/.test(n)) return check(0.8, 1.2);
  if (/\bprotein\b/.test(n) && /g\/dl/.test(u)) return check(6.0, 8.3);
  return 'Normal';
}

function mapLabResults(labObservations, reports) {
  const results = [];
  const seenKeys = new Set();
  const pushResult = (key, item) => {
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    results.push(item);
  };
  for (const observation of labObservations) {
    const name = displayCoding(observation.code, '');
    if (!isBloodWorkName(name)) continue;
    const reading = valueFromObservation(observation);
    const formattedVal = reading.value ? formatVitalNumber(reading.value) : '';
    const interpretation = displayCoding(observation.interpretation?.[0]);
    const status = interpretBloodWorkStatus(observation, reading.value, reading.unit, name);
    const rawDate = observation.effectiveDateTime || observation.issued || observation.meta?.lastUpdated || '';
    const date = resourceDate(rawDate);
    const detail = formattedVal
      ? `${formattedVal}${reading.unit ? ` ${reading.unit}` : ''}${interpretation ? ` · ${interpretation}` : ''}`
      : 'No result value was returned by the connected EHR.';
    const key = observation.id ? `Observation|${observation.id}` : `Observation|${name.toLocaleLowerCase()}|${rawDate}|${detail}`;
    pushResult(key, { name, detail, status, date, timestamp: Date.parse(rawDate) || 0 });
  }
  // Only include blood-work DiagnosticReports if they carry a specific conclusion or no individual blood Observations exist
  for (const report of reports) {
    if (isClinicalNoteReport(report)) continue;
    const name = displayCoding(report.code, '');
    if (!isBloodWorkName(name)) continue;
    const conclusion = report.conclusion || report.conclusionCode?.map((item) => displayCoding(item)).filter(Boolean).join(', ');
    if (!conclusion && results.length > 0) continue;
    const status = isPositiveResult(conclusion)
      ? 'Positive'
      : observationAbnormal(report)
        ? 'Abnormal'
        : isNegativeResult(conclusion)
          ? 'Negative'
          : (report.status === 'preliminary' || report.status === 'registered')
            ? 'Pending'
            : 'Normal';
    const rawDate = report.effectiveDateTime || report.issued || report.meta?.lastUpdated || '';
    const date = resourceDate(rawDate);
    const detail = conclusion || 'Blood panel completed';
    const key = report.id ? `DiagnosticReport|${report.id}` : `DiagnosticReport|${name.toLocaleLowerCase()}|${rawDate}|${detail}`;
    pushResult(key, { name, detail, status, date, timestamp: Date.parse(rawDate) || 0 });
  }
  return results.sort((a, b) => b.timestamp - a.timestamp);
}

function splitLatestAndHistoricalLabs(allLabs) {
  const byTest = new Map();
  for (const item of allLabs) {
    const testKey = item.name.toLocaleLowerCase().trim();
    if (!byTest.has(testKey)) byTest.set(testKey, []);
    byTest.get(testKey).push(item);
  }
  const current = [];
  const history = [];
  for (const list of byTest.values()) {
    list.sort((a, b) => b.timestamp - a.timestamp);
    current.push(list[0]);
    history.push(...list.slice(1));
  }
  current.sort((a, b) => b.timestamp - a.timestamp);
  history.sort((a, b) => b.timestamp - a.timestamp);
  return { current, history };
}
function decodeBase64Utf8(base64Value) {
  try {
    const clean = String(base64Value || '').replace(/\s+/g, '');
    if (!clean) return '';
    const binary = atob(clean);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes).trim();
  } catch {
    return '';
  }
}

function mapPreviousVisits(reports, encounters) {
  const encounterById = new Map();
  for (const enc of encounters) {
    if (enc?.id) encounterById.set(`Encounter/${enc.id}`, enc);
  }
  const noteItems = [];
  const coveredEncounters = new Set();

  for (const report of reports) {
    if (!isClinicalNoteReport(report)) continue;
    const encRef = report.encounter?.reference || '';
    const linkedEnc = encRef ? encounterById.get(encRef) : null;
    if (encRef) coveredEncounters.add(encRef);
    const rawDate = report.effectiveDateTime || report.issued || linkedEnc?.period?.start || report.meta?.lastUpdated || '';
    const form = (report.presentedForm || []).find((item) => item?.data);
    const noteText = form ? decodeBase64Utf8(form.data) : (report.conclusion || '');
    const encReason = displayCoding(linkedEnc?.reasonCode?.[0]) || displayCoding(linkedEnc?.type?.[0]) || '';
    const baseTitle = cleanClinicalLabel(displayCoding(report.code, 'History and physical note'));
    const cleanReason = cleanClinicalLabel(encReason);
    const title = cleanReason && !baseTitle.toLocaleLowerCase().includes(cleanReason.toLocaleLowerCase())
      ? `${baseTitle} · ${cleanReason}`
      : baseTitle;
    const rawClinician = (report.performer || []).map(readableReferenceDisplay).find(Boolean)
      || (linkedEnc?.participant || []).map((p) => readableReferenceDisplay(p.individual)).find(Boolean)
      || '';
    const clinician = cleanPersonName(rawClinician);
    const organization = readableReferenceDisplay(linkedEnc?.serviceProvider);
    noteItems.push({
      title,
      date: resourceDate(rawDate),
      timestamp: Date.parse(rawDate) || 0,
      clinician,
      organization,
      noteText
    });
  }

  noteItems.sort((a, b) => b.timestamp - a.timestamp);
  if (noteItems.length > 0) return noteItems;

  // Fallback when no narrative H&P notes are attached: list previous encounters after the most recent encounter
  const dateOf = (enc) => enc.period?.start || enc.period?.end || enc.meta?.lastUpdated || '';
  const sortedEncounters = [...encounters].sort((a, b) => (Date.parse(dateOf(b)) || 0) - (Date.parse(dateOf(a)) || 0));
  return sortedEncounters.slice(1).map((enc) => {
    const rawDate = dateOf(enc);
    const reason = displayCoding(enc.reasonCode?.[0]) || displayCoding(enc.type?.[0]) || enc.class?.display || 'Previous clinic visit';
    const title = cleanClinicalLabel(reason) || 'Previous clinic visit';
    const rawClinician = (enc.participant || []).map((p) => readableReferenceDisplay(p.individual)).find(Boolean) || '';
    const clinician = cleanPersonName(rawClinician);
    const organization = readableReferenceDisplay(enc.serviceProvider);
    return {
      title,
      date: resourceDate(rawDate),
      timestamp: Date.parse(rawDate) || 0,
      clinician,
      organization,
      noteText: ''
    };
  });
}

function isValidCondition(resource) {
  const verificationCodes = (resource.verificationStatus?.coding || []).map((coding) => String(coding.code || '').toLocaleLowerCase());
  return !verificationCodes.some((code) => ['entered-in-error', 'refuted'].includes(code));
}

function mapCondition(resource) {
  const state = resource.clinicalStatus?.coding?.[0]?.code || '';
  const status = ['resolved','inactive','remission'].includes(state)
    ? 'Resolved'
    : ['active','recurrence','relapse'].includes(state)
      ? 'Active'
      : 'Status not provided';
  const date = resource.onsetDateTime
    ? `Started ${resourceDate(resource.onsetDateTime)}`
    : resource.onsetPeriod?.start
      ? `Started ${resourceDate(resource.onsetPeriod.start)}`
      : resource.recordedDate
        ? `Recorded ${resourceDate(resource.recordedDate)}`
        : 'Date not provided by EHR';
  const name = cleanClinicalLabel(displayCoding(resource.code, 'Condition recorded')) || 'Condition recorded';
  return [name, date, status];
}

function isCurrentVisitDiagnosis(resource, latestEncounter) {
  const encId = latestEncounter?.resource?.id;
  if (encId) {
    return resource.encounter?.reference === `Encounter/${encId}`;
  }
  const categories = (resource.category || []).flatMap((cat) => (cat.coding || []).map((c) => String(c.code || '').toLocaleLowerCase()));
  return categories.includes('encounter-diagnosis');
}

function splitDiagnosesAndProblemList(conditionResources, latestEncounter, clinicNote) {
  const diagnoses = [];
  const problemList = [];
  const seenDiagnosisNames = new Set();

  // If no Encounter resources exist, restrict encounter-diagnosis fallback to the single most recent date
  let latestConditionDay = '';
  if (!latestEncounter?.resource?.id) {
    for (const resource of conditionResources) {
      if (!isCurrentVisitDiagnosis(resource, null)) continue;
      const raw = (resource.onsetDateTime || resource.recordedDate || '').slice(0, 10);
      if (raw > latestConditionDay) latestConditionDay = raw;
    }
  }

  const problemByName = new Map();

  for (const resource of conditionResources) {
    const [name, date, status] = mapCondition(resource);
    const rawIso = resource.onsetDateTime || resource.onsetPeriod?.start || resource.recordedDate || '';
    const rawDay = rawIso.slice(0, 10);
    const ts = Date.parse(rawIso) || 0;
    const matchesCurrentVisit = isCurrentVisitDiagnosis(resource, latestEncounter)
      && status !== 'Resolved'
      && (Boolean(latestEncounter?.resource?.id) || !latestConditionDay || rawDay === latestConditionDay);

    if (matchesCurrentVisit) {
      const key = name.toLocaleLowerCase();
      if (!seenDiagnosisNames.has(key)) {
        seenDiagnosisNames.add(key);
        diagnoses.push({
          name,
          date,
          status: status === 'Active' ? 'Active' : 'Visit Diagnosis',
          isVisit: true,
          synthetic: false
        });
      }
    } else {
      const key = name.toLocaleLowerCase();
      const mappedStatus = status === 'Active' ? 'Active' : 'Resolved';
      const existing = problemByName.get(key);
      if (!existing) {
        problemByName.set(key, { name, date, status: mappedStatus, ts });
      } else {
        const nextStatus = (existing.status === 'Active' || mappedStatus === 'Active') ? 'Active' : 'Resolved';
        const newerDate = ts >= existing.ts ? date : existing.date;
        problemByName.set(key, { name: existing.name, date: newerDate, status: nextStatus, ts: Math.max(ts, existing.ts) });
      }
    }
  }

  for (const item of problemByName.values()) {
    problemList.push([item.name, item.date, item.status, item.ts]);
  }

  // Fallback to matching supplemental visit diagnosis only when the current visit has no live EHR diagnosis
  if (!diagnoses.length && clinicNote?.diagnoses?.length) {
    for (const item of clinicNote.diagnoses) {
      const key = String(item.name || '').toLocaleLowerCase();
      if (key && !seenDiagnosisNames.has(key)) {
        seenDiagnosisNames.add(key);
        diagnoses.push({ ...item, status: item.status || 'Active', isVisit: true, synthetic: true });
      }
    }
  }

  // Sort Problem List with Active ongoing problems first, then newest Resolved conditions
  problemList.sort((a, b) => (Number(b[2] === 'Active') - Number(a[2] === 'Active')) || ((b[3] || 0) - (a[3] || 0)));

  return { diagnoses, resolvedConditions: problemList.map(([n, d, s]) => [n, d, s]) };
}

function mapAllergy(resource) {
  const name = cleanClinicalLabel(displayCoding(resource.code, 'Allergy or intolerance recorded')) || 'Allergy or intolerance recorded';
  const reactions = (resource.reaction || []).map((reaction) => {
    const manifestation = reaction.manifestation?.map((item) => cleanClinicalLabel(displayCoding(item))).filter(Boolean).join(', ');
    return [manifestation, reaction.severity].filter(Boolean).join(' · ');
  }).filter(Boolean);
  const verification = resource.verificationStatus?.coding?.[0]?.code;
  const clinical = resource.clinicalStatus?.coding?.[0]?.code;
  const status = verification === 'refuted' ? 'Refuted' : clinical ? clinical[0].toUpperCase() + clinical.slice(1) : verification === 'unconfirmed' ? 'Unconfirmed' : 'Status not provided';
  return [name, reactions.join('; ') || 'Reaction details not provided by the connected EHR.', status];
}

function mapMedication(resource) {
  let medication = displayCoding(resource.medicationCodeableConcept);
  if (!medication && resource.medicationReference) {
    const ref = resource.medicationReference.reference || '';
    if (ref.startsWith('#') && Array.isArray(resource.contained)) {
      const contained = resource.contained.find((item) => `#${item.id}` === ref);
      medication = displayCoding(contained?.code);
    }
    if (!medication) medication = referenceDisplay(resource.medicationReference);
  }
  medication = medication || 'Medication recorded';
  const dosage = resource.dosageInstruction?.[0];
  const quantity = dosage?.doseAndRate?.[0]?.doseQuantity;
  const dose = quantity?.value !== undefined ? `${quantity.value} ${quantity.unit || quantity.code || ''}`.trim() : 'Dose not provided by EHR';
  const frequency = dosage?.text || [dosage?.timing?.code?.text, dosage?.route?.text].filter(Boolean).join(' · ') || 'Instructions not provided by EHR';
  const instruction = dosage?.patientInstruction || dosage?.additionalInstruction?.map((item) => displayCoding(item)).filter(Boolean).join('; ') || dosage?.text || 'Follow the instructions from your care team.';
  const prescriber = cleanPersonName(referenceDisplay(resource.requester)) || 'Prescriber not provided by EHR';
  return [medication, dose, frequency, instruction, prescriber];
}

function mapImmunization(resource) {
  const status = resource.status === 'completed' ? 'Recorded' : resource.status === 'not-done' ? 'Not administered' : resource.status ? resource.status[0].toUpperCase() + resource.status.slice(1) : 'Status not provided';
  const occurred = resource.occurrenceDateTime
    ? resourceDate(resource.occurrenceDateTime)
    : resource.occurrenceString || 'Date not provided by EHR';
  return [displayCoding(resource.vaccineCode, 'Vaccine recorded'), occurred, status];
}

function mapAppointment(resource) {
  const participants = resource.participant || [];
  const clinician = participants.find((participant) => !/patient/i.test(participant.actor?.reference || '') && !/location/i.test(participant.actor?.reference || '') && participant.actor?.display);
  const location = participants.find((participant) => /location/i.test(participant.actor?.reference || '') && participant.actor?.display);
  const start = resource.start || resource.created;
  const date = start ? new Date(start) : null;
  const validDate = date && !Number.isNaN(date.getTime());
  const reason = cleanClinicalLabel(resource.description || resource.reasonCode?.map((item) => displayCoding(item)).filter(Boolean).join(', ') || 'Appointment') || 'Appointment';
  return {
    date: validDate ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date not provided',
    time: validDate ? date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : 'Time not provided',
    month: validDate ? date.toLocaleString('en-US', { month: 'short' }).toUpperCase() : 'DATE',
    day: validDate ? String(date.getDate()) : '—',
    timestamp: validDate ? date.getTime() : 0,
    provider: cleanPersonName(referenceDisplay(clinician?.actor)) || 'Provider not provided by EHR',
    clinic: referenceDisplay(location?.actor) || 'Location not provided by EHR',
    reason,
    upcoming: validDate && date.getTime() >= Date.now() && !['cancelled','noshow','entered-in-error'].includes(resource.status)
  };
}

function mapLatestEncounter(encounters) {
  if (!encounters.length) return null;
  const dateOf = (encounter) => encounter.period?.start || encounter.period?.end || encounter.meta?.lastUpdated || '';
  const sorted = [...encounters].sort((a, b) => (Date.parse(dateOf(b)) || 0) - (Date.parse(dateOf(a)) || 0));
  const latest = sorted[0];
  const rawLabel = displayCoding(latest.type?.[0]) || displayCoding(latest.reasonCode?.[0]) || latest.class?.display || 'Connected EHR encounter';
  const label = cleanClinicalLabel(rawLabel) || 'Connected EHR encounter';
  const rawDate = dateOf(latest);
  return {
    resource: latest,
    label,
    date: rawDate ? resourceDate(rawDate) : '',
    organization: referenceDisplay(latest.serviceProvider)
  };
}

const readableReferenceDisplay = (reference) => String(reference?.display || '').trim();

function mapCareTeam(careTeams, patient, latestEncounter) {
  const members = [];
  const seen = new Set();
  let organization = '';
  const addMember = (name, role = '', org = '') => {
    const cleanName = cleanPersonName(name);
    if (!cleanName) return;
    const cleanRole = cleanClinicalLabel(role);
    const key = `${cleanName.toLocaleLowerCase()}|${cleanRole.toLocaleLowerCase()}|${String(org || '').toLocaleLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    members.push({ name: cleanName, role: cleanRole, organization: String(org || '').trim() });
  };
  const patientRef = patient?.id ? `Patient/${patient.id}` : '';
  const validTeams = careTeams
    .filter((team) => String(team?.status || '').toLocaleLowerCase() !== 'entered-in-error')
    .sort((a, b) => Number(b.status === 'active') - Number(a.status === 'active'));
  for (const team of validTeams) {
    const teamOrg = team.managingOrganization?.map(readableReferenceDisplay).find(Boolean) || '';
    if (!organization && teamOrg) organization = teamOrg;
    for (const participant of (team.participant || [])) {
      const ref = participant.member?.reference || '';
      if ((patientRef && ref === patientRef) || /^Patient\//i.test(ref)) continue;
      const name = readableReferenceDisplay(participant.member);
      const role = (participant.role || []).map((item) => displayCoding(item)).filter(Boolean).join(', ');
      const org = readableReferenceDisplay(participant.onBehalfOf) || teamOrg;
      if (name) addMember(name, role, org);
    }
  }
  if (!members.length) {
    const patientOrg = readableReferenceDisplay(patient?.managingOrganization);
    if (!organization && patientOrg) organization = patientOrg;
    for (const gp of (patient?.generalPractitioner || [])) {
      addMember(readableReferenceDisplay(gp), 'Primary care provider', patientOrg);
    }
  }
  if (!members.length && latestEncounter?.resource) {
    const encOrg = readableReferenceDisplay(latestEncounter.resource.serviceProvider);
    if (!organization && encOrg) organization = encOrg;
    for (const participant of (latestEncounter.resource.participant || [])) {
      const ref = participant.individual?.reference || '';
      if ((patientRef && ref === patientRef) || /^Patient\//i.test(ref)) continue;
      const name = readableReferenceDisplay(participant.individual);
      const role = (participant.type || []).map((item) => displayCoding(item)).filter(Boolean).join(', ');
      if (name) addMember(name, role, encOrg);
    }
  }
  if (!members.length) {
    for (const team of validTeams) {
      const teamOrg = team.managingOrganization?.map(readableReferenceDisplay).find(Boolean) || '';
      if (team.name) addMember(team.name, 'Care team', teamOrg);
    }
  }
  if (!organization) {
    organization = readableReferenceDisplay(patient?.managingOrganization)
      || readableReferenceDisplay(latestEncounter?.resource?.serviceProvider)
      || '';
  }
  return { members, organization, source: members.length || organization ? 'fhir' : 'none' };
}

async function fetchSmartPatient(client) {
  const patientId = client.patient?.id;
  if (!patientId) throw new Error('The connected SMART launch did not include a patient context. Start again from the SMART Health IT Launcher.');
  const safeId = encodeURIComponent(patientId);
  const grantedScopes = parseGrantedScopes(client);
  const requests = [
    { endpoint: `Patient/${safeId}`, key: 'patient', resourceType: 'Patient', required: true, paged: false },
    { endpoint: `AllergyIntolerance?patient=${safeId}&_count=100`, key: 'allergies', resourceType: 'AllergyIntolerance', paged: true },
    { endpoint: `Observation?patient=${safeId}&category=vital-signs&_sort=-date&_count=100`, key: 'vitals', resourceType: 'Observation', category: 'vital-signs', paged: true },
    { endpoint: `Observation?patient=${safeId}&category=laboratory&_sort=-date&_count=100`, key: 'labs', resourceType: 'Observation', category: 'laboratory', paged: true },
    { endpoint: `DiagnosticReport?patient=${safeId}&_sort=-date&_count=100`, key: 'reports', resourceType: 'DiagnosticReport', paged: true },
    { endpoint: `Condition?patient=${safeId}&_count=100`, key: 'conditions', resourceType: 'Condition', paged: true },
    { endpoint: `MedicationRequest?patient=${safeId}&status=active&_count=100`, key: 'medications', resourceType: 'MedicationRequest', paged: true },
    { endpoint: `Immunization?patient=${safeId}&_count=100`, key: 'immunizations', resourceType: 'Immunization', paged: true },
    { endpoint: `Appointment?actor=Patient%2F${safeId}&_sort=date&_count=100`, key: 'appointments', resourceType: 'Appointment', paged: true },
    { endpoint: `CareTeam?patient=${safeId}&_count=50`, key: 'careTeams', resourceType: 'CareTeam', paged: true },
    { endpoint: `Encounter?patient=${safeId}&_sort=-date&_count=20`, key: 'encounters', resourceType: 'Encounter', paged: false }
  ];
  const skippedSections = {};
  const values = await Promise.all(requests.map(async (item) => {
    if (!item.required && !scopeAllows(grantedScopes, item.resourceType, item.category || '', false)) {
      skippedSections[item.key] = true;
      fetchedEndpoints.push({ endpoint: item.endpoint, status: 'skipped', detail: `Scope ${item.resourceType}.read not granted` });
      return [item.key, { skipped: true }];
    }
    try {
      const response = item.paged
        ? await client.request(item.endpoint, { pageLimit: 3, flat: true })
        : await client.request(item.endpoint);
      fetchedEndpoints.push({ endpoint: item.endpoint, status: 'ok' });
      return [item.key, response];
    } catch (error) {
      fetchedEndpoints.push({ endpoint: item.endpoint, status: 'error', detail: error.message || 'FHIR request failed' });
      return [item.key, { error: error.message || 'FHIR request failed' }];
    }
  }));
  const data = Object.fromEntries(values);
  const patient = data.patient?.resourceType === 'Patient' ? data.patient : null;
  if (!patient) throw new Error('The connected EHR did not return a patient record. Confirm Patient.read permission and launch again.');
  const vitalsResources = resourceEntries(data.vitals);
  const labResources = resourceEntries(data.labs);
  const reportResources = resourceEntries(data.reports);
  const conditionResources = resourceEntries(data.conditions).filter(isValidCondition);
  const allergyResources = resourceEntries(data.allergies);
  const medicationResources = resourceEntries(data.medications);
  const immunizationResources = resourceEntries(data.immunizations);
  const appointmentResources = resourceEntries(data.appointments);
  const careTeamResources = resourceEntries(data.careTeams);
  const encounterResources = resourceEntries(data.encounters);
  const serverUrl = client?.state?.serverUrl || client?.state?.serverUrlBase || MyVisitSmartConfig.iss;

  liveIpsBundle = assembleIpsBundle(patient, [
    ...allergyResources,
    ...conditionResources,
    ...medicationResources,
    ...immunizationResources,
    ...vitalsResources,
    ...labResources,
    ...reportResources
  ], serverUrl);

  const identity = extractPatientIdentity(patient);
  const clinicNote = identity.candidateStrings.map(normalizePatientName).map((name) => clinicNotesByName.get(name)).find(Boolean) || null;
  const age = calculatedAge(patient.birthDate);
  const vitalDates = vitalsResources
    .map((item) => observationRecordedAt(item))
    .filter(Boolean)
    .sort((a, b) => (Date.parse(b) || 0) - (Date.parse(a) || 0));
  const appointments = appointmentResources.map(mapAppointment).sort((a, b) => {
    if (a.upcoming !== b.upcoming) return Number(b.upcoming) - Number(a.upcoming);
    return a.upcoming ? (a.timestamp - b.timestamp) : (b.timestamp - a.timestamp);
  });
  const mappedVitals = mapVitals(vitalsResources, age);
  const liveVitals = mappedVitals.current;
  const supplementalVitals = liveVitals.length === 0 && !!clinicNote;
  const demoVitals = supplementalVitals ? mapDemoVitals(clinicNote.vitals, clinicNote.vitalsDate) : [];
  const latestEncounter = mapLatestEncounter(encounterResources);
  const careTeam = mapCareTeam(careTeamResources, patient, latestEncounter);
  const { diagnoses, resolvedConditions } = splitDiagnosesAndProblemList(conditionResources, latestEncounter, clinicNote);

  const allBloodLabs = mapLabResults(labResources, reportResources);
  const splitLabs = splitLatestAndHistoricalLabs(allBloodLabs);

  return {
    id: patient.id || patientId,
    name: identity.fullName,
    firstName: identity.firstName,
    initials: identity.initials,
    gender: patient.gender ? patient.gender[0].toUpperCase() + patient.gender.slice(1) : '',
    age,
    source: 'smart',
    skippedSections,
    encounter: latestEncounter?.label || clinicNote?.encounter || 'Connected EHR patient record',
    careSummary: clinicNote?.careSummary || 'Review recommendations with your care team',
    visitDate: latestEncounter?.date || clinicNote?.visitDate || 'Date not provided by EHR',
    vitalsDate: liveVitals.length ? resourceDate(vitalDates[0]) : (clinicNote?.vitalsDate || resourceDate(vitalDates[0])),
    supplementalNote: clinicNote,
    vitalsSource: supplementalVitals ? 'synthetic' : 'fhir',
    assessment: clinicNote?.assessment || '',
    hpi: clinicNote?.hpi || [],
    plan: clinicNote?.plan || [],
    followup: clinicNote?.followup || 'The connected EHR did not return follow-up instructions. Contact your care team for next steps.',
    vitals: liveVitals.length ? liveVitals : demoVitals,
    vitalHistory: liveVitals.length ? mappedVitals.history : [],
    ros: clinicNote?.ros || [],
    exam: clinicNote?.exam || [],
    diagnoses,
    conditions: resolvedConditions,
    medications: medicationResources.map(mapMedication),
    vaccines: immunizationResources.map(mapImmunization),
    allergies: allergyResources.map(mapAllergy),
    appointments,
    tests: splitLabs.current,
    labHistory: splitLabs.history,
    previousVisits: mapPreviousVisits(reportResources, encounterResources),
    careTeam
  };
}

function ipsSection(title, code, display, refs) {
  const section = {
    title,
    code: { coding: [{ system: 'http://loinc.org', code, display }] },
    text: {
      status: 'generated',
      div: `<div xmlns="http://www.w3.org/1999/xhtml"><p>${refs.length ? `${refs.length} ${escapeHTML(title.toLocaleLowerCase())} entry item(s) included.` : `No ${escapeHTML(title.toLocaleLowerCase())} records were returned by the connected EHR.`}</p></div>`
    }
  };
  if (refs.length) {
    section.entry = refs.map((reference) => ({ reference }));
  } else {
    section.emptyReason = {
      coding: [{ system: 'http://terminology.hl7.org/CodeSystem/list-empty-reason', code: 'unavailable', display: 'Unavailable' }],
      text: 'No records returned by the connected EHR.'
    };
  }
  return section;
}

function assembleIpsBundle(patient, resources, serverUrl = '') {
  const baseUrl = /^https?:\/\//i.test(String(serverUrl || '')) ? String(serverUrl).replace(/\/+$/, '') : '';
  const uniqueEntries = [];
  const seenResources = new Set();
  const refMap = new Map();
  for (const resource of [patient, ...resources]) {
    if (!resource?.resourceType || !resource.id) continue;
    const relative = `${resource.resourceType}/${resource.id}`;
    if (seenResources.has(relative)) continue;
    seenResources.add(relative);
    const fullUrl = baseUrl ? `${baseUrl}/${relative}` : `urn:uuid:${safeUuid()}`;
    const reference = baseUrl ? relative : fullUrl;
    refMap.set(relative, reference);
    uniqueEntries.push({ fullUrl, reference, resource });
  }
  const refsFor = (predicate) => uniqueEntries.filter((item) => predicate(item.resource)).map((item) => item.reference);
  const patientRef = refMap.get(`Patient/${patient.id}`) || `Patient/${patient.id}`;
  const isVital = (r) => r.resourceType === 'Observation' && r.category?.some((c) => c.coding?.some((coding) => coding.code === 'vital-signs'));
  const composition = {
    resourceType: 'Composition',
    id: `myvisit-ips-${patient.id || 'patient'}`,
    status: 'final',
    type: { coding: [{ system: 'http://loinc.org', code: '60591-5', display: 'Patient summary Document' }], text: 'International Patient Summary' },
    subject: { reference: patientRef },
    date: new Date().toISOString(),
    author: [{ display: 'MyVisit patient summary' }],
    title: 'International Patient Summary',
    confidentiality: 'N',
    section: [
      ipsSection('Allergies and Intolerances', '48765-2', 'Allergies and adverse reactions Document', refsFor((r) => r.resourceType === 'AllergyIntolerance')),
      ipsSection('Problems', '11450-4', 'Problem list', refsFor((r) => r.resourceType === 'Condition')),
      ipsSection('Medication Summary', '10160-0', 'History of Medication use', refsFor((r) => r.resourceType === 'MedicationRequest')),
      ipsSection('Immunizations', '11369-6', 'History of Immunization', refsFor((r) => r.resourceType === 'Immunization')),
      ipsSection('Results', '30954-2', 'Relevant diagnostic tests and/or laboratory data', refsFor((r) => (r.resourceType === 'Observation' && !isVital(r)) || r.resourceType === 'DiagnosticReport')),
      ipsSection('Vital Signs', '8716-3', 'Vital signs', refsFor((r) => isVital(r)))
    ]
  };
  return {
    resourceType: 'Bundle',
    type: 'document',
    timestamp: new Date().toISOString(),
    identifier: { system: 'urn:ietf:rfc:3986', value: `urn:uuid:${safeUuid()}` },
    entry: [
      { fullUrl: `urn:uuid:${safeUuid()}`, resource: composition },
      ...uniqueEntries.map(({ fullUrl, resource }) => ({ fullUrl, resource }))
    ]
  };
}

window.MyVisitLiveData = {
  get mode() { return activeMode; },
  get ipsBundle() { return liveIpsBundle; },
  get patient() { return activePatientRecord; }
};

function updateConnectionInspector(client = null) {
  const smartMode = activeMode === 'smart';
  const serverUrl = smartMode ? (client?.state?.serverUrl || client?.state?.serverUrlBase || MyVisitSmartConfig.iss) : '';
  const fhirUser = smartMode ? (client?.user?.fhirUser || client?.getFhirUser?.() || 'Not provided by EHR') : 'Not connected';
  $('#connection-mode').textContent = smartMode ? 'SMART OAuth 2.0 · sandbox' : 'Not connected';
  $('#connection-user').textContent = fhirUser;
  $('#connection-server').textContent = serverUrl || 'Not connected';
  $('#connection-scopes').textContent = smartMode
    ? client?.state?.tokenResponse?.scope || `The server did not return granted scopes. Requested: ${MyVisitSmartConfig.scope}`
    : 'Not connected';
  $('#connection-endpoints').innerHTML = fetchedEndpoints.length
    ? fetchedEndpoints.map((entry) => {
        const endpoint = typeof entry === 'string' ? entry : entry.endpoint;
        const status = typeof entry === 'string' ? 'ok' : entry.status;
        const detail = typeof entry === 'string' ? '' : (entry.detail || '');
        let fullHref = endpoint;
        if (serverUrl) {
          try { fullHref = new URL(endpoint, `${serverUrl.replace(/\/$/, '')}/`).href; } catch {}
        }
        const badgeText = status === 'ok' ? 'OK' : status === 'skipped' ? 'Skipped' : 'Error';
        const titleAttr = detail ? ` title="${escapeHTML(detail)}"` : '';
        return `<li><code>${escapeHTML(fullHref)}</code><span class="endpoint-status ${escapeHTML(status)}"${titleAttr}>${escapeHTML(badgeText)}</span></li>`;
      }).join('')
    : '';
  $('#connection-empty').hidden = fetchedEndpoints.length > 0;
}

async function completeSmartLaunch() {
  const wasResumingSession = !new URLSearchParams(window.location.search).has('code') && sessionStorage.getItem(MODE_KEY) === 'smart';
  showLoading('Finishing your secure SMART on FHIR connection and loading your chart…');
  try {
    activeSmartClient = await MyVisitSmart.ready();
    MyVisitSmart.stripOAuthParams();
    activeMode = 'smart';
    fetchedEndpoints = [];
    sessionStorage.setItem(MODE_KEY, 'smart');
    const patient = await fetchSmartPatient(activeSmartClient);
    showPortal(patient);
    updateConnectionInspector(activeSmartClient);
  } catch (error) {
    MyVisitSmart.clearSession();
    MyVisitSmart.stripOAuthParams();
    liveIpsBundle = null;
    activeSmartClient = null;
    activePatientRecord = null;
    activeMode = null;
    fetchedEndpoints = [];
    updateConnectionInspector();
    const rawMsg = String(error?.message || '');
    const friendlyMessage = (wasResumingSession || /\b(401|unauthorized|expired|invalid_grant|no state|token)\b/i.test(rawMsg))
      ? 'Your SMART session expired or ended. Please sign in again to view your health record.'
      : (rawMsg || 'MyVisit could not load the connected sandbox record. Check permissions and try again.');
    showLogin(friendlyMessage);
  }
}

initializeAccessibility();
$('#sign-out').addEventListener('click', () => {
  stopReading(false);
  MyVisitSmart.clearSession();
  MyVisitSmart.stripOAuthParams();
  activeSmartClient = null;
  activePatientRecord = null;
  activeMode = null;
  liveIpsBundle = null;
  fetchedEndpoints = [];
  if ($('#topbar-create-health-link')) $('#topbar-create-health-link').hidden = true;
  window.MyVisitSharing?.resetDialog?.();
  if ($('#connection-inspector')?.open) $('#connection-inspector').close();
  if ($('#health-link-dialog')?.open) $('#health-link-dialog').close();
  updateConnectionInspector();
  showLogin();
});
$('#connection-inspector-open').addEventListener('click', () => {
  updateConnectionInspector(activeSmartClient);
  $('#connection-inspector').showModal();
});
$('#connection-inspector-close').addEventListener('click', () => $('#connection-inspector').close());
$('#sidebar-toggle').addEventListener('click', () => {
  const collapsed = $('#app-shell').classList.toggle('sidebar-collapsed');
  const label = collapsed ? 'Expand MyVisit sidebar' : 'Collapse MyVisit sidebar';
  $('#sidebar-toggle').setAttribute('aria-expanded', String(!collapsed));
  $('#sidebar-toggle').setAttribute('aria-label', label);
  $('#sidebar-toggle').title = label;
});
$('#portal-search').addEventListener('input', (event) => applySearch(event.target.value));
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === 'k' && !$('#app-shell').classList.contains('screen-hidden')) {
    event.preventDefault();
    $('#portal-search').focus();
  }
});

const oauthParams = new URLSearchParams(window.location.search);
const completingOAuth = oauthParams.has('code') || sessionStorage.getItem(MODE_KEY) === 'smart';
if (oauthParams.has('error')) {
  const errorMessage = oauthParams.get('error_description') || 'SMART authorization was not completed. Please try again.';
  MyVisitSmart.clearSession();
  MyVisitSmart.stripOAuthParams();
  activeMode = null;
  updateConnectionInspector();
  showLogin(errorMessage);
} else if (completingOAuth) {
  completeSmartLaunch();
} else {
  updateConnectionInspector();
  showLogin();
}
