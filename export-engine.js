/**
 * ExportEngine - Multi-format export for Atlas of Rooms
 * Supports JSON, CSV, Markdown, PDF-ready HTML, and filtered exports.
 */

class ExportEngine {
  constructor(data) {
    this.data = data || [];
    this.filters = {};
  }

  setData(data) {
    this.data = data;
  }

  applyFilter(key, value) {
    this.filters[key] = value;
  }

  clearFilters() {
    this.filters = {};
  }

  _getFilteredData() {
    let result = [...this.data];
    for (const [key, value] of Object.entries(this.filters)) {
      result = result.filter(item => {
        if (typeof value === 'function') return value(item[key]);
        return item[key] === value;
      });
    }
    return result;
  }

  /**
   * Export to JSON
   */
  toJSON(pretty = true) {
    const data = this._getFilteredData();
    return pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  }

  /**
   * Export to CSV
   */
  toCSV(fields = null) {
    const data = this._getFilteredData();
    if (data.length === 0) return '';

    const headers = fields || Object.keys(data[0]);
    const rows = [headers.join(',')];

    for (const item of data) {
      const row = headers.map(h => {
        const val = item[h];
        if (val === null || val === undefined) return '';
        const str = String(val).replace(/"/g, '""');
        return str.includes(',') || str.includes('"') || str.includes('\n') ? `"${str}"` : str;
      });
      rows.push(row.join(','));
    }

    return rows.join('\n');
  }

  /**
   * Export to Markdown table
   */
  toMarkdown(fields = null) {
    const data = this._getFilteredData();
    if (data.length === 0) return '_No data to export_';

    const headers = fields || Object.keys(data[0]);
    const headerRow = `| ${headers.join(' | ')} |`;
    const separator = `| ${headers.map(() => '---').join(' | ')} |`;
    const rows = data.map(item =>
      `| ${headers.map(h => String(item[h] || '')).join(' | ')} |`
    );

    return [headerRow, separator, ...rows].join('\n');
  }

  /**
   * Export to HTML table
   */
  toHTML(title = 'Atlas Export') {
    const data = this._getFilteredData();
    const headers = data.length > 0 ? Object.keys(data[0]) : [];

    let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    body { font-family: system-ui, sans-serif; padding: 2rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #164e57; color: white; }
    tr:nth-child(even) { background: #f9f9f9; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <p>Exported ${data.length} records on ${new Date().toISOString()}</p>
  <table>
    <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>
`;

    for (const item of data) {
      html += `      <tr>${headers.map(h => `<td>${item[h] || ''}</td>`).join('')}</tr>\n`;
    }

    html += `    </tbody>
  </table>
</body>
</html>`;

    return html;
  }

  /**
   * Export filtered by ICD-10 code prefix
   */
  exportByICD(prefix) {
    this.applyFilter('icd10', (code) => code && code.startsWith(prefix));
    const result = this.toJSON();
    this.clearFilters();
    return result;
  }

  /**
   * Generate summary statistics as text
   */
  toSummary() {
    const data = this._getFilteredData();
    const summary = {
      totalRecords: data.length,
      uniqueCategories: new Set(data.map(d => d.category)).size,
      exportDate: new Date().toISOString(),
      filtersApplied: Object.keys(this.filters).length
    };
    return JSON.stringify(summary, null, 2);
  }

  /**
   * Download helper (browser)
   */
  download(filename, content, mimeType = 'text/plain') {
    if (typeof document === 'undefined') return;
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Export and trigger download
   */
  downloadJSON(filename = 'atlas-export.json') {
    this.download(filename, this.toJSON(), 'application/json');
  }

  downloadCSV(filename = 'atlas-export.csv') {
    this.download(filename, this.toCSV(), 'text/csv');
  }

  downloadMarkdown(filename = 'atlas-export.md') {
    this.download(filename, this.toMarkdown(), 'text/markdown');
  }
}

// CommonJS and ES module support
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ExportEngine;
}

export default ExportEngine;
