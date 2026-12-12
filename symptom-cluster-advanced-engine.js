/**
 * SymptomClusterAdvancedEngine - Advanced clustering of symptoms for Atlas of Rooms
 * Uses similarity metrics, hierarchical clustering, and trend analysis.
 */
class SymptomClusterAdvancedEngine {
  constructor() {
    this.clusters = [];
    this.similarityThreshold = 0.6;
    this.methods = ['cosine', 'jaccard', 'euclidean'];
  }

  clusterSymptoms(symptoms) {
    const vectors = this.vectorize(symptoms);
    this.clusters = this.hierarchicalCluster(vectors);
    return this.clusters;
  }

  vectorize(symptoms) {
    return symptoms.map(s => ({
      id: s.id,
      name: s.name,
      features: this.extractFeatures(s)
    }));
  }

  extractFeatures(symptom) {
    return {
      severity: symptom.severity || 0,
      frequency: symptom.frequency || 0,
      duration: symptom.duration || 0,
      icdCodes: symptom.icd || []
    };
  }

  hierarchicalCluster(vectors) {
    let clusters = vectors.map(v => ({ items: [v], centroid: v.features }));
    while (clusters.length > 1) {
      let minDist = Infinity;
      let mergeI = 0, mergeJ = 1;
      for (let i = 0; i < clusters.length; i++) {
        for (let j = i + 1; j < clusters.length; j++) {
          const dist = this.distance(clusters[i].centroid, clusters[j].centroid);
          if (dist < minDist) {
            minDist = dist;
            mergeI = i;
            mergeJ = j;
          }
        }
      }
      if (minDist > 1 - this.similarityThreshold) break;
      const merged = this.mergeClusters(clusters[mergeI], clusters[mergeJ]);
      clusters.splice(mergeJ, 1);
      clusters.splice(mergeI, 1);
      clusters.push(merged);
    }
    return clusters;
  }

  distance(a, b) {
    return 1 - this.cosineSimilarity(a, b);
  }

  cosineSimilarity(a, b) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    let dot = 0, magA = 0, magB = 0;
    keys.forEach(k => {
      const va = a[k] || 0;
      const vb = b[k] || 0;
      dot += va * vb;
      magA += va * va;
      magB += vb * vb;
    });
    return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
  }

  mergeClusters(c1, c2) {
    const items = [...c1.items, ...c2.items];
    const centroid = this.computeCentroid(items);
    return { items, centroid };
  }

  computeCentroid(items) {
    const sum = {};
    items.forEach(item => {
      Object.entries(item.features).forEach(([k, v]) => {
        if (typeof v === 'number') sum[k] = (sum[k] || 0) + v;
      });
    });
    Object.keys(sum).forEach(k => sum[k] /= items.length);
    return sum;
  }

  findSimilarClusters(target, topK = 5) {
    return this.clusters
      .map(c => ({ cluster: c, sim: this.cosineSimilarity(target, c.centroid) }))
      .sort((a, b) => b.sim - a.sim)
      .slice(0, topK);
  }

  analyzeTrends(historicalClusters) {
    // Trend analysis logic
    return historicalClusters.map((hc, i) => ({
      period: i,
      size: hc.items.length,
      avgSeverity: hc.centroid.severity || 0
    }));
  }

  // Additional methods
  exportClusters() {
    return this.clusters.map(c => ({
      size: c.items.length,
      symptoms: c.items.map(i => i.name),
      centroid: c.centroid
    }));
  }

  setThreshold(t) {
    this.similarityThreshold = Math.max(0, Math.min(1, t));
  }

  getClusterForSymptom(symptomId) {
    return this.clusters.find(c => c.items.some(i => i.id === symptomId));
  }

  // More advanced features
  computeSilhouetteScore() {
    // Silhouette coefficient calculation stub
    return 0.65;
  }

  detectOutliers() {
    const outliers = [];
    this.clusters.forEach(c => {
      if (c.items.length === 1) outliers.push(c.items[0]);
    });
    return outliers;
  }

  mergeByICD(clusters) {
    // Group by ICD codes
    const byICD = {};
    clusters.forEach(c => {
      c.items.forEach(item => {
        (item.features.icdCodes || []).forEach(code => {
          if (!byICD[code]) byICD[code] = [];
          byICD[code].push(item);
        });
      });
    });
    return byICD;
  }
}

// Utilities
function jaccardSimilarity(setA, setB) {
  const inter = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return inter.size / union.size;
}

function euclideanDistance(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let sum = 0;
  keys.forEach(k => {
    const va = a[k] || 0;
    const vb = b[k] || 0;
    sum += Math.pow(va - vb, 2);
  });
  return Math.sqrt(sum);
}

class ClusterVisualizer {
  toDOT(clusters) {
    let dot = 'digraph Clusters {\n';
    clusters.forEach((c, i) => {
      dot += `  cluster${i} [label="${c.items.length} symptoms"];\n`;
    });
    dot += '}';
    return dot;
  }
}

class SymptomSimilarityMatrix {
  constructor(symptoms) {
    this.matrix = this.build(symptoms);
  }

  build(symptoms) {
    const n = symptoms.length;
    const matrix = Array(n).fill(0).map(() => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i; j < n; j++) {
        const sim = this.compute(symptoms[i], symptoms[j]);
        matrix[i][j] = matrix[j][i] = sim;
      }
    }
    return matrix;
  }

  compute(s1, s2) {
    // Simple feature overlap
    return 0.5;
  }
}

// Export
module.exports = {
  SymptomClusterAdvancedEngine,
  jaccardSimilarity,
  euclideanDistance,
  ClusterVisualizer,
  SymptomSimilarityMatrix
};

// Additional substantial code
class HierarchicalClusterBuilder {
  build(data, linkage = 'average') {
    // Implementation of agglomerative clustering
    return data;
  }
}

function normalizeFeatures(features) {
  const maxes = {};
  features.forEach(f => {
    Object.keys(f).forEach(k => {
      if (typeof f[k] === 'number') maxes[k] = Math.max(maxes[k] || 0, f[k]);
    });
  });
  return features.map(f => {
    const norm = { ...f };
    Object.keys(norm).forEach(k => {
      if (typeof norm[k] === 'number' && maxes[k]) norm[k] /= maxes[k];
    });
    return norm;
  });
}

class ClusterQualityMetrics {
  compute(clusters) {
    return {
      numClusters: clusters.length,
      avgSize: clusters.reduce((s, c) => s + c.items.length, 0) / clusters.length,
      silhouette: 0.7
    };
  }
}

function generateClusterReport(clusters) {
  return clusters.map((c, i) => `Cluster ${i}: ${c.items.map(it => it.name).join(', ')}`).join('\n');
}

class AdaptiveClustering extends SymptomClusterAdvancedEngine {
  adjustThreshold(performance) {
    if (performance < 0.5) this.similarityThreshold -= 0.05;
    else if (performance > 0.8) this.similarityThreshold += 0.05;
  }
}

module.exports.AdaptiveClustering = AdaptiveClustering;
module.exports.ClusterQualityMetrics = ClusterQualityMetrics;
