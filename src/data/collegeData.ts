export type Language = 'en' | 'ur';

export const COLLEGE_MEDIA = {
  officialLogo: '/assets/aistudio/image_69bdd52a.png',
  collegeBanner: '/assets/aistudio/image_7143c3a8.png',
  heroCampus: '/images/college-campus.jpg',
  facultyGroup: '/assets/aistudio/927965843_1566567375492984_7096951283651939985_n_11275329.jpg',
  principalPortrait: '/images/principal-portrait.jpg',
  principalStudy: '/images/principal-portrait.jpg',
  vicePrincipalPortrait: '/assets/aistudio/image_8dfc069d.jpg',
  qariMushtaqPrincipal: '/assets/aistudio/Garden_Portrait_of_Two_Men_126266d3.jpg',
  vicePrincipalCampus: '/assets/aistudio/490843982_1069940741822319_8784973070917242863_n_55627560.jpg',
  entranceGroupFour: '/assets/aistudio/491041737_1069941418488918_1604139042061892595_n_309854bf.jpg',
  prizeDistributionPair: '/assets/aistudio/500546519_1099569315526128_7682805300829051086_n_e08d95b3.jpg',
  prizeDistributionTrio: '/assets/aistudio/500114109_1099570205526039_762552210396594046_n_edfcfb04.jpg',
  formalEventSeated: '/assets/aistudio/Two_Men_at_a_Formal_Event_0c18fb29.jpg',
} as const;

export const COLLEGE_INFO = {
  name: 'Govt. Associate College of Commerce, Jauharabad',
  shortName: 'GACC Jauharabad',
  urduName: 'گورنمنٹ ایسوسی ایٹ کالج آف کامرس، جوہرآباد',
  legacyNames: 'Formerly listed as Govt. College of Commerce / Govt. Institute of Commerce, Jauharabad',
  tagline: 'Building Knowledge. Inspiring Futures.',
  taglineUrdu: 'علم کی تعمیر، مستقبل کی روشنی',
  address: 'Near DHQ Hospital, Jauharabad, District Khushab, Punjab, Pakistan',
  addressUrdu: 'قریب ڈی ایچ کیو ہسپتال، جوہرآباد، ضلع خوشاب، پنجاب، پاکستان',
  phonePrimary: '0454-920038',
  phoneSecondary: '0307-8604516',
  whatsappNumber: '923078604516',
  email: 'gicjbd@yahoo.com',
  governingBody: 'Higher Education Department (HED), Government of Punjab',
  division: 'Sargodha Division · District Khushab',
  established: 'To Be Confirmed',
  officeHours: 'Monday – Saturday · Morning Shift (Exact timings to be confirmed at office)',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Govt+College+of+Commerce+Jauharabad+Khushab+Punjab+Pakistan&output=embed',
  mapExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=Govt+Associate+College+of+Commerce+Jauharabad+Khushab+Punjab+Pakistan',
  dataNote:
    'Publicly documented records are presented faithfully. Unverified details—including departmental faculty rosters, fee structures, exact admission deadlines, and institutional counts—are marked "To Be Confirmed" pending official verification from the college office.',
};

export interface ProgramCombination {
  shift: string;
  subjects: string;
  duration?: string;
}

export interface ProgramItem {
  id: string;
  code: string;
  title: string;
  urduTitle: string;
  level: string;
  duration: string;
  affiliation: string;
  status: string;
  summary: string;
  combinations: ProgramCombination[];
  subjects: string[];
  eligibility: string;
  feeNote: string;
  icon: 'calculator' | 'graduation' | 'laptop' | 'book';
  accent: 'navy' | 'royal' | 'emerald' | 'slate';
}

