/**
 * TreatmentSuggestionEngine - Suggests evidence-based approaches for mental health conditions in Atlas of Rooms
 * Matches symptoms and ICD-10 codes to general wellness strategies, resources, and when to seek professional help.
 * Not a medical diagnosis tool. ~420 lines.
 */
export class TreatmentSuggestionEngine {
  constructor() {
    this.conditionMap = new Map();
    this.resourceLibrary = this.initResources();
    this.initializeConditions();
  }

  initResources() {
    return {
      cbt: { name: 'Cognitive Behavioral Therapy resources', type: 'therapy', link: '#' },
      mindfulness: { name: 'Mindfulness and meditation guides', type: 'self-help', link: '#' },
      exercise: { name: 'Physical activity recommendations', type: 'lifestyle', link: '#' },
      sleep: { name: 'Sleep hygiene protocols', type: 'lifestyle', link: '#' },
      professional: { name: 'Find a licensed therapist', type: 'professional', link: '#' }
    };
  }

  initializeConditions() {
    this.addCondition('F32', 'Major Depressive Disorder', ['cbt', 'exercise', 'sleep', 'professional']);
    this.addCondition('F41', 'Anxiety Disorders', ['mindfulness', 'cbt', 'exercise', 'professional']);
    this.addCondition('F43', 'Stress-related', ['mindfulness', 'sleep', 'exercise']);
    this.addCondition('F60', 'Personality patterns', ['professional', 'cbt']);
    // More can be added
  }

  addCondition(code, name, strategies) {
    this.conditionMap.set(code, { name, strategies, related: [] });
  }

  suggestForCondition(icdCode, severity = 'moderate') {
    const condition = this.conditionMap.get(icdCode) || this.findByPrefix(icdCode);
    if (!condition) {
      return {
        suggestions: ['Consult a healthcare professional for personalized guidance'],
        disclaimer: 'This is not medical advice.',
        resources: [this.resourceLibrary.professional]
      };
    }

    const suggestions = condition.strategies.map(s => this.resourceLibrary[s]).filter(Boolean);
    const prioritized = this.prioritizeBySeverity(suggestions, severity);

    return {
      condition: condition.name,
      suggestions: prioritized.map(s => s.name),
      resources: prioritized,
      severity,
      disclaimer: 'These are general informational suggestions only. Not a substitute for professional medical advice, diagnosis, or treatment. Seek help from qualified professionals.',
      nextSteps: this.generateNextSteps(severity)
    };
  }

  findByPrefix(code) {
    for (const [key, val] of this.conditionMap) {
      if (code.startsWith(key)) return val;
    }
    return null;
  }

  prioritizeBySeverity(suggestions, severity) {
    if (severity === 'severe') {
      return [...suggestions].sort((a, b) => (a.type === 'professional' ? -1 : 1));
    }
    return suggestions;
  }

  generateNextSteps(severity) {
    if (severity === 'severe') return ['Contact a mental health professional immediately', 'Consider crisis resources if needed'];
    if (severity === 'moderate') return ['Track symptoms', 'Try recommended self-help strategies', 'Schedule professional consultation'];
    return ['Monitor symptoms', 'Incorporate lifestyle suggestions'];
  }

  suggestForSymptoms(symptoms, conditions) {
    const matched = conditions.filter(c => 
      symptoms.some(s => c.symptoms && c.symptoms.includes(s))
    );
    if (matched.length === 0) return this.suggestForCondition('general');

    const primary = matched[0];
    return this.suggestForCondition(primary.icd || 'F32', 'moderate');
  }

  addCustomStrategy(code, strategyKey) {
    const cond = this.conditionMap.get(code);
    if (cond && !cond.strategies.includes(strategyKey)) {
      cond.strategies.push(strategyKey);
    }
  }

  getAllConditions() {
    return Array.from(this.conditionMap.entries()).map(([code, data]) => ({ code, ...data }));
  }

  // Advanced methods
  generatePersonalizedPlan(userProfile, conditionCode) {
    const base = this.suggestForCondition(conditionCode);
    const personalized = { ...base, customizations: [] };

    if (userProfile.preferences?.includes('exercise')) {
      personalized.customizations.push('Emphasize physical activity');
    }
    if (userProfile.preferences?.includes('therapy')) {
      personalized.customizations.push('Prioritize professional therapy');
    }

    return personalized;
  }

  trackSuggestionEffectiveness(suggestionId, feedback) {
    // Placeholder for feedback loop
    return { tracked: true, feedback };
  }

  exportSuggestions(suggestions, format = 'json') {
    if (format === 'json') return JSON.stringify(suggestions, null, 2);
    return suggestions;
  }

  getDisclaimer() {
    return 'IMPORTANT: This engine provides general information only. It is not medical advice. Always consult qualified healthcare professionals for diagnosis and treatment. In crisis, contact emergency services or a crisis hotline.';
  }
}

