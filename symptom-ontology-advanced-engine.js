/**
 * SymptomOntologyAdvancedEngine
 * Advanced ontology management for symptom classification in Atlas of Rooms.
 * Supports hierarchical relations, inference, and dynamic updates.
 * 
 * @version 2026-12-26
 */

class SymptomOntologyAdvancedEngine {
  constructor() {
    this.ontology = new Map();
    this.relations = [];
  }

  addConcept(id, label, parent = null) {
    this.ontology.set(id, { id, label, parent, children: [] });
    if (parent && this.ontology.has(parent)) {
      this.ontology.get(parent).children.push(id);
    }
  }

  addRelation(from, to, type) {
    this.relations.push({ from, to, type });
  }

  infer(conceptId) {
    const concept = this.ontology.get(conceptId);
    if (!concept) return [];
    const inferred = [...concept.children];
    // Simple transitive closure for 'is-a'
    this.relations.filter(r => r.type === 'is-a' && r.from === conceptId)
      .forEach(r => inferred.push(...this.infer(r.to)));
    return inferred;
  }

  getHierarchy(rootId) {
    const build = (id) => {
      const node = this.ontology.get(id);
      if (!node) return null;
      return {
        ...node,
        children: node.children.map(build).filter(Boolean)
      };
    };
    return build(rootId);
  }

  search(term) {
    const results = [];
    this.ontology.forEach(concept => {
      if (concept.label.toLowerCase().includes(term.toLowerCase())) {
        results.push(concept);
      }
    });
    return results;
  }

  export() {
    return {
      concepts: Array.from(this.ontology.values()),
      relations: this.relations
    };
  }

  import(data) {
    data.concepts.forEach(c => this.ontology.set(c.id, c));
    this.relations = data.relations || [];
  }
}

module.exports = SymptomOntologyAdvancedEngine;
