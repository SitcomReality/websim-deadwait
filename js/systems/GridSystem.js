export class GridSystem {
  constructor(gameState) {
    this.state = gameState;
    this.container = document.getElementById('caravan-view');
    this.canvas = document.getElementById('grid-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.baseWallColor = '#0a0504';
    this.litWallColor = '#624438';
    this.isDragging = false;
    this.bodyColor = '#5d4037';
    this.cellSize = 16;
    this.lightingData = {
      illuminatedCells: new Set(),
      cellLighting: new Map(),
      flickerData: new Map()
    };
    
    if (this.container && this.canvas) {
      this.resizeObserver = new ResizeObserver(() => this.recalculateGridSize());
      this.resizeObserver.observe(this.container);
      this.setupCanvasEvents();
    }

    this.startAnimationLoop();
    
    // Add logging to help debug external cells
    console.log("Initial external cells:", this.state.externalCells);
  }

  createGrid() {
    this.state.grid = [];
    for (let y = 0; y < this.state.gridHeight; y++) {
      this.state.grid[y] = [];
      for (let x = 0; x < this.state.gridWidth; x++) {
        // Skip grid creation for external cells
        if (this.state.isExternalCell(x, y)) {
          this.state.grid[y][x] = null;
          continue;
        }
        this.state.grid[y][x] = null;
      }
    }
    
    this.recalculateGridSize();
    
    if (this.state.creatureBody) {
      this.applyCreatureBody();
    }

    this.render();
  }

  setupCanvasEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      const pos = this.getGridPositionFromMouse(e);
      if (pos) this.handleCellInteraction(pos.x, pos.y);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        const pos = this.getGridPositionFromMouse(e);
        if (pos) this.handleCellInteraction(pos.x, pos.y);
      }
    });

    document.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
  }

  getGridPositionFromMouse(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const gridX = Math.floor(x / this.cellSize);
    const gridY = Math.floor(y / this.cellSize);
    
    if (gridX >= 0 && gridX < this.state.gridWidth && 
        gridY >= 0 && gridY < this.state.gridHeight) {
      return { x: gridX, y: gridY };
    }
    return null;
  }

  updateLightingData(lightingData) {
    this.lightingData = lightingData;
    this.render();
  }

  getLightingForCell(x, y) {
    const key = `${x},${y}`;
    return this.lightingData.cellLighting.get(key);
  }

  render() {
    if (!this.ctx || !this.state.grid) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let y = 0; y < this.state.gridHeight; y++) {
      if (!this.state.grid[y]) continue;
      
      for (let x = 0; x < this.state.gridWidth; x++) {
        // Skip rendering completely if cell is external
        if (this.state.isExternalCell(x, y)) continue;

        const cell = this.state.grid[y][x];
        const isBody = this.state.isCreatureBody(x, y);
        const key = `${x},${y}`;
        const lighting = this.lightingData.cellLighting.get(key);

        if (this.state.isExternalCell(x, y)) console.log("ext");

        if (isBody || (cell && this.state.buildSystem.materials[cell.type])) {
          this.drawSolidCell(x, y, isBody ? 'body' : cell.type, lighting);
        } else if (cell) {
          this.drawObjectCell(x, y, cell, lighting);
        } else {
          this.drawEmptyCell(x, y, lighting);
        }
      }
    }
  }

  drawSolidCell(x, y, type, lighting) {
    const baseColor = type === 'body' 
      ? this.bodyColor 
      : this.state.buildSystem.materials[type].color;
  
    const cellX = x * this.cellSize;
    const cellY = y * this.cellSize;
    const size = this.cellSize;

    const darkenedColor = this.getDarkenedColor(baseColor, 0.1);
    this.ctx.fillStyle = darkenedColor;
    this.ctx.fillRect(cellX, cellY, size, size);

    const adjacentLighting = {
      top: this.getAdjacentCellLighting(x, y - 1),
      right: this.getAdjacentCellLighting(x + 1, y),
      bottom: this.getAdjacentCellLighting(x, y + 1),
      left: this.getAdjacentCellLighting(x - 1, y)
    };

    let sumX = (adjacentLighting.right || 0) - (adjacentLighting.left || 0);
    let sumY = (adjacentLighting.bottom || 0) - (adjacentLighting.top || 0);

    if (sumX === 0 && sumY === 0) {
      this.drawCellBorder(x, y);
      return;
    }

    // Normalize the direction vector
    const magnitude = Math.sqrt(sumX * sumX + sumY * sumY);
    const dirX = sumX / magnitude;
    const dirY = sumY / magnitude;

    // Define gradient start and end points based on direction
    const gradientStartX = cellX + size / 2 - dirX * (size * 0.75);
    const gradientStartY = cellY + size / 2 - dirY * (size * 0.75);
    const gradientEndX = cellX + size / 2 + dirX * (size * 0.3);
    const gradientEndY = cellY + size / 2 + dirY * (size * 0.3);

    // Create the linear gradient
    const gradient = this.ctx.createLinearGradient(
      gradientStartX, gradientStartY,
      gradientEndX, gradientEndY
    );

    // Calculate combined brightness from adjacent cells
    const combinedBrightness = Math.min(
      (adjacentLighting.top + adjacentLighting.right + adjacentLighting.bottom + adjacentLighting.left) / 4,
      1
    );

    // Define gradient color stops with a more gradual transition
    // Adjust the transition point based on combined brightness
    const transitionPoint = 0.7 + (combinedBrightness * 0.5);

    const adjustedBaseColor = this.getDarkenedColor(baseColor, Math.min(0.9,combinedBrightness / 0.1));

    gradient.addColorStop(0, darkenedColor);
    gradient.addColorStop(Math.min(1,transitionPoint), darkenedColor);
    gradient.addColorStop(1, adjustedBaseColor);

    // Apply the gradient to the cell
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(cellX, cellY, size, size);

    // Draw the cell border
    this.drawCellBorder(x, y);
  }

  getAdjacentCellLighting(x, y) {
    if (x < 0 || x >= this.state.gridWidth || 
        y < 0 || y >= this.state.gridHeight) {
      return 0;
    }

    // Check if cell is empty and illuminated
    if (!this.state.grid[y][x] && !this.state.isCreatureBody(x, y)) {
      const key = `${x},${y}`;
      const lighting = this.lightingData.cellLighting.get(key);
      if (lighting) {
        // Calculate average brightness from RGB
        return (lighting.r + lighting.g + lighting.b) / (3 * 255);
      }
    }
    return 0;
  }

  drawObjectCell(x, y, cell, lighting) {
    const module = this.state.buildSystem.modules[cell.type];
    if (!module) return;
    
    if (module.shape === 'lantern') {
      this.drawLantern(x, y);
    } else if (module.shape === 'window') {
      this.drawWindow(x, y);
    }
    
    this.drawCellBorder(x, y);
  }

  drawLantern(x, y) {
    const centerX = (x + 0.5) * this.cellSize;
    const centerY = (y + 0.5) * this.cellSize;
    const radius = this.cellSize * 0.3;

    const gradient = this.ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, radius * 2
    );
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
    
    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#DAA520';
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawWindow(x, y) {
    this.ctx.fillStyle = 'rgba(173, 216, 230, 0.1)';
    this.ctx.fillRect(
      x * this.cellSize, 
      y * this.cellSize, 
      this.cellSize, 
      this.cellSize
    );

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(
      x * this.cellSize + 2, 
      y * this.cellSize + 2, 
      this.cellSize - 4, 
      this.cellSize - 4
    );
  }

  drawEmptyCell(x, y, lighting) {
    const baseColor = this.baseWallColor;
    const baseRgb = this.hexToRgb(baseColor);
    
    if (lighting) {
      this.ctx.fillStyle = `rgb(
        ${Math.min(255, baseRgb.r + lighting.r)},
        ${Math.min(255, baseRgb.g + lighting.g)},
        ${Math.min(255, baseRgb.b + lighting.b)}
      )`;
    } else {
      this.ctx.fillStyle = this.getDarkenedColor(baseColor, 0.1);
    }
    
    this.ctx.fillRect(
      x * this.cellSize, 
      y * this.cellSize, 
      this.cellSize, 
      this.cellSize
    );

if (this.state.isExternalCell(x, y)) return;
    
    this.drawCellBorder(x, y);
  }

  drawCellBorder(x, y) {
    // Skip border completely if cell is external
    if (this.state.isExternalCell(x, y)) return;
    
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(
      x * this.cellSize, 
      y * this.cellSize, 
      this.cellSize, 
      this.cellSize
    );
  }

  handleCellInteraction(x, y) {    
    // First check if cell is external - if so, ignore interaction completely
    if (this.state.isExternalCell(x, y)) return;
    
    if (this.state.isCreatureBody(x, y)) {
      return;
    }
    
    if (this.state.mode === 'remove') {
      if (this.state.grid[y][x] !== null) {
        this.state.grid[y][x] = null;
        this.render();
        this.state.lightingSystem.calculateLighting();
      }
    } else if (this.state.mode === 'build' && this.state.selectedModule) {
      if (this.state.grid[y][x] === null && this.state.canAfford(this.state.selectedModule)) {
        this.state.grid[y][x] = {
          type: this.state.selectedModule
        };
        this.state.deductCosts(this.state.selectedModule);
        this.render();
        this.state.lightingSystem.calculateLighting();
      }
    }
  }

  recalculateGridSize() {
    if (!this.container || !this.canvas) return;
    
    const containerWidth = this.container.clientWidth;
    const containerHeight = this.container.clientHeight;

    let cellSize;
    if (containerWidth / containerHeight > this.state.gridWidth / this.state.gridHeight) {
      cellSize = Math.floor(containerHeight / this.state.gridHeight);
    } else {
      cellSize = Math.floor(containerWidth / this.state.gridWidth);
    }

    this.state.cellSize = cellSize;
    this.cellSize = cellSize;

    this.canvas.width = this.state.gridWidth * cellSize;
    this.canvas.height = this.state.gridHeight * cellSize;

    this.render();
  }

  resetGrid() {
    for (let y = 0; y < this.state.gridHeight; y++) {
      for (let x = 0; x < this.state.gridWidth; x++) {
        if (!this.state.isCreatureBody(x, y)) {
          this.state.grid[y][x] = null;
        }
      }
    }
    
    this.render();
  }

  applyCreatureBody() {
    this.render();
  }

  updateGridDisplay() {
    this.render();
  }

  startAnimationLoop() {
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    
    const animate = () => {
      if (this.lightingData.flickerData) {
        this.lightingData.flickerData.forEach((data, key) => {
          const [x, y] = key.split(',').map(Number);
          const t = performance.now() / 1000;
          const flicker = Math.sin(t * data.randomVariation) * 0.2 + 0.8;
          
          this.ctx.fillStyle = `rgb(
            ${Math.floor(data.colors.r * flicker)},
            ${Math.floor(data.colors.g * flicker)},
            ${Math.floor(data.colors.b * flicker)}
          )`;
          this.ctx.fillRect(
            x * this.cellSize,
            y * this.cellSize,
            this.cellSize,
            this.cellSize
          );
        });
      }
      this.animationFrame = requestAnimationFrame(animate);
    };
    animate();
  }

  cleanup() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }

  getDarkenedColor(hexColor, brightness) {
    const rgb = this.hexToRgb(hexColor);
    return `rgb(${Math.floor(rgb.r * brightness)}, ${Math.floor(rgb.g * brightness)}, ${Math.floor(rgb.b * brightness)})`;
  }

  hexToRgb(hex) {
    hex = hex.replace(/^#/, '');
    
    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    
    return { r, g, b };
  }
}