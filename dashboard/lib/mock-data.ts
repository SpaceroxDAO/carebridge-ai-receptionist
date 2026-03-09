// Mock data for EHR pages — static dummy data for demo purposes

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  insurance: string;
  pcp: string;
  status: "active" | "inactive";
  lastVisit: string;
  allergies: string[];
  conditions: string[];
}

export interface Encounter {
  id: string;
  patientName: string;
  mrn: string;
  date: string;
  provider: string;
  type: string;
  department: string;
  status: "completed" | "in-progress" | "scheduled";
  chiefComplaint: string;
  assessment: string;
  plan: string;
}

export interface Medication {
  id: string;
  patientName: string;
  mrn: string;
  medication: string;
  dosage: string;
  frequency: string;
  prescriber: string;
  startDate: string;
  refills: number;
  status: "active" | "discontinued" | "pending";
}

export interface LabResult {
  id: string;
  patientName: string;
  mrn: string;
  testName: string;
  orderedBy: string;
  orderDate: string;
  resultDate: string | null;
  status: "completed" | "pending" | "in-progress";
  results: { name: string; value: string; unit: string; range: string; flag: "normal" | "high" | "low" | "critical" }[];
}

export interface Claim {
  id: string;
  patientName: string;
  mrn: string;
  serviceDate: string;
  provider: string;
  cptCode: string;
  description: string;
  billed: number;
  allowed: number;
  paid: number;
  status: "paid" | "pending" | "denied" | "appealed";
  insurance: string;
}

export interface Vital {
  date: string;
  bp: string;
  hr: number;
  temp: string;
  rr: number;
  o2sat: number;
  weight: string;
  height: string;
  bmi: string;
}

export interface Immunization {
  vaccine: string;
  date: string;
  site: string;
  lot: string;
}

// Adam Boyle's comprehensive EHR data (returning patient with real appointment data)
export const adamBoyleVitals: Vital[] = [
  { date: "2026-03-03", bp: "122/78", hr: 72, temp: "98.4°F", rr: 16, o2sat: 98, weight: "185 lbs", height: "5'11\"", bmi: "25.8" },
  { date: "2025-12-10", bp: "118/74", hr: 68, temp: "98.6°F", rr: 14, o2sat: 99, weight: "183 lbs", height: "5'11\"", bmi: "25.5" },
  { date: "2025-09-15", bp: "124/80", hr: 74, temp: "98.2°F", rr: 16, o2sat: 98, weight: "186 lbs", height: "5'11\"", bmi: "25.9" },
  { date: "2025-06-22", bp: "120/76", hr: 70, temp: "98.6°F", rr: 15, o2sat: 99, weight: "184 lbs", height: "5'11\"", bmi: "25.7" },
];

export const adamBoyleImmunizations: Immunization[] = [
  { vaccine: "Influenza (Fluzone Quad)", date: "2025-10-15", site: "Left Deltoid", lot: "FL-2025-4891" },
  { vaccine: "Tdap (Boostrix)", date: "2023-04-20", site: "Right Deltoid", lot: "TD-2023-7712" },
  { vaccine: "COVID-19 (Pfizer Bivalent)", date: "2024-09-28", site: "Left Deltoid", lot: "CV-2024-3305" },
  { vaccine: "Hepatitis B (Engerix-B) — Series Complete", date: "2020-03-10", site: "Right Deltoid", lot: "HB-2020-1128" },
];

