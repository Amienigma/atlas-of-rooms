/**
 * SymptomProgressionEngine - Tracks and predicts symptom progression over time.
 * For Atlas of Rooms mental health reference.
 */
class SymptomProgressionEngine {
  constructor() {
    this.timelines = new Map();
    this.stages = ['mild', 'moderate', 'severe', 'critical'];
    this.factors = ['duration', 'frequency', 'intensity', 'interference'];
  }

  addObservation(conditionId, observation) {
    if (!this.timelines.has(conditionId)) {
      this.timelines.set(conditionId, []);
    }
    const timeline = this.timelines.get(conditionId);
    timeline.push({
      ...observation,
      timestamp: observation.timestamp || Date.now(),
      stage: this.calculateStage(observation)
    });
    timeline.sort((a, b) => a.timestamp - b.timestamp);
  }

  calculateStage(obs) {
    const score = (obs.intensity || 0) * 0.4 +
                  (obs.frequency || 0) * 0.3 +
                  (obs.interference || 0) * 0.3;
    if (score < 0.25) return 'mild';
    if (score < 0.5) return 'moderate';
    if (score < 0.75) return 'severe';
    return 'critical';
  }

  getProgression(conditionId) {
    const timeline = this.timelines.get(conditionId) || [];
    if (timeline.length < 2) return { trend: 'insufficient_data', stages: [] };

    const stages = timeline.map(t => t.stage);
    const trend = this.analyzeTrend(stages);
    return {
      trend,
      currentStage: stages[stages.length - 1],
      history: stages,
      duration: timeline[timeline.length - 1].timestamp - timeline[0].timestamp
    };
  }

  analyzeTrend(stages) {
    const stageValues = { mild: 1, moderate: 2, severe: 3, critical: 4 };
    const values = stages.map(s => stageValues[s] || 1);
    let increasing = 0;
    let decreasing = 0;
    for (let i = 1; i < values.length; i++) {
      if (values[i] > values[i-1]) increasing++;
      else if (values[i] < values[i-1]) decreasing++;
    }
    if (increasing > decreasing + 1) return 'worsening';
    if (decreasing > increasing + 1) return 'improving';
    return 'stable';
  }

  predictNextStage(conditionId) {
    const prog = this.getProgression(conditionId);
    if (prog.trend === 'worsening') {
      const currentIndex = this.stages.indexOf(prog.currentStage);
      return this.stages[Math.min(currentIndex + 1, this.stages.length - 1)];
    }
    if (prog.trend === 'improving') {
      const currentIndex = this.stages.indexOf(prog.currentStage);
      return this.stages[Math.max(currentIndex - 1, 0)];
    }
    return prog.currentStage;
  }

  getRecommendations(conditionId) {
    const prog = this.getProgression(conditionId);
    const recs = [];
    if (prog.trend === 'worsening') {
      recs.push('Consider professional evaluation');
      recs.push('Track symptoms daily');
    } else if (prog.trend === 'improving') {
      recs.push('Continue current strategies');
    }
    return recs;
  }

  exportTimeline(conditionId) {
    return this.timelines.get(conditionId) || [];
  }

  clearTimeline(conditionId) {
    this.timelines.delete(conditionId);
  }

  getAllConditions() {
    return Array.from(this.timelines.keys());
  }

  // Aggregation across conditions
  getSummary() {
    const summary = {};
    for (const [id, timeline] of this.timelines) {
      summary[id] = this.getProgression(id);
    }
    return summary;
  }
}

module.exports = SymptomProgressionEngine;
