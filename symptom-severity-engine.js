/**
 * SymptomSeverityEngine
 * Assesses, tracks, and analyzes symptom severity over time for Atlas of Rooms.
 * Supports Likert scales, custom scoring, trend detection, and alerts.
 */

class SymptomSeverityEngine {
  constructor() {
    this.scales = {
      likert5: { min: 1, max: 5, labels: ['None', 'Mild', 'Moderate', 'Severe', 'Extreme'] },
      likert7: { min: 1, max: 7, labels: ['None', 'Very Mild', 'Mild', 'Moderate', 'Moderately Severe', 'Severe', 'Extreme'] },
      numeric10: { min: 0, max: 10, labels: Array.from({length: 11}, (_, i) => String(i)) }
    };
    this.history = new Map();
  }

  assess(symptomId, score, scale = 'likert5', metadata = {}) {
    const normalized = this.normalizeScore(score, scale);
    const assessment = {
      symptomId,
      rawScore: score,
      normalizedScore: normalized,
      scale,
      timestamp: Date.now(),
      metadata
    };
    if (!this.history.has(symptomId)) this.history.set(symptomId, []);
    this.history.get(symptomId).push(assessment);
    return assessment;
  }

  normalizeScore(score, scale) {
    const s = this.scales[scale] || this.scales.likert5;
    return (score - s.min) / (s.max - s.min);
  }

  getSeverityLabel(score, scale = 'likert5') {
    const s = this.scales[scale];
    if (!s) return 'Unknown';
    const index = Math.round((score - s.min) / (s.max - s.min) * (s.labels.length - 1));
    return s.labels[Math.max(0, Math.min(s.labels.length - 1, index))];
  }

  getHistory(symptomId, limit = 30) {
    const hist = this.history.get(symptomId) || [];
    return hist.slice(-limit);
  }

  calculateTrend(symptomId, window = 7) {
    const hist = this.getHistory(symptomId, window);
    if (hist.length < 2) return { trend: 'stable', slope: 0 };
    const scores = hist.map(h => h.normalizedScore);
    const n = scores.length;
    const sumX = n * (n - 1) / 2;
    const sumY = scores.reduce((a, b) => a + b, 0);
    const sumXY = scores.reduce((sum, y, i) => sum + i * y, 0);
    const sumXX = n * (n - 1) * (2 * n - 1) / 6;
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    let trend = 'stable';
    if (slope > 0.05) trend = 'worsening';
    else if (slope < -0.05) trend = 'improving';
    return { trend, slope, average: sumY / n };
  }

  detectAlerts(symptomId, threshold = 0.8) {
    const hist = this.getHistory(symptomId, 5);
    const recentHigh = hist.filter(h => h.normalizedScore >= threshold).length;
    if (recentHigh >= 3) {
      return { alert: true, level: 'high', message: `Symptom ${symptomId} has been severe recently` };
    }
    return { alert: false };
  }

  aggregateSeverity(symptoms) {
    // symptoms: array of {id, score, scale}
    const normalized = symptoms.map(s => this.normalizeScore(s.score, s.scale || 'likert5'));
    const avg = normalized.reduce((a, b) => a + b, 0) / normalized.length;
    return {
      averageSeverity: avg,
      maxSeverity: Math.max(...normalized),
      count: symptoms.length,
      label: this.getSeverityLabel(avg * 4 + 1, 'likert5') // rough
    };
  }

  comparePeriods(symptomId, period1, period2) {
    // period: {start, end} timestamps
    const hist = this.history.get(symptomId) || [];
    const p1 = hist.filter(h => h.timestamp >= period1.start && h.timestamp <= period1.end);
    const p2 = hist.filter(h => h.timestamp >= period2.start && h.timestamp <= period2.end);
    const avg1 = p1.length ? p1.reduce((s, h) => s + h.normalizedScore, 0) / p1.length : 0;
    const avg2 = p2.length ? p2.reduce((s, h) => s + h.normalizedScore, 0) / p2.length : 0;
    return {
      period1Avg: avg1,
      period2Avg: avg2,
      change: avg2 - avg1,
      percentChange: avg1 ? ((avg2 - avg1) / avg1) * 100 : 0
    };
  }

  exportHistory(symptomId) {
    return JSON.stringify(this.getHistory(symptomId), null, 2);
  }

  clearHistory(symptomId) {
    if (symptomId) this.history.delete(symptomId);
    else this.history.clear();
  }

  getSupportedScales() {
    return Object.keys(this.scales);
  }
}

module.exports = SymptomSeverityEngine;
