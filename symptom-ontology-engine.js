/**
 * SymptomOntologyEngine - Hierarchical symptom ontology and relationship mapping
 * for Atlas of Rooms mental health reference system.
 * Supports ICD-10 linkage, comorbidity detection, and semantic search.
 * 
 * @module SymptomOntologyEngine
 * @version 1.0.0
 * @date 2026-12-21
 */

export class SymptomOntologyEngine {
  constructor() {
    this.nodes = new Map();
    this.edges = [];
    this.icdMap = new Map();
  }

  addNode(id, label, category, icdCodes = []) {
    this.nodes.set(id, { id, label, category, icdCodes, synonyms: [] });
    icdCodes.forEach(code => this.icdMap.set(code, id));
  }

  addEdge(from, to, relation = 'related') {
    this.edges.push({ from, to, relation, weight: 1.0 });
  }

  addSynonym(id, synonym) {
    const node = this.nodes.get(id);
    if (node) node.synonyms.push(synonym);
  }

  findByLabel(label) {
    const lower = label.toLowerCase();
    for (const node of this.nodes.values()) {
      if (node.label.toLowerCase().includes(lower) || 
          node.synonyms.some(s => s.toLowerCase().includes(lower))) {
        return node;
      }
    }
    return null;
  }

  getRelated(id, depth = 1) {
    const related = [];
    const visited = new Set([id]);
    const queue = [{ id, d: 0 }];
    while (queue.length) {
      const { id: curr, d } = queue.shift();
      if (d >= depth) continue;
      for (const edge of this.edges) {
        if (edge.from === curr && !visited.has(edge.to)) {
          visited.add(edge.to);
          related.push({ node: this.nodes.get(edge.to), relation: edge.relation, depth: d + 1 });
          queue.push({ id: edge.to, d: d + 1 });
        }
      }
    }
    return related;
  }

  detectComorbidities(symptoms) {
    const clusters = new Map();
    for (const sym of symptoms) {
      const node = this.findByLabel(sym);
      if (!node) continue;
      const related = this.getRelated(node.id, 2);
      related.forEach(r => {
        const key = r.node.category;
        if (!clusters.has(key)) clusters.set(key, []);
        clusters.get(key).push(r.node.label);
      });
    }
    return Array.from(clusters.entries()).map(([cat, items]) => ({ category: cat, items: [...new Set(items)] }));
  }

  search(query, limit = 10) {
    const results = [];
    const q = query.toLowerCase();
    for (const node of this.nodes.values()) {
      let score = 0;
      if (node.label.toLowerCase().includes(q)) score += 10;
      node.synonyms.forEach(s => { if (s.toLowerCase().includes(q)) score += 5; });
      node.icdCodes.forEach(c => { if (c.includes(q)) score += 3; });
      if (score > 0) results.push({ node, score });
    }
    return results.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  exportGraph() {
    return {
      nodes: Array.from(this.nodes.values()),
      edges: this.edges
    };
  }

  importGraph(data) {
    data.nodes.forEach(n => this.nodes.set(n.id, n));
    this.edges = data.edges || [];
  }

  // Hierarchy traversal
  getAncestors(id) {
    const ancestors = [];
    let current = id;
    while (current) {
      const parentEdge = this.edges.find(e => e.to === current && e.relation === 'is_a');
      if (!parentEdge) break;
      ancestors.push(this.nodes.get(parentEdge.from));
      current = parentEdge.from;
    }
    return ancestors;
  }

  getDescendants(id) {
    return this.getRelated(id, 5).filter(r => r.relation === 'is_a').map(r => r.node);
  }
}

export class AdvancedOntologyEngine extends SymptomOntologyEngine {
  constructor() {
    super();
    this.weights = new Map();
  }

  setWeight(from, to, weight) {
    this.weights.set(`${from}-${to}`, weight);
  }

  weightedSearch(query) {
    const base = this.search(query);
    return base.map(r => ({
      ...r,
      weightedScore: r.score * (this.weights.get(`${query}-${r.node.id}`) || 1)
    })).sort((a, b) => b.weightedScore - a.weightedScore);
  }

  suggestTreatmentPath(symptomId) {
    const related = this.getRelated(symptomId, 3);
    return related.map(r => ({
      symptom: r.node.label,
      suggestedAction: `Review ${r.node.category} protocols`,
      confidence: 1 / (r.depth + 1)
    }));
  }
}

export const OntologyPresets = {
  loadCoreMentalHealth(engine) {
    engine.addNode('dep', 'Depression', 'mood', ['F32', 'F33']);
    engine.addNode('anx', 'Anxiety', 'mood', ['F41']);
    engine.addNode('ptsd', 'PTSD', 'trauma', ['F43.1']);
    engine.addEdge('dep', 'anx', 'comorbid');
    engine.addEdge('ptsd', 'dep', 'related');
    engine.addSynonym('dep', 'major depressive disorder');
  }
};

console.log('SymptomOntologyEngine loaded - atlas-of-rooms daily addition 2026-12-21');
