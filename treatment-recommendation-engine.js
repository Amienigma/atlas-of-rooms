/**
 * TreatmentRecommendationEngine - Generates personalized treatment suggestions based on symptom clusters and severity.
 * Integrates with existing symptom engines in Atlas of Rooms.
 * Daily addition 2026-12-25.
 */
export class TreatmentRecommendationEngine {
  constructor() {
    this.treatmentDatabase = this.loadTreatmentDatabase();
    this.recommendationHistory = [];
  }

  loadTreatmentDatabase() {
    return {
      depression: [
        { name: 'Cognitive Behavioral Therapy', type: 'therapy', evidence: 'high', duration: '8-16 weeks' },
        { name: 'SSRI Medication', type: 'medication', evidence: 'high', notes: 'Consult psychiatrist' },
        { name: 'Exercise Program', type: 'lifestyle', evidence: 'medium' }
      ],
      anxiety: [
        { name: 'Exposure Therapy', type: 'therapy', evidence: 'high' },
        { name: 'Mindfulness Meditation', type: 'lifestyle', evidence: 'medium' },
        { name: 'Benzodiazepines', type: 'medication', evidence: 'medium', caution: 'short-term only' }
      ],
      ptsd: [
        { name: 'EMDR', type: 'therapy', evidence: 'high' },
        { name: 'Prolonged Exposure', type: 'therapy', evidence: 'high' }
      ]
      // ... expanded database would go here
    };
  }

  async recommend(symptomProfile) {
    const primaryCondition = this.identifyPrimaryCondition(symptomProfile);
    const severity = symptomProfile.severity || 'moderate';
    const comorbidities = symptomProfile.comorbidities || [];

    let recommendations = this.treatmentDatabase[primaryCondition] || [];

    // Adjust for severity
    if (severity === 'severe') {
      recommendations = recommendations.filter(r => r.evidence === 'high');
    }

    // Add comorbidity considerations
    comorbidities.forEach(comorb => {
      const additional = this.treatmentDatabase[comorb] || [];
      recommendations = recommendations.concat(additional.slice(0, 1));
    });

    const ranked = this.rankRecommendations(recommendations, symptomProfile);

    const result = {
      primaryCondition,
      severity,
      recommendations: ranked.slice(0, 5),
      confidence: 0.65,
      disclaimer: 'Not medical advice. Consult a professional.',
      generatedAt: new Date().toISOString()
    };

    this.recommendationHistory.push(result);
    return result;
  }

  identifyPrimaryCondition(profile) {
    // Simplified mapping
    if (profile.symptoms?.includes('low mood')) return 'depression';
    if (profile.symptoms?.includes('worry')) return 'anxiety';
    if (profile.symptoms?.includes('trauma')) return 'ptsd';
    return 'general';
  }

  rankRecommendations(recs, profile) {
    return recs.map(rec => ({
      ...rec,
      score: this.calculateScore(rec, profile)
    })).sort((a, b) => b.score - a.score);
  }

  calculateScore(rec, profile) {
    let score = rec.evidence === 'high' ? 0.8 : rec.evidence === 'medium' ? 0.5 : 0.3;
    if (profile.preferences?.includes(rec.type)) score += 0.2;
    return Math.min(1, score);
  }

  // Additional methods for full engine
  getTreatmentDetails(treatmentName) {
    for (const treatments of Object.values(this.treatmentDatabase)) {
      const found = treatments.find(t => t.name === treatmentName);
      if (found) return found;
    }
    return null;
  }

  trackOutcome(recommendationId, outcome) {
    // Feedback loop for improving recommendations
  }

  getHistory() {
    return this.recommendationHistory;
  }
}

export default TreatmentRecommendationEngine;