export const patients: Patient[] = [
  {
    id: "P-10000", mrn: "MRN-990142", firstName: "Adam", lastName: "Boyle",
    dob: "1992-06-15", gender: "Male", phone: "(848) 466-8825", email: "adamxboyle@gmail.com",
    address: "24 Riverside Dr, Princeton, NJ 08540",
    insurance: "Aetna PPO", pcp: "Dr. Sarah Williams",
    status: "active", lastVisit: "2026-03-03",
    allergies: ["Amoxicillin"],
    conditions: ["Seasonal Allergies", "Mild Lumbar Disc Herniation"],
  },
  {
    id: "P-10001", mrn: "MRN-884721", firstName: "Margaret", lastName: "Chen",
    dob: "1958-03-14", gender: "Female", phone: "(212) 555-0147", email: "m.chen@email.com",
    address: "142 Oak Lane, New York, NY 10024",
    insurance: "Aetna PPO", pcp: "Dr. Sarah Williams",
    status: "active", lastVisit: "2026-03-05",
    allergies: ["Penicillin", "Sulfa drugs"],
    conditions: ["Type 2 Diabetes", "Hypertension", "Osteoarthritis"],
  },
  {
    id: "P-10002", mrn: "MRN-773692", firstName: "James", lastName: "Rodriguez",
    dob: "1975-07-22", gender: "Male", phone: "(312) 555-0293", email: "j.rodriguez@email.com",
    address: "88 Maple Dr, Chicago, IL 60614",
    insurance: "Blue Cross Blue Shield", pcp: "Dr. Michael Torres",
    status: "active", lastVisit: "2026-03-07",
    allergies: ["Latex"],
    conditions: ["Asthma", "GERD"],
  },
  {
    id: "P-10003", mrn: "MRN-551847", firstName: "Dorothy", lastName: "Washington",
    dob: "1945-11-08", gender: "Female", phone: "(404) 555-0182", email: "d.washington@email.com",
    address: "305 Birch St, Atlanta, GA 30309",
    insurance: "Medicare Part B", pcp: "Dr. Sarah Williams",
    status: "active", lastVisit: "2026-02-28",
    allergies: ["Aspirin", "Codeine", "Iodine contrast"],
    conditions: ["Congestive Heart Failure", "Atrial Fibrillation", "Chronic Kidney Disease Stage 3"],
  },
  {
    id: "P-10004", mrn: "MRN-662914", firstName: "Robert", lastName: "Kim",
    dob: "1982-01-30", gender: "Male", phone: "(617) 555-0341", email: "r.kim@email.com",
    address: "17 Harbor View, Boston, MA 02109",
    insurance: "United Healthcare", pcp: "Dr. Lisa Patel",
    status: "active", lastVisit: "2026-03-08",
    allergies: [],
    conditions: ["Major Depressive Disorder", "Generalized Anxiety"],
  },
  {
    id: "P-10005", mrn: "MRN-448203", firstName: "Susan", lastName: "O'Brien",
    dob: "1969-05-17", gender: "Female", phone: "(215) 555-0456", email: "s.obrien@email.com",
    address: "623 Pine Rd, Philadelphia, PA 19103",
    insurance: "Cigna HMO", pcp: "Dr. Michael Torres",
    status: "active", lastVisit: "2026-03-01",
    allergies: ["NSAIDs"],
    conditions: ["Rheumatoid Arthritis", "Hypothyroidism"],
  },
  {
    id: "P-10006", mrn: "MRN-339175", firstName: "William", lastName: "Nakamura",
    dob: "1990-09-03", gender: "Male", phone: "(206) 555-0589", email: "w.nakamura@email.com",
    address: "901 Cedar Ave, Seattle, WA 98101",
    insurance: "Kaiser Permanente", pcp: "Dr. Lisa Patel",
    status: "active", lastVisit: "2026-02-15",
    allergies: [],
    conditions: ["Migraine with Aura"],
  },
  {
    id: "P-10007", mrn: "MRN-225081", firstName: "Patricia", lastName: "Gonzalez",
    dob: "1953-12-25", gender: "Female", phone: "(713) 555-0672", email: "p.gonzalez@email.com",
    address: "445 Elm Blvd, Houston, TX 77002",
    insurance: "Humana Gold Plus", pcp: "Dr. Sarah Williams",
    status: "inactive", lastVisit: "2025-11-20",
    allergies: ["Morphine", "Erythromycin"],
    conditions: ["COPD", "Type 2 Diabetes", "Peripheral Neuropathy", "Osteoporosis"],
  },
  {
    id: "P-10008", mrn: "MRN-116934", firstName: "David", lastName: "Patel",
    dob: "1988-04-11", gender: "Male", phone: "(602) 555-0718", email: "d.patel@email.com",
    address: "72 Desert View Ln, Phoenix, AZ 85004",
    insurance: "Aetna EPO", pcp: "Dr. Michael Torres",
    status: "active", lastVisit: "2026-03-06",
    allergies: ["Amoxicillin"],
    conditions: ["Crohn's Disease"],
  },
];

