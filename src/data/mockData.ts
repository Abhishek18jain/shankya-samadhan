import type {
  Answer,
  Category,
  Punyarjak,
  Session,
  Submission,
} from '../types';

/**
 * Structural placeholder data only.
 * No religious teachings, authentic transcripts, or fabricated statistics are included.
 * Replace with verified editorial records when backend/CMS integration begins.
 */

export const mockCategories: Category[] = [
  {
    id: 'cat-01',
    slug: 'daily-conduct',
    name: {
      hi: 'दैनिक आचार एवं साधना',
      en: 'Daily Conduct & Practice',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] दैनिक जीवन, नियम और आचार से जुड़े सत्यापित प्रश्न।',
      en: '[Placeholder description] Verified questions relating to daily conduct and discipline.',
    },
    displayOrder: 1,
  },
  {
    id: 'cat-02',
    slug: 'core-principles',
    name: {
      hi: 'तत्वज्ञान एवं सिद्धांत',
      en: 'Core Principles & Philosophy',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] मूल सिद्धांतों और दार्शनिक विषयों पर संपादित उत्तर।',
      en: '[Placeholder description] Verified editorial answers on foundational principles.',
    },
    displayOrder: 2,
  },
  {
    id: 'cat-03',
    slug: 'family-and-society',
    name: {
      hi: 'परिवार एवं समाज',
      en: 'Family & Society',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] पारिवारिक दायित्वों एवं सामाजिक व्यवहार संबंधी जिज्ञासाएँ।',
      en: '[Placeholder description] Questions addressing family responsibilities and community life.',
    },
    displayOrder: 3,
  },
  {
    id: 'cat-04',
    slug: 'study-and-reflection',
    name: {
      hi: 'स्वाध्याय एवं अध्ययन',
      en: 'Study & Self-Reflection',
    },
    description: {
      hi: '[प्लेसहोल्डर विवरण] स्वाध्याय विधि, ग्रंथ अध्ययन और चिंतन से संबंधित प्रश्न।',
      en: '[Placeholder description] Guidance placeholders on study methods and reflection.',
    },
    displayOrder: 4,
  },
];

export const mockSessions: Session[] = [
  {
    id: 'ses-2026-10-01',
    code: 'SES-2026-10-01',
    title: {
      hi: '[नमूना सत्र 01] अक्टूबर 2026 — प्रथम सत्र',
      en: '[Sample Session 01] October 2026 — Opening Session',
    },
    date: '2026-10-12',
    location: {
      hi: '[प्लेसहोल्डर स्थान 01]',
      en: '[Placeholder Venue 01]',
    },
    youtubeUrl: 'https://www.youtube.com/watch?v=PLACEHOLDER_SESSION_01',
    youtubeVideoId: 'PLACEHOLDER_SESSION_01',
    status: 'published',
    notes: {
      hi: 'सत्र से संबंधित संपादकीय टिप्पणी प्लेसहोल्डर।',
      en: 'Editorial session notes placeholder.',
    },
    createdAt: '2026-10-12T10:00:00Z',
  },
  {
    id: 'ses-2026-10-02',
    code: 'SES-2026-10-02',
    title: {
      hi: '[नमूना सत्र 02] अक्टूबर 2026 — द्वितीय सत्र',
      en: '[Sample Session 02] October 2026 — Second Session',
    },
    date: '2026-10-26',
    location: {
      hi: '[प्लेसहोल्डर स्थान 02]',
      en: '[Placeholder Venue 02]',
    },
    youtubeUrl: 'https://www.youtube.com/watch?v=PLACEHOLDER_SESSION_02',
    youtubeVideoId: 'PLACEHOLDER_SESSION_02',
    status: 'published',
    notes: {
      hi: 'सत्र से संबंधित संपादकीय टिप्पणी प्लेसहोल्डर।',
      en: 'Editorial session notes placeholder.',
    },
    createdAt: '2026-10-26T10:00:00Z',
  },
  {
    id: 'ses-2026-11-01',
    code: 'SES-2026-11-01',
    title: {
      hi: '[नमूना सत्र 03] नवंबर 2026 — तृतीय सत्र',
      en: '[Sample Session 03] November 2026 — Third Session',
    },
    date: '2026-11-09',
    location: {
      hi: '[प्लेसहोल्डर स्थान 03]',
      en: '[Placeholder Venue 03]',
    },
    youtubeUrl: 'https://www.youtube.com/watch?v=PLACEHOLDER_SESSION_03',
    youtubeVideoId: 'PLACEHOLDER_SESSION_03',
    status: 'published',
    notes: {
      hi: 'सत्र से संबंधित संपादकीय टिप्पणी प्लेसहोल्डर।',
      en: 'Editorial session notes placeholder.',
    },
    createdAt: '2026-11-09T09:00:00Z',
  },
  {
    id: 'ses-2026-12-01',
    code: 'SES-2026-12-01',
    title: {
      hi: '[नमूना सत्र 04] दिसंबर 2026 — चतुर्थ सत्र',
      en: '[Sample Session 04] December 2026 — Fourth Session',
    },
    date: '2026-12-07',
    location: {
      hi: '[प्लेसहोल्डर स्थान 04]',
      en: '[Placeholder Venue 04]',
    },
    youtubeUrl: 'https://www.youtube.com/watch?v=PLACEHOLDER_SESSION_04',
    youtubeVideoId: 'PLACEHOLDER_SESSION_04',
    status: 'draft',
    description:
      '[Placeholder Description] December 2026 session currently being transcribed and timestamped before publication.',
    createdAt: '2026-12-07T09:00:00Z',
  },
];

