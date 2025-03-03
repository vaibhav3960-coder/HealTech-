export const jobCategories = [
  { id: 'all', name: 'All Positions', icon: '💼' },
  { id: 'medical', name: 'Medical', icon: '⚕️' },
  { id: 'nursing', name: 'Nursing', icon: '👨‍⚕️' },
  { id: 'admin', name: 'Administrative', icon: '📊' },
  { id: 'tech', name: 'Technical', icon: '💻' },
  { id: 'support', name: 'Support Staff', icon: '🤝' }
];

export const jobOpenings = [
  {
    id: 1,
    title: 'Senior Cardiologist',
    department: 'Medical',
    category: 'medical',
    location: 'Main Hospital',
    type: 'Full-time',
    experience: '8+ years',
    salary: '$180,000 - $250,000',
    postedDate: '2024-01-15',
    description: 'We are seeking an experienced Cardiologist to join our heart care team...',
    requirements: [
      'MD or DO degree from an accredited institution',
      'Board certification in Cardiology',
      'Valid state medical license',
      'Excellent patient care skills',
      'Strong communication abilities'
    ],
    benefits: [
      'Competitive salary package',
      'Health and dental insurance',
      'Paid time off',
      'CME allowance',
      'Malpractice insurance coverage'
    ]
  },
  {
    id: 2,
    title: 'Registered Nurse - ICU',
    department: 'Nursing',
    category: 'nursing',
    location: 'Main Hospital',
    type: 'Full-time',
    experience: '3+ years',
    salary: '$75,000 - $95,000',
    postedDate: '2024-01-14',
    description: 'Looking for dedicated ICU nurses to provide critical care...',
    requirements: [
      'BSN degree required',
      'Current RN license',
      'ICU experience',
      'BLS and ACLS certification',
      'Strong clinical skills'
    ],
    benefits: [
      'Sign-on bonus',
      'Comprehensive benefits package',
      'Tuition reimbursement',
      'Career advancement opportunities'
    ]
  },
  // Add more job openings...
];
