// External cell detection and helpers

export function getExternalCells(bodyCells, gridWidth, gridHeight, borderWidth = 0) {
  const shellLookup = new Set(bodyCells.map(c => `${c.x},${c.y}`));
  const external = new Set();
  const queue = [];

  // Seed with grid edges
  for (let x = 0; x < gridWidth; x++) {
    queue.push({ x, y: 0 }, { x, y: gridHeight - 1 });
  }
  for (let y = 1; y < gridHeight - 1; y++) {
    queue.push({ x: 0, y }, { x: gridWidth - 1, y });
  }

  const visited = new Set();
  while (queue.length > 0) {
    const { x, y } = queue.shift();
    const key = `${x},${y}`;

    if (visited.has(key) || shellLookup.has(key)) continue;
    visited.add(key);
    external.add(key);

    [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ].forEach(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight) {
        queue.push({ x: nx, y: ny });
      }
    });
  }

  if (borderWidth > 0) {
    const preserve = new Set();
    for (let i = 0; i < borderWidth; i++) {
      const currentEdge =
        i === 0
          ? bodyCells
          : Array.from(preserve).map(s => {
              const [x, y] = s.split(',').map(Number);
              return { x, y };
            });

      currentEdge.forEach(({ x, y }) => {
        [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1]
        ].forEach(([dx, dy]) => {
          const key = `${x + dx},${y + dy}`;
          if (external.has(key)) preserve.add(key);
        });
      });
    }
    preserve.forEach(key => external.delete(key));
  }

  return Array.from(external).map(s => {
    const [x, y] = s.split(',').map(Number);
    return { x, y };
  });
}

export function getEmptyCells(bodySet, width, height) {
  const emptyCells = [];
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      const key = `${x},${y}`;
      if (!bodySet.has(key)) {
        emptyCells.push({ x, y });
      }
    }
  }
  return emptyCells;
}