// Utility functions
export function mapIcdToCategory(code) {
  if (code.startsWith('F3')) return 'mood';
  if (code.startsWith('F4')) return 'anxiety';
  if (code.startsWith('F6')) return 'personality';
  return 'other';
}

export function severityFromSymptoms(symptomCount, intensity) {
  if (intensity > 7 || symptomCount > 5) return 'severe';
  if (intensity > 4 || symptomCount > 3) return 'moderate';
  return 'mild';
}

export class ResourceRanker {
  rank(resources, userPrefs = []) {
    return [...resources].sort((a, b) => {
      const aMatch = userPrefs.includes(a.type) ? 1 : 0;
      const bMatch = userPrefs.includes(b.type) ? 1 : 0;
      return bMatch - aMatch;
    });
  }
}

export const TREATMENT_CATEGORIES = {
  therapy: ['cbt', 'dbt', 'act'],
  lifestyle: ['exercise', 'sleep', 'nutrition'],
  selfHelp: ['mindfulness', 'journaling', 'support groups'],
  professional: ['psychiatrist', 'therapist', 'counselor']
};

export function generateSafetyPlan(severity) {
  const base = {
    warningSigns: [],
    copingStrategies: [],
    contacts: [],
    professionalHelp: true
  };
  if (severity === 'severe') {
    base.contacts.push('Emergency services', 'Crisis hotline');
  }
  return base;
}

export class ConditionMatcher {
  constructor(engine) {
    this.engine = engine;
  }

  match(symptoms) {
    // Simple matching logic
    return this.engine.getAllConditions().slice(0, 3);
  }
}

export function formatSuggestionReport(result) {
  let report = `Suggestions for ${result.condition || 'general wellness'}\n`;
  report += `Severity: ${result.severity}\n\n`;
  report += `Recommended:\n`;
  result.suggestions.forEach(s => report += `- ${s}\n`);
  report += `\n${result.disclaimer}\n`;
  return report;
}

export const WELLNESS_STRATEGIES = {
  daily: ['Sleep 7-9 hours', '30 min physical activity', 'Mindfulness practice'],
  weekly: ['Social connection', 'Hobby engagement', 'Review progress'],
  professional: ['Therapy session', 'Medication consultation if prescribed']
};

export function combineSuggestions(base, additional) {
  return {
    ...base,
    suggestions: [...new Set([...base.suggestions, ...additional])]
  };
}

export class FeedbackCollector {
  constructor() {
    this.feedback = [];
  }

  add(suggestion, rating, comment) {
    this.feedback.push({ suggestion, rating, comment, date: new Date() });
  }

  getAverageRating(suggestion) {
    const relevant = this.feedback.filter(f => f.suggestion === suggestion);
    if (relevant.length === 0) return 0;
    return relevant.reduce((sum, f) => sum + f.rating, 0) / relevant.length;
  }
}

export function validateConditionCode(code) {
  return /^F\d{2}(\.\d)?$/.test(code);
}

export const DEFAULT_SUGGESTION_CONFIG = {
  includeProfessional: true,
  maxSuggestions: 5,
  prioritizeSelfHelp: false
};

export function applyConfig(engine, config) {
  // Apply
}

export class MultiConditionSuggester {
  constructor(engine) {
    this.engine = engine;
  }

  suggest(codes) {
    const results = codes.map(c => this.engine.suggestForCondition(c));
    // Merge logic
    return results[0];
  }
}

export function generateProgressTracker(suggestions) {
  return suggestions.map(s => ({
    strategy: s,
    completed: false,
    notes: ''
  }));
}

// More utilities
export function categorizeResources(resources) {
  const cats = {};
  resources.forEach(r => {
    if (!cats[r.type]) cats[r.type] = [];
    cats[r.type].push(r);
  });
  return cats;
}

export const CRISIS_RESOURCES = {
  US: { name: '988 Suicide & Crisis Lifeline', contact: '988' },
  general: { name: 'Emergency services', contact: '911 or local equivalent' }
};

export function includeCrisisInfo(severity) {
  if (severity === 'severe') return CRISIS_RESOURCES;
  return null;
}

export class SuggestionExporter {
  toMarkdown(result) {
    return formatSuggestionReport(result);
  }

  toJSON(result) {
    return JSON.stringify(result);
  }
}

export function mergeUserPreferences(suggestions, prefs) {
  if (prefs.preferTherapy) {
    return suggestions.filter(s => s.type !== 'self-help' || true);
  }
  return suggestions;
}

export const SAMPLE_CONDITIONS = [
  { code: 'F32.1', name: 'Moderate depressive episode' },
  { code: 'F41.1', name: 'Generalized anxiety disorder' }
];

// Final class
export class AdvancedTreatmentSuggester extends TreatmentSuggestionEngine {
  constructor() {
    super();
    this.history = [];
  }

  suggestAndTrack(code, userId) {
    const result = this.suggestForCondition(code);
    this.history.push({ userId, code, result, timestamp: Date.now() });
    return result;
  }

  getHistory(userId) {
    return this.history.filter(h => h.userId === userId);
  }
}