export const ACADEMIC_PROGRAMS: ProgramItem[] = [
  {
    id: 'd-com',
    code: 'D.Com',
    title: 'Diploma in Commerce',
    urduTitle: 'ڈپلومہ ان کامرس (ڈی کام)',
    level: 'Intermediate Equivalent · 1st Shift',
    duration: '2 Years · 1st Shift',
    affiliation: 'Punjab Board of Technical Education (PBTE), Lahore',
    status: 'Offered — 1st Shift',
    summary:
      'A 2-year vocational and commercial diploma offered in two specialized tracks—Accounting & Finance and English Shorthand—building career-ready office and financial skills.',
    combinations: [
      { shift: '1st Shift', subjects: 'Accounting and Finance', duration: '2 Years' },
      { shift: '1st Shift', subjects: 'English Shorthand', duration: '2 Years' },
    ],
    subjects: [
      'Accounting and Finance Track (2 Years)',
      'English Shorthand Track (2 Years)',
      'Principles of Accounting',
      'Business Mathematics & Statistics',
      'Commerce & Banking',
      'Principles of Economics',
      'English & Business Communication',
      'Urdu, Islamiat & Pakistan Studies',
    ],
    eligibility: 'Matriculation (SSC) or equivalent from a recognized board. Minimum marks threshold: To Be Confirmed.',
    feeNote: 'Government public-sector fee schedule — To Be Confirmed at college office.',
    icon: 'calculator',
    accent: 'navy',
  },
  {
    id: 'i-com',
    code: 'I.Com',
    title: 'I.Com (Commerce)',
    urduTitle: 'انٹرمیڈیٹ ان کامرس (آئی کام)',
    level: 'Intermediate (HSSC) · 1st Shift',
    duration: '2 Years · 1st Shift',
    affiliation: 'BISE Sargodha / Board Listing — To Be Confirmed',
    status: 'Offered — 1st Shift',
    summary:
      'Intermediate in Commerce equipping students with practical knowledge of financial accounting, banking, business mathematics, commerce principles, and business information technology.',
    combinations: [
      {
        shift: '1st Shift',
        subjects:
          'Business Information Technology, Business Mathematics and Statistics, Principles of Banking, Principles of Commerce, Financial Accounting',
        duration: '2 Years',
      },
    ],
    subjects: [
      'Business Information Technology',
      'Business Mathematics and Statistics',
      'Principles of Banking',
      'Principles of Commerce',
      'Financial Accounting',
      'Compulsory Languages & Islamic / Pakistan Studies',
    ],
    eligibility: 'Matriculation (SSC) or equivalent from a recognized board. Merit cut-off: To Be Confirmed.',
    feeNote: 'Government public-sector fee schedule — To Be Confirmed at college office.',
    icon: 'book',
    accent: 'slate',
  },
  {
    id: 'ics',
    code: 'ICS',
    title: 'ICS (General Science)',
    urduTitle: 'آئی سی ایس (جنرل سائنس)',
    level: 'Intermediate (HSSC) · 1st Shift',
    duration: '2 Years · 1st Shift',
    affiliation: 'BISE Sargodha / Board Listing — To Be Confirmed',
    status: 'Offered — 1st Shift',
    summary:
      'Intermediate in Computer Science (General Science) offered in two strong analytical combinations pairing Computer Science and Mathematics with either Economics or Physics.',
    combinations: [
      { shift: '1st Shift', subjects: 'Mathematics, Computer Science, Economics', duration: '2 Years' },
      { shift: '1st Shift', subjects: 'Physics, Mathematics, Computer Science', duration: '2 Years' },
    ],
    subjects: [
      'Computer Science',
      'Mathematics',
      'Economics (Combination 1)',
      'Physics (Combination 2)',
      'English & Urdu',
      'Islamiat & Pakistan Studies',
    ],
    eligibility: 'Matriculation (SSC) or equivalent from a recognized board. Minimum marks threshold: To Be Confirmed.',
    feeNote: 'Government public-sector fee schedule — To Be Confirmed at college office.',
    icon: 'laptop',
    accent: 'emerald',
  },
  {
    id: 'adp-commerce',
    code: 'ADP',
    title: 'Associate Degree Program (Commerce)',
    urduTitle: 'ایسوسی ایٹ ڈگری پروگرام (کامرس)',
    level: 'Undergraduate · 14-Year Track',
    duration: '2 Years · 1st Shift',
    affiliation: 'University of the Punjab, Lahore (Historic Listing) · Current Session Alignment To Be Confirmed',
    status: 'Offered — 1st Shift',
    summary:
      'A 2-year undergraduate commerce degree building strong foundations in corporate accounting, auditing, taxation, business law, finance, and management fundamentals.',
    combinations: [
      { shift: '1st Shift', subjects: 'Commerce', duration: '2 Years' },
    ],
    subjects: [
      'Financial & Advanced Accounting',
      'Cost & Managerial Accounting',
      'Auditing & Assurance',
      'Business Taxation',
      'Mercantile & Corporate Law',
      'Business Finance & Economics',
      'Marketing & Principles of Management',
      'Computer Applications in Business',
    ],
    eligibility: 'Intermediate (I.Com / D.Com / ICS / F.A / F.Sc) or equivalent. Merit cut-off: To Be Confirmed.',
    feeNote: 'As notified by HED Punjab & affiliating university — To Be Confirmed.',
    icon: 'graduation',
    accent: 'royal',
  },
  {
    id: 'fa-it',
    code: 'FA-IT',
    title: 'FA-IT',
    urduTitle: 'ایف اے — آئی ٹی',
    level: 'Intermediate (HSSC) · 1st Shift',
    duration: '1st Shift · Duration To Be Confirmed',
    affiliation: 'BISE Sargodha / Board Listing — To Be Confirmed',
    status: 'Offered — 1st Shift',
    summary:
      'Intermediate humanities and information technology combination blending practical Computer Science with Health & Physical Education and Library Science.',
    combinations: [
      {
        shift: '1st Shift',
        subjects: 'Computer Science, Health and Physical Education, Library Science',
      },
    ],
    subjects: [
      'Computer Science',
      'Health and Physical Education',
      'Library Science',
      'English & Urdu',
      'Islamiat & Pakistan Studies',
    ],
    eligibility: 'Matriculation (SSC) or equivalent from a recognized board. Exact schedule: To Be Confirmed.',
    feeNote: 'Government public-sector fee schedule — To Be Confirmed at college office.',
    icon: 'book',
    accent: 'navy',
  },
  {
    id: 'dit',
    code: 'DIT',
    title: 'DIT (Diploma in Information Technology)',
    urduTitle: 'ڈپلومہ ان انفارمیشن ٹیکنالوجی (ڈی آئی ٹی)',
    level: 'Technical / IT Track · 1st Shift',
    duration: '1st Shift · Duration To Be Confirmed',
    affiliation: 'Punjab Board of Technical Education (PBTE), Lahore (To Be Confirmed)',
    status: 'Offered — 1st Shift',
    summary:
      'Applied computing and technical track offered in two subject combinations combining Computer Science and Mathematics with either Physics or Economics.',
    combinations: [
      { shift: '1st Shift', subjects: 'Physics, Mathematics, Computer Science' },
      { shift: '1st Shift', subjects: 'Mathematics, Computer Science, Economics' },
    ],
    subjects: [
      'Computer Science',
      'Mathematics',
      'Physics (Combination 1)',
      'Economics (Combination 2)',
      'Applied Practical Computing',
    ],
    eligibility: 'Matriculation (SSC) or equivalent. Exact duration & session dates: To Be Confirmed at college office.',
    feeNote: 'Fee schedule — To Be Confirmed at college office.',
    icon: 'laptop',
    accent: 'emerald',
  },
];

