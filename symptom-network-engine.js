/**
 * Symptom Network Engine
 * Builds and queries symptom co-occurrence graphs for differential insights.
 */

class SymptomNetworkEngine {
  constructor() {
    this.graph = new Map(); // symptom -> Set of related
  }

  addRelation(a, b, strength = 1) {
    if (!this.graph.has(a)) this.graph.set(a, new Map());
    if (!this.graph.has(b)) this.graph.set(b, new Map());
    this.graph.get(a).set(b, strength);
    this.graph.get(b).set(a, strength);
  }

  getRelated(symptom, minStrength = 0.5) {
    const rel = this.graph.get(symptom);
    if (!rel) return [];
    return Array.from(rel.entries()).filter(([_, s]) => s >= minStrength).map(([s]) => s);
  }

  findClusters(threshold = 0.6) {
    // Simple connected components approximation
    const visited = new Set();
    const clusters = [];
    for (const start of this.graph.keys()) {
      if (visited.has(start)) continue;
      const cluster = [];
      const stack = [start];
      while (stack.length) {
        const curr = stack.pop();
        if (visited.has(curr)) continue;
        visited.add(curr);
        cluster.push(curr);
        const neighbors = this.getRelated(curr, threshold);
        neighbors.forEach(n => { if (!visited.has(n)) stack.push(n); });
      }
      if (cluster.length > 1) clusters.push(cluster);
    }
    return clusters;
  }

  suggestDifferential(symptoms) {
    const scores = new Map();
    symptoms.forEach(s => {
      const related = this.getRelated(s);
      related.forEach(r => scores.set(r, (scores.get(r) || 0) + 1));
    });
    return Array.from(scores.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }

  exportGraph() {
    return Object.fromEntries(Array.from(this.graph.entries()).map(([k, v]) => [k, Object.fromEntries(v)]));
  }
}

module.exports = SymptomNetworkEngine;
