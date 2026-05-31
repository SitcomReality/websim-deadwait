import { generateSnailBody, generateCrabBody } from './creatures/bodyGenerators.js';
import { generateBaseShell, createShellEntrances } from './creatures/shellGenerator.js';
import {
  ensureAccessibility,
  getEmptyCells,
  findConnectedAreas,
  createTunnel,
  createConnectivityBridge,
  isFullyConnected
} from './creatures/connectivity.js';
import { getExternalCells } from './creatures/externalCells.js';

export class CreatureSpecies {
  constructor() {
    this.species = {
      snail: {
        name: "Bio-Engineered Snail",
        description: "Swirling organic patterns with bioluminescent pathways",
        generateBody: (gridWidth, gridHeight) =>
          generateSnailBody(gridWidth, gridHeight)
      },
      hermitCrab: {
        name: "Junk Hermit Crab",
        description: "Vertical scrap metal formations and industrial debris",
        generateBody: (gridWidth, gridHeight) =>
          generateCrabBody(gridWidth, gridHeight)
      }
    };
  }

  getSpecies(name) {
    return this.species[name];
  }

  getAllSpecies() {
    return Object.entries(this.species).map(([id, species]) => ({
      id,
      ...species
    }));
  }

  generateBodyConfiguration(species, gridWidth, gridHeight) {
    // Generate base shell structure first
    const shellCells = generateBaseShell(gridWidth, gridHeight);

    // Generate species-specific body within shell
    const bodyGenerator = this.species[species]?.generateBody;
    const rawBodyCells = bodyGenerator
      ? bodyGenerator(gridWidth, gridHeight)
      : [];

    // Crop to shell interior and combine with shell
    const fullBody = [
      ...shellCells,
      ...rawBodyCells.filter(cell =>
        this.isInsideShell(cell.x, cell.y, shellCells, gridWidth, gridHeight)
      )
    ];

    // Post-process combined cells for connectivity
    let processed = this.ensureMinimumWallThickness(fullBody);
    const bodySet = new Set(processed.map(c => `${c.x},${c.y}`));
    processed = ensureAccessibility(bodySet, gridWidth, gridHeight);

    return {
      bodyCells: new Set(processed.map(c => `${c.x},${c.y}`)),
      externalCells: getExternalCells(processed, gridWidth, gridHeight, 2)
    };
  }

  // Structural helpers that remain local to the class

  isValidCell(x, y, width, height) {
    return x >= 0 && x < width && y >= 0 && y < height;
  }

  removeCell(cells, x, y) {
    const index = cells.findIndex(c => c.x === x && c.y === y);
    if (index > -1) cells.splice(index, 1);
  }

  isInsideShell(x, y, shellCells, width, height) {
    const shellSet = new Set(shellCells.map(c => `${c.x},${c.y}`));
    return (
      !shellSet.has(`${x},${y}`) &&
      x > 2 && x < width - 3 &&
      y > 2 && y < height - 3
    );
  }

  ensureMinimumWallThickness(cells) {
    // this function was previously thickening walls; currently left as a no-op
    // removed wall-thickening logic from ensureMinimumWallThickness()
    return cells;
  }
}