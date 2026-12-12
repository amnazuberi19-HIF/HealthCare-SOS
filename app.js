/* Local demo authentication and entirely fictional clinical examples. */
const ATTENDING = 'Dr. Mike Hounshell';
const CLINIC = 'Family Medicine Clinic';
const patients = [
  {
    id:'layla.mehmood', name:'Layla Mehmood', gender:'Female', age:34, encounter:'Acute viral illness · Influenza (flu)', careSummary:'Complete the antiviral course', visitDate:'December 11, 2026', vitalsDate:'Dec 11, 2026',
    hpi:[
      'Layla presents with two days of fever, chills, fatigue, headache, sore throat, dry cough, and generalized muscle aches. Symptoms began fairly suddenly and have made it harder to complete her usual activities. She has been resting at home and drinking fluids; acetaminophen has helped the fever temporarily.',
      'She denies shortness of breath, chest pain, confusion, persistent vomiting, or inability to keep fluids down. She has had no known recent travel and reports a household contact with similar symptoms. A rapid influenza test at this visit is positive for influenza A; the presentation is consistent with an acute uncomplicated viral illness.'
    ],
    plan:['Rest at home, drink fluids regularly, and use acetaminophen as prescribed for fever or aches. Start the prescribed antiviral today and finish the full course. Stay home while feverish and follow current public health guidance to reduce spread.','Seek urgent care for trouble breathing, chest pain, confusion, fainting, or difficulty keeping fluids down. Contact the clinic if symptoms are getting worse or are not beginning to improve within several days.'],
    followup:'Please check in with the clinic in 5–7 days if you are not improving; sooner if symptoms worsen.',
    vitals:[['Blood pressure','118/74','mmHg','In range'],['Heart rate','98','bpm','A little fast with fever'],['Temperature','38.2','°C','Fever'],['Breathing rate','18','breaths/min','In range'],['Oxygen level','97','%','In range'],['BMI','24.1','kg/m²','In range']],
    ros:[['General','Fever, chills, fatigue, and body aches.','Positive'],['ENT','Sore throat and nasal congestion.','Positive'],['Respiratory','Dry cough; no shortness of breath.','Positive'],['Cardiovascular','No chest pain or palpitations.','Negative'],['Gastrointestinal','No vomiting or diarrhea; drinking fluids.','Negative'],['Neurologic','Mild headache; no confusion or weakness.','Positive']],
    exam:[['General','Tired appearing but alert, conversant, and not in acute distress'],['ENT','Nasal congestion; throat mildly red without visible exudate'],['Heart','Mildly fast regular rhythm; no murmur heard'],['Lungs','Normal effort; clear breath sounds without wheeze'],['Neurologic','Alert and oriented; no focal weakness observed']],
    conditions:[['Acute influenza A','Started Dec 9, 2026','Active'],['Seasonal allergic rhinitis','Started Apr 12, 2019','Active'],['Acute pharyngitis','Started Dec 9, 2026','Active']],
    medications:[['Oseltamivir','75 mg','Twice daily for 5 days','Start today and complete the full course.','Dr. Mike Hounshell'],['Acetaminophen','500 mg','Every 6 hours as needed','For fever or aches; follow the label and clinician instructions.','Dr. Mike Hounshell']],
    vaccines:[['Influenza (2026–27)','Not yet administered','Due'],['COVID-19 vaccine','Sep 18, 2026','Up to date'],['Tdap','May 18, 2022','Up to date']],
    appointments:[{date:'Dec 18, 2026',time:'10:30 AM',provider:ATTENDING,clinic:CLINIC,reason:'Flu symptom follow-up',upcoming:true},{date:'Dec 11, 2026',time:'9:15 AM',provider:ATTENDING,clinic:CLINIC,reason:'Acute illness visit',upcoming:false},{date:'May 20, 2026',time:'1:30 PM',provider:ATTENDING,clinic:CLINIC,reason:'Seasonal allergy check-in',upcoming:false}],
    tests:[{name:'Rapid Influenza A/B molecular test',detail:'Influenza A detected; influenza B not detected.',status:'Positive',date:'Dec 11, 2026'},{name:'COVID-19 antigen test',detail:'SARS-CoV-2 not detected.',status:'Negative',date:'Dec 11, 2026'},{name:'Pulse oximetry',detail:'97% on room air.',status:'Normal',date:'Dec 11, 2026'}]
  },
  {
    id:'joshua.lambert',name:'Joshua Lambert',gender:'Male',age:33,encounter:'Routine physical exam',careSummary:'No new treatment needed',visitDate:'December 10, 2026',vitalsDate:'Dec 10, 2026',
    hpi:[
      'Joshua presents for his annual routine physical exam and preventive health review. He feels well and has no new symptoms or specific concerns today. He denies recent fever, unexplained weight change, chest discomfort, shortness of breath, or changes in his exercise tolerance.',
      'He reports regular walks and recreational cycling several times a week, a varied diet, and generally restful sleep. He does not take daily prescription medicine. He would like to review routine screening and vaccine timing; family and personal history were reviewed and updated during the visit.'
    ],
    plan:['Your examination and measurements are reassuring today. Continue regular movement, balanced meals, good sleep habits, and routine preventive care. Screening decisions can be revisited at your next annual visit or sooner if your health history changes.','No new medication is needed today. Keep a current list of your medicines and vaccines, and contact the clinic if a new health concern comes up.'],
    followup:'Schedule your next routine physical in 12 months; return sooner if you develop a new concern.',
    vitals:[['Blood pressure','120/76','mmHg','In range'],['Heart rate','68','bpm','In range'],['Temperature','36.7','°C','In range'],['Breathing rate','14','breaths/min','In range'],['Oxygen level','99','%','In range'],['BMI','24.6','kg/m²','In range']],
    ros:[['General','No fever, fatigue, or unexpected weight change.','Negative'],['Eyes and ENT','No vision change, ear pain, or sore throat.','Negative'],['Respiratory','No cough or shortness of breath.','Negative'],['Cardiovascular','No chest discomfort, palpitations, or swelling.','Negative'],['Gastrointestinal','No abdominal pain or bowel changes.','Negative'],['Musculoskeletal','No joint pain or weakness.','Negative'],['Neurologic','No headache, dizziness, or numbness.','Negative']],
    exam:[['General','Well appearing, alert, and in no distress'],['Eyes and ENT','Pupils equal; eyes clear; ears and throat without acute findings'],['Heart','Regular rate and rhythm; no murmur heard'],['Lungs','Clear breath sounds; normal effort'],['Abdomen','Soft and non-tender; no guarding'],['Musculoskeletal','Normal gait and comfortable range of motion'],['Neurologic','Alert and oriented; strength grossly symmetric']],
    conditions:[['Routine health maintenance','Started Dec 10, 2026','Active'],['Childhood otitis media','Started Jun 2, 2001','Resolved']],
    medications:[],
    vaccines:[['Influenza (2026–27)','Oct 3, 2026','Up to date'],['COVID-19 vaccine','Oct 3, 2026','Up to date'],['Tdap','Aug 14, 2020','Up to date']],
    appointments:[{date:'Dec 10, 2027',time:'8:30 AM',provider:ATTENDING,clinic:CLINIC,reason:'Annual physical exam',upcoming:true},{date:'Dec 10, 2026',time:'8:30 AM',provider:ATTENDING,clinic:CLINIC,reason:'Routine physical exam',upcoming:false},{date:'Dec 7, 2025',time:'9:00 AM',provider:ATTENDING,clinic:CLINIC,reason:'Annual preventive visit',upcoming:false}],
    tests:[{name:'Complete blood count (CBC)',detail:'Routine wellness lab ordered; awaiting specimen and result.',status:'Pending',date:'Dec 10, 2026'},{name:'Comprehensive metabolic panel (CMP)',detail:'Routine wellness lab ordered; awaiting specimen and result.',status:'Pending',date:'Dec 10, 2026'},{name:'Lipid panel',detail:'Routine cardiovascular screening ordered; awaiting result.',status:'Pending',date:'Dec 10, 2026'},{name:'Vision screening',detail:'20/20 in each eye; passed office screening.',status:'Normal',date:'Dec 10, 2026'},{name:'Hearing screening',detail:'Passed routine in-clinic screening.',status:'Normal',date:'Dec 10, 2026'}]
  },
  {
    id:'akash.sinha',name:'Akash Sinha',gender:'Male',age:6,encounter:'Well-child visit',careSummary:'Growth and routine care reviewed',visitDate:'December 9, 2026',vitalsDate:'Dec 9, 2026',
    hpi:[
      'Akash, age 6, is here with his parent for a routine well-child visit. His parent reports that he has been feeling well, with no recent fever, breathing concern, ongoing pain, or change in appetite. He is active, sleeps well most nights, and enjoys school and play with friends.',
      'His parent has no concerns about hearing, vision, speech, school progress, or development. Akash eats a variety of foods and has regular dental care. The family reviewed his growth, safety habits, and immunization record together; there are no current daily medicines or known medication allergies reported for this fictional example.'
    ],
    plan:['Akash is growing and developing as expected for this visit. Encourage daily active play, varied meals, a consistent bedtime, and twice-daily tooth brushing. Continue regular dental visits and use age-appropriate helmets, seat belts, and water-safety supervision.','The seasonal influenza vaccine is due and can be arranged with the clinic. No daily medicine is needed. Keep bringing any school, sleep, hearing, vision, or development questions to routine visits.'],
    followup:'Schedule the next well-child visit in 12 months, or contact the clinic sooner with a health concern.',
    vitals:[['Blood pressure','98/62','mmHg','Expected for age'],['Heart rate','88','bpm','In range'],['Temperature','36.8','°C','In range'],['Breathing rate','20','breaths/min','In range'],['Oxygen level','99','%','In range'],['BMI','16.5','kg/m²','Review on growth chart']],
    ros:[['General','Active; no fever, fatigue, or appetite change.','Negative'],['Eyes and ENT','No vision or hearing concern; no sore throat.','Negative'],['Respiratory','No cough or breathing difficulty.','Negative'],['Cardiovascular','No fainting or activity-related chest symptoms.','Negative'],['Gastrointestinal','No vomiting, constipation, or abdominal pain.','Negative'],['Musculoskeletal','No limp, joint pain, or activity limitation.','Negative'],['Development and school','Parent reports age-appropriate progress and participation.','Negative']],
    exam:[['General','Active, cooperative child; comfortable and well appearing'],['Growth','Height and weight reviewed on age-appropriate growth chart'],['Eyes and ENT','Eyes clear; ears and throat without acute findings'],['Heart','Regular rhythm; no murmur heard'],['Lungs','Clear breath sounds; normal effort'],['Abdomen','Soft and non-tender'],['Musculoskeletal','Normal gait and age-appropriate movement'],['Neurologic','Alert; age-appropriate interaction and coordination']],
    conditions:[['Routine child health examination','Started Dec 9, 2026','Active'],['Acute ear infection','Started Mar 4, 2024','Resolved']],
    medications:[],
    vaccines:[['DTaP / Tdap series','Aug 18, 2024','Up to date'],['Polio series','Jun 6, 2024','Up to date'],['MMR and varicella','Aug 18, 2024','Up to date'],['Influenza (2026–27)','Not yet administered','Due'],['COVID-19 vaccine','Oct 12, 2025','Due']],
    appointments:[{date:'Dec 9, 2027',time:'3:00 PM',provider:ATTENDING,clinic:CLINIC,reason:'Well-child visit',upcoming:true},{date:'Dec 9, 2026',time:'2:30 PM',provider:ATTENDING,clinic:CLINIC,reason:'Well-child visit',upcoming:false},{date:'Dec 8, 2025',time:'2:00 PM',provider:ATTENDING,clinic:CLINIC,reason:'Annual well-child visit',upcoming:false}],
    tests:[{name:'Point-of-care hemoglobin screen',detail:'12.4 g/dL; within the expected range for this screening visit.',status:'Normal',date:'Dec 9, 2026'},{name:'Vision screening',detail:'20/25 in each eye; passed age-appropriate screening.',status:'Normal',date:'Dec 9, 2026'},{name:'Hearing screening',detail:'Passed age-appropriate screening in both ears.',status:'Normal',date:'Dec 9, 2026'}]
  }
];

