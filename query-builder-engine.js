/**
 * QueryBuilderEngine - Fluent query builder for Atlas of Rooms
 * Supports filtering, sorting, pagination, and ICD-10 specific searches.
 */

export class QueryBuilderEngine {
  constructor(data = []) {
    this.data = data;
    this.filters = [];
    this.sorts = [];
    this.limitValue = null;
    this.offsetValue = 0;
    this.groupByField = null;
  }

  from(data) {
    this.data = Array.isArray(data) ? data : [];
    return this;
  }

  where(field, operator, value) {
    this.filters.push({ field, operator, value });
    return this;
  }

  whereContains(field, value) {
    return this.where(field, 'contains', value);
  }

  whereEquals(field, value) {
    return this.where(field, 'eq', value);
  }

  whereIn(field, values) {
    return this.where(field, 'in', values);
  }

  whereICD(code) {
    return this.where('icd10', 'startsWith', code);
  }

  orderBy(field, direction = 'asc') {
    this.sorts.push({ field, direction });
    return this;
  }

  limit(n) {
    this.limitValue = n;
    return this;
  }

  offset(n) {
    this.offsetValue = n;
    return this;
  }

  groupBy(field) {
    this.groupByField = field;
    return this;
  }

  execute() {
    let results = [...this.data];

    for (const filter of this.filters) {
      results = results.filter(item => this.applyFilter(item, filter));
    }

    if (this.sorts.length > 0) {
      results.sort((a, b) => {
        for (const sort of this.sorts) {
          const aVal = a[sort.field];
          const bVal = b[sort.field];
          if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
          if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    if (this.groupByField) {
      const groups = {};
      for (const item of results) {
        const key = item[this.groupByField] || 'unknown';
        if (!groups[key]) groups[key] = [];
        groups[key].push(item);
      }
      results = Object.entries(groups).map(([key, items]) => ({
        group: key,
        count: items.length,
        items
      }));
    }

    const total = results.length;
    if (this.offsetValue > 0) {
      results = results.slice(this.offsetValue);
    }
    if (this.limitValue !== null) {
      results = results.slice(0, this.limitValue);
    }

    return {
      results,
      total,
      offset: this.offsetValue,
      limit: this.limitValue
    };
  }

  applyFilter(item, filter) {
    const val = item[filter.field];
    switch (filter.operator) {
      case 'eq': return val === filter.value;
      case 'neq': return val !== filter.value;
      case 'contains': return String(val || '').toLowerCase().includes(String(filter.value).toLowerCase());
      case 'startsWith': return String(val || '').startsWith(filter.value);
      case 'in': return Array.isArray(filter.value) && filter.value.includes(val);
      case 'gt': return val > filter.value;
      case 'lt': return val < filter.value;
      case 'gte': return val >= filter.value;
      case 'lte': return val <= filter.value;
      default: return true;
    }
  }

  reset() {
    this.filters = [];
    this.sorts = [];
    this.limitValue = null;
    this.offsetValue = 0;
    this.groupByField = null;
    return this;
  }

  search(term) {
    return this.whereContains('name', term).whereContains('description', term);
  }

  byCategory(category) {
    return this.whereEquals('category', category);
  }

  countBy(field) {
    const counts = {};
    for (const item of this.data) {
      const key = item[field] || 'unknown';
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }

  toJSON() {
    return {
      filters: this.filters,
      sorts: this.sorts,
      limit: this.limitValue,
      offset: this.offsetValue
    };
  }
}

export default QueryBuilderEngine;