export const encounters: Encounter[] = [
  {
    id: "E-50000", patientName: "Adam Boyle", mrn: "MRN-990142",
    date: "2026-03-03", provider: "Dr. Sarah Williams", type: "Follow-Up",
    department: "Primary Care", status: "completed",
    chiefComplaint: "Follow-up for seasonal allergies and lower back pain. Reports improved symptoms with current allergy regimen. Lumbar pain intermittent, worse with prolonged sitting.",
    assessment: "Seasonal allergic rhinitis — well controlled on Zyrtec. Mild L4-L5 disc herniation — stable on imaging. No radiculopathy. ROM preserved. BMI 25.8, vitals within normal limits.",
    plan: "Continue Cetirizine 10mg daily. Continue Meloxicam 15mg PRN for back pain (max 10 days/month). Physical therapy 2x/week for core strengthening. Ergonomic workstation assessment recommended. Annual wellness visit due — schedule within 3 months. Return in 12 weeks or sooner if worsening.",
  },
  {
    id: "E-49999", patientName: "Adam Boyle", mrn: "MRN-990142",
    date: "2025-12-10", provider: "Dr. Sarah Williams", type: "Follow-Up",
    department: "Primary Care", status: "completed",
    chiefComplaint: "Routine follow-up. New complaint of intermittent lower back pain for 6 weeks after gym injury.",
    assessment: "MRI L-spine shows mild L4-L5 disc bulge without nerve root compression. Straight leg raise negative bilaterally. Neurologically intact. No red flags.",
    plan: "Conservative management: NSAIDs PRN, physical therapy referral, avoid heavy lifting. MRI reviewed with patient. Follow-up in 3 months.",
  },
  {
    id: "E-50001", patientName: "Margaret Chen", mrn: "MRN-884721",
    date: "2026-03-05", provider: "Dr. Sarah Williams", type: "Follow-Up",
    department: "Internal Medicine", status: "completed",
    chiefComplaint: "Routine diabetes management follow-up. Reports increased thirst over past 2 weeks.",
    assessment: "HbA1c elevated at 8.2% (prev 7.1%). Fasting glucose 186 mg/dL. Blood pressure well-controlled at 128/78. BMI stable at 27.4. No signs of diabetic retinopathy on fundoscopic exam.",
    plan: "Increase Metformin to 1000mg BID. Add Jardiance 10mg daily. Repeat HbA1c in 3 months. Referral to diabetes educator. Dietary counseling provided. Return in 6 weeks.",
  },
  {
    id: "E-50002", patientName: "James Rodriguez", mrn: "MRN-773692",
    date: "2026-03-07", provider: "Dr. Michael Torres", type: "Urgent Visit",
    department: "Primary Care", status: "completed",
    chiefComplaint: "Acute exacerbation of asthma. Shortness of breath and wheezing for 3 days. Using rescue inhaler 4-5x daily.",
    assessment: "Bilateral expiratory wheezes. O2 sat 94% on room air. Peak flow 65% of personal best. No fever. CXR clear. Likely viral trigger.",
    plan: "Prednisone burst 40mg x 5 days. Increase Flovent to 220mcg BID. Albuterol nebulizer in office. Recheck in 48 hours. ER precautions given.",
  },
  {
    id: "E-50003", patientName: "Dorothy Washington", mrn: "MRN-551847",
    date: "2026-02-28", provider: "Dr. Sarah Williams", type: "Follow-Up",
    department: "Cardiology", status: "completed",
    chiefComplaint: "CHF management. Reports mild ankle edema, otherwise stable. Denies orthopnea or PND.",
    assessment: "NYHA Class II. BNP mildly elevated at 340. Cr stable at 1.8. EF 40% on last echo (stable). Mild bilateral pedal edema. Lungs clear.",
    plan: "Increase Lasix to 40mg daily. Continue Lisinopril 20mg, Metoprolol 50mg BID, Eliquis 5mg BID. Low sodium diet reinforced. Daily weights. Follow-up in 4 weeks. Repeat echo in 6 months.",
  },
  {
    id: "E-50004", patientName: "Robert Kim", mrn: "MRN-662914",
    date: "2026-03-08", provider: "Dr. Lisa Patel", type: "Follow-Up",
    department: "Psychiatry", status: "completed",
    chiefComplaint: "Medication management for MDD and GAD. PHQ-9 score 8 (improved from 14). Reports better sleep and energy.",
    assessment: "Significant improvement on current regimen. Mood is euthymic. Affect appropriate. No SI/HI. Sleep improved to 7 hrs/night. GAD-7 score 6.",
    plan: "Continue Lexapro 20mg daily. Continue Buspirone 10mg BID. Maintain weekly therapy sessions. Follow-up in 8 weeks. Crisis plan reviewed.",
  },
  {
    id: "E-50005", patientName: "David Patel", mrn: "MRN-116934",
    date: "2026-03-06", provider: "Dr. Michael Torres", type: "Follow-Up",
    department: "Gastroenterology", status: "completed",
    chiefComplaint: "Crohn's disease flare. Increased abdominal pain and 3-4 loose stools daily for past week.",
    assessment: "Mild tenderness in RLQ. No rebound or guarding. CRP elevated at 2.8. Calprotectin pending. No perianal disease. Weight stable.",
    plan: "Short course Budesonide 9mg daily x 8 weeks with taper. Continue Humira 40mg biweekly. Calprotectin and CBC in 2 weeks. GI diet modifications reviewed. Return in 4 weeks or sooner if worsening.",
  },
  {
    id: "E-50006", patientName: "Susan O'Brien", mrn: "MRN-448203",
    date: "2026-03-09", provider: "Dr. Lisa Patel", type: "Annual Wellness",
    department: "Primary Care", status: "scheduled",
    chiefComplaint: "Annual wellness exam and RA management review.",
    assessment: "", plan: "",
  },
  {
    id: "E-50007", patientName: "William Nakamura", mrn: "MRN-339175",
    date: "2026-03-10", provider: "Dr. Michael Torres", type: "New Consult",
    department: "Neurology", status: "scheduled",
    chiefComplaint: "Increasing migraine frequency — 8 episodes in past month. Current preventive inadequate.",
    assessment: "", plan: "",
  },
];