const $ = (selector) => document.querySelector(selector);
const SESSION_KEY = 'myvisit.patient';
const MODE_KEY = 'myvisit.mode';
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const speech = { utterance: null, paused: false };
const contrastKey = 'myvisit.highContrast';
let activeMode = 'demo';
let activeSmartClient = null;
let fetchedEndpoints = [];

function statusBadge(status, kind = '') {
  const value = String(status).toLocaleLowerCase();
  let icon = 'ⓘ';
  let type = 'info';
  if (['positive','abnormal','due','review'].includes(value)) { icon = '⚠'; type = 'warning'; }
  else if (['negative','normal','in range','up to date','resolved'].includes(value)) { icon = '✓'; type = 'success'; }
  else if (value === 'active') { icon = 'ⓘ'; type = 'info'; }
  else if (value === 'pending') { icon = '◷'; type = 'pending'; }
  return `<span class="status-badge status-${type} ${kind}" aria-label="${escapeHTML(status)}"><span class="status-icon" aria-hidden="true">${icon}</span><span>${escapeHTML(status)}</span></span>`;
}

function initializeCredentials() {
  $('#credential-list').innerHTML = patients.map((patient) => `<li><button type="button" data-id="${escapeHTML(patient.id)}"><code>${escapeHTML(patient.id)}</code> · password <code>123</code></button></li>`).join('');
}

