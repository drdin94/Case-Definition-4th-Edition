// The main differences between the editions, each checked against the text of both.
// Started from the author's notes ("Malaysia Disease Update" and "Disease Reporting Mandates").
// `id` links to a disease page; test/sections.test.mjs fails if an id no longer exists.
export type Point = { title: string; before: string; after: string; important?: boolean; id?: string };

export const SUMMARY: { heading: string; points: Point[] }[] = [
  {
    heading: 'Notification',
    points: [
      { title: 'Tuberculosis (TB)', id: 'tuberculosis-tb', important: true, before: 'Within 7 days of diagnosis.', after: 'Within 24 hours of diagnosis.' },
      { title: 'Leptospirosis', id: 'leptospirosis', important: true, before: 'Within 1 week of laboratory diagnosis.', after: 'Probable and confirmed cases within 24 hours of diagnosis.' },
      { title: 'Gonococcal Infection', id: 'gonococcal-infection', important: true, before: 'Confirmed cases only, by phone within 24 hours of diagnosis.', after: 'Still confirmed cases only, now within 7 days of diagnosis.' },
      { title: 'Malaria', id: 'malaria', important: true, before: 'Laboratory-confirmed (BFMP) cases only: 7 days by law, with practitioners asked to notify within 24 hours.', after: 'Suspected cases within 7 days of presentation. Confirmed cases from positive BFMP slides registered within 24 hours.' },
      { title: 'Zika Virus Disease', id: 'zika-virus-disease', important: true, before: 'Notify after diagnosis, with no time stated.', after: 'Suspected cases within 24 hours of diagnosis.' },
      { title: 'Rubella', id: 'rubella', important: true, before: 'Suspected rubella notified as measles.', after: 'Its own rule: suspected cases within 24 hours of diagnosis.' },
      { title: 'Legally notifiable diseases', important: true, before: '28 infectious diseases required by law to be notified.', after: '33, under Act 342 as amended by the First Schedule Order 2024.' },
    ],
  },
  {
    heading: 'Case definitions',
    points: [
      { title: 'Ebola Disease (EBOD)', id: 'ebola-disease-ebod', important: true, before: 'Contacts monitored for 42 days from the date the last confirmed case tested negative for the second time.', after: 'Contacts monitored for 21 days from the last exposure to a confirmed case.' },
      { title: 'Hand, Foot and Mouth Disease (HFMD)', id: 'hand-foot-and-mouth-disease-hfmd', important: true, before: 'Children 10 years old and below. Incubation period 6 days.', after: 'Any individual. Incubation period 5 days.' },
      { title: 'Leptospirosis', id: 'leptospirosis', important: true, before: 'Acute fever, a history of exposure and any one listed symptom.', after: 'Acute fever with two listed symptoms or one listed severe sign. Check the disease page for the full criteria.' },
      { title: 'Diphtheria', id: 'diphtheria', before: 'No probable case category.', after: 'Probable case category added.' },
      { title: 'Pertussis (Whooping Cough)', id: 'pertussis-whooping-cough', before: 'No probable case category.', after: 'Probable (only the IS481 gene detected by PCR, or an epidemiological link) added.' },
      { title: 'Measles', id: 'measles', before: 'No vaccine-associated category.', after: 'Vaccine-Associated Measles (VAM) category added.' },
      { title: 'Typhoid/Paratyphoid', id: 'typhoid-paratyphoid', before: 'Confirmed by isolating the organism.', after: 'Positive PCR also confirms. d-tartrate test added for Paratyphi B.' },
      { title: 'Melioidosis', id: 'melioidosis', before: 'Probable case: IFAT IgM titre of at least 1:80.', after: 'Probable case: B. pseudomallei IgM titre of at least 1:320.' },
      { title: 'Viral Hepatitis C', id: 'viral-hepatitis-c', before: 'Raised ALT, more than 2.5 times the upper limit of normal.', after: 'Probable and confirmed categories, with bilirubin of at least 3.0 mg/dL or ALT above 200 IU/L, and an age rule (over 36 months).' },
      { title: 'Tuberculosis drug resistance', id: 'tuberculosis-tb', before: 'Earlier resistance categories.', after: 'Adds Pre-XDR TB, and names bedaquiline and linezolid in the XDR definition.' },
      { title: 'Marburg Virus Disease', id: 'marburg-virus-diseases-mvd', before: 'Named only in the introduction, with no case definition.', after: 'Its own chapter.' },
      { title: 'Nipah Virus Infection', id: 'nipah-virus-niv-infection', before: 'Listed on the notification form (Viral Encephalitis, Nipah), with no chapter.', after: 'Its own chapter.' },
    ],
  },
  {
    heading: 'Format',
    points: [
      { title: 'Disease coding', before: 'ICD-10.', after: 'ICD-11.' },
      { title: 'Surveillance table', before: 'Notification rules given chapter by chapter.', after: 'Adds a table of 58 diseases and syndromes with notification type, time, laboratory confirmation and reference laboratory.' },
      { title: 'Notification form', before: 'Earlier version of the form.', after: 'Borang Notis Rev/2025 (see the Forms tab).' },
    ],
  },
];
