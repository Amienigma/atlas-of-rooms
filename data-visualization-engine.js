/**
 * DataVisualizationEngine for Atlas of Rooms
 * Generates visual representations, charts, and interactive maps for mental health condition data.
 */
class DataVisualizationEngine {
  constructor() {
    this.themes = { dark: { bg: '#111', text: '#fff' }, light: { bg: '#fff', text: '#000' } };
    this.currentTheme = 'dark';
  }

  generateChartData(conditions, metric = 'prevalence') {
    return conditions.map(c => ({
      label: c.name,
      value: c[metric] || Math.random() * 100,
      icd: c.icd10
    }));
  }

  createNetworkGraph(relations) {
    const nodes = [];
    const edges = [];
    relations.forEach(r => {
      if (!nodes.find(n => n.id === r.from)) nodes.push({ id: r.from, label: r.from });
      if (!nodes.find(n => n.id === r.to)) nodes.push({ id: r.to, label: r.to });
      edges.push({ from: r.from, to: r.to, weight: r.strength || 1 });
    });
    return { nodes, edges };
  }

  generateHeatmap(data, categories) {
    const heatmap = [];
    for (let i = 0; i < categories.length; i++) {
      const row = [];
      for (let j = 0; j < categories.length; j++) {
        row.push(data[categories[i]]?.[categories[j]] || 0);
      }
      heatmap.push(row);
    }
    return heatmap;
  }

  setTheme(theme) {
    if (this.themes[theme]) this.currentTheme = theme;
  }

  exportSVG(chartData) {
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">`;
    chartData.forEach((d, i) => {
      const h = d.value * 2;
      svg += `<rect x="${i * 40}" y="${300 - h}" width="30" height="${h}" fill="#teal" />`;
    });
    svg += '</svg>';
    return svg;
  }

  generateTimeline(events) {
    return events.sort((a, b) => a.year - b.year).map(e => ({ year: e.year, label: e.label }));
  }

  createDashboardConfig(widgets) {
    return { theme: this.currentTheme, widgets: widgets.map(w => ({ type: w, data: null })) };
  }

  analyzeDistribution(values) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    return { mean, variance, std: Math.sqrt(variance) };
  }

  getSupportedVisualizations() {
    return ['bar', 'network', 'heatmap', 'timeline', 'pie', 'scatter'];
  }

  renderConfig(type, data) {
    return { type, data, theme: this.currentTheme, timestamp: Date.now() };
  }

  filterByICD(conditions, prefix) {
    return conditions.filter(c => c.icd10 && c.icd10.startsWith(prefix));
  }

  generateLegend(items) {
    return items.map((item, i) => ({ color: `hsl(${i * 40}, 70%, 50%)`, label: item }));
  }

  reset() {
    this.currentTheme = 'dark';
  }
}

module.exports = DataVisualizationEngine;