function showLogin(message = '') {
  $('#skip-link').href = '#login-screen';
  $('#app-shell').classList.add('screen-hidden');
  $('#login-screen').classList.remove('screen-hidden');
  $('#login-error').textContent = message;
  $('#patient-id').focus();
}

function showPortal(patient) {
  $('#skip-link').href = '#main-content';
  $('#login-screen').classList.add('screen-hidden');
  $('#app-shell').classList.remove('screen-hidden');
  renderPatient(patient);
  $('#mode-tag').textContent = activeMode === 'smart' ? 'SANDBOX' : 'DEMO';
  $('.privacy-label').innerHTML = `<span class="lock" aria-hidden="true">▣</span> ${activeMode === 'smart' ? 'Connected sandbox' : 'Secure demo view'}`;
  $('#skip-link').href = '#main-content';
  $('#patient-name').focus();
}

function renderPatient(patient) {
  const fromSmart = patient.source === 'smart';
  const emptyMessage = (section) => `No ${section} records were returned by the connected EHR.`;
  const firstName = patient.name.split(' ')[0];
  $('#patient-name').textContent = patient.name;
  $('#patient-demographics').textContent = `${patient.gender || 'Gender not recorded'} · ${Number.isFinite(patient.age) ? `${patient.age} years old` : 'Age not recorded'}`;
  $('#patient-initials').textContent = patient.name.split(' ').map((part) => part[0]).join('').slice(0,2).toUpperCase();
  $('#first-name').textContent = firstName;
  $('#visit-date').textContent = patient.visitDate;
  $('#encounter-detail').textContent = fromSmart ? patient.encounter : `${patient.encounter} · ${ATTENDING} · ${CLINIC}`;
  $('#hpi-content').innerHTML = patient.hpi.length ? patient.hpi.map((paragraph) => `<p class="hpi-paragraph">${escapeHTML(paragraph)}</p>`).join('') : `<p class="hpi-paragraph">${escapeHTML(emptyMessage('visit narrative'))}</p>`;
  const vitalDateLabel = fromSmart && !patient.vitals.length ? 'No vital readings returned by the connected EHR' : `Recorded ${patient.vitalsDate}`;
  $('#vitals-recorded').textContent = vitalDateLabel;
  $('#summary-vitals-date').textContent = vitalDateLabel;
  $('#summary-vitals').textContent = patient.vitals.length ? `${patient.vitals[0][1]} ${patient.vitals[0][2]} ${patient.vitals[0][0].toLocaleLowerCase()}` : 'No recent vitals returned';
  $('#summary-plan').textContent = patient.careSummary;
  const upcoming = patient.appointments.find((appointment) => appointment.upcoming);
  $('#summary-next').textContent = upcoming ? upcoming.reason : 'No upcoming appointment';
  $('#summary-next-date').textContent = upcoming ? `${upcoming.date} · ${upcoming.time}` : 'See your care team when needed';
  $('#vitals-grid').innerHTML = patient.vitals.length ? patient.vitals.map(([label,value,unit,note,badge]) => {
    const withinRange = /in range|expected for age/i.test(note);
    return `<div class="vital"><span class="vital-label">${escapeHTML(label)}</span><strong>${escapeHTML(value)} <span>${escapeHTML(unit)}</span></strong>${statusBadge(badge || (withinRange ? 'In range' : 'Review'))}<span class="vital-note">${escapeHTML(note)}</span></div>`;
  }).join('') : `<p class="appointment-empty">${escapeHTML(emptyMessage('vital sign'))}</p>`;
  $('#ros-list').innerHTML = patient.ros.length ? patient.ros.map(([system,note,state]) => `<div class="finding-row"><div><div class="finding-system">${escapeHTML(system)}</div><span class="finding-note">${escapeHTML(note)}</span></div>${statusBadge(state)}</div>`).join('') : `<p class="appointment-empty">${escapeHTML(emptyMessage('review-of-systems'))}</p>`;
  $('#exam-list').innerHTML = patient.exam.length ? patient.exam.map(([system,note]) => `<div class="exam-row"><strong class="exam-system">${escapeHTML(system)}</strong><span class="exam-note">${escapeHTML(note)}</span></div>`).join('') : `<p class="appointment-empty">${escapeHTML(emptyMessage('physical examination'))}</p>`;
  $('#plan-content').innerHTML = patient.plan.length ? patient.plan.map((paragraph) => `<p class="plan-paragraph">${escapeHTML(paragraph)}</p>`).join('') : `<p class="plan-paragraph">${escapeHTML(emptyMessage('care plan'))}</p>`;
  $('#plan-followup').textContent = patient.followup;
  $('#attending-line').textContent = fromSmart ? 'Care team details were not included in the requested FHIR resources.' : `Attending physician: ${ATTENDING} · ${CLINIC}`;
  $('#medication-list').innerHTML = patient.medications.length ? patient.medications.map(([name,dose,frequency,instruction,prescriber]) => `<div class="med-row"><div class="med-name">${escapeHTML(name)}</div><span class="med-detail">${escapeHTML(dose)} · ${escapeHTML(frequency)}</span><div class="med-instruction">${escapeHTML(instruction)}</div><span class="med-prescriber">Prescribed by ${escapeHTML(prescriber)}${fromSmart ? '' : ` · ${CLINIC}`}</span></div>`).join('') : `<p class="appointment-empty">${escapeHTML(fromSmart ? emptyMessage('medication') : 'No current medications are listed.')}</p>`;
  $('#vaccine-list').innerHTML = patient.vaccines.length ? patient.vaccines.map(([name,date,status]) => `<div class="vaccine-row"><div><div class="vaccine-name">${escapeHTML(name)}</div><span class="vaccine-date">${escapeHTML(date)}</span></div>${statusBadge(status)}</div>`).join('') : `<p class="appointment-empty">${escapeHTML(emptyMessage('immunization'))}</p>`;
  $('#condition-list').innerHTML = patient.conditions.length ? patient.conditions.map(([name,onset,status]) => `<div class="condition-row"><div><div class="condition-name">${escapeHTML(name)}</div><span class="condition-meta">${escapeHTML(onset)}</span></div>${statusBadge(status)}</div>`).join('') : `<p class="appointment-empty">${escapeHTML(emptyMessage('condition'))}</p>`;
  $('#appointment-content').innerHTML = `<h4 class="list-label">Upcoming appointments</h4>${renderAppointments(patient.appointments.filter((item) => item.upcoming),fromSmart ? emptyMessage('upcoming appointment') : 'No upcoming appointments are listed.')}<h4 class="list-label previous-label">Previous appointments</h4>${renderAppointments(patient.appointments.filter((item) => !item.upcoming),fromSmart ? emptyMessage('previous appointment') : 'No previous appointments are listed.')}`;
  $('#lab-test-content').innerHTML = renderLabResults(patient.tests);
  document.querySelectorAll('.accordion').forEach(syncAccordionState);
  addReadSectionButtons();
  stopReading(false);
  document.querySelectorAll('.accordion').forEach((accordion) => { accordion.open = false; });
  $('#lab-tests').open = true;
  document.querySelectorAll('.accordion').forEach(syncAccordionState);
  $('#portal-search').value = '';
  applySearch('');
}

