export class BackgroundSystem {
  constructor(gameState) {
    this.state = gameState;
    this.backgroundContainer = null;
    this.scrollPosition = 0;
    this.canvasContexts = new Map();
    this.lightSources = [];
    this.silhouettes = [];
    this.isInitialized = false;
    
    // Generate more and wider silhouettes
    this.generateInitialSilhouettes();
  }

  generateInitialSilhouettes() {
    const types = ['mountain', 'hill', 'building', 'tower'];
    this.silhouettes = [];
    
    let currentX = 0;
    const containerWidth = window.innerWidth; // Use viewport width as reference
    
    // Generate enough silhouettes to cover 3x the container width
    while (currentX < containerWidth * 3) {
      const type = types[Math.floor(Math.random() * types.length)];
      const width = 200 + Math.random() * 500; // Much wider silhouettes
      const maxHeight = Math.min(80, 20 + Math.random() * 60);
      
      this.silhouettes.push({
        type,
        width,
        height: maxHeight,
        x: currentX,
        points: this.generateSilhouettePoints(type, width, maxHeight)
      });
      
      currentX += width * 0.8; // Slight overlap
    }
  }

  generateSilhouettePoints(type, width, maxHeight) {
    const points = [];
    const numPoints = Math.floor(width / 20);
    
    switch(type) {
      case 'mountain':
        for (let i = 0; i <= numPoints; i++) {
          const x = (i / numPoints) * width;
          const heightFactor = Math.sin((i / numPoints) * Math.PI);
          const randomness = 0.7 + Math.random() * 0.6;
          const y = maxHeight * heightFactor * randomness;
          points.push([x, y]);
        }
        break;
        
      case 'building':
      case 'tower':
        const segments = 2 + Math.floor(Math.random() * 4);
        const segmentWidth = width / segments;
        for (let i = 0; i <= segments; i++) {
          const x = i * segmentWidth;
          const height = maxHeight * (0.4 + Math.random() * 0.6);
          points.push([x, height]);
        }
        break;
        
      case 'hill':
        for (let i = 0; i <= numPoints; i++) {
          const x = (i / numPoints) * width;
          const heightFactor = Math.sin((i / numPoints) * Math.PI);
          const y = maxHeight * heightFactor * (0.3 + Math.random() * 0.4);
          points.push([x, y]);
        }
        break;
    }
    
    points.push([width, 0]);
    points.unshift([0, 0]);
    
    return points;
  }

