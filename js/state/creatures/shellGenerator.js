// Shell shape generation and entrances

export function generateBaseShell(gridWidth, gridHeight) {
  const shellCells = [];
  const center = { x: gridWidth / 2, y: gridHeight / 2 };
  const baseRadiusX = gridWidth * 0.45;
  const baseRadiusY = gridHeight * 0.4;
  const noiseScale = 0.1;
  const shellSet = new Set();

  for (let angle = 0; angle < Math.PI * 2; angle += 0.02) {
    let radiusX = baseRadiusX;
    let radiusY = baseRadiusY;

    radiusX += Math.sin(angle * 5) * baseRadiusX * noiseScale;
    radiusY += Math.cos(angle * 5) * baseRadiusY * noiseScale;

    const x = Math.round(center.x + Math.cos(angle) * radiusX);
    const y = Math.round(center.y + Math.sin(angle) * radiusY);

    if (isValidCell(x, y, gridWidth, gridHeight)) {
      const key = `${x},${y}`;
      if (!shellSet.has(key)) {
        shellCells.push({ x, y });
        shellSet.add(key);
      }
    }
  }

  createShellEntrances(shellCells, gridWidth, gridHeight);
  return shellCells;
}

export function createShellEntrances(shellCells, width, height) {
  // Side entrances
  const entranceY = Math.floor(height * 0.6);
  for (let x = 0; x < 3; x++) {
    removeCell(shellCells, x, entranceY);
    removeCell(shellCells, width - 1 - x, entranceY);
  }

  // Skylights
  const skyX = Math.floor(width / 2);
  for (let y = 0; y < 2; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      removeCell(shellCells, skyX + dx, y);
    }
  }
}

function isValidCell(x, y, width, height) {
  return x >= 0 && x < width && y >= 0 && y < height;
}

function removeCell(cells, x, y) {
  const index = cells.findIndex(c => c.x === x && c.y === y);
  if (index > -1) cells.splice(index, 1);
}

