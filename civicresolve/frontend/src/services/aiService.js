import { classifyComplaintByRules } from './classifier';
import { getComplaints, getDepartments, getSession } from './storage';

const STATUS_TEXT = {
  en: {
    PENDING: 'Pending',
    IN_PROGRESS: 'In Progress',
    RESOLVED: 'Resolved',
  },
  ta: {
    PENDING: 'நிலுவையில்',
    IN_PROGRESS: 'நடைபெறுகிறது',
    RESOLVED: 'தீர்க்கப்பட்டது',
  },
};

// Rule-based helper service (runs completely in the browser, no backend or external API).
export const aiService = {
  async classifyGrievance({ title, description, language = 'en' }) {
    const departments = getDepartments().filter((d) => d.active);
    return classifyComplaintByRules({ title, description, departments, language });
  },

  async chat({ message, language = 'en' }) {
    const text = (message || '').trim();
    const lower = text.toLowerCase();
    const isTa = language === 'ta';
    const user = getSession()?.user;
    const departments = getDepartments().filter((d) => d.active);
    const myComplaints = getComplaints().filter((c) => (user ? c.citizenId === user.id : true));

    // 1. Check for specific complaint ID lookup (e.g., CR-2026-1001)
    const idMatch = text.match(/CR-\d{4}-\d+/i);
    if (idMatch) {
      const found = myComplaints.find(
        (c) => c.grievanceCode.toLowerCase() === idMatch[0].toLowerCase()
      );
      if (found) {
        const statusLabel = STATUS_TEXT[isTa ? 'ta' : 'en'][found.status] || found.status;
        return {
          reply: isTa
            ? `புகார் எண் ${found.grievanceCode} ("${found.title}") தற்போது "${statusLabel}" நிலையில் உள்ளது. துறை: ${found.departmentName || 'ஒதுக்கப்படவில்லை'}.`
            : `Complaint ${found.grievanceCode} ("${found.title}") is currently "${statusLabel}". Department: ${found.departmentName || 'Not assigned yet'}.`,
          suggestedCategory: found.category,
          suggestedDepartment: found.departmentName,
        };
      }
      return {
        reply: isTa
          ? `${idMatch[0].toUpperCase()} என்ற புகார் எண் உங்கள் கணக்கில் இல்லை.`
          : `I could not find complaint ID ${idMatch[0].toUpperCase()} in your local account records.`,
      };
    }

    // 2. General status check
    if (lower.includes('status') || lower.includes('my complaint') || lower.includes('track') || lower.includes('நிலை')) {
      if (myComplaints.length === 0) {
        return {
          reply: isTa
            ? 'நீங்கள் இன்னும் எந்த புகாரையும் பதிவு செய்யவில்லை.'
            : 'You have not submitted any complaints yet. Open "Submit Grievance" to file one.',
        };
      }
      const lines = myComplaints.slice(0, 5).map((c) => {
        const label = STATUS_TEXT[isTa ? 'ta' : 'en'][c.status] || c.status;
        return `• ${c.grievanceCode}: ${c.title} — ${label}`;
      });
      return {
        reply: isTa
          ? `உங்கள் சமீபத்திய புகார்கள் (உள்ளூர் சேமிப்பிலிருந்து):\n${lines.join('\n')}`
          : `Here are your recent complaints from local browser storage:\n${lines.join('\n')}`,
      };
    }

    // 3. How to submit help
    if (lower.includes('how') || lower.includes('submit') || lower.includes('register') || lower.includes('எப்படி') || lower.includes('பதிவு')) {
      return {
        reply: isTa
          ? 'புகார் பதிவு செய்ய:\n1. இடதுபுறம் "புகார் பதிவு" என்பதை கிளிக் செய்க.\n2. தலைப்பு, விவரம், இடம் மற்றும் தொடர்பு தகவல்களை நிரப்பவும்.\n3. "துறை பரிந்துரை" பொத்தான் மூலம் தானாகவே துறையை கண்டறியலாம்.\n4. சமர்ப்பித்த பின் உங்கள் புகார் எண் (CR-YYYY-XXXX) உடனே கிடைக்கும்.'
          : 'To submit a complaint:\n1. Click "Submit Grievance" in the sidebar.\n2. Fill in the title, description, location, and contact details.\n3. Click "Suggest Department" to run rule-based keyword matching.\n4. Review/adjust the department and submit to get your unique ID (CR-YYYY-XXXX).',
      };
    }

    // 4. Rule-based department suggestion from natural description
    const result = classifyComplaintByRules({ title: '', description: text, departments, language });
    if (result.matched) {
      return {
        reply: isTa
          ? `உங்கள் விவரத்தின் அடிப்படையில், இது "${result.departmentName}" (${result.category}) துறைக்கு தொடர்புடையது என விதி-அடிப்படையிலான வகைப்பாடு பரிந்துரைக்கிறது. (${result.reasoning})`
          : `Based on keyword rules, this looks related to the "${result.departmentName}" (${result.category}). ${result.reasoning}`,
        suggestedCategory: result.category,
        suggestedDepartment: result.departmentName,
      };
    }

    return {
      reply: isTa
        ? 'நான் CivicResolve விதி-அடிப்படையிலான உதவியாளர். "தண்ணீர் கசிவு", "தெரு விளக்கு", "சாலை பள்ளம்", "குப்பை" போன்ற சிக்கல்களை எழுதலாம் அல்லது உங்கள் புகார் எண்ணை (எ.கா: CR-2026-1001) கேட்கலாம்.'
        : 'I am the CivicResolve rule-based helper (demo). Try describing an issue like "water leakage", "road damage", "streetlight failure", or ask about a complaint ID like CR-2026-1001.',
    };
  },
};