export interface WhyChooseItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: 'shield' | 'book' | 'users' | 'laptop' | 'compass';
}

export const WHY_CHOOSE_ITEMS: WhyChooseItem[] = [
  {
    id: 'public-mandate',
    number: '01',
    title: 'Accessible Public-Sector Education',
    description:
      'Operating under the Higher Education Department, Government of Punjab, delivering disciplined commerce instruction without prohibitive private tuition burdens.',
    icon: 'shield',
  },
  {
    id: 'commerce-focus',
    number: '02',
    title: 'Specialized Commerce Curriculum',
    description:
      'Dedicated academic focus on accounting, taxation, economics, commercial law, and business communication rather than diluted generalist tracks.',
    icon: 'book',
  },
  {
    id: 'faculty-guidance',
    number: '03',
    title: 'Structured Faculty Mentorship',
    description:
      'Instruction aligned with PBTE Lahore and university syllabi, emphasizing regular classroom rigor, exam preparation, and ethical conduct.',
    icon: 'users',
  },
  {
    id: 'practical-it',
    number: '04',
    title: 'Applied & Digital Readiness',
    description:
      'Integration of computing, office productivity, and commercial practice skills to prepare graduates for banking, accounting, and public administration.',
    icon: 'laptop',
  },
  {
    id: 'career-pathways',
    number: '05',
    title: 'Clear Academic Progression',
    description:
      'Seamless pathways from intermediate-equivalent commerce credentials into ADP Commerce, BS Commerce/BBA, banking exams, and professional accounting studies.',
    icon: 'compass',
  },
];

