export class GridSystem {
  constructor(gameState) {
    this.state = gameState;
    this.canvas = null;
    this.ctx = null;
    this.initialize();
  }

  initialize() {
    this.canvas = document.getElementById('grid-canvas');
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = 'grid-canvas';
      document.getElementById('caravan-view').appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  createGrid() {
    const width = this.state.gridWidth;
    const height = this.state.gridHeight;
    this.state.grid = [];
    
    for (let y = 0; y < height; y++) {
      const row = [];
      for (let x = 0; x < width; x++) {
        const isBody = this.state.isCreatureBody(x, y);
        row.push({
          x,
          y,
          isBody,
          material: isBody ? 'wood' : null,
          object: null
        });
      }
      this.state.grid.push(row);
    }
  }

  render() {
    if (!this.ctx) return;
    
    const cellSize = this.state.cellSize;
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    this.ctx.clearRect(0, 0, width, height);
    
    const offsetX = (width - this.state.gridWidth * cellSize) / 2;
    const offsetY = (height - this.state.gridHeight * cellSize) / 2;
    
    this.ctx.save();
    this.ctx.translate(offsetX, offsetY);
    
    // Draw grid cells
    for (let y = 0; y < this.state.gridHeight; y++) {
      for (let x = 0; x < this.state.gridWidth; x++) {
        const cell = this.state.grid[y][x];
        
        if (cell.isBody && cell.material) {
          const material = this.state.buildSystem.materials[cell.material];
          this.ctx.fillStyle = material.color;
          this.ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
        }
        
        if (cell.object === 'window') {
          this.ctx.strokeStyle = 'rgba(173, 216, 230, 0.5)';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(
            x * cellSize + 2,
            y * cellSize + 2,
            cellSize - 4,
            cellSize - 4
          );
        } else if (cell.object === 'lantern') {
          this.ctx.fillStyle = '#FFD700';
          this.ctx.beginPath();
          this.ctx.arc(
            x * cellSize + cellSize / 2,
            y * cellSize + cellSize / 2,
            cellSize / 3,
            0,
            Math.PI * 2
          );
          this.ctx.fill();
        }
      }
    }
    
    this.ctx.restore();
  }

  updateGridDisplay() {
    this.render();
  }

  handleCellClick(x, y) {
    const cellSize = this.state.cellSize;
    const rect = this.canvas.getBoundingClientRect();
    const offsetX = (rect.width - this.state.gridWidth * cellSize) / 2;
    const offsetY = (rect.height - this.state.gridHeight * cellSize) / 2;
    
    const gridX = Math.floor((x - offsetX) / cellSize);
    const gridY = Math.floor((y - offsetY) / cellSize);
    
    if (gridX < 0 || gridX >= this.state.gridWidth || 
        gridY < 0 || gridY >= this.state.gridHeight) {
      return;
    }
    
    const cell = this.state.grid[gridY][gridX];
    
    if (this.state.mode === 'remove') {
      if (cell.object) {
        const currentPlayer = this.state.getCurrentPlayer();
        this.state.resourceManager.modifyInventory(currentPlayer.id, cell.object, 1);
        cell.object = null;
        this.render();
        this.state.uiSystem.updateUI();
      }
    } else if (this.state.mode === 'build' && this.state.selectedModule) {
      const moduleType = this.state.selectedModule;
      
      if (this.state.buildSystem.materials[moduleType]) {
        if (cell.isBody && this.state.canAfford(moduleType)) {
          this.state.deductCosts(moduleType);
          cell.material = moduleType;
          this.render();
          this.state.uiSystem.updateUI();
        }
      } else if (this.state.buildSystem.objects[moduleType]) {
        if (cell.isBody && !cell.object && this.state.canAfford(moduleType)) {
          this.state.deductCosts(moduleType);
          cell.object = moduleType;
          this.render();
          this.state.uiSystem.updateUI();
        }
      }
    }
  }
}