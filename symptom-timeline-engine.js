/**
 * SymptomTimelineEngine - Temporal tracking of symptoms for Atlas of Rooms
 * Builds timelines, detects patterns, and generates insights.
 * Daily addition 2026-12-19
 */

class SymptomTimelineEngine {
  constructor() {
    this.timelines = new Map();
    this.patterns = [];
  }

  addEntry(userId, symptom, severity, notes = '') {
    if (!this.timelines.has(userId)) {
      this.timelines.set(userId, []);
    }
    const entry = {
      timestamp: Date.now(),
      symptom,
      severity: Math.max(1, Math.min(10, severity)),
      notes,
      id: this._id()
    };
    this.timelines.get(userId).push(entry);
    this._detectPatterns(userId);
    return entry;
  }

  getTimeline(userId, days = 30) {
    const entries = this.timelines.get(userId) || [];
    const cutoff = Date.now() - days * 86400000;
    return entries.filter(e => e.timestamp > cutoff);
  }

  getSeverityTrend(userId, symptom) {
    const entries = this.getTimeline(userId).filter(e => e.symptom === symptom);
    if (entries.length < 2) return 'insufficient_data';
    const first = entries[0].severity;
    const last = entries[entries.length - 1].severity;
    return last > first ? 'increasing' : last < first ? 'decreasing' : 'stable';
  }

  _detectPatterns(userId) {
    const timeline = this.getTimeline(userId, 7);
    // Simple pattern detection
    const bySymptom = {};
    timeline.forEach(e => {
      bySymptom[e.symptom] = (bySymptom[e.symptom] || 0) + 1;
    });
    this.patterns = Object.entries(bySymptom)
      .filter(([, count]) => count >= 3)
      .map(([symptom, count]) => ({ symptom, frequency: count, userId }));
  }

  getPatterns(userId) {
    return this.patterns.filter(p => p.userId === userId);
  }

  generateReport(userId) {
    const timeline = this.getTimeline(userId);
    const symptoms = [...new Set(timeline.map(e => e.symptom))];
    return {
      totalEntries: timeline.length,
      uniqueSymptoms: symptoms.length,
      averageSeverity: timeline.reduce((s, e) => s + e.severity, 0) / (timeline.length || 1),
      trends: symptoms.map(s => ({
        symptom: s,
        trend: this.getSeverityTrend(userId, s)
      })),
      patterns: this.getPatterns(userId)
    };
  }

  _id() {
    return Math.random().toString(36).slice(2, 10);
  }
}

module.exports = { SymptomTimelineEngine };