  drawSilhouettes(ctx, canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw silhouettes
    ctx.fillStyle = '#000000';
    
    // Calculate visible range based on container width
    const containerWidth = canvas.width;
    
    for (const silhouette of this.silhouettes) {
      // Calculate position using scroll position
      const xPos = ((silhouette.x - this.scrollPosition) % (containerWidth * 2)) - containerWidth * 0.5;
      
      if (xPos < -silhouette.width || xPos > containerWidth) continue;
      
      ctx.beginPath();
      silhouette.points.forEach((point, i) => {
        const [x, y] = point;
        const screenX = xPos + x;
        const screenY = canvas.height - (y * canvas.height / 100);
        
        if (i === 0) {
          ctx.moveTo(screenX, screenY);
        } else {
          ctx.lineTo(screenX, screenY);
        }
      });
      ctx.closePath();
      ctx.fill();
    }

    // Draw light source with radial gradient
    if (this.lightSources[0]) {
      const light = this.lightSources[0];
      const currentBiome = this.state.getCurrentBiomeState()?.currentBiome;
      
      // Create radial gradient
      const gradient = ctx.createRadialGradient(
        light.x, light.y,
        0,
        light.x, light.y,
        this.state.cellSize * 1.5
      );
      
      // Get biome color from CSS variable
      const biomeColor = getComputedStyle(document.documentElement)
        .getPropertyValue(`--${currentBiome}-light`).trim();
      
      gradient.addColorStop(0, biomeColor);
      gradient.addColorStop(0.5, biomeColor.replace(')', ', 0.3)')); // Semi-transparent
      gradient.addColorStop(1, biomeColor.replace(')', ', 0)')); // Fully transparent
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(light.x, light.y, this.state.cellSize * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  updateLightSources() {
    const containerWidth = this.backgroundContainer.offsetWidth;
    const scrollSpeed = 0.1; // Reduced speed
    const cellSize = this.state.cellSize;

    // Update existing light source position
    if (this.lightSources[0]) {
      this.lightSources[0].x -= scrollSpeed;
      
      // Remove if scrolled off left edge
      if (this.lightSources[0].x < -cellSize) {
        this.lightSources = [];
      }
    }

    // Create new light source if needed
    if (this.lightSources.length === 0) {
      const containerHeight = this.backgroundContainer.offsetHeight;
      const height = (Math.random() * 60 + 30) / 100; // 30-90% of height
      
      this.lightSources = [{
        x: containerWidth + cellSize, // Start from right edge
        y: height * containerHeight,
        strength: 100
      }];
    }

    this.updateWindowEmissions();
  }

  updateWindowEmissions() {
    if (!this.state.grid || !this.lightSources[0]) return;

    const { scale, gridCellSize } = this.getWorldToGridScaling();
    const light = this.lightSources[0];
    const maxDistance = Math.sqrt(
      Math.pow(this.state.gridWidth, 2) + 
      Math.pow(this.state.gridHeight, 2)
    );

    for (let y = 0; y < this.state.gridHeight; y++) {
      for (let x = 0; x < this.state.gridWidth; x++) {
        const cell = this.state.grid[y][x];
        if (cell?.type === 'window') {
          // Convert grid position to world space
          const worldX = (x * gridCellSize) * scale;
          const worldY = (y * gridCellSize) * scale;

          // Calculate distance from light source
          const dx = (worldX - light.x) / (scale * gridCellSize);
          const dy = (worldY - light.y) / (scale * gridCellSize);
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Calculate emission with exponential falloff
          // Use a more aggressive falloff curve
          const falloffRate = 0.15; // Lower = faster falloff
          const emission = Math.max(
            0, 
            100 * Math.exp(-distance * falloffRate * (1 + distance / maxDistance))
          );
          
          cell.lightEmissionLevel = emission;
        }
      }
    }

    // Trigger lighting recalculation
    if (this.state.lightingSystem) {
      this.state.lightingSystem.calculateLighting();
    }
  }

  getWorldToGridScaling() {
    const containerWidth = this.backgroundContainer.offsetWidth;
    const gridWidth = this.state.gridWidth * this.state.gridSystem.cellSize;
    const scale = containerWidth / gridWidth;
    
    return {
      scale,
      gridCellSize: this.state.gridSystem.cellSize
    };
  }

  startAnimationLoop() {
    let lastTimestamp = 0;
    const scrollSpeed = 0.025; // Halved from previous 0.05
    
    const animate = (timestamp) => {
      // Don't animate until container exists and is initialized
      if (!this.backgroundContainer || !this.isInitialized) {
        requestAnimationFrame(animate);
        return;
      }

      if (lastTimestamp !== 0) {
        const elapsed = timestamp - lastTimestamp;
        this.scrollPosition += scrollSpeed * elapsed;

        // Check if we need to generate more silhouettes
        const lastSilhouette = this.silhouettes[this.silhouettes.length - 1];
        if (lastSilhouette.x - this.scrollPosition < this.backgroundContainer.offsetWidth * 2) {
          this.generateMoreSilhouettes();
        }

        this.updateLightSources();
        
        const foreground = this.backgroundContainer.querySelector('.foreground');
        if (foreground) {
          const ctx = this.canvasContexts.get(foreground);
          if (ctx) {
            this.drawSilhouettes(ctx, foreground);
          }
        }
      }
      lastTimestamp = timestamp;
      requestAnimationFrame(animate);
    };

    animate(0);
  }

  generateMoreSilhouettes() {
    const types = ['mountain', 'hill', 'building', 'tower'];
    const containerWidth = this.backgroundContainer.offsetWidth;
    let currentX = this.silhouettes[this.silhouettes.length - 1].x + 200;
    
    while (currentX - this.scrollPosition < containerWidth * 3) {
      const type = types[Math.floor(Math.random() * types.length)];
      const width = 200 + Math.random() * 500;
      const maxHeight = Math.min(80, 20 + Math.random() * 60);
      
      this.silhouettes.push({
        type,
        width,
        height: maxHeight,
        x: currentX,
        points: this.generateSilhouettePoints(type, width, maxHeight)
      });
      
      currentX += width * 0.8;
    }
    
    // Remove silhouettes that are far off screen to the left
    while (this.silhouettes.length > 0 && 
           this.silhouettes[0].x + this.silhouettes[0].width < this.scrollPosition - containerWidth) {
      this.silhouettes.shift();
    }
  }

  initialize() {
    const existingContainer = document.querySelector('.biome-background');
    if (existingContainer) {
      existingContainer.remove();
    }

    // Create container but don't start animation yet
    this.backgroundContainer = document.createElement('div');
    this.backgroundContainer.className = 'biome-background';
    
    // Get initial biome from current player
    const biomeState = this.state.getCurrentBiomeState();
    if (biomeState) {
      this.backgroundContainer.dataset.biome = biomeState.currentBiome;
    }
    
    const sky = document.createElement('div');
    sky.className = 'parallax-layer sky';
    const images = document.querySelectorAll('.biome-background-image');
    images.forEach(img => {
      img.remove();
      sky.appendChild(img.cloneNode(true));
      sky.appendChild(img.cloneNode(true));
      sky.appendChild(img.cloneNode(true));
    });
    
    const foreground = document.createElement('canvas');
    foreground.className = 'parallax-layer foreground';
    
    this.backgroundContainer.appendChild(sky);
    this.backgroundContainer.appendChild(foreground);
    
    const caravanView = document.getElementById('caravan-view');
    if (caravanView) {
      caravanView.insertBefore(this.backgroundContainer, caravanView.firstChild);
      this.initializeCanvas(foreground);
      this.isInitialized = true;
    }
  }

  initializeCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    this.canvasContexts.set(canvas, ctx);
    return ctx;
  }

  updateBackground(biomeId) {
    if (!this.backgroundContainer) return;
    
    this.backgroundContainer.dataset.biome = biomeId;
    
    const images = this.backgroundContainer.querySelectorAll('.biome-background-image');
    images.forEach(img => {
      img.classList.add('hidden');
      if (img.dataset.biome === biomeId) {
        img.classList.remove('hidden');
      }
    });
  }

  cleanup() {
    if (this.stopAnimation) {
      this.stopAnimation();
    }
    if (this.backgroundContainer) {
      this.backgroundContainer.remove();
    }
    this.canvasContexts.clear();
    this.lightSources = [];
  }
}