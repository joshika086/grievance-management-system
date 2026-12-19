// Simple keyword-based (rule-based) department classification helper.
// Note: This is an automated rule-based demonstration, NOT a real AI/LLM model.

const CLASSIFICATION_RULES = [
  {
    departmentCode: 'WATER',
    departmentName: 'Water Department',
    category: 'Water Supply',
    keywords: [
      'water',
      'leak',
      'leakage',
      'pipeline',
      'pipe',
      'tap',
      'drinking water',
      'no water',
      'water supply',
      'borewell',
      'low pressure',
      'தண்ணீர்',
      'குடிநீர்',
      'கசிவு',
      'குழாய்',
    ],
  },
  {
    departmentCode: 'ELECTRICITY',
    departmentName: 'Electricity Department',
    category: 'Electricity & Lighting',
    keywords: [
      'streetlight',
      'street light',
      'lamp',
      'light',
      'power',
      'electricity',
      'current',
      'outage',
      'blackout',
      'voltage',
      'wire',
      'cable',
      'transformer',
      'electric pole',
      'மின்சாரம்',
      'தெரு விளக்கு',
      'விளக்கு',
      'மின்தடை',
    ],
  },
  {
    departmentCode: 'ROAD_TRANSPORT',
    departmentName: 'Road and Transport Department',
    category: 'Road Damage & Transport',
    keywords: [
      'road',
      'pothole',
      'potholes',
      'street damage',
      'tar',
      'asphalt',
      'footpath',
      'sidewalk',
      'traffic',
      'signal',
      'bus stop',
      'bus',
      'transport',
      'bridge',
      'speed breaker',
      'சாலை',
      'பள்ளம்',
      'பேருந்து',
      'போக்குவரத்து',
    ],
  },
  {
    departmentCode: 'DRAINAGE',
    departmentName: 'Drainage Department',
    category: 'Drainage & Sewage',
    keywords: [
      'drainage',
      'drain',
      'sewage',
      'sewer',
      'manhole',
      'overflow',
      'blocked drain',
      'clogged',
      'waterlogging',
      'gutter',
      'foul water',
      'சாக்கடை',
      'வடிகால்',
      'கழிவுநீர்',
      'அடைப்பு',
    ],
  },
  {
    departmentCode: 'SANITATION',
    departmentName: 'Sanitation Department',
    category: 'Garbage & Sanitation',
    keywords: [
      'garbage',
      'trash',
      'rubbish',
      'bin',
      'dustbin',
      'sweep',
      'sweeping',
      'cleaning',
      'clean',
      'dirty',
      'smell',
      'public toilet',
      'sanitation',
      'hygiene',
      'mosquito',
      'குப்பை',
      'துப்புரவு',
      'சுத்தம்',
      'நாற்றம்',
    ],
  },
  {
    departmentCode: 'WASTE',
    departmentName: 'Waste Management Department',
    category: 'Waste Management',
    keywords: [
      'waste',
      'dump',
      'dumping',
      'landfill',
      'recycling',
      'recycle',
      'plastic',
      'compost',
      'debris',
      'e-waste',
      'medical waste',
      'கழிவு',
      'மறுசுழற்சி',
      'பிளாஸ்டிக்',
    ],
  },
];

const HIGH_PRIORITY_KEYWORDS = [
  'urgent',
  'emergency',
  'danger',
  'dangerous',
  'accident',
  'flood',
  'burst',
  'live wire',
  'spark',
  'fire',
  'sewage overflow',
  'major',
  'main pipe',
  'அவசரம்',
  'ஆபத்து',
  'வெள்ளம்',
];

const LOW_PRIORITY_KEYWORDS = ['minor', 'small', 'request', 'suggestion', 'repaint', 'cosmetic'];

export function classifyComplaintByRules({ title = '', description = '', departments = [], language = 'en' }) {
  const combinedText = `${title} ${description}`.toLowerCase();

  let bestRule = null;
  let bestMatches = [];

  for (const rule of CLASSIFICATION_RULES) {
    const matches = rule.keywords.filter((kw) => combinedText.includes(kw.toLowerCase()));
    if (matches.length > bestMatches.length) {
      bestMatches = matches;
      bestRule = rule;
    }
  }

  let priority = 'MEDIUM';
  if (HIGH_PRIORITY_KEYWORDS.some((kw) => combinedText.includes(kw))) {
    priority = 'HIGH';
  } else if (LOW_PRIORITY_KEYWORDS.some((kw) => combinedText.includes(kw))) {
    priority = 'LOW';
  }

  if (!bestRule) {
    return {
      matched: false,
      category: 'General Civic Issue',
      departmentId: '',
      departmentName: '',
      priority,
      reasoning:
        language === 'ta'
          ? 'குறிப்பிட்ட முக்கிய சொற்கள் பொருந்தவில்லை. தயவுசெய்து துறையை கைமுறையாக தேர்ந்தெடுக்கவும்.'
          : 'No specific keyword matched. Please choose the most relevant department manually.',
    };
  }

  const matchedDept = departments.find(
    (d) =>
      d.code === bestRule.departmentCode ||
      d.name.toLowerCase() === bestRule.departmentName.toLowerCase()
  );

  const keywordList = bestMatches.slice(0, 4).join(', ');
  const reasoning =
    language === 'ta'
      ? `விதி-அடிப்படையிலான வகைப்பாடு பொருந்திய சொற்கள்: ${keywordList}.`
      : `Rule-based match using keywords: ${keywordList}.`;

  return {
    matched: true,
    category: bestRule.category,
    departmentId: matchedDept ? matchedDept.id : '',
    departmentName: matchedDept ? matchedDept.name : bestRule.departmentName,
    priority,
    reasoning,
  };
}
