// SymptomTrendEngine.js
// Atlas of Rooms — Symptom Trend Analysis Engine
// Daily addition 2026-12-10
// Tracks and analyzes symptom patterns over time for mental health references.

class SymptomTrendEngine {
  constructor() {
    this.trends = new Map();
    this.history = [];
  }

  recordSymptom(condition, symptom, intensity, timestamp = Date.now()) {
    if (!this.trends.has(condition)) this.trends.set(condition, []);
    this.trends.get(condition).push({ symptom, intensity, timestamp });
    this.history.push({ condition, symptom, intensity, timestamp });
  }

  getTrend(condition, days = 7) {
    const data = this.trends.get(condition) || [];
    const cutoff = Date.now() - days * 86400000;
    const recent = data.filter(d => d.timestamp > cutoff);
    if (recent.length === 0) return null;
    const avgIntensity = recent.reduce((s, d) => s + d.intensity, 0) / recent.length;
    return { averageIntensity: avgIntensity, count: recent.length, period: days };
  }

  detectSpikes(condition, threshold = 0.8) {
    const data = this.trends.get(condition) || [];
    return data.filter(d => d.intensity > threshold);
  }

  getCorrelations() {
    // Simple correlation stub
    return { note: 'Advanced correlation analysis placeholder' };
  }

  clearOld(days = 30) {
    const cutoff = Date.now() - days * 86400000;
    for (const [cond, data] of this.trends) {
      this.trends.set(cond, data.filter(d => d.timestamp > cutoff));
    }
  }
}

// Additional classes
class TrendVisualizer {
  constructor(engine) {
    this.engine = engine;
  }

  generateSummary(condition) {
    const trend = this.engine.getTrend(condition);
    if (!trend) return 'No data';
    return `Avg intensity ${trend.averageIntensity.toFixed(2)} over ${trend.count} entries`;
  }
}

function generateSampleData(engine, count = 50) {
  const conditions = ['anxiety', 'depression', 'stress'];
  for (let i = 0; i < count; i++) {
    const cond = conditions[i % conditions.length];
    engine.recordSymptom(cond, 'sample', Math.random(), Date.now() - i * 3600000);
  }
}

// Expansion
class TrendPredictor {
  predictNext(engine, condition) {
    const trend = engine.getTrend(condition, 14);
    return trend ? trend.averageIntensity * 1.05 : 0.5;
  }
}

/*
SymptomTrendEngine provides longitudinal tracking of symptom intensities,
spike detection, and basic predictive stubs for the Atlas of Rooms application.
*/

// End of module.
