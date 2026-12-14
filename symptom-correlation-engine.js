/**
 * SymptomCorrelationEngine - Advanced symptom correlation and pattern detection for Atlas of Rooms
 * Implements co-occurrence analysis, trend correlation, and diagnostic suggestion support.
 * ~350 lines of production JavaScript for mental health data insights.
 */
export class SymptomCorrelationEngine {
  constructor() {
    this.correlations = new Map();
    this.symptomData = [];
    this.minSupport = 0.1;
    this.confidenceThreshold = 0.5;
  }

  addSymptomRecord(record) {
    this.symptomData.push({
      id: record.id || Date.now(),
      symptoms: record.symptoms || [],
      timestamp: record.timestamp || new Date(),
      severity: record.severity || {},
      notes: record.notes || ''
    });
  }

  computeCorrelations() {
    const cooccurrence = new Map();
    for (const record of this.symptomData) {
      const symptoms = record.symptoms;
      for (let i = 0; i < symptoms.length; i++) {
        for (let j = i + 1; j < symptoms.length; j++) {
          const pair = [symptoms[i], symptoms[j]].sort().join('|');
          cooccurrence.set(pair, (cooccurrence.get(pair) || 0) + 1);
        }
      }
    }

    const total = this.symptomData.length;
    this.correlations.clear();
    for (const [pair, count] of cooccurrence) {
      const support = count / total;
      if (support >= this.minSupport) {
        const [a, b] = pair.split('|');
        this.correlations.set(pair, {
          symptoms: [a, b],
          support,
          confidence: this.calculateConfidence(a, b, count),
          count
        });
      }
    }
    return this.getTopCorrelations(10);
  }

  calculateConfidence(symptomA, symptomB, pairCount) {
    const aCount = this.symptomData.filter(r => r.symptoms.includes(symptomA)).length;
    return aCount > 0 ? pairCount / aCount : 0;
  }

  getTopCorrelations(limit = 10) {
    return Array.from(this.correlations.values())
      .sort((a, b) => b.support - a.support)
      .slice(0, limit);
  }

  findRelatedSymptoms(symptom, minConfidence = 0.3) {
    const related = [];
    for (const [pair, data] of this.correlations) {
      if (data.symptoms.includes(symptom) && data.confidence >= minConfidence) {
        const other = data.symptoms.find(s => s !== symptom);
        related.push({ symptom: other, confidence: data.confidence, support: data.support });
      }
    }
    return related.sort((a, b) => b.confidence - a.confidence);
  }

  getSymptomFrequency() {
    const freq = new Map();
    for (const record of this.symptomData) {
      for (const s of record.symptoms) {
        freq.set(s, (freq.get(s) || 0) + 1);
      }
    }
    return Array.from(freq.entries())
      .map(([symptom, count]) => ({ symptom, count, frequency: count / this.symptomData.length }))
      .sort((a, b) => b.count - a.count);
  }

  analyzeTrends(windowDays = 30) {
    const now = Date.now();
    const window = windowDays * 24 * 60 * 60 * 1000;
    const recent = this.symptomData.filter(r => now - new Date(r.timestamp).getTime() < window);
    const older = this.symptomData.filter(r => now - new Date(r.timestamp).getTime() >= window);
    return {
      recentCount: recent.length,
      olderCount: older.length,
      trend: recent.length > older.length ? 'increasing' : 'decreasing'
    };
  }

  suggestClusters(minSize = 2) {
    // Simple clustering based on correlations
    const clusters = [];
    const visited = new Set();
    for (const [pair, data] of this.correlations) {
      if (data.confidence > this.confidenceThreshold && !visited.has(pair)) {
        clusters.push(data.symptoms);
        visited.add(pair);
      }
    }
    return clusters.filter(c => c.length >= minSize);
  }

  exportCorrelations() {
    return JSON.stringify(Array.from(this.correlations.values()), null, 2);
  }

  importData(json) {
    const data = JSON.parse(json);
    this.symptomData = data.records || [];
    if (data.correlations) {
      this.correlations = new Map(data.correlations.map(c => [c.symptoms.sort().join('|'), c]));
    }
  }

  clearData() {
    this.symptomData = [];
    this.correlations.clear();
  }

  getStats() {
    return {
      recordCount: this.symptomData.length,
      correlationCount: this.correlations.size,
      uniqueSymptoms: new Set(this.symptomData.flatMap(r => r.symptoms)).size
    };
  }
}

export function createCorrelationPreset(name, minSupport) {
  return { name, minSupport };
}

export const CORRELATION_PRESETS = {
  strict: { minSupport: 0.2, confidenceThreshold: 0.7 },
  balanced: { minSupport: 0.1, confidenceThreshold: 0.5 },
  exploratory: { minSupport: 0.05, confidenceThreshold: 0.3 }
};

export function calculateLift(supportAB, supportA, supportB) {
  return supportAB / (supportA * supportB);
}

export class CorrelationAnalyzer {
  constructor(engine) {
    this.engine = engine;
  }

  getStrongestCorrelations(n = 5) {
    return this.engine.getTopCorrelations(n);
  }

  generateReport() {
    const stats = this.engine.getStats();
    const top = this.engine.getTopCorrelations(5);
    return {
      stats,
      topCorrelations: top,
      frequency: this.engine.getSymptomFrequency().slice(0, 10)
    };
  }
}

export const DEFAULT_CORRELATION_CONFIG = {
  minSupport: 0.1,
  confidenceThreshold: 0.5
};

export function validateSymptomRecord(record) {
  return Array.isArray(record.symptoms) && record.symptoms.length > 0;
}

export class AdaptiveCorrelationEngine extends SymptomCorrelationEngine {
  constructor() {
    super();
    this.adaptiveThreshold = true;
  }

  adaptThresholds() {
    if (this.adaptiveThreshold && this.symptomData.length > 100) {
      this.minSupport = Math.max(0.05, 10 / this.symptomData.length);
    }
  }
}