export const mockAnswers: Answer[] = [
  {
    id: 'ans-001',
    sessionId: 'ses-2026-10-01',
    categoryId: 'cat-01',
    question: {
      hi: '[नमूना प्रश्न 01] दैनिक आचार एवं नियमित साधना से जुड़ा संपादकीय प्लेसहोल्डर प्रश्न यहाँ प्रदर्शित होगा?',
      en: '[Sample Question 01] Editorial placeholder question concerning daily conduct and discipline appears here?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 01] यह केवल संरचनात्मक प्लेसहोल्डर पाठ है। अक्टूबर 2026 से आयोजित सत्रों के सत्यापित एवं संपादित लिखित उत्तर संपादकीय समिति द्वारा यहाँ प्रकाशित किए जाएंगे। इस अनुभाग का उद्देश्य हिंदी देवनागरी पाठ की पठनीयता, पंक्ति अंतराल और पठन अनुभव का प्रदर्शन करना है।',
      en: '[Sample Verified Answer 01] Structural placeholder text only. Official verified written answers transcribed from sessions held from October 2026 onward will be published here after editorial review. This placeholder demonstrates the clean editorial typography, generous line spacing, and calm reading cadence.',
    },
    startTime: 862,
    endTime: 1095,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-10-14T12:00:00Z',
    revisions: [
      {
        id: 'rev-001-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-10-13T09:30:00Z',
        summary: 'Initial structural draft entry',
      },
      {
        id: 'rev-001-2',
        version: 2,
        editedBy: 'Editorial Reviewer Placeholder',
        editedAt: '2026-10-14T12:00:00Z',
        summary: 'Verified and marked published (placeholder)',
      },
    ],
    createdAt: '2026-10-13T09:30:00Z',
    updatedAt: '2026-10-14T12:00:00Z',
  },
  {
    id: 'ans-002',
    sessionId: 'ses-2026-10-01',
    categoryId: 'cat-02',
    question: {
      hi: '[नमूना प्रश्न 02] तत्वज्ञान एवं मूल सिद्धांत श्रेणी के अंतर्गत द्वितीय प्लेसहोल्डर प्रश्न?',
      en: '[Sample Question 02] Second structural placeholder question under Core Principles & Philosophy?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 02] यह संरचनात्मक प्लेसहोल्डर प्रविष्टि केवल लेआउट, श्रेणी फ़िल्टर और समय-चिह्नित वीडियो एकीकरण की पुष्टि हेतु रखी गई है। वास्तविक प्रमाणित सामग्री प्रकाशन चरण में जोड़ी जाएगी।',
      en: '[Sample Verified Answer 02] This structural placeholder entry exists strictly to validate layout hierarchy, category filtering, and timestamped video integration. Authentic verified text will be added during editorial publishing.',
    },
    startTime: 1245,
    endTime: 1510,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-10-15T11:00:00Z',
    revisions: [
      {
        id: 'rev-002-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-10-15T11:00:00Z',
        summary: 'Initial published placeholder entry',
      },
    ],
    createdAt: '2026-10-15T10:15:00Z',
    updatedAt: '2026-10-15T11:00:00Z',
  },
  {
    id: 'ans-003',
    sessionId: 'ses-2026-10-02',
    categoryId: 'cat-03',
    question: {
      hi: '[नमूना प्रश्न 03] पारिवारिक दायित्व और सामाजिक संतुलन विषय पर प्लेसहोल्डर जिज्ञासा?',
      en: '[Sample Question 03] Placeholder inquiry on family responsibilities and community harmony?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 03] यहाँ संपादकीय टीम द्वारा सत्यापित द्विभाषी उत्तर प्रदर्शित होगा। प्रत्येक प्रकाशित उत्तर संबंधित यूट्यूब सत्र के सटीक आरंभ और समाप्ति समय-चिह्न से जुड़ा रहेगा।',
      en: '[Sample Verified Answer 03] Verified bilingual answer text approved by the editorial board will be presented here. Every published entry links directly to the exact start and end timestamps of its recorded session.',
    },
    startTime: 412,
    endTime: 640,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-10-28T10:30:00Z',
    revisions: [
      {
        id: 'rev-003-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-10-28T10:30:00Z',
        summary: 'Published structural placeholder',
      },
    ],
    createdAt: '2026-10-27T08:45:00Z',
    updatedAt: '2026-10-28T10:30:00Z',
  },
  {
    id: 'ans-004',
    sessionId: 'ses-2026-10-02',
    categoryId: 'cat-04',
    question: {
      hi: '[नमूना प्रश्न 04] स्वाध्याय एवं नियमित अध्ययन क्रम के लिए संरचनात्मक प्लेसहोल्डर प्रश्न?',
      en: '[Sample Question 04] Structural placeholder question regarding regular study and self-reflection?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 04] यह प्लेसहोल्डर प्रविष्टि स्वाध्याय श्रेणी के अंतर्गत प्रश्नोत्तर कार्ड और विवरण पृष्ठ की संरचना दर्शाती है। वास्तविक पाठ संपादकीय सत्यापन के पश्चात प्रविष्ट किया जाएगा।',
      en: '[Sample Verified Answer 04] This placeholder demonstrates the Q&A card preview and editorial detail structure under the Study & Self-Reflection category. Authentic verified prose will replace this placeholder.',
    },
    startTime: 1820,
    endTime: 2045,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-10-29T15:00:00Z',
    revisions: [
      {
        id: 'rev-004-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-10-29T15:00:00Z',
        summary: 'Published structural placeholder',
      },
    ],
    createdAt: '2026-10-29T14:00:00Z',
    updatedAt: '2026-10-29T15:00:00Z',
  },
  {
    id: 'ans-005',
    sessionId: 'ses-2026-11-01',
    categoryId: 'cat-01',
    question: {
      hi: '[नमूना प्रश्न 05] नवंबर 2026 सत्र से संबंधित आचार विषयक प्लेसहोल्डर प्रश्न?',
      en: '[Sample Question 05] Placeholder question on daily conduct linked to the November 2026 session?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 05] यह नवंबर 2026 सत्र से जुड़ा संरचनात्मक प्लेसहोल्डर उत्तर है। खोज परिणाम, तिथि फ़िल्टर और संबंधित प्रश्न खंड की जांच के लिए इसका उपयोग किया गया है।',
      en: '[Sample Verified Answer 05] Structural placeholder answer linked to the November 2026 session. Included to verify search queries, date-range filters, and related question recommendations.',
    },
    startTime: 305,
    endTime: 518,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-11-11T09:45:00Z',
    revisions: [
      {
        id: 'rev-005-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-11-11T09:45:00Z',
        summary: 'Published structural placeholder',
      },
    ],
    createdAt: '2026-11-10T11:00:00Z',
    updatedAt: '2026-11-11T09:45:00Z',
  },
  {
    id: 'ans-006',
    sessionId: 'ses-2026-11-01',
    categoryId: 'cat-02',
    question: {
      hi: '[नमूना प्रश्न 06] सिद्धांत एवं चिंतन श्रेणी हेतु षष्ठ प्लेसहोल्डर प्रश्न?',
      en: '[Sample Question 06] Sixth placeholder entry under Core Principles & Philosophy?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 06] यहाँ सत्यापित उत्तर का संक्षिप्त और सुस्पष्ट संपादित पाठ प्रकाशित किया जाएगा। कोई भी काल्पनिक या असत्यापित कथन यहाँ सम्मिलित नहीं है।',
      en: '[Sample Verified Answer 06] Concise, editorially verified written text will be published in this space. No fabricated or unverified teachings are included in this placeholder.',
    },
    startTime: 940,
    endTime: 1185,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-11-12T16:20:00Z',
    revisions: [
      {
        id: 'rev-006-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-11-12T16:20:00Z',
        summary: 'Published structural placeholder',
      },
    ],
    createdAt: '2026-11-12T15:00:00Z',
    updatedAt: '2026-11-12T16:20:00Z',
  },
  {
    id: 'ans-007',
    sessionId: 'ses-2026-12-01',
    categoryId: 'cat-03',
    question: {
      hi: '[नमूना प्रश्न 07] दिसंबर 2026 सत्र से परिवार एवं समाज विषय पर प्लेसहोल्डर प्रश्न?',
      en: '[Sample Question 07] Placeholder entry on Family & Society from the December 2026 session?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 07] पृष्ठांकन (Pagination) एवं सत्र फ़िल्टर के पूर्ण परीक्षण हेतु दिसंबर 2026 का संरचनात्मक प्लेसहोल्डर उत्तर।',
      en: '[Sample Verified Answer 07] December 2026 structural placeholder included to exercise pagination and session filtering across months.',
    },
    startTime: 510,
    endTime: 745,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-12-09T11:15:00Z',
    revisions: [
      {
        id: 'rev-007-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-12-09T11:15:00Z',
        summary: 'Published structural placeholder',
      },
    ],
    createdAt: '2026-12-08T10:00:00Z',
    updatedAt: '2026-12-09T11:15:00Z',
  },
  {
    id: 'ans-008',
    sessionId: 'ses-2026-12-01',
    categoryId: 'cat-04',
    question: {
      hi: '[नमूना प्रश्न 08] स्वाध्याय एवं ग्रंथ चिंतन से संबंधित अष्टम प्लेसहोल्डर प्रश्न?',
      en: '[Sample Question 08] Eighth placeholder entry covering Study & Self-Reflection?',
    },
    answer: {
      hi: '[नमूना सत्यापित समाधान 08] यह द्वितीय पृष्ठ के परिणाम प्रदर्शन एवं संबंधित उत्तर अनुभाग की पुष्टि हेतु संरचनात्मक प्लेसहोल्डर पाठ है।',
      en: '[Sample Verified Answer 08] Structural placeholder entry validating multi-page pagination results and related answer linking.',
    },
    startTime: 1415,
    endTime: 1680,
    status: 'published',
    isVerified: true,
    verifiedAt: '2026-12-10T14:00:00Z',
    revisions: [
      {
        id: 'rev-008-1',
        version: 1,
        editedBy: 'Editorial Placeholder',
        editedAt: '2026-12-10T14:00:00Z',
        summary: 'Published structural placeholder',
      },
    ],
    createdAt: '2026-12-10T12:30:00Z',
    updatedAt: '2026-12-10T14:00:00Z',
  },
  {
    id: 'ans-009',
    sessionId: 'ses-2026-12-01',
    categoryId: 'cat-02',
    question: {
      hi: '[प्रारूप प्रश्न 09] संपादकीय समीक्षा के अंतर्गत द्विभाषी पूर्ण प्लेसहोल्डर प्रश्न?',
      en: '[Draft Question 09] Bilingual ready draft placeholder awaiting final publication?',
    },
    answer: {
      hi: '[प्रारूप उत्तर 09] हिंदी और अंग्रेज़ी दोनों में तैयार संपादकीय प्रारूप प्लेसहोल्डर, प्रकाशन हेतु तैयार।',
      en: '[Draft Answer 09] Editorial draft placeholder complete in both Hindi and English, ready for publishing.',
    },
    startTime: 60,
    endTime: 245,
    status: 'draft',
    isVerified: false,
    revisions: [
      {
        id: 'rev-009-1',
        version: 1,
        editedBy: 'Editorial Admin',
        editedAt: '2026-12-11T08:45:00Z',
        summary: 'Created bilingual draft placeholder',
      },
    ],
    createdAt: '2026-12-11T08:45:00Z',
    updatedAt: '2026-12-11T08:45:00Z',
  },
  {
    id: 'ans-010',
    sessionId: 'ses-2026-12-01',
    categoryId: 'cat-01',
    question: {
      hi: '[प्रारूप प्रश्न 10] केवल हिंदी में प्रविष्ट प्लेसहोल्डर प्रश्न (अंग्रेज़ी अनुवाद शेष)?',
      en: '',
    },
    answer: {
      hi: '[प्रारूप उत्तर 10] इस प्रविष्टि का हिंदी प्रारूप पूर्ण है, किंतु अंग्रेज़ी अनुवाद अभी जोड़ा जाना शेष है।',
      en: '',
    },
    startTime: 290,
    endTime: 465,
    status: 'draft',
    isVerified: false,
    revisions: [
      {
        id: 'rev-010-1',
        version: 1,
        editedBy: 'Hindi Editor Placeholder',
        editedAt: '2026-12-12T10:20:00Z',
        summary: 'Added initial Hindi draft; English translation pending',
      },
    ],
    createdAt: '2026-12-12T10:20:00Z',
    updatedAt: '2026-12-12T10:20:00Z',
  },
  {
    id: 'ans-011',
    sessionId: 'ses-2026-11-01',
    categoryId: 'cat-03',
    question: {
      hi: '',
      en: '[Draft Question 11] English-only placeholder draft awaiting Hindi translation?',
    },
    answer: {
      hi: '',
      en: '[Draft Answer 11] Structural draft placeholder with English text entered; Hindi translation is pending.',
    },
    startTime: 1210,
    endTime: 1410,
    status: 'draft',
    isVerified: false,
    revisions: [
      {
        id: 'rev-011-1',
        version: 1,
        editedBy: 'English Editor Placeholder',
        editedAt: '2026-12-14T15:10:00Z',
        summary: 'Added initial English draft; Hindi translation pending',
      },
    ],
    createdAt: '2026-12-14T15:10:00Z',
    updatedAt: '2026-12-14T15:10:00Z',
  },
];

