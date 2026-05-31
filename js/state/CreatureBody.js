import { generateSnailBody } from './creatures/bodyGenerators.js';
import { getExternalCells } from './creatures/externalCells.js';

export class CreatureBody {
  generateBodyConfiguration(gridWidth, gridHeight) {
    const bodyCells = generateSnailBody(gridWidth, gridHeight);
    const externalCells = getExternalCells(bodyCells, gridWidth, gridHeight, 2);
    return { bodyCells, externalCells };
  }
}