export const medications: Medication[] = [
  { id: "RX-100", patientName: "Adam Boyle", mrn: "MRN-990142", medication: "Cetirizine (Zyrtec)", dosage: "10mg", frequency: "Once daily", prescriber: "Dr. Sarah Williams", startDate: "2025-03-15", refills: 11, status: "active" },
  { id: "RX-101", patientName: "Adam Boyle", mrn: "MRN-990142", medication: "Meloxicam", dosage: "15mg", frequency: "Once daily PRN", prescriber: "Dr. Sarah Williams", startDate: "2025-12-10", refills: 3, status: "active" },
  { id: "RX-102", patientName: "Adam Boyle", mrn: "MRN-990142", medication: "Fluticasone Nasal Spray", dosage: "50mcg/spray", frequency: "2 sprays each nostril daily", prescriber: "Dr. Sarah Williams", startDate: "2025-03-15", refills: 5, status: "active" },
  { id: "RX-001", patientName: "Margaret Chen", mrn: "MRN-884721", medication: "Metformin", dosage: "1000mg", frequency: "Twice daily", prescriber: "Dr. Sarah Williams", startDate: "2026-03-05", refills: 5, status: "active" },
  { id: "RX-002", patientName: "Margaret Chen", mrn: "MRN-884721", medication: "Jardiance (Empagliflozin)", dosage: "10mg", frequency: "Once daily", prescriber: "Dr. Sarah Williams", startDate: "2026-03-05", refills: 5, status: "active" },
  { id: "RX-003", patientName: "Margaret Chen", mrn: "MRN-884721", medication: "Lisinopril", dosage: "20mg", frequency: "Once daily", prescriber: "Dr. Sarah Williams", startDate: "2025-06-15", refills: 3, status: "active" },
  { id: "RX-004", patientName: "James Rodriguez", mrn: "MRN-773692", medication: "Prednisone", dosage: "40mg", frequency: "Once daily x 5 days", prescriber: "Dr. Michael Torres", startDate: "2026-03-07", refills: 0, status: "active" },
  { id: "RX-005", patientName: "James Rodriguez", mrn: "MRN-773692", medication: "Flovent HFA", dosage: "220mcg", frequency: "Twice daily", prescriber: "Dr. Michael Torres", startDate: "2026-03-07", refills: 5, status: "active" },
  { id: "RX-006", patientName: "James Rodriguez", mrn: "MRN-773692", medication: "Albuterol HFA", dosage: "90mcg", frequency: "Every 4-6 hrs PRN", prescriber: "Dr. Michael Torres", startDate: "2025-01-10", refills: 11, status: "active" },
  { id: "RX-007", patientName: "Dorothy Washington", mrn: "MRN-551847", medication: "Furosemide (Lasix)", dosage: "40mg", frequency: "Once daily", prescriber: "Dr. Sarah Williams", startDate: "2026-02-28", refills: 5, status: "active" },
  { id: "RX-008", patientName: "Dorothy Washington", mrn: "MRN-551847", medication: "Metoprolol Succinate", dosage: "50mg", frequency: "Twice daily", prescriber: "Dr. Sarah Williams", startDate: "2025-08-12", refills: 4, status: "active" },
  { id: "RX-009", patientName: "Dorothy Washington", mrn: "MRN-551847", medication: "Apixaban (Eliquis)", dosage: "5mg", frequency: "Twice daily", prescriber: "Dr. Sarah Williams", startDate: "2025-04-20", refills: 5, status: "active" },
  { id: "RX-010", patientName: "Robert Kim", mrn: "MRN-662914", medication: "Escitalopram (Lexapro)", dosage: "20mg", frequency: "Once daily", prescriber: "Dr. Lisa Patel", startDate: "2025-09-01", refills: 5, status: "active" },
  { id: "RX-011", patientName: "Robert Kim", mrn: "MRN-662914", medication: "Buspirone", dosage: "10mg", frequency: "Twice daily", prescriber: "Dr. Lisa Patel", startDate: "2025-11-15", refills: 5, status: "active" },
  { id: "RX-012", patientName: "David Patel", mrn: "MRN-116934", medication: "Budesonide", dosage: "9mg", frequency: "Once daily (taper)", prescriber: "Dr. Michael Torres", startDate: "2026-03-06", refills: 0, status: "active" },
  { id: "RX-013", patientName: "David Patel", mrn: "MRN-116934", medication: "Adalimumab (Humira)", dosage: "40mg", frequency: "Every 2 weeks", prescriber: "Dr. Michael Torres", startDate: "2025-03-20", refills: 6, status: "active" },
  { id: "RX-014", patientName: "Susan O'Brien", mrn: "MRN-448203", medication: "Methotrexate", dosage: "15mg", frequency: "Once weekly", prescriber: "Dr. Michael Torres", startDate: "2025-05-10", refills: 5, status: "active" },
  { id: "RX-015", patientName: "Susan O'Brien", mrn: "MRN-448203", medication: "Levothyroxine", dosage: "75mcg", frequency: "Once daily", prescriber: "Dr. Michael Torres", startDate: "2024-08-22", refills: 5, status: "active" },
  { id: "RX-016", patientName: "Patricia Gonzalez", mrn: "MRN-225081", medication: "Tiotropium (Spiriva)", dosage: "18mcg", frequency: "Once daily", prescriber: "Dr. Sarah Williams", startDate: "2025-06-01", refills: 5, status: "active" },
];

