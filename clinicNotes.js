/*
 * Editable synthetic Family Medicine visit histories for local demo mode and
 * optional SMART narrative supplements. Keep this data fictional. Clinical
 * resource arrays map directly to the MyVisit card and accordion renderers.
 */
window.MyVisitClinicNotes = [
  {
    id:'abdul.koepp',name:'Abdul Koepp',gender:'Female',age:34,
    encounter:'Acute viral illness · Influenza (flu)',careSummary:'Complete the antiviral course',
    visitDate:'December 11, 2026',vitalsDate:'Dec 11, 2026',
    hpi:[
      'Abdul presents with two days of fever, chills, fatigue, headache, sore throat, dry cough, and generalized muscle aches. Symptoms began fairly suddenly and have made it harder to complete her usual activities. She has been resting at home and drinking fluids; acetaminophen has helped the fever temporarily.',
      'She denies shortness of breath, chest pain, confusion, persistent vomiting, or inability to keep fluids down. She has had no known recent travel and reports a household contact with similar symptoms. A rapid influenza test at this visit is positive for influenza A; the presentation is consistent with an acute uncomplicated viral illness.'
    ],
    assessment:'Acute uncomplicated influenza A with fever and upper-respiratory symptoms. Abdul is alert, breathing comfortably, and able to drink fluids; no emergency warning signs were reported.',
    plan:['Rest at home, drink fluids regularly, and use acetaminophen as prescribed for fever or aches. Start the prescribed antiviral today and finish the full course. Stay home while feverish and follow current public health guidance to reduce spread.','Seek urgent care for trouble breathing, chest pain, confusion, fainting, or difficulty keeping fluids down. Contact the clinic if symptoms are getting worse or are not beginning to improve within several days.'],
    followup:'Please check in with the clinic in 5–7 days if you are not improving; sooner if symptoms worsen.',
    vitals:[['Blood pressure','118/74','mmHg','In range'],['Heart rate','98','bpm','A little fast with fever'],['Temperature','38.2','°C','Fever'],['Breathing rate','18','breaths/min','In range'],['Oxygen level','97','%','In range'],['BMI','24.1','kg/m²','In range']],
    ros:[['General','Fever, chills, fatigue, and body aches.','Positive'],['ENT','Sore throat and nasal congestion.','Positive'],['Respiratory','Dry cough; no shortness of breath.','Positive'],['Cardiovascular','No chest pain or palpitations.','Negative'],['Gastrointestinal','No vomiting or diarrhea; drinking fluids.','Negative'],['Neurologic','Mild headache; no confusion or weakness.','Positive']],
    exam:[['General','Tired appearing but alert, conversant, and not in acute distress'],['ENT','Nasal congestion; throat mildly red without visible exudate'],['Heart','Mildly fast regular rhythm; no murmur heard'],['Lungs','Normal effort; clear breath sounds without wheeze'],['Neurologic','Alert and oriented; no focal weakness observed']],
    diagnoses:[{name:'Influenza A (acute uncomplicated viral illness)',date:'Recorded Dec 11, 2026',status:'Active'}],
    conditions:[['Acute influenza A','Started Dec 9, 2026','Active'],['Seasonal allergic rhinitis','Started Apr 12, 2019','Active'],['Acute pharyngitis','Started Dec 9, 2026','Active']],
    medications:[['Oseltamivir','75 mg','Twice daily for 5 days','Start today and complete the full course.','Dr. Mike Hounshell'],['Acetaminophen','500 mg','Every 6 hours as needed','For fever or aches; follow the label and clinician instructions.','Dr. Mike Hounshell']],
    vaccines:[['Influenza (2026–27)','Not yet administered','Due'],['COVID-19 vaccine','Sep 18, 2026','Up to date'],['Tdap','May 18, 2022','Up to date']],
    appointments:[{date:'Dec 18, 2026',time:'10:30 AM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Flu symptom follow-up',upcoming:true},{date:'Dec 11, 2026',time:'9:15 AM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Acute illness visit',upcoming:false},{date:'May 20, 2026',time:'1:30 PM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Seasonal allergy check-in',upcoming:false}],
    tests:[{name:'Rapid Influenza A/B molecular test',detail:'Influenza A detected; influenza B not detected.',status:'Positive',date:'Dec 11, 2026'},{name:'COVID-19 antigen test',detail:'SARS-CoV-2 not detected.',status:'Negative',date:'Dec 11, 2026'},{name:'Pulse oximetry',detail:'97% on room air.',status:'Normal',date:'Dec 11, 2026'}],
    allergies:[]
  },
  {
    id:'bret.abdul.hayes',name:'Bret Abdul Hayes',gender:'Male',age:33,
    encounter:'Routine physical exam',careSummary:'No new treatment needed',
    visitDate:'December 10, 2026',vitalsDate:'Dec 10, 2026',
    hpi:[
      'Bret presents for his annual routine physical exam and preventive health review. He feels well and has no new symptoms or specific concerns today. He denies recent fever, unexplained weight change, chest discomfort, shortness of breath, or changes in his exercise tolerance.',
      'He reports regular walks and recreational cycling several times a week, a varied diet, and generally restful sleep. He does not take daily prescription medicine. He would like to review routine screening and vaccine timing; family and personal history were reviewed and updated during the visit.'
    ],
    assessment:'Preventive annual physical. Bret reports no active symptoms, and today’s examination and vital signs are reassuring. Routine wellness screening was reviewed.',
    plan:['Your examination and measurements are reassuring today. Continue regular movement, balanced meals, good sleep habits, and routine preventive care. Screening decisions can be revisited at your next annual visit or sooner if your health history changes.','No new medication is needed today. Keep a current list of your medicines and vaccines, and contact the clinic if a new health concern comes up.'],
    followup:'Schedule your next routine physical in 12 months; return sooner if you develop a new concern.',
    vitals:[['Blood pressure','120/76','mmHg','In range'],['Heart rate','68','bpm','In range'],['Temperature','36.7','°C','In range'],['Breathing rate','14','breaths/min','In range'],['Oxygen level','99','%','In range'],['BMI','24.6','kg/m²','In range']],
    ros:[['General','No fever, fatigue, or unexpected weight change.','Negative'],['Eyes and ENT','No vision change, ear pain, or sore throat.','Negative'],['Respiratory','No cough or shortness of breath.','Negative'],['Cardiovascular','No chest discomfort, palpitations, or swelling.','Negative'],['Gastrointestinal','No abdominal pain or bowel changes.','Negative'],['Musculoskeletal','No joint pain or weakness.','Negative'],['Neurologic','No headache, dizziness, or numbness.','Negative']],
    exam:[['General','Well appearing, alert, and in no distress'],['Eyes and ENT','Pupils equal; eyes clear; ears and throat without acute findings'],['Heart','Regular rate and rhythm; no murmur heard'],['Lungs','Clear breath sounds; normal effort'],['Abdomen','Soft and non-tender; no guarding'],['Musculoskeletal','Normal gait and comfortable range of motion'],['Neurologic','Alert and oriented; strength grossly symmetric']],
    diagnoses:[{name:'Routine adult health examination',date:'Recorded Dec 10, 2026',status:'Active'}],
    conditions:[['Routine health maintenance','Started Dec 10, 2026','Active'],['Childhood otitis media','Started Jun 2, 2001','Resolved']],
    medications:[],
    vaccines:[['Influenza (2026–27)','Oct 3, 2026','Up to date'],['COVID-19 vaccine','Oct 3, 2026','Up to date'],['Tdap','Aug 14, 2020','Up to date']],
    appointments:[{date:'Dec 10, 2027',time:'8:30 AM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Annual physical exam',upcoming:true},{date:'Dec 10, 2026',time:'8:30 AM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Routine physical exam',upcoming:false},{date:'Dec 7, 2025',time:'9:00 AM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Annual preventive visit',upcoming:false}],
    tests:[{name:'Complete blood count (CBC)',detail:'Routine wellness lab ordered; awaiting specimen and result.',status:'Pending',date:'Dec 10, 2026'},{name:'Comprehensive metabolic panel (CMP)',detail:'Routine wellness lab ordered; awaiting specimen and result.',status:'Pending',date:'Dec 10, 2026'},{name:'Lipid panel',detail:'Routine cardiovascular screening ordered; awaiting result.',status:'Pending',date:'Dec 10, 2026'},{name:'Vision screening',detail:'20/20 in each eye; passed office screening.',status:'Normal',date:'Dec 10, 2026'},{name:'Hearing screening',detail:'Passed routine in-clinic screening.',status:'Normal',date:'Dec 10, 2026'}],
    allergies:[]
  },
  {
    id:'luigi.wiegand',name:'Luigi Wiegand',gender:'Male',age:6,
    encounter:'Well-child visit',careSummary:'Growth and routine care reviewed',
    visitDate:'December 9, 2026',vitalsDate:'Dec 9, 2026',
    hpi:[
      'Luigi, age 6, is here with his parent for a routine well-child visit. His parent reports that he has been feeling well, with no recent fever, breathing concern, ongoing pain, or change in appetite. He is active, sleeps well most nights, and enjoys school and play with friends.',
      'His parent has no concerns about hearing, vision, speech, school progress, or development. Luigi eats a variety of foods and has regular dental care. The family reviewed his growth, safety habits, and immunization record together; there are no current daily medicines or known medication allergies reported for this fictional example.'
    ],
    assessment:'Routine well-child visit for a 6-year-old boy. Growth, development, school participation, and examination are reassuring for this visit.',
    plan:['Luigi is growing and developing as expected for this visit. Encourage daily active play, varied meals, a consistent bedtime, and twice-daily tooth brushing. Continue regular dental visits and use age-appropriate helmets, seat belts, and water-safety supervision.','The seasonal influenza vaccine is due and can be arranged with the clinic. No daily medicine is needed. Keep bringing any school, sleep, hearing, vision, or development questions to routine visits.'],
    followup:'Schedule the next well-child visit in 12 months, or contact the clinic sooner with a health concern.',
    vitals:[['Blood pressure','98/62','mmHg','Expected for age'],['Heart rate','88','bpm','In range'],['Temperature','36.8','°C','In range'],['Breathing rate','20','breaths/min','In range'],['Oxygen level','99','%','In range'],['BMI','16.5','kg/m²','Review on growth chart']],
    ros:[['General','Active; no fever, fatigue, or appetite change.','Negative'],['Eyes and ENT','No vision or hearing concern; no sore throat.','Negative'],['Respiratory','No cough or breathing difficulty.','Negative'],['Cardiovascular','No fainting or activity-related chest symptoms.','Negative'],['Gastrointestinal','No vomiting, constipation, or abdominal pain.','Negative'],['Musculoskeletal','No limp, joint pain, or activity limitation.','Negative'],['Development and school','Parent reports age-appropriate progress and participation.','Negative']],
    exam:[['General','Active, cooperative child; comfortable and well appearing'],['Growth','Height and weight reviewed on age-appropriate growth chart'],['Eyes and ENT','Eyes clear; ears and throat without acute findings'],['Heart','Regular rhythm; no murmur heard'],['Lungs','Clear breath sounds; normal effort'],['Abdomen','Soft and non-tender'],['Musculoskeletal','Normal gait and age-appropriate movement'],['Neurologic','Alert; age-appropriate interaction and coordination']],
    diagnoses:[{name:'Routine child health examination',date:'Recorded Dec 9, 2026',status:'Active'}],
    conditions:[['Routine child health examination','Started Dec 9, 2026','Active'],['Acute ear infection','Started Mar 4, 2024','Resolved']],
    medications:[],
    vaccines:[['DTaP / Tdap series','Aug 18, 2024','Up to date'],['Polio series','Jun 6, 2024','Up to date'],['MMR and varicella','Aug 18, 2024','Up to date'],['Influenza (2026–27)','Not yet administered','Due'],['COVID-19 vaccine','Oct 12, 2025','Due']],
    appointments:[{date:'Dec 9, 2027',time:'3:00 PM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Well-child visit',upcoming:true},{date:'Dec 9, 2026',time:'2:30 PM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Well-child visit',upcoming:false},{date:'Dec 8, 2025',time:'2:00 PM',provider:'Dr. Mike Hounshell',clinic:'Family Medicine Clinic',reason:'Annual well-child visit',upcoming:false}],
    tests:[{name:'Point-of-care hemoglobin screen',detail:'12.4 g/dL; within the expected range for this screening visit.',status:'Normal',date:'Dec 9, 2026'},{name:'Vision screening',detail:'20/25 in each eye; passed age-appropriate screening.',status:'Normal',date:'Dec 9, 2026'},{name:'Hearing screening',detail:'Passed age-appropriate screening in both ears.',status:'Normal',date:'Dec 9, 2026'}],
    allergies:[]
  }
];