function renderLabResults(tests) {
  const positive = tests.filter((test) => ['positive','abnormal'].includes(test.status.toLocaleLowerCase()));
  const other = tests.filter((test) => !['positive','abnormal'].includes(test.status.toLocaleLowerCase()));
  const rows = (items) => `<div class="result-list">${items.map((test) => {
    const resultClass = test.status.toLocaleLowerCase() === 'pending' ? 'pending' : (['positive','abnormal'].includes(test.status.toLocaleLowerCase()) ? 'positive' : '');
    return `<article class="test-row"><div><div class="test-name">${escapeHTML(test.name)}</div><span class="test-detail">${escapeHTML(test.detail)}</span><span class="test-date">${escapeHTML(test.date)}</span></div>${statusBadge(test.status,resultClass)}</article>`;
  }).join('')}</div>`;
  const positiveGroup = `<details class="result-group positive-group" id="positive-results" ${positive.length ? 'open' : ''}><summary aria-expanded="${positive.length > 0}" aria-controls="positive-results-content">Positive / abnormal results <span class="result-count">${positive.length}</span></summary><div id="positive-results-content">${positive.length ? rows(positive) : '<p class="test-empty">No positive or abnormal results.</p>'}</div></details>`;
  const otherGroup = `<details class="result-group normal-group" id="other-results"><summary aria-expanded="false" aria-controls="other-results-content">Other results (normal, negative, or pending) <span class="result-count">${other.length}</span></summary><div id="other-results-content">${other.length ? rows(other) : '<p class="test-empty">No other tests to display.</p>'}</div></details>`;
  const readHidden = !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance;
  return `<button class="read-section lab-read" type="button" data-read-section="lab-tests" aria-label="Read lab orders and in-clinic tests aloud" ${readHidden ? 'hidden' : ''}><span aria-hidden="true">◖))</span> Read section</button>${positiveGroup}${otherGroup}`;
}