export const labResults: LabResult[] = [
  {
    id: "L-100", patientName: "Adam Boyle", mrn: "MRN-990142",
    testName: "Annual Wellness Panel", orderedBy: "Dr. Sarah Williams",
    orderDate: "2025-12-10", resultDate: "2025-12-11", status: "completed",
    results: [
      { name: "Glucose, Fasting", value: "92", unit: "mg/dL", range: "70-100", flag: "normal" },
      { name: "Total Cholesterol", value: "198", unit: "mg/dL", range: "<200", flag: "normal" },
      { name: "LDL", value: "118", unit: "mg/dL", range: "<130", flag: "normal" },
      { name: "HDL", value: "52", unit: "mg/dL", range: ">40", flag: "normal" },
      { name: "Triglycerides", value: "140", unit: "mg/dL", range: "<150", flag: "normal" },
      { name: "TSH", value: "2.4", unit: "mIU/L", range: "0.4-4.0", flag: "normal" },
      { name: "Vitamin D, 25-Hydroxy", value: "28", unit: "ng/mL", range: "30-100", flag: "low" },
      { name: "CBC — WBC", value: "6.8", unit: "K/uL", range: "4.5-11.0", flag: "normal" },
      { name: "CBC — Hemoglobin", value: "15.4", unit: "g/dL", range: "13.5-17.5", flag: "normal" },
    ],
  },
  {
    id: "L-001", patientName: "Margaret Chen", mrn: "MRN-884721",
    testName: "Comprehensive Metabolic Panel", orderedBy: "Dr. Sarah Williams",
    orderDate: "2026-03-05", resultDate: "2026-03-06", status: "completed",
    results: [
      { name: "Glucose, Fasting", value: "186", unit: "mg/dL", range: "70-100", flag: "high" },
      { name: "BUN", value: "18", unit: "mg/dL", range: "7-20", flag: "normal" },
      { name: "Creatinine", value: "0.9", unit: "mg/dL", range: "0.6-1.2", flag: "normal" },
      { name: "eGFR", value: "82", unit: "mL/min", range: ">60", flag: "normal" },
      { name: "Sodium", value: "140", unit: "mEq/L", range: "136-145", flag: "normal" },
      { name: "Potassium", value: "4.2", unit: "mEq/L", range: "3.5-5.0", flag: "normal" },
      { name: "HbA1c", value: "8.2", unit: "%", range: "<7.0", flag: "high" },
    ],
  },
  {
    id: "L-002", patientName: "Dorothy Washington", mrn: "MRN-551847",
    testName: "BNP & Renal Panel", orderedBy: "Dr. Sarah Williams",
    orderDate: "2026-02-28", resultDate: "2026-03-01", status: "completed",
    results: [
      { name: "BNP", value: "340", unit: "pg/mL", range: "<100", flag: "high" },
      { name: "Creatinine", value: "1.8", unit: "mg/dL", range: "0.6-1.2", flag: "high" },
      { name: "eGFR", value: "38", unit: "mL/min", range: ">60", flag: "low" },
      { name: "Potassium", value: "4.8", unit: "mEq/L", range: "3.5-5.0", flag: "normal" },
      { name: "INR", value: "2.1", unit: "", range: "2.0-3.0", flag: "normal" },
    ],
  },
  {
    id: "L-003", patientName: "David Patel", mrn: "MRN-116934",
    testName: "Inflammatory Markers", orderedBy: "Dr. Michael Torres",
    orderDate: "2026-03-06", resultDate: "2026-03-07", status: "completed",
    results: [
      { name: "CRP", value: "2.8", unit: "mg/dL", range: "<0.5", flag: "high" },
      { name: "ESR", value: "28", unit: "mm/hr", range: "0-15", flag: "high" },
      { name: "WBC", value: "8.2", unit: "K/uL", range: "4.5-11.0", flag: "normal" },
      { name: "Hemoglobin", value: "13.8", unit: "g/dL", range: "13.5-17.5", flag: "normal" },
      { name: "Albumin", value: "3.6", unit: "g/dL", range: "3.5-5.5", flag: "normal" },
    ],
  },
  {
    id: "L-004", patientName: "James Rodriguez", mrn: "MRN-773692",
    testName: "CBC & CXR", orderedBy: "Dr. Michael Torres",
    orderDate: "2026-03-07", resultDate: "2026-03-07", status: "completed",
    results: [
      { name: "WBC", value: "11.4", unit: "K/uL", range: "4.5-11.0", flag: "high" },
      { name: "Hemoglobin", value: "15.2", unit: "g/dL", range: "13.5-17.5", flag: "normal" },
      { name: "Platelets", value: "245", unit: "K/uL", range: "150-400", flag: "normal" },
      { name: "Eosinophils", value: "6.2", unit: "%", range: "0-5", flag: "high" },
    ],
  },
  {
    id: "L-005", patientName: "Susan O'Brien", mrn: "MRN-448203",
    testName: "Rheumatology Panel & TSH", orderedBy: "Dr. Michael Torres",
    orderDate: "2026-03-09", resultDate: null, status: "pending",
    results: [],
  },
  {
    id: "L-006", patientName: "Margaret Chen", mrn: "MRN-884721",
    testName: "Lipid Panel", orderedBy: "Dr. Sarah Williams",
    orderDate: "2026-03-09", resultDate: null, status: "pending",
    results: [],
  },
];