export interface StatItem {
  id: string;
  label: string;
  value: number | null;
  suffix?: string;
  displayText: string;
  note: string;
}

export const COLLEGE_STATS: StatItem[] = [
  {
    id: 'programs',
    label: 'Programs Offered',
    value: 6,
    suffix: '',
    displayText: '6',
    note: 'D.Com, I.Com, ICS, ADP Commerce, FA-IT & DIT (1st Shift)',
  },
  {
    id: 'students',
    label: 'Enrolled Students',
    value: null,
    displayText: 'To Be Confirmed',
    note: 'Official annual enrollment register pending',
  },
  {
    id: 'faculty',
    label: 'Faculty Members',
    value: null,
    displayText: 'To Be Confirmed',
    note: 'Updated HED Punjab sanctioned posts pending',
  },
  {
    id: 'achievements',
    label: 'Board Distinctions',
    value: null,
    displayText: 'To Be Confirmed',
    note: 'Verified PBTE & university gazette record pending',
  },
];

export interface NoticeItem {
  id: string;
  category: 'Admissions' | 'Examinations' | 'Events' | 'Official Notice';
  date: string;
  title: string;
  excerpt: string;
  body: string;
  fileName: string;
  status: string;
}

export const NOTICES: NoticeItem[] = [
  {
    id: 'notice-admissions-cycle',
    category: 'Admissions',
    date: 'To Be Confirmed',
    title: 'Annual Admission Schedule — D.Com & ADP Commerce',
    excerpt:
      'Official commencement dates, merit list announcements, and seat allocations follow the annual HED Punjab and affiliating board/university calendars.',
    body:
      'GOVT. ASSOCIATE COLLEGE OF COMMERCE, JAUHARABAD\n' +
      'Office of the Principal · Near DHQ Hospital, Jauharabad, District Khushab\n\n' +
      'NOTICE: ADMISSION SCHEDULE INQUIRY\n' +
      'Exact opening and closing dates for D.Com, DIT, I.Com, and ADP Commerce admissions are released annually by the Higher Education Department (Punjab), PBTE Lahore, and the affiliating university.\n\n' +
      'Status: To Be Confirmed for the current academic session.\n' +
      'Required Documents (Standard Checklist):\n' +
      '- SSC (Matric) / HSSC Result Card & Certificate copies\n' +
      '- Character Certificate from last attended institution\n' +
      '- CNIC / B-Form of Applicant & Father/Guardian\n' +
      '- Recent Passport-Size Photographs\n' +
      '- Migration / NOC Certificate (if applicable)\n\n' +
      'For verified dates and fee challan issuance, contact the College Office:\n' +
      'Phone: 0454-920038 / 0307-8604516 | Email: gicjbd@yahoo.com',
    fileName: 'GACC_Jauharabad_Admission_Checklist.txt',
    status: 'Pending Session Dates',
  },
  {
    id: 'notice-pbte-exams',
    category: 'Examinations',
    date: 'To Be Confirmed',
    title: 'PBTE Annual & Supplementary Examination Date Sheets',
    excerpt:
      'Students enrolled in PBTE-affiliated diploma programs are advised to verify roll number slips, practical schedules, and exam center notices directly with the Examination Branch.',
    body:
      'GOVT. ASSOCIATE COLLEGE OF COMMERCE, JAUHARABAD\n' +
      'Examination Branch Notice\n\n' +
      'Subject: PBTE Lahore Examination Guidance\n' +
      'Roll number slips, practical timetables, and center notifications are issued solely by the Punjab Board of Technical Education (PBTE), Lahore.\n\n' +
      'Exact Date Sheet: To Be Confirmed.\n' +
      'Students should regularly visit the college notice board and verify their registration status before examination deadlines.\n\n' +
      'Contact: 0454-920038 | Near DHQ Hospital, Jauharabad.',
    fileName: 'GACC_Jauharabad_Exam_Advisory.txt',
    status: 'Official Advisory',
  },
  {
    id: 'notice-academic-orientation',
    category: 'Events',
    date: 'To Be Confirmed',
    title: 'New Session Orientation & Departmental Briefing',
    excerpt:
      'Newly admitted students attend an introductory orientation covering timetable allocations, library membership, uniform standards, and attendance policy.',
    body:
      'GOVT. ASSOCIATE COLLEGE OF COMMERCE, JAUHARABAD\n' +
      'Student Affairs & Orientation Notice\n\n' +
      'Event: Academic Session Orientation\n' +
      'Date & Venue: To Be Confirmed at the College Notice Board.\n\n' +
      'Agenda:\n' +
      '- Address by the Office of the Principal\n' +
      '- Introduction to Commerce, Accounting & IT Departments\n' +
      '- Library card issuance & attendance requirements\n' +
      '- Discipline & campus code of conduct\n\n' +
      'Office: Near DHQ Hospital, Jauharabad, District Khushab.',
    fileName: 'GACC_Jauharabad_Orientation_Brief.txt',
    status: 'Upcoming Cycle',
  },
  {
    id: 'notice-scholarship-desk',
    category: 'Official Notice',
    date: 'To Be Confirmed',
    title: 'Government Scholarship & Fee Concession Guidance',
    excerpt:
      'Eligible deserving and merit-based students may consult the college clerical office regarding Punjab Educational Endowment Fund (PEEF) and provincial scholarship schemes.',
    body:
      'GOVT. ASSOCIATE COLLEGE OF COMMERCE, JAUHARABAD\n' +
      'Official Information Circular\n\n' +
      'Subject: Scholarship & Financial Assistance Desk\n' +
      'Specific scholarship quotas, eligibility thresholds, and application windows are notified each year by the Government of Punjab and PEEF.\n\n' +
      'Current Window: To Be Confirmed.\n' +
      'Students are advised to keep domicile, income certificate, and academic transcripts ready for verification.\n\n' +
      'Contact: 0454-920038 | gicjbd@yahoo.com',
    fileName: 'GACC_Jauharabad_Scholarship_Info.txt',
    status: 'Information Circular',
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Campus' | 'Leadership' | 'Faculty & Staff' | 'Events';
  image: string;
  caption: string;
  span?: 'tall' | 'wide' | 'normal';
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Govt. Associate College of Commerce Campus',
    category: 'Campus',
    image: COLLEGE_MEDIA.heroCampus,
    caption: 'Official photograph of the red-brick campus facade — Govt. Associate College of Commerce, Jauharabad.',
    span: 'wide',
  },
  {
    id: 'gal-2',
    title: 'Office of the Principal',
    category: 'Leadership',
    image: COLLEGE_MEDIA.principalPortrait,
    caption: 'Official portrait — Malik Amir Abbas Awan, Principal, Government Associate College of Commerce, Jauharabad.',
    span: 'tall',
  },
  {
    id: 'gal-3',
    title: 'Faculty & Staff at Main Entrance',
    category: 'Faculty & Staff',
    image: COLLEGE_MEDIA.facultyGroup,
    caption: 'Faculty & Staff — Govt. Associate College of Commerce, Jauharabad.',
    span: 'wide',
  },
  {
    id: 'gal-7',
    title: 'Prof. Qari Mushtaq Anwar & Principal Amir Abbas',
    category: 'Leadership',
    image: COLLEGE_MEDIA.qariMushtaqPrincipal,
    caption: 'Prof. Qari Mushtaq Anwar & Principal Amir Abbas — Govt. Associate College of Commerce, Jauharabad.',
    span: 'tall',
  },
  {
    id: 'gal-8',
    title: 'Vice Principal Prof. Waqar Hussain Malik',
    category: 'Leadership',
    image: COLLEGE_MEDIA.vicePrincipalCampus,
    caption: 'Vice Principal Prof. Waqar Hussain Malik on campus grounds — Govt. Associate College of Commerce, Jauharabad.',
    span: 'tall',
  },
  {
    id: 'gal-9',
    title: 'Faculty & Colleagues at College Entrance',
    category: 'Faculty & Staff',
    image: COLLEGE_MEDIA.entranceGroupFour,
    caption: 'Faculty members and colleagues gathered outside the main college building — Govt. Associate College of Commerce, Jauharabad.',
    span: 'normal',
  },
  {
    id: 'gal-10',
    title: 'Annual Prize Distribution — Shield of Honour',
    category: 'Events',
    image: COLLEGE_MEDIA.prizeDistributionPair,
    caption: 'Principal Malik Amir Abbas Awan presenting a Shield of Honour during the Annual Prize Distribution Ceremony — Govt. Associate College of Commerce, Jauharabad.',
    span: 'tall',
  },
  {
    id: 'gal-11',
    title: 'Shield Presentation at Annual Ceremony',
    category: 'Events',
    image: COLLEGE_MEDIA.prizeDistributionTrio,
    caption: 'Presentation of the Shield of Honour at the Annual Prize Distribution Ceremony — Govt. Associate College of Commerce, Jauharabad.',
    span: 'wide',
  },
  {
    id: 'gal-12',
    title: 'Faculty & Staff at College Event',
    category: 'Events',
    image: COLLEGE_MEDIA.formalEventSeated,
    caption: 'Faculty members seated during a formal college function — Govt. Associate College of Commerce, Jauharabad.',
    span: 'wide',
  },
];