export const mockSubmissions: Submission[] = [
  {
    id: 'sub-001',
    referenceCode: 'JS-2026-1001',
    name: '[Sample Applicant 01]',
    address: 'Jaipur, Rajasthan',
    category: 'cat-01',
    question:
      '[Placeholder Submission 01] Sample visitor question regarding daily conduct awaiting editorial review for upcoming October 2026 session.',
    phone: '+91 00000 00001',
    email: 'sample01@example.org',
    status: 'pending',
    submittedAt: '2026-10-18T14:20:00Z',
    internalNote: '',
  },
  {
    id: 'sub-002',
    referenceCode: 'JS-2026-1002',
    name: '[Sample Applicant 02]',
    address: 'Indore, Madhya Pradesh',
    category: 'cat-02',
    question:
      '[Placeholder Submission 02] Sample question on core principles submitted for review and potential inclusion in the printed session sheet.',
    phone: '+91 00000 00002',
    status: 'pending',
    submittedAt: '2026-10-20T09:15:00Z',
    internalNote: '',
  },
  {
    id: 'sub-003',
    referenceCode: 'JS-2026-1003',
    name: '[Sample Applicant 03]',
    address: 'Bhopal, Madhya Pradesh',
    category: 'cat-04',
    question:
      '[Placeholder Submission 03] Sample visitor inquiry concerning study and self-reflection, reviewed by the editorial desk.',
    email: 'sample03@example.org',
    status: 'reviewed',
    submittedAt: '2026-10-22T16:40:00Z',
    internalNote: 'Checked for clarity; ready for upcoming session batch.',
  },
  {
    id: 'sub-004',
    referenceCode: 'JS-2026-1004',
    name: '[Sample Applicant 04]',
    address: 'Kota, Rajasthan',
    category: 'cat-03',
    question:
      '[Placeholder Submission 04] Sample question on family and community responsibilities submitted without optional phone or email.',
    status: 'pending',
    submittedAt: '2026-11-02T11:05:00Z',
    internalNote: '',
  },
  {
    id: 'sub-005',
    referenceCode: 'JS-2026-1005',
    name: '[Sample Applicant 05]',
    address: 'Udaipur, Rajasthan',
    category: 'cat-01',
    question:
      '[Placeholder Submission 05] Sample reviewed inquiry queued for drafting into a bilingual verified answer.',
    phone: '+91 00000 00005',
    email: 'sample05@example.org',
    status: 'reviewed',
    submittedAt: '2026-11-10T08:50:00Z',
    internalNote: 'Matched with Session SES-2026-11-01.',
  },
  {
    id: 'sub-006',
    referenceCode: 'JS-2026-1006',
    name: '[Sample Applicant 06]',
    address: 'Ajmer, Rajasthan',
    category: 'cat-02',
    question:
      '[Placeholder Submission 06] Sample archived submission retained for editorial reference only.',
    status: 'archived',
    submittedAt: '2026-11-18T17:30:00Z',
    internalNote: 'Duplicate placeholder archived.',
  },
];

/**
 * 10 structural placeholder slots for the 5-column x 2-row Punyarjak section.
 */
export const mockPunyarjaks: Punyarjak[] = Array.from(
  { length: 10 },
  (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return {
      id: `pun-${num}`,
      name: `Punyarjak Name ${num}`,
      city: `City ${num}`,
      photoUrl: '',
      nameLocalized: {
        hi: `पुण्यार्जक नाम ${num}`,
        en: `Punyarjak Name ${num}`,
      },
      cityLocalized: {
        hi: `नगर ${num}`,
        en: `City ${num}`,
      },
    };
  }
);