export const claims: Claim[] = [
  { id: "CLM-8000", patientName: "Adam Boyle", mrn: "MRN-990142", serviceDate: "2026-03-03", provider: "Dr. Sarah Williams", cptCode: "99214", description: "Office Visit — Established Patient (Moderate)", billed: 250, allowed: 185, paid: 148, status: "paid", insurance: "Aetna PPO" },
  { id: "CLM-7999", patientName: "Adam Boyle", mrn: "MRN-990142", serviceDate: "2025-12-10", provider: "Dr. Sarah Williams", cptCode: "99214", description: "Office Visit — Established Patient (Moderate)", billed: 250, allowed: 185, paid: 148, status: "paid", insurance: "Aetna PPO" },
  { id: "CLM-7998", patientName: "Adam Boyle", mrn: "MRN-990142", serviceDate: "2025-12-10", provider: "Quest Diagnostics", cptCode: "80050", description: "General Health Panel", billed: 180, allowed: 65, paid: 52, status: "paid", insurance: "Aetna PPO" },
  { id: "CLM-8001", patientName: "Margaret Chen", mrn: "MRN-884721", serviceDate: "2026-03-05", provider: "Dr. Sarah Williams", cptCode: "99214", description: "Office Visit — Established Patient (Moderate)", billed: 250, allowed: 185, paid: 148, status: "paid", insurance: "Aetna PPO" },
  { id: "CLM-8002", patientName: "Margaret Chen", mrn: "MRN-884721", serviceDate: "2026-03-06", provider: "Quest Diagnostics", cptCode: "80053", description: "Comprehensive Metabolic Panel", billed: 120, allowed: 42, paid: 33.60, status: "paid", insurance: "Aetna PPO" },
  { id: "CLM-8003", patientName: "James Rodriguez", mrn: "MRN-773692", serviceDate: "2026-03-07", provider: "Dr. Michael Torres", cptCode: "99215", description: "Office Visit — Established Patient (High)", billed: 350, allowed: 265, paid: 212, status: "paid", insurance: "BCBS" },
  { id: "CLM-8004", patientName: "Dorothy Washington", mrn: "MRN-551847", serviceDate: "2026-02-28", provider: "Dr. Sarah Williams", cptCode: "99214", description: "Office Visit — Established Patient (Moderate)", billed: 250, allowed: 185, paid: 185, status: "paid", insurance: "Medicare Part B" },
  { id: "CLM-8005", patientName: "Robert Kim", mrn: "MRN-662914", serviceDate: "2026-03-08", provider: "Dr. Lisa Patel", cptCode: "90837", description: "Psychotherapy, 60 min", billed: 200, allowed: 155, paid: 124, status: "paid", insurance: "United Healthcare" },
  { id: "CLM-8006", patientName: "David Patel", mrn: "MRN-116934", serviceDate: "2026-03-06", provider: "Dr. Michael Torres", cptCode: "99214", description: "Office Visit — Established Patient (Moderate)", billed: 250, allowed: 185, paid: 0, status: "pending", insurance: "Aetna EPO" },
  { id: "CLM-8007", patientName: "Susan O'Brien", mrn: "MRN-448203", serviceDate: "2026-02-15", provider: "Dr. Michael Torres", cptCode: "99213", description: "Office Visit — Established Patient (Low)", billed: 150, allowed: 110, paid: 0, status: "denied", insurance: "Cigna HMO" },
  { id: "CLM-8008", patientName: "Susan O'Brien", mrn: "MRN-448203", serviceDate: "2026-02-15", provider: "Dr. Michael Torres", cptCode: "99213", description: "Office Visit — Resubmission with corrected modifier", billed: 150, allowed: 110, paid: 0, status: "appealed", insurance: "Cigna HMO" },
];

export const ehrStats = {
  totalPatients: 12847,
  encountersToday: 342,
  pendingLabs: 89,
  pendingClaims: 1247,
  avgWaitTime: "12 min",
  bedOccupancy: "87%",
  staffOnDuty: 1842,
  openReferrals: 426,
};