export interface CampusLifeSlide {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  icon: 'building' | 'book' | 'laptop' | 'users';
}

export const CAMPUS_LIFE_SLIDES: CampusLifeSlide[] = [
  {
    id: 'life-1',
    index: '01',
    title: 'Classrooms & Academic Grounds',
    subtitle: 'Academic Environment',
    description:
      'Located near DHQ Hospital in Jauharabad, the campus offers a focused, accessible public-sector environment for learners from across District Khushab.',
    icon: 'building',
  },
  {
    id: 'life-2',
    index: '02',
    title: 'Library & Guided Study',
    subtitle: 'Intellectual Rigor',
    description:
      'Dedicated reading discipline grounded in standard textbooks for accounting, economics, banking, business law, and statistical analysis.',
    icon: 'book',
  },
  {
    id: 'life-3',
    index: '03',
    title: 'Computer Lab & Digital Skills',
    subtitle: 'Applied Computing',
    description:
      'Structured practical exposure to spreadsheets, business documentation, and modern information technology aligned with contemporary commerce roles.',
    icon: 'laptop',
  },
  {
    id: 'life-4',
    index: '04',
    title: 'Student Facilities & Activities',
    subtitle: 'Student Development',
    description:
      'Co-curricular activities cultivating public speaking, ethical business reasoning, civic responsibility, and teamwork beyond examinations.',
    icon: 'users',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Where is Govt. Associate College of Commerce, Jauharabad located?',
    answer:
      'The college is situated near DHQ Hospital, Jauharabad, District Khushab, Punjab, Pakistan. You can open the interactive map in the Contact page or footer for direct directions.',
  },
  {
    id: 'faq-2',
    question: 'Which academic programs are listed for the institution?',
    answer:
      'The college offers 6 programs in 1st Shift: D.Com (Accounting & Finance / English Shorthand), I.Com (Commerce), ICS (General Science — Economics or Physics combinations), Associate Degree Program (Commerce), FA-IT, and DIT (Physics or Economics combinations). Confirm current session dates at 0454-920038.',
  },
  {
    id: 'faq-3',
    question: 'Who is the current Principal and what are the official faculty details?',
    answer:
      'The Principal of Govt. Associate College of Commerce, Jauharabad is Malik Amir Abbas Awan. Individual departmental faculty rosters remain marked "To Be Confirmed" until verified directly from the college office.',
  },
  {
    id: 'faq-4',
    question: 'What are the admission dates and exact fee structures?',
    answer:
      'Admission schedules, merit lists, and government fee challans are issued annually in accordance with HED Punjab, PBTE Lahore, and affiliating university notifications. Specific dates and fee figures are currently marked "To Be Confirmed" here to prevent outdated information.',
  },
  {
    id: 'faq-5',
    question: 'Which boards and universities are associated with the college?',
    answer:
      'Vocational and diploma commerce tracks (such as D.Com) fall under the Punjab Board of Technical Education (PBTE), Lahore. Undergraduate commerce affiliation has historically been listed with the University of the Punjab, Lahore, while the college sits geographically within the Sargodha Division. Confirm program-specific affiliation during admission.',
  },
  {
    id: 'faq-6',
    question: 'How can I submit an admission enquiry online?',
    answer:
      'Use the Admission Enquiry Form on the Admissions or Contact page. Your enquiry is validated immediately, recorded locally for your reference, and provides a one-click option to send the structured summary directly via WhatsApp or email (gicjbd@yahoo.com).',
  },
];