function syncAccordionState(details) {
  const summary = details.querySelector(':scope > summary');
  if (summary) summary.setAttribute('aria-expanded',String(details.open));
}

function addReadSectionButtons() {
  const sections = [
    ['visit','hpi-heading','History of Presenting Illness'],['vitals','vitals-heading','Vitals'],['ros','ros-heading','Review of Systems'],
    ['examination','examination-heading','Examination'],['plan','plan-heading','Plan']
  ];
  sections.forEach(([sectionId,headingId,label]) => {
    const section = document.getElementById(sectionId);
    if (!section || section.querySelector('.read-section')) return;
    const heading = document.getElementById(headingId);
    if (heading) section.setAttribute('aria-labelledby',headingId);
    const button = document.createElement('button');
    button.className = 'read-section'; button.type = 'button'; button.dataset.readSection = sectionId;
    button.setAttribute('aria-label',`Read ${label} aloud`); button.innerHTML = '<span aria-hidden="true">◖))</span> Read section';
    button.hidden = !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance;
    const cardHeading = section.querySelector('.card-heading');
    const trailingInfo = cardHeading.querySelector(':scope > .date-pill, :scope > .subtle');
    if (trailingInfo) {
      const actions = document.createElement('div');
      actions.className = 'heading-actions';
      actions.append(trailingInfo,button);
      cardHeading.append(actions);
    } else cardHeading.append(button);
  });
}

function sectionText(sectionId) {
  const contentText = (id) => {
    const element = document.getElementById(id);
    if (!element) return '';
    const copy = element.cloneNode(true);
    copy.querySelectorAll('button,[aria-hidden="true"]').forEach((decorative) => decorative.remove());
    return copy.textContent;
  };
  if (sectionId === 'visit-summary') {
    return ['History of presenting illness','Vitals','Review of systems','Examination','Care plan','Current medications','Immunizations','Appointments','Problem list','Lab orders and in-clinic tests']
      .map((label,index) => `${label}. ${contentText(['hpi-content','vitals-grid','ros-list','exam-list','plan-content','medication-list','vaccine-list','appointment-content','condition-list','lab-test-content'][index])}`)
      .join('. ');
  }
  return contentText(sectionId);
}

function startReading(sectionId = 'visit-summary') {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
  speech.utterance = null;
  window.speechSynthesis.cancel();
  const text = sectionText(sectionId).replace(/Read section/g,'').trim();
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
  speech.utterance = null; speech.paused = false;
  if ($('#speech-play')) $('#speech-play').textContent = 'Play';
  if (announce) $('#accessibility-status').textContent = 'Read aloud stopped.';
}

function initializeAccessibility() {
  let contrastEnabled = false;
  try { contrastEnabled = localStorage.getItem(contrastKey) === 'true'; } catch {}
  document.documentElement.classList.toggle('high-contrast',contrastEnabled);
  $('#contrast-toggle').setAttribute('aria-pressed',String(contrastEnabled));
  $('#contrast-toggle').setAttribute('aria-label',`${contrastEnabled ? 'Disable' : 'Enable'} high contrast mode`);
  document.querySelectorAll('details').forEach((details) => {
    syncAccordionState(details);
  });
  document.addEventListener('toggle',(event) => {
    if (event.target instanceof HTMLDetailsElement) {
      syncAccordionState(event.target);
      if ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.paused)) stopReading(false);
    }
  },true);
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) {
    document.querySelectorAll('.read-section,#read-aloud-controls').forEach((control) => control.hidden = true);
    $('#accessibility-status').textContent = 'Read aloud is unavailable in this browser.';
    return;
  }
  $('#speech-play').addEventListener('click',() => {
    if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); speech.paused = false; $('#accessibility-status').textContent = 'Reading resumed.'; }
    else if (window.speechSynthesis.speaking) $('#accessibility-status').textContent = 'Reading aloud.';
    else startReading();
  });
  $('#speech-pause').addEventListener('click',() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) { window.speechSynthesis.pause(); speech.paused = true; $('#accessibility-status').textContent = 'Reading paused.'; }
  });
  $('#speech-stop').addEventListener('click',() => stopReading());
  $('#speech-speed').addEventListener('change',() => {
    const currentSection = speech.section;
    if (window.speechSynthesis.speaking || window.speechSynthesis.paused) startReading(currentSection || 'visit-summary');
    $('#accessibility-status').textContent = `Speech speed set to ${$('#speech-speed').selectedOptions[0].textContent}.`;
  });
  document.addEventListener('click',(event) => {
    const button = event.target.closest('[data-read-section]');
    if (button) startReading(button.dataset.readSection);
  });
  $('#contrast-toggle').addEventListener('click',() => {
    const enabled = !document.documentElement.classList.contains('high-contrast');
    document.documentElement.classList.toggle('high-contrast',enabled);
    try { localStorage.setItem(contrastKey,String(enabled)); } catch {}
    $('#contrast-toggle').setAttribute('aria-pressed',String(enabled));
    $('#contrast-toggle').setAttribute('aria-label',`${enabled ? 'Disable' : 'Enable'} high contrast mode`);
    $('#accessibility-status').textContent = `High contrast mode ${enabled ? 'on' : 'off'}.`;
  });
  document.querySelectorAll('#side-nav a').forEach((link) => link.addEventListener('click',() => stopReading(false)));
  window.addEventListener('pagehide',() => stopReading(false));
}

