/**
 * PathEngine - Computes paths, shortest routes, and navigation suggestions
 * between rooms and concepts in the Atlas of Rooms.
 */
class PathEngine {
  constructor(graph) {
    this.graph = graph || new Map();
    this.cache = new Map();
  }

  buildGraph(rooms) {
    this.graph.clear();
    rooms.forEach(room => {
      const neighbors = room.related || [];
      this.graph.set(room.id, neighbors);
    });
  }

  findShortestPath(start, end) {
    const cacheKey = `${start}-${end}`;
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

    const queue = [[start]];
    const visited = new Set([start]);

    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];

      if (node === end) {
        this.cache.set(cacheKey, path);
        return path;
      }

      const neighbors = this.graph.get(node) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }

    return null;
  }

  findAllPaths(start, end, maxDepth = 5) {
    const paths = [];
    const dfs = (current, path, depth) => {
      if (depth > maxDepth) return;
      if (current === end) {
        paths.push([...path]);
        return;
      }
      const neighbors = this.graph.get(current) || [];
      for (const neighbor of neighbors) {
        if (!path.includes(neighbor)) {
          path.push(neighbor);
          dfs(neighbor, path, depth + 1);
          path.pop();
        }
      }
    };
    dfs(start, [start], 0);
    return paths;
  }

  getNeighbors(node, depth = 1) {
    const result = new Set();
    const queue = [{ node, d: 0 }];
    const visited = new Set();

    while (queue.length) {
      const { node: n, d } = queue.shift();
      if (d > depth || visited.has(n)) continue;
      visited.add(n);
      if (d > 0) result.add(n);
      const neighbors = this.graph.get(n) || [];
      neighbors.forEach(nb => queue.push({ node: nb, d: d + 1 }));
    }
    return Array.from(result);
  }

  suggestNavigation(currentRoom, interests) {
    const suggestions = [];
    const neighbors = this.getNeighbors(currentRoom, 2);
    neighbors.forEach(n => {
      const score = interests.some(i => n.includes(i)) ? 0.9 : 0.5;
      suggestions.push({ room: n, score });
    });
    return suggestions.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  clearCache() {
    this.cache.clear();
  }
}

module.exports = PathEngine;
