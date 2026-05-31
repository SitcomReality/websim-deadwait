// Body generation for specific species

export function generateSnailBody(gridWidth, gridHeight) {
  const cells = [];
  const center = { x: gridWidth / 2, y: gridHeight / 2 + 5 };
  let angle = 0;
  let radius = 2;

  while (radius < gridWidth * 0.3) {
    const x = Math.floor(center.x + Math.cos(angle) * radius);
    const y = Math.floor(center.y + Math.sin(angle) * radius);

    // Create larger blocks for a solid interior
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const nx = x + dx;
        const ny = y + dy;
        if (isValidCell(nx, ny, gridWidth, gridHeight)) {
          cells.push({ x: nx, y: ny });
        }
      }
    }

    angle += Math.PI / 8;
    radius *= 1.05;
  }

  return cells;
}

export function generateCrabBody(gridWidth, gridHeight) {
  const columns = [];
  const columnCount = 3 + Math.floor(gridWidth / 20);

  for (let i = 0; i < columnCount; i++) {
    const x = Math.floor((gridWidth * (i + 1)) / (columnCount + 1));
    const colHeight =
      Math.floor(gridHeight * 0.6) + Math.random() * gridHeight * 0.3;

    for (let y = 0; y < colHeight; y++) {
      const cellY = gridHeight - 1 - y;
      if (isValidCell(x, cellY, gridWidth, gridHeight)) {
        columns.push({ x, y: cellY });

        // Add occasional horizontal connections
        if (Math.random() < 0.3 && y > 2) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (isValidCell(nx, cellY, gridWidth, gridHeight)) {
              columns.push({ x: nx, y: cellY });
            }
          }
        }
      }
    }
  }

  return columns;
}

function isValidCell(x, y, width, height) {
  return x >= 0 && x < width && y >= 0 && y < height;
}