function renderAppointments(appointments, emptyText) {
  if (!appointments.length) return `<p class="appointment-empty">${escapeHTML(emptyText)}</p>`;
  return `<div class="appointment-list">${appointments.map((appointment) => {
    const date = new Date(`${appointment.date} 12:00:00`);
    const dateIsValid = !Number.isNaN(date.getTime());
    const month = dateIsValid ? date.toLocaleString('en-US',{month:'short'}).toUpperCase() : 'DATE';
    const day = dateIsValid ? date.getDate() : '—';
    return `<article class="appointment"><div class="appointment-date"><strong>${day}</strong>${month}</div><div class="appointment-details"><strong>${escapeHTML(appointment.reason)} · ${escapeHTML(appointment.time)}</strong><p>${escapeHTML(appointment.provider)} · ${escapeHTML(appointment.clinic)}</p><p>${escapeHTML(appointment.date)}</p></div></article>`;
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

const resourceEntries = (bundle) => Array.isArray(bundle?.entry) ? bundle.entry.map((entry) => entry.resource).filter(Boolean) : [];
const displayCoding = (concept, fallback = '') => concept?.text || concept?.coding?.find((coding) => coding.display)?.display || fallback;
const resourceDate = (value) => {
  if (!value) return 'Date not provided by EHR';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Date not provided by EHR' : parsed.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
};
const referenceDisplay = (reference) => reference?.display || reference?.reference?.split('/').at(-1) || '';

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
  if (quantity && quantity.value !== undefined) return { value:String(quantity.value),unit:quantity.unit || quantity.code || '' };
  if (observation.valueString) return { value:observation.valueString,unit:'' };
  if (observation.valueCodeableConcept) return { value:displayCoding(observation.valueCodeableConcept,'Result recorded'),unit:'' };
  return { value:'',unit:'' };
}

function observationAbnormal(observation) {
  const components = observation.component || [];
  const interpretations = [...(observation.interpretation || []),...components.flatMap((component) => component.interpretation || [])];
  return interpretations.some((concept) => (concept.coding || []).some((coding) => ['A','AA','H','HH','L','LL'].includes(String(coding.code).toUpperCase()) || /abnormal|positive|high|low|detected/i.test(coding.display || '')) || /abnormal|positive|detected/i.test(concept.text || ''));
}

function observationNormal(observation) {
  const components = observation.component || [];
  const interpretations = [...(observation.interpretation || []),...components.flatMap((component) => component.interpretation || [])];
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

function mapVitals(observations) {
  const vitals = [];
  const labels = {'8867-4':['Heart rate','bpm'],'8310-5':['Temperature','°C'],'9279-1':['Breathing rate','breaths/min'],'59408-5':['Oxygen level','%'],'39156-5':['BMI','kg/m²'],'8302-2':['Height','cm'],'29463-7':['Weight','kg']};
  const seen = new Set();
  const rangeStatus = (observation) => observationAbnormal(observation)
    ? ['Abnormal result','Review']
    : observationNormal(observation)
      ? ['Normal interpretation','In range']
      : ['The connected EHR did not include an interpretation.','Recorded'];
  for (const observation of observations) {
    const codings = (observation.code?.coding || []).map((coding) => coding.code);
    const components = observation.component || [];
    const systolic = components.find((item) => item.code?.coding?.some((coding) => coding.code === '8480-6'))?.valueQuantity?.value;
    const diastolic = components.find((item) => item.code?.coding?.some((coding) => coding.code === '8462-4'))?.valueQuantity?.value;
    if (systolic !== undefined && diastolic !== undefined) {
      const [note,badge] = rangeStatus(observation);
      vitals.push(['Blood pressure',`${systolic}/${diastolic}`,'mmHg',note,badge]);
      seen.add('8480-6'); seen.add('8462-4');
    }
    for (const code of codings) {
      const label = labels[code];
      const value = valueFromObservation(observation);
      if (!label || !value.value || seen.has(code)) continue;
      const [note,badge] = rangeStatus(observation);
      vitals.push([label[0],value.value,value.unit || label[1],note,badge]);
      seen.add(code);
    }
  }
  return vitals;
}

function mapLabResults(labObservations, reports) {
  const results = [];
  for (const observation of labObservations) {
    const reading = valueFromObservation(observation);
    const name = displayCoding(observation.code,'Laboratory observation');
    const interpretation = displayCoding(observation.interpretation?.[0]);
    const finding = `${interpretation} ${reading.value}`;
    const abnormal = observationAbnormal(observation) || isPositiveResult(finding);
    const status = isPositiveResult(finding) ? 'Positive' : abnormal ? 'Abnormal' : isNegativeResult(finding) ? 'Negative' : observationNormal(observation) ? 'Normal' : reading.value ? 'Result available' : ['registered','preliminary'].includes(observation.status) ? 'Pending' : 'Result unavailable';
    results.push({name,detail:reading.value ? `${reading.value}${reading.unit ? ` ${reading.unit}` : ''}${interpretation ? ` · ${interpretation}` : ''}` : 'No result value was returned by the connected EHR.',status,date:resourceDate(observation.effectiveDateTime || observation.issued || observation.meta?.lastUpdated)});
  }
  for (const report of reports) {
    const name = displayCoding(report.code,'Diagnostic report');
    const conclusion = report.conclusion || report.conclusionCode?.map((item) => displayCoding(item)).filter(Boolean).join(', ');
    const abnormal = observationAbnormal(report) || isPositiveResult(conclusion);
    const status = isPositiveResult(conclusion) ? 'Positive' : abnormal ? 'Abnormal' : isNegativeResult(conclusion) ? 'Negative' : observationNormal(report) ? 'Normal' : report.status === 'preliminary' || report.status === 'registered' ? 'Pending' : conclusion ? 'Result available' : report.status === 'final' ? 'Report available' : 'Pending';
    results.push({name,detail:conclusion || `Report status: ${report.status || 'not provided by EHR'}.`,status,date:resourceDate(report.effectiveDateTime || report.issued || report.meta?.lastUpdated)});
  }
  const unique = new Map();
  for (const result of results) unique.set(`${result.name.toLocaleLowerCase()}|${result.date}`,result);
  return [...unique.values()].sort((a,b) => Number(['positive','abnormal'].includes(b.status.toLocaleLowerCase())) - Number(['positive','abnormal'].includes(a.status.toLocaleLowerCase())));
}

function mapCondition(resource) {
  const state = resource.clinicalStatus?.coding?.[0]?.code || '';
  const status = ['resolved','inactive','remission'].includes(state) ? 'Resolved' : state === 'active' ? 'Active' : 'Status not provided';
  return [displayCoding(resource.code,'Condition recorded'),resource.onsetDateTime ? `Started ${resourceDate(resource.onsetDateTime)}` : `Recorded ${resourceDate(resource.recordedDate)}`,status];
}

function mapMedication(resource) {
  const medication = displayCoding(resource.medicationCodeableConcept) || referenceDisplay(resource.medicationReference) || 'Medication recorded';
  const dosage = resource.dosageInstruction?.[0];
  const quantity = dosage?.doseAndRate?.[0]?.doseQuantity;
  const dose = quantity?.value !== undefined ? `${quantity.value} ${quantity.unit || quantity.code || ''}`.trim() : 'Dose not provided by EHR';
  const frequency = dosage?.text || [dosage?.timing?.code?.text, dosage?.route?.text].filter(Boolean).join(' · ') || 'Instructions not provided by EHR';
  const instruction = dosage?.patientInstruction || dosage?.additionalInstruction?.map((item) => displayCoding(item)).filter(Boolean).join('; ') || dosage?.text || 'Follow the instructions from your care team.';
  const prescriber = referenceDisplay(resource.requester) || 'Prescriber not provided by EHR';
  return [medication,dose,frequency,instruction,prescriber];
}

function mapImmunization(resource) {
  const status = resource.status === 'completed' ? 'Recorded' : resource.status === 'not-done' ? 'Not administered' : resource.status ? resource.status[0].toUpperCase() + resource.status.slice(1) : 'Status not provided';
  return [displayCoding(resource.vaccineCode,'Vaccine recorded'),resourceDate(resource.occurrenceDateTime),status];
}

function mapAppointment(resource) {
  const participants = resource.participant || [];
  const clinician = participants.find((participant) => !/patient/i.test(participant.actor?.reference || '') && participant.actor?.display);
  const location = participants.find((participant) => /location/i.test(participant.actor?.reference || '') && participant.actor?.display);
  const start = resource.start || resource.created;
  const date = start ? new Date(start) : null;
  const validDate = date && !Number.isNaN(date.getTime());
  const reason = resource.description || resource.reasonCode?.map((item) => displayCoding(item)).filter(Boolean).join(', ') || 'Appointment';
  return {date:validDate ? date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : 'Date not provided',time:validDate ? date.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}) : 'Time not provided',provider:referenceDisplay(clinician?.actor) || 'Provider not provided by EHR',clinic:referenceDisplay(location?.actor) || 'Location not provided by EHR',reason,upcoming:validDate && date.getTime() >= Date.now() && !['cancelled','noshow','entered-in-error'].includes(resource.status)};
}

async function fetchSmartPatient(client) {
  const patientId = client.patient?.id;
  if (!patientId) throw new Error('The connected SMART launch did not include a patient context. Start again from the SMART Health IT Launcher.');
  const safeId = encodeURIComponent(patientId);
  const requests = [
    [`Patient/${safeId}`,'patient'],
    [`Observation?patient=${safeId}&category=vital-signs&_sort=-date&_count=100`,'vitals'],
    [`Observation?patient=${safeId}&category=laboratory&_sort=-date&_count=100`,'labs'],
    [`DiagnosticReport?patient=${safeId}&_sort=-date&_count=100`,'reports'],
    [`Condition?patient=${safeId}&_count=100`,'conditions'],
    [`MedicationRequest?patient=${safeId}&status=active&_count=100`,'medications'],
    [`Immunization?patient=${safeId}&_count=100`,'immunizations'],
    [`Appointment?actor=Patient%2F${safeId}&_sort=date&_count=100`,'appointments']
  ];
  const values = await Promise.all(requests.map(async ([endpoint,key]) => {
    fetchedEndpoints.push(endpoint);
    try { return [key,await client.request(endpoint)]; }
    catch (error) { return [key,{error:error.message || 'FHIR request failed'}]; }
  }));
  const data = Object.fromEntries(values);
  const patient = data.patient?.resourceType === 'Patient' ? data.patient : null;
  if (!patient) throw new Error('The connected EHR did not return a patient record. Confirm Patient.read permission and launch again.');
  const fullName = patient.name?.map((name) => name.text || [...(name.given || []),name.family].filter(Boolean).join(' ')).find(Boolean) || 'Name not provided by EHR';
  const age = calculatedAge(patient.birthDate);
  const vitalsResources = resourceEntries(data.vitals);
  const vitalDates = vitalsResources.map((item) => item.effectiveDateTime || item.effectivePeriod?.start || item.issued).filter(Boolean).sort().reverse();
  const appointments = resourceEntries(data.appointments).map(mapAppointment).sort((a,b) => Number(b.upcoming) - Number(a.upcoming));
  const livePatient = {
    id:patient.id || patientId,name:fullName,gender:patient.gender ? patient.gender[0].toUpperCase() + patient.gender.slice(1) : '',age,source:'smart',
    encounter:'Connected EHR patient record',careSummary:'Review recommendations with your care team',visitDate:'Date not provided by EHR',vitalsDate:resourceDate(vitalDates[0]),
    hpi:[],plan:[],followup:'The connected EHR did not return follow-up instructions. Contact your care team for next steps.',
    vitals:mapVitals(vitalsResources),ros:[],exam:[],
    conditions:resourceEntries(data.conditions).map(mapCondition),
    medications:resourceEntries(data.medications).map(mapMedication),
    vaccines:resourceEntries(data.immunizations).map(mapImmunization),appointments,
    tests:mapLabResults(resourceEntries(data.labs),resourceEntries(data.reports))
  };
  return livePatient;
}

function updateConnectionInspector(client = null) {
  const smartMode = activeMode === 'smart';
  $('#connection-mode').textContent = smartMode ? 'SMART OAuth 2.0 · sandbox' : 'Synthetic Demo';
  $('#connection-server').textContent = smartMode ? client?.state?.serverUrl || client?.state?.serverUrlBase || MyVisitSmartConfig.iss : 'Not connected';
  $('#connection-scopes').textContent = smartMode
    ? client?.state?.tokenResponse?.scope || `The server did not return granted scopes. Requested: ${MyVisitSmartConfig.scope}`
    : 'Not applicable in demo mode';
  $('#connection-endpoints').innerHTML = fetchedEndpoints.length ? fetchedEndpoints.map((endpoint) => `<li><code>${escapeHTML(new URL(endpoint,`${$('#connection-server').textContent.replace(/\/$/,'')}/`).href)}</code></li>`).join('') : '';
  $('#connection-empty').hidden = fetchedEndpoints.length > 0;
}

async function completeSmartLaunch() {
  showLogin('Completing SMART authorization and loading your sandbox chart…');
  try {
    activeSmartClient = await MyVisitSmart.ready();
    activeMode = 'smart';
    fetchedEndpoints = [];
    sessionStorage.setItem(MODE_KEY,'smart');
    sessionStorage.removeItem(SESSION_KEY);
    const patient = await fetchSmartPatient(activeSmartClient);
    showPortal(patient);
    updateConnectionInspector(activeSmartClient);
  } catch (error) {
    MyVisitSmart.clearSession();
    sessionStorage.removeItem(MODE_KEY);
    activeMode = 'demo';
    showLogin(error.message || 'MyVisit could not load the connected sandbox record. Check permissions and try again.');
  }
}

initializeCredentials();
initializeAccessibility();
$('#credential-list').addEventListener('click',(event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  $('#patient-id').value = button.dataset.id;
  $('#patient-password').value = '123';
  $('#patient-password').focus();
});
$('#login-form').addEventListener('submit',(event) => {
  event.preventDefault();
  const id = $('#patient-id').value.trim().toLocaleLowerCase();
  const password = $('#patient-password').value;
  const patient = patients.find((record) => record.id === id);
  if (!patient || password !== '123') {
    showLogin('Patient ID or password was not recognized. Use a demo ID and password 123.');
    return;
  }
  MyVisitSmart.clearSession();
  sessionStorage.removeItem(MODE_KEY);
  activeMode = 'demo';
  activeSmartClient = null;
  fetchedEndpoints = [];
  sessionStorage.setItem(SESSION_KEY,patient.id);
  $('#login-form').reset();
  showPortal(patient);
  updateConnectionInspector();
});
$('#sign-out').addEventListener('click',() => {
  stopReading(false);
  MyVisitSmart.clearSession();
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(MODE_KEY);
  activeSmartClient = null;
  activeMode = 'demo';
  fetchedEndpoints = [];
  updateConnectionInspector();
  $('#login-form').reset();
  showLogin();
});
$('#connection-inspector-open').addEventListener('click',() => {
  updateConnectionInspector(activeSmartClient);
  $('#connection-inspector').showModal();
});
$('#connection-inspector-close').addEventListener('click',() => $('#connection-inspector').close());
$('#sidebar-toggle').addEventListener('click',() => {
  const collapsed = $('#app-shell').classList.toggle('sidebar-collapsed');
  const label = collapsed ? 'Expand MyVisit sidebar' : 'Collapse MyVisit sidebar';
  $('#sidebar-toggle').setAttribute('aria-expanded',String(!collapsed));
  $('#sidebar-toggle').setAttribute('aria-label',label);
  $('#sidebar-toggle').title = label;
});
$('#portal-search').addEventListener('input',(event) => applySearch(event.target.value));
document.addEventListener('keydown',(event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === 'k' && !$('#app-shell').classList.contains('screen-hidden')) {
    event.preventDefault();
    $('#portal-search').focus();
  }
});

const activeId = sessionStorage.getItem(SESSION_KEY);
const activePatient = patients.find((patient) => patient.id === activeId);
const oauthParams = new URLSearchParams(window.location.search);
const completingOAuth = oauthParams.has('code') || oauthParams.has('error') || sessionStorage.getItem(MODE_KEY) === 'smart';
if (oauthParams.has('error')) {
  MyVisitSmart.clearSession();
  sessionStorage.removeItem(MODE_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  activeMode = 'demo';
  showLogin(oauthParams.get('error_description') || 'SMART authorization was not completed. Please try again.');
}
else if (completingOAuth) completeSmartLaunch();
else if (activePatient) { activeMode = 'demo'; showPortal(activePatient); updateConnectionInspector(); }
else showLogin();
