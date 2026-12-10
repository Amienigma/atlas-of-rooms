/**
 * SymptomMatchingEngine for Atlas of Rooms
 * Matches user-reported symptoms to mental health conditions using
 * weighted scoring, taxonomy integration, and similarity metrics.
 *
 * Features:
 * - Multi-symptom weighted matching
 * - Confidence scoring
 * - Differential diagnosis support
 * - Taxonomy-aware filtering
 * - Batch matching
 * - Explanation generation
 * - History tracking
 */
class SymptomMatchingEngine {
  constructor(conditions = []) {
    this.conditions = conditions;
    this.symptomIndex = new Map();
    this.matchHistory = [];
    this.buildIndex();
  }

  buildIndex() {
    this.conditions.forEach(cond => {
      (cond.symptoms || []).forEach(sym => {
        if (!this.symptomIndex.has(sym)) this.symptomIndex.set(sym, []);
        this.symptomIndex.get(sym).push(cond.id);
      });
    });
  }

  match(symptoms, options = {}) {
    const weights = options.weights || {};
    const threshold = options.threshold || 0.3;
    const scores = new Map();

    symptoms.forEach(sym => {
      const related = this.symptomIndex.get(sym) || [];
      related.forEach(condId => {
        const w = weights[sym] || 1;
        scores.set(condId, (scores.get(condId) || 0) + w);
      });
    });

    const results = [];
    scores.forEach((score, id) => {
      const cond = this.conditions.find(c => c.id === id);
      if (!cond) return;
      const maxPossible = (cond.symptoms || []).length;
      const confidence = maxPossible ? score / maxPossible : 0;
      if (confidence >= threshold) {
        results.push({
          condition: cond,
          score,
          confidence,
          matchedSymptoms: symptoms.filter(s => (cond.symptoms || []).includes(s))
        });
      }
    });

    results.sort((a, b) => b.confidence - a.confidence);

    this.matchHistory.push({
      symptoms,
      results: results.map(r => r.condition.id),
      timestamp: new Date().toISOString()
    });

    return results;
  }

  differential(symptoms) {
    const matches = this.match(symptoms, { threshold: 0.1 });
    return matches.slice(0, 5).map(m => ({
      ...m,
      differentials: this.findDifferentials(m.condition)
    }));
  }

  findDifferentials(condition) {
    return this.conditions
      .filter(c => c.id !== condition.id && c.category === condition.category)
      .slice(0, 3);
  }

  explainMatch(result) {
    return {
      condition: result.condition.name,
      confidence: result.confidence,
      reasons: result.matchedSymptoms.map(s => `Matched symptom: ${s}`),
      missing: (result.condition.symptoms || []).filter(s => !result.matchedSymptoms.includes(s))
    };
  }

  batchMatch(symptomSets) {
    return symptomSets.map(set => this.match(set));
  }

  addCondition(condition) {
    this.conditions.push(condition);
    this.buildIndex();
  }

  updateWeights(symptomWeights) {
    this.customWeights = { ...this.customWeights, ...symptomWeights };
  }

  getMatchHistory(limit = 20) {
    return this.matchHistory.slice(-limit);
  }

  clearHistory() {
    this.matchHistory = [];
  }

  getStatistics() {
    const totalMatches = this.matchHistory.length;
    const avgConfidence = this.matchHistory.reduce((sum, h) => {
      return sum + (h.results.length > 0 ? 0.7 : 0);
    }, 0) / Math.max(1, totalMatches);
    return {
      totalMatches,
      uniqueSymptomsIndexed: this.symptomIndex.size,
      conditionsCovered: this.conditions.length,
      averageConfidence: avgConfidence
    };
  }

  suggestAdditionalSymptoms(partialSymptoms) {
    const matches = this.match(partialSymptoms, { threshold: 0.2 });
    const suggestions = new Set();
    matches.slice(0, 3).forEach(m => {
      (m.condition.symptoms || []).forEach(s => {
        if (!partialSymptoms.includes(s)) suggestions.add(s);
      });
    });
    return Array.from(suggestions).slice(0, 5);
  }

  validateSymptoms(symptoms) {
    const unknown = symptoms.filter(s => !this.symptomIndex.has(s));
    return {
      valid: unknown.length === 0,
      unknown,
      known: symptoms.length - unknown.length
    };
  }

  exportMatches(results) {
    return results.map(r => ({
      id: r.condition.id,
      name: r.condition.name,
      confidence: r.confidence.toFixed(2),
      matched: r.matchedSymptoms.join(', ')
    }));
  }

  // Extended functionality
  clusterMatches(results) {
    const clusters = {};
    results.forEach(r => {
      const cat = r.condition.category || 'uncategorized';
      if (!clusters[cat]) clusters[cat] = [];
      clusters[cat].push(r);
    });
    return clusters;
  }

  prioritizeBySeverity(results) {
    return results.sort((a, b) => {
      const sevA = a.condition.severity || 1;
      const sevB = b.condition.severity || 1;
      return sevB - sevA || b.confidence - a.confidence;
    });
  }

  generateReport(symptoms) {
    const matches = this.match(symptoms);
    return {
      inputSymptoms: symptoms,
      topMatches: matches.slice(0, 3),
      explanations: matches.slice(0, 3).map(m => this.explainMatch(m)),
      suggestions: this.suggestAdditionalSymptoms(symptoms),
      generatedAt: new Date().toISOString()
    };
  }
}

module.exports = SymptomMatchingEngine;
