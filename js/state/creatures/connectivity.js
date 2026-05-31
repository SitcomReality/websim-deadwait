// Connectivity and room-accessibility helpers

import { getEmptyCells } from './externalCells.js';

export function ensureAccessibility(bodySet, gridWidth, gridHeight) {
  let emptyCells = getEmptyCellsFromBody(bodySet, gridWidth, gridHeight);
  let areas = findConnectedAreas(emptyCells, gridWidth, gridHeight);
  let newBodySet = new Set(bodySet);

  while (areas.length > 1) {
    areas.sort((a, b) => b.length - a.length);

    const area1 = areas[0];
    const area1Cells = area1.map(key => {
      const [x, y] = key.split(',').map(Number);
      return { x, y };
    });

    let minDist = Infinity;
    let bestArea2 = null;

    for (let i = 1; i < areas.length; i++) {
      const area2 = areas[i];
      const area2Cells = area2.map(key => {
        const [x, y] = key.split(',').map(Number);
        return { x, y };
      });

      let dist = Infinity;
      for (const cell1 of area1Cells) {
        for (const cell2 of area2Cells) {
          const dx = cell1.x - cell2.x;
          const dy = cell1.y - cell2.y;
          const d = dx * dx + dy * dy;
          if (d < dist) dist = d;
        }
      }

      if (dist < minDist) {
        minDist = dist;
        bestArea2 = area2;
      }
    }

    if (!bestArea2) {
      break;
    }

    const tunnelPath = createTunnel(area1, bestArea2, newBodySet, gridWidth, gridHeight);
    if (tunnelPath) {
      tunnelPath.forEach(key => newBodySet.delete(key));
    }

    emptyCells = getEmptyCellsFromBody(newBodySet, gridWidth, gridHeight);
    areas = findConnectedAreas(emptyCells, gridWidth, gridHeight);
  }

  return Array.from(newBodySet).map(s => {
    const [x, y] = s.split(',').map(Number);
    return { x, y };
  });
}

export function findConnectedAreas(emptyCells, width, height) {
  const visited = new Set();
  const areas = [];
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];

  const emptyLookup = new Set(emptyCells.map(c => `${c.x},${c.y}`));

  for (const startCell of emptyCells) {
    const startKey = `${startCell.x},${startCell.y}`;
    if (visited.has(startKey)) continue;

    const area = [];
    const queue = [startCell];
    visited.add(startKey);

    while (queue.length > 0) {
      const currentCell = queue.shift();
      const currentKey = `${currentCell.x},${currentCell.y}`;
      area.push(currentKey);

      directions.forEach(([dx, dy]) => {
        const nx = currentCell.x + dx;
        const ny = currentCell.y + dy;
        const neighborKey = `${nx},${ny}`;
        if (
          isValidCell(nx, ny, width, height) &&
          emptyLookup.has(neighborKey) &&
          !visited.has(neighborKey)
        ) {
          visited.add(neighborKey);
          queue.push({ x: nx, y: ny });
        }
      });
    }

    areas.push(area);
  }

  return areas;
}

export function createTunnel(area1, area2, bodySet, width, height) {
  const area1Cells = area1.map(key => {
    const [x, y] = key.split(',').map(Number);
    return { x, y };
  });
  const area2Cells = area2.map(key => {
    const [x, y] = key.split(',').map(Number);
    return { x, y };
  });

  let start = null;
  let end = null;
  let minDist = Infinity;

  for (const cell1 of area1Cells) {
    for (const cell2 of area2Cells) {
      const dx = cell1.x - cell2.x;
      const dy = cell1.y - cell2.y;
      const dist = dx * dx + dy * dy;

      if (dist < minDist) {
        minDist = dist;
        start = cell1;
        end = cell2;
      }
    }
  }

  if (!start || !end) {
    console.warn('no start/end for tunnels', start, end);
    return null;
  }

  const path = [];
  let current = { ...start };

  while (current.x !== end.x || current.y !== end.y) {
    path.push(`${current.x},${current.y}`);

    let nextX = current.x;
    let nextY = current.y;

    if (current.x !== end.x) {
      nextX += current.x < end.x ? 1 : -1;
    } else if (current.y !== end.y) {
      nextY += current.y < end.y ? 1 : -1;
    }

    current = { x: nextX, y: nextY };
  }
  path.push(`${current.x},${current.y}`);

  return path.filter(key => bodySet.has(key));
}

export function isFullyConnected(emptyCells, width, height) {
  if (emptyCells.length === 0) return true;

  const visited = new Set();
  const queue = [emptyCells[0]];
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  const emptyLookup = new Set(emptyCells.map(c => `${c.x},${c.y}`));

  while (queue.length > 0) {
    const { x, y } = queue.shift();
    const key = `${x},${y}`;
    if (visited.has(key)) continue;
    visited.add(key);

    directions.forEach(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      const neighborKey = `${nx},${ny}`;
      if (
        isValidCell(nx, ny, width, height) &&
        emptyLookup.has(neighborKey) &&
        !visited.has(neighborKey)
      ) {
        queue.push({ x: nx, y: ny });
      }
    });
  }

  return visited.size === emptyCells.length;
}

export function createConnectivityBridge(cells, bodySet, width, height) {
  const newBody = [...cells];
  for (let attempt = 0; attempt < 50; attempt++) {
    const edgeCells = newBody.filter(c =>
      [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ].some(([dx, dy]) => !bodySet.has(`${c.x + dx},${c.y + dy}`))
    );

    if (edgeCells.length === 0) break;

    const removed = edgeCells[Math.floor(Math.random() * edgeCells.length)];
    bodySet.delete(`${removed.x},${removed.y}`);
    newBody.splice(newBody.indexOf(removed), 1);

    const remainingEmpty = newBody.filter(c => !bodySet.has(`${c.x},${c.y}`));
    if (isFullyConnected(remainingEmpty, width, height)) break;
  }
  return newBody;
}

export function getEmptyCellsFromBody(bodySet, width, height) {
  return getEmptyCells(bodySet, width, height);
}

// Export getEmptyCells directly
export { getEmptyCellsFromBody as getEmptyCells };

// Also provide named export for compatibility
export function getEmptyCells(bodySet, width, height) {
  return getEmptyCellsFromBody(bodySet, width, height);
}

function isValidCell(x, y, width, height) {
  return x >= 0 && x < width && y >= 0 && y < height;
}