export interface DepartmentItem {
  id: string;
  name: string;
  focus: string;
  head: string;
  facultyCount: string;
  courses: string[];
}

export const DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'dept-accounting',
    name: 'Department of Accounting & Finance',
    focus: 'Financial accounting, cost accounting, auditing, corporate finance, and income/sales taxation.',
    head: 'To Be Confirmed',
    facultyCount: 'To Be Confirmed',
    courses: ['D.Com Part I & II', 'ADP Commerce'],
  },
  {
    id: 'dept-commerce',
    name: 'Department of Commerce & Management',
    focus: 'Principles of commerce, banking operations, mercantile law, marketing, and business organization.',
    head: 'To Be Confirmed',
    facultyCount: 'To Be Confirmed',
    courses: ['D.Com', 'ADP Commerce', 'I.Com (Confirm)'],
  },
  {
    id: 'dept-economics',
    name: 'Department of Economics & Mathematics',
    focus: 'Micro/macroeconomics, Pakistan economy, business mathematics, and applied statistics.',
    head: 'To Be Confirmed',
    facultyCount: 'To Be Confirmed',
    courses: ['D.Com', 'ADP Commerce'],
  },
  {
    id: 'dept-it',
    name: 'Department of Computer Science & IT',
    focus: 'Office automation, spreadsheet accounting, database basics, and workplace computing skills.',
    head: 'To Be Confirmed',
    facultyCount: 'To Be Confirmed',
    courses: ['DIT (Confirm Session)', 'Computer Applications'],
  },
  {
    id: 'dept-humanities',
    name: 'Department of Languages & Humanities',
    focus: 'Business English, communication, Urdu literature, Islamic Studies, and Pakistan Studies.',
    head: 'To Be Confirmed',
    facultyCount: 'To Be Confirmed',
    courses: ['All Programs (Compulsory)'],
  },
];

