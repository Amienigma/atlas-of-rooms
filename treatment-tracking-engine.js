/**
 * TreatmentTrackingEngine
 * Tracks user-reported symptoms over time, treatment interventions,
 * and generates progress insights for Atlas of Rooms mental health reference.
 */

class TreatmentTrackingEngine {
  constructor() {
    this.tracks = new Map(); // userId -> array of entries
    this.interventions = new Map();
  }

  logSymptom(userId, symptom, severity, notes = '') {
    if (!this.tracks.has(userId)) this.tracks.set(userId, []);
    const entry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      symptom,
      severity: Math.max(0, Math.min(10, severity)),
      notes,
      timestamp: Date.now(),
      type: 'symptom'
    };
    this.tracks.get(userId).push(entry);
    return entry.id;
  }

  logIntervention(userId, intervention, effectiveness = null) {
    if (!this.interventions.has(userId)) this.interventions.set(userId, []);
    const entry = {
      id: Date.now().toString(),
      intervention,
      effectiveness,
      timestamp: Date.now()
    };
    this.interventions.get(userId).push(entry);
    return entry.id;
  }

  getProgress(userId, symptom, days = 30) {
    const cutoff = Date.now() - days * 86400000;
    const entries = (this.tracks.get(userId) || []).filter(e => e.symptom === symptom && e.timestamp >= cutoff);
    if (entries.length < 2) return { trend: 'insufficient_data', average: null };

    const avg = entries.reduce((s, e) => s + e.severity, 0) / entries.length;
    const recent = entries.slice(-5).reduce((s, e) => s + e.severity, 0) / Math.min(5, entries.length);
    const older = entries.slice(0, -5).reduce((s, e) => s + e.severity, 0) / Math.max(1, entries.length - 5);

    let trend = 'stable';
    if (recent < older - 1) trend = 'improving';
    else if (recent > older + 1) trend = 'worsening';

    return {
      trend,
      average: avg.toFixed(1),
      recentAverage: recent.toFixed(1),
      entryCount: entries.length,
      daysCovered: days
    };
  }

  getInsights(userId) {
    const symptoms = new Set();
    (this.tracks.get(userId) || []).forEach(e => symptoms.add(e.symptom));
    const insights = [];
    symptoms.forEach(sym => {
      const prog = this.getProgress(userId, sym, 14);
      if (prog.trend === 'improving') insights.push(`Progress noted for ${sym}: trend improving over 2 weeks.`);
      else if (prog.trend === 'worsening') insights.push(`Attention: ${sym} showing worsening trend.`);
    });
    return insights;
  }

  exportUserData(userId) {
    return {
      symptoms: this.tracks.get(userId) || [],
      interventions: this.interventions.get(userId) || [],
      exportedAt: Date.now()
    };
  }

  // Correlate with treatments
  correlateIntervention(userId, interventionId, symptom, windowDays = 7) {
    const intervs = this.interventions.get(userId) || [];
    const interv = intervs.find(i => i.id === interventionId);
    if (!interv) return null;

    const before = this.getProgress(userId, symptom, windowDays); // simplified, would need time-sliced
    // In full impl, compute pre/post averages
    return {
      intervention: interv.intervention,
      preWindowAvg: before.average,
      suggestion: 'Monitor post-intervention severity for comparison.'
    };
  }
}

module.exports = TreatmentTrackingEngine;
