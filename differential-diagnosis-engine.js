/**
 * DifferentialDiagnosisEngine - Supports multi-condition matching in Atlas of Rooms
 * Ranks possible diagnoses based on symptom overlap, severity, and ICD-10 proximity.
 */
class DifferentialDiagnosisEngine {
  constructor(taxonomy) {
    this.taxonomy = taxonomy || [];
    this.weights = { symptom: 0.5, severity: 0.3, duration: 0.2 };
  }

  setTaxonomy(conditions) {
    this.taxonomy = conditions;
  }

  diagnose(symptoms, options = {}) {
    const results = [];
    for (const cond of this.taxonomy) {
      const score = this._scoreCondition(cond, symptoms, options);
      if (score > 0.1) {
        results.push({
          condition: cond.name || cond.id,
          icd10: cond.icd10,
          score,
          matchedSymptoms: this._getMatched(cond, symptoms),
          confidence: Math.min(0.95, score)
        });
      }
    }
    return results.sort((a, b) => b.score - a.score).slice(0, options.limit || 5);
  }

  _scoreCondition(cond, symptoms, options) {
    let match = 0;
    let total = 0;
    const condSymptoms = cond.symptoms || [];
    symptoms.forEach(s => {
      total++;
      const found = condSymptoms.find(cs => 
        cs.name?.toLowerCase().includes(s.name?.toLowerCase()) ||
        cs.id === s.id
      );
      if (found) {
        const sevMatch = 1 - Math.abs((s.severity || 5) - (found.severity || 5)) / 10;
        match += this.weights.symptom + this.weights.severity * sevMatch;
      }
    });
    return total ? match / total : 0;
  }

  _getMatched(cond, symptoms) {
    return symptoms.filter(s => 
      (cond.symptoms || []).some(cs => 
        cs.name?.toLowerCase() === s.name?.toLowerCase()
      )
    ).map(s => s.name);
  }

  explain(result) {
    return `Condition ${result.condition} (${result.icd10 || 'N/A'}) scored ${result.score.toFixed(2)} ` +
           `based on matching: ${result.matchedSymptoms.join(', ')}`;
  }

  updateWeights(w) {
    this.weights = { ...this.weights, ...w };
  }
}

module.exports = { DifferentialDiagnosisEngine };
