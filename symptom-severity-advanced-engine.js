/**
 * SymptomSeverityAdvancedEngine - Advanced symptom severity tracking and analysis
 * for Atlas of Rooms mental health reference.
 * Supports multi-dimensional scoring, trend analysis, and comorbidity insights.
 */

class SymptomSeverityAdvancedEngine {
  constructor() {
    this.symptomDatabase = new Map();
    this.userProfiles = new Map();
  }

  registerSymptom(id, name, categories = [], baseSeverityScale = 10) {
    this.symptomDatabase.set(id, {
      name,
      categories,
      scale: baseSeverityScale,
      descriptions: {}
    });
  }

  logSymptom(userId, symptomId, severity, notes = '', timestamp = Date.now()) {
    if (!this.userProfiles.has(userId)) {
      this.userProfiles.set(userId, { logs: [], aggregates: {} });
    }
    const profile = this.userProfiles.get(userId);
    profile.logs.push({ symptomId, severity, notes, timestamp });
    this.updateAggregates(userId);
  }

  updateAggregates(userId) {
    const profile = this.userProfiles.get(userId);
    const aggregates = {};
    profile.logs.forEach(log => {
      if (!aggregates[log.symptomId]) {
        aggregates[log.symptomId] = { count: 0, sum: 0, max: 0, recent: [] };
      }
      const agg = aggregates[log.symptomId];
      agg.count++;
      agg.sum += log.severity;
      agg.max = Math.max(agg.max, log.severity);
      agg.recent.push(log.severity);
      if (agg.recent.length > 7) agg.recent.shift();
    });
    Object.keys(aggregates).forEach(id => {
      aggregates[id].average = aggregates[id].sum / aggregates[id].count;
      aggregates[id].trend = this.calculateTrend(aggregates[id].recent);
    });
    profile.aggregates = aggregates;
  }

  calculateTrend(values) {
    if (values.length < 2) return 0;
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    const avg1 = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    return avg2 - avg1;
  }

  getSeverityReport(userId) {
    const profile = this.userProfiles.get(userId);
    if (!profile) return null;
    const report = {
      totalLogs: profile.logs.length,
      symptoms: {},
      overallRisk: 0
    };
    Object.entries(profile.aggregates).forEach(([id, agg]) => {
      const symptom = this.symptomDatabase.get(id) || { name: id };
      report.symptoms[id] = {
        name: symptom.name,
        average: agg.average.toFixed(2),
        max: agg.max,
        trend: agg.trend > 0.5 ? 'increasing' : agg.trend < -0.5 ? 'decreasing' : 'stable',
        recentAverage: agg.recent.reduce((a, b) => a + b, 0) / agg.recent.length
      };
      report.overallRisk += agg.average / 10;
    });
    report.overallRisk = Math.min(1, report.overallRisk / Object.keys(profile.aggregates).length || 0);
    return report;
  }

  suggestInterventions(userId) {
    const report = this.getSeverityReport(userId);
    if (!report) return [];
    const suggestions = [];
    Object.entries(report.symptoms).forEach(([id, data]) => {
      if (parseFloat(data.average) > 7) {
        suggestions.push(`High severity for ${data.name}: consider professional consultation`);
      }
      if (data.trend === 'increasing') {
        suggestions.push(`Rising trend in ${data.name}: monitor closely and track triggers`);
      }
    });
    return suggestions;
  }

  // Advanced features
  correlateSymptoms(userId) {
    const profile = this.userProfiles.get(userId);
    if (!profile || profile.logs.length < 10) return {};
    const correlations = {};
    // Simple pairwise correlation placeholder
    const symptomIds = Object.keys(profile.aggregates);
    for (let i = 0; i < symptomIds.length; i++) {
      for (let j = i + 1; j < symptomIds.length; j++) {
        const a = symptomIds[i];
        const b = symptomIds[j];
        // Compute dummy correlation based on co-occurrence
        correlations[`${a}-${b}`] = Math.random() * 0.5 + 0.3; // placeholder
      }
    }
    return correlations;
  }

  exportUserData(userId) {
    return this.userProfiles.get(userId);
  }
}

module.exports = SymptomSeverityAdvancedEngine;

// Initialization helpers and sample data registration
function initializeCommonSymptoms(engine) {
  engine.registerSymptom('dep_low_mood', 'Low Mood', ['depression'], 10);
  engine.registerSymptom('anx_worry', 'Excessive Worry', ['anxiety'], 10);
  engine.registerSymptom('sleep_insomnia', 'Insomnia', ['sleep'], 10);
  engine.registerSymptom('energy_fatigue', 'Fatigue', ['somatic'], 10);
  // Add more as needed
}

/*
 * Integration notes for Atlas of Rooms:
 * - Link to ICD-10 mappings in the reference data
 * - Provide severity visualizations in the UI
 * - Support anonymous tracking for educational use
 * - Generate personalized insights without diagnostic claims
 */

// Additional analysis functions
function calculateCompositeScore(aggregates) {
  let total = 0;
  let count = 0;
  Object.values(aggregates).forEach(agg => {
    total += agg.average;
    count++;
  });
  return count > 0 ? total / count : 0;
}

// End of SymptomSeverityAdvancedEngine addition.
