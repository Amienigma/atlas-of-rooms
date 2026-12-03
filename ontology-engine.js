/**
 * OntologyEngine for Atlas of Rooms
 * Manages condition hierarchies, ICD-10 relations, and semantic links.
 * 2026-12-02 daily code addition.
 */

class OntologyEngine {
  constructor() {
    this.nodes = new Map();
    this.edges = [];
  }

  addNode(id, label, icd) {
    this.nodes.set(id, { id, label, icd, related: [] });
  }

  addEdge(from, to, relation) {
    this.edges.push({ from, to, relation });
    if (this.nodes.has(from)) {
      this.nodes.get(from).related.push(to);
    }
  }

  getRelated(id) {
    const node = this.nodes.get(id);
    return node ? node.related : [];
  }

  searchByICD(icd) {
    return [...this.nodes.values()].filter(n => n.icd === icd);
  }

  getHierarchy(id, depth = 2) {
    // Simple recursive stub
    return this.getRelated(id);
  }

  exportGraph() {
    return {
      nodes: [...this.nodes.values()],
      edges: this.edges
    };
  }

  importGraph(data) {
    this.nodes = new Map(data.nodes.map(n => [n.id, n]));
    this.edges = data.edges;
  }
}

module.exports = { OntologyEngine };
