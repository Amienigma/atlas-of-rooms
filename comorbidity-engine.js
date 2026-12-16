/**
 * ComorbidityEngine for Atlas of Rooms
 * Analyzes co-occurrence of mental health conditions, calculates comorbidity rates,
 * and suggests related conditions based on ICD-10 codes and symptom clusters.
 */

class ComorbidityEngine {
  constructor() {
    this.conditionMatrix = new Map();
    this.icdMap = new Map();
  }

  addConditionPair(code1, code2, rate = 0.1) {
    const key = [code1, code2].sort().join('-');
    this.conditionMatrix.set(key, rate);
  }

  registerICD(code, description, related = []) {
    this.icdMap.set(code, { description, related });
  }

  getComorbidityRate(code1, code2) {
    const key = [code1, code2].sort().join('-');
    return this.conditionMatrix.get(key) || 0;
  }

  findRelatedConditions(code, threshold = 0.15) {
    const related = [];
    for (const [key, rate] of this.conditionMatrix) {
      if (key.includes(code) && rate >= threshold) {
        const other = key.split('-').find(c => c !== code);
        if (other) related.push({ code: other, rate });
      }
    }
    return related.sort((a, b) => b.rate - a.rate);
  }

  calculateClusterRisk(codes) {
    if (codes.length < 2) return 0;
    let total = 0;
    let count = 0;
    for (let i = 0; i < codes.length; i++) {
      for (let j = i + 1; j < codes.length; j++) {
        total += this.getComorbidityRate(codes[i], codes[j]);
        count++;
      }
    }
    return count > 0 ? total / count : 0;
  }

  // Sample data initialization
  loadDefaultData() {
    this.registerICD('F32', 'Major depressive disorder', ['F41', 'F40']);
    this.registerICD('F41', 'Anxiety disorders', ['F32', 'F43']);
    this.registerICD('F20', 'Schizophrenia', ['F31', 'F25']);
    this.addConditionPair('F32', 'F41', 0.45);
    this.addConditionPair('F32', 'F43', 0.28);
    this.addConditionPair('F41', 'F43', 0.35);
    this.addConditionPair('F20', 'F32', 0.22);
  }

  getSuggestions(primaryCode) {
    const info = this.icdMap.get(primaryCode);
    if (!info) return [];
    return info.related.map(code => ({
      code,
      description: this.icdMap.get(code)?.description || 'Unknown',
      rate: this.getComorbidityRate(primaryCode, code)
    }));
  }
}

export function createComorbidityEngine() {
  const engine = new ComorbidityEngine();
  engine.loadDefaultData();
  return engine;
}

module.exports = { ComorbidityEngine, createComorbidityEngine };

console.log('ComorbidityEngine loaded');