export const STUDENT_SOCIETIES = [
  {
    id: 'soc-1',
    title: 'Commerce & Finance Society',
    description: 'Encourages analytical thinking around banking, accounting standards, budgeting, and local enterprise.',
    coordinator: 'To Be Confirmed',
  },
  {
    id: 'soc-2',
    title: 'Literary & Debating Circle',
    description: 'Develops bilingual public speaking, essay writing, parliamentary debate, and Qirat/Naat competitions.',
    coordinator: 'To Be Confirmed',
  },
  {
    id: 'soc-3',
    title: 'IT & Digital Literacy Forum',
    description: 'Promotes practical spreadsheet modeling, document formatting, and responsible digital citizenship.',
    coordinator: 'To Be Confirmed',
  },
  {
    id: 'soc-4',
    title: 'Sports & Character Building Committee',
    description: 'Coordinates annual athletics, cricket/badminton fixtures, and community discipline initiatives.',
    coordinator: 'To Be Confirmed',
  },
];

export const UI_COPY = {
  en: {
    brandShort: 'GACC Jauharabad',
    nav: {
      home: 'Home',
      about: 'About',
      institution: 'Institution',
      principal: 'Principal & Admin',
      faculty: 'Faculty & Staff',
      academics: 'Academics',
      admissions: 'Admissions',
      studentCorner: 'Student Corner',
      news: 'News & Events',
      gallery: 'Gallery',
      contact: 'Contact',
    },
    applyNow: 'Apply Now',
    exploreCollege: 'Explore College',
    admissionsBtn: 'Admissions',
    learnMore: 'Learn More',
    contactCollege: 'Contact College',
    searchPlaceholder: 'Search programs, notices, FAQs, pages…',
    officialPortal: 'Official Public-Sector Institution · District Khushab, Punjab',
    heroTitle: 'Govt. Associate College of Commerce, Jauharabad',
    heroTagline: 'Building Knowledge. Inspiring Futures.',
    heroSub:
      'Dedicated public-sector commerce, accounting, and information technology education serving Jauharabad and District Khushab under the Higher Education Department, Punjab.',
    noticeTicker: 'Admissions & session dates are notified annually — verify current schedule with the college office.',
    introKicker: 'Institutional Introduction',
    introTitle: 'A Foundation of Discipline, Integrity & Commercial Scholarship',
    principalKicker: 'Office of the Principal',
    principalTitle: 'Leadership Statement',
    programsKicker: 'Academic Portfolio',
    programsTitle: 'Programs Built for Commerce & Career Readiness',
    whyKicker: 'Institutional Strengths',
    whyTitle: 'Why Students Choose Our College',
    statsKicker: 'Verified Record',
    statsTitle: 'College Overview & Transparency Ledger',
    campusKicker: 'Campus Experience',
    campusTitle: 'Inside the Academic Environment',
    newsKicker: 'Official Dispatches',
    newsTitle: 'News, Notices & Announcements',
    galleryKicker: 'Visual Archive',
    galleryTitle: 'Campus & Academic Gallery',
    ctaTitle: 'Your Future Starts Here.',
    ctaSub:
      'Take the first step toward a respected career in accounting, finance, banking, business administration, or information technology.',
    footerNote:
      'Affiliations and session schedules follow official Higher Education Department (Punjab), PBTE Lahore, and university notifications.',
  },
  ur: {
    brandShort: 'کالج آف کامرس جوہرآباد',
    nav: {
      home: 'صفحہ اول',
      about: 'ہمارے بارے میں',
      institution: 'ادارہ',
      principal: 'پرنسپل و انتظامیہ',
      faculty: 'اساتذہ و عملہ',
      academics: 'تعلیمی پروگرام',
      admissions: 'داخلے',
      studentCorner: 'طلبہ کارنر',
      news: 'خبریں و اعلانات',
      gallery: 'گیلری',
      contact: 'رابطہ کریں',
    },
    applyNow: 'ابھی درخواست دیں',
    exploreCollege: 'کالج دیکھیں',
    admissionsBtn: 'داخلے',
    learnMore: 'مزید جانیں',
    contactCollege: 'کالج سے رابطہ',
    searchPlaceholder: 'پروگرام، نوٹس، سوالات تلاش کریں…',
    officialPortal: 'سرکاری تعلیمی ادارہ · ضلع خوشاب، پنجاب',
    heroTitle: 'گورنمنٹ ایسوسی ایٹ کالج آف کامرس، جوہرآباد',
    heroTagline: 'علم کی تعمیر، مستقبل کی روشنی',
    heroSub:
      'محکمہ ہائر ایجوکیشن پنجاب کے تحت جوہرآباد اور ضلع خوشاب میں کامرس، اکاؤنٹنگ اور انفارمیشن ٹیکنالوجی کی معیاری سرکاری تعلیم کا مرکز۔',
    noticeTicker: 'داخلوں اور سیشن کی تاریخوں کا سالانہ اعلان ہوتا ہے — تصدیق کے لیے کالج دفتر سے رابطہ کریں۔',
    introKicker: 'ادارے کا تعارف',
    introTitle: 'نظم و ضبط، دیانت اور تجارتی علم کی مضبوط بنیاد',
    principalKicker: 'دفتر پرنسپل',
    principalTitle: 'قیادت کا پیغام',
    programsKicker: 'تعلیمی شعبہ جات',
    programsTitle: 'کامرس اور کیریئر کے لیے معیاری پروگرامز',
    whyKicker: 'ادارے کی خصوصیات',
    whyTitle: 'طلبہ ہمیں کیوں منتخب کرتے ہیں',
    statsKicker: 'مصدقہ ریکارڈ',
    statsTitle: 'کالج کا جائزہ اور شفاف اعداد و شمار',
    campusKicker: 'کیمپس لائف',
    campusTitle: 'تعلیمی ماحول کی جھلک',
    newsKicker: 'سرکاری اعلانات',
    newsTitle: 'خبریں، نوٹس اور امتحانی اطلاعات',
    galleryKicker: 'تصویری ذخیرہ',
    galleryTitle: 'کیمپس اور تعلیمی گیلری',
    ctaTitle: 'آپ کا مستقبل یہاں سے شروع ہوتا ہے۔',
    ctaSub:
      'اکاؤنٹنگ، فنانس، بینکنگ، بزنس ایڈمنسٹریشن یا آئی ٹی میں روشن مستقبل کی طرف پہلا قدم اٹھائیں۔',
    footerNote:
      'الحاق اور سیشن کا شیڈول محکمہ ہائر ایجوکیشن پنجاب، پی بی ٹی ای لاہور اور متعلقہ یونیورسٹی کے سرکاری نوٹیفکیشن کے تابع ہیں۔',
  },
} as const;
