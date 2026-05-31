import { Biomes } from '../state/Biomes.js';

export class BackgroundSystem {
  constructor(gameState) {
    this.state = gameState;
    this.biomes = new Biomes();
    this.currentBiome = null;
    this.canvas = null;
    this.ctx = null;
    this.animationFrame = 0;
    this.scrollOffset = 0;
    this.hazards = [];
    this.resources = [];
    this.particles = [];
    this.setupCanvas();
  }

  setupCanvas() {
    this.canvas = document.getElementById('exterior-canvas');
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = 'exterior-canvas';
      document.getElementById('caravan-view').prepend(this.canvas);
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

  updateBackground(biomeId) {
    this.currentBiome = biomeId;
    const biome = this.biomes.getBiome(biomeId);
    
    if (biome) {
      this.biomes.applyBiomeStyle(biomeId);
      this.generateEnvironment(biomeId);
    }
  }

  generateEnvironment(biomeId) {
    this.hazards = [];
    this.resources = [];
    this.particles = [];
    const biome = this.biomes.getBiome(biomeId);
    
    // Generate hazards (environmental dangers)
    for (let i = 0; i < 8; i++) {
      this.hazards.push({
        x: Math.random() * this.canvas.width * 3,
        y: Math.random() * this.canvas.height * 0.6 + this.canvas.height * 0.2,
        type: Math.floor(Math.random() * 3),
        size: Math.random() * 40 + 20,
        color: biome.palette.highlight2
      });
    }
    
    // Generate occasional resources
    for (let i = 0; i < 3; i++) {
      this.resources.push({
        x: Math.random() * this.canvas.width * 3,
        y: Math.random() * this.canvas.height * 0.6 + this.canvas.height * 0.2,
        type: ['wood', 'steel', 'coins'][Math.floor(Math.random() * 3)],
        size: 15
      });
    }

    // Initialize particles based on biome type
    const particleCount = 100;
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: Math.random() * 2 - 1,
        vy: Math.random() * 2 + 1,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.1
      });
    }
  }

  startAnimationLoop() {
    const animate = () => {
      this.animationFrame++;
      this.render();
      requestAnimationFrame(animate);
    };
    animate();
  }

  render() {
    if (!this.ctx) return;
    
    const width = this.canvas.width;
    const height = this.canvas.height;
    const biome = this.biomes.getBiome(this.currentBiome || 'frozenNecropolis');
    
    // Clear with desaturated, hostile sky
    const gradient = this.ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#1a1a22');
    gradient.addColorStop(0.6, '#0f0f17');
    gradient.addColorStop(1, '#0a0a0f');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, width, height);
    
    // Update scroll if traveling
    if (this.state.destination) {
      this.scrollOffset += 0.5;
    }
    
    // Draw distant hazardous landscape
    this.drawHorizon(width, height, biome);
    
    // Draw hazards (scrolling)
    this.hazards.forEach(hazard => {
      const x = (hazard.x - this.scrollOffset) % (width * 3);
      this.drawHazard(x, hazard.y, hazard.size, hazard.type, biome);
    });
    
    // Draw resources (scrolling)
    this.resources.forEach(resource => {
      const x = (resource.x - this.scrollOffset) % (width * 3);
      this.drawResource(x, resource.y, resource.type, resource.size);
    });
    
    // Draw ground/wasteland
    this.drawGround(width, height, biome);
    
    // Draw atmospheric effects
    this.drawAtmosphere(width, height, biome);
    this.drawWeather(width, height, biome);
  }

  drawHorizon(width, height, biome) {
    const horizonY = height * 0.35;
    
    // Draw jagged, threatening horizon
    this.ctx.fillStyle = 'rgba(20, 20, 30, 0.6)';
    this.ctx.beginPath();
    this.ctx.moveTo(0, horizonY);
    
    for (let x = 0; x < width; x += 40) {
      const variance = Math.sin(x * 0.01 + this.animationFrame * 0.01) * 20;
      const peakHeight = Math.random() * 60 + 40;
      this.ctx.lineTo(x, horizonY - peakHeight + variance);
    }
    
    this.ctx.lineTo(width, horizonY);
    this.ctx.lineTo(width, height);
    this.ctx.lineTo(0, height);
    this.ctx.closePath();
    this.ctx.fill();
  }

  drawHazard(x, y, size, type, biome) {
    this.ctx.save();
    this.ctx.globalAlpha = 0.4;
    
    if (type === 0) {
      // Spikes/crystals
      this.ctx.fillStyle = biome.palette.highlight2;
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
      this.ctx.lineTo(x - size * 0.3, y + size);
      this.ctx.lineTo(x + size * 0.3, y + size);
      this.ctx.closePath();
      this.ctx.fill();
    } else if (type === 1) {
      // Ruins/debris
      this.ctx.fillStyle = '#2a2a3a';
      this.ctx.fillRect(x - size * 0.4, y, size * 0.8, size * 0.6);
      this.ctx.fillStyle = biome.palette.tertiary;
      this.ctx.fillRect(x - size * 0.2, y + size * 0.2, size * 0.1, size * 0.3);
    } else {
      // Toxic pools/vents
      this.ctx.fillStyle = biome.palette.highlight2;
      this.ctx.beginPath();
      this.ctx.ellipse(x, y + size * 0.5, size * 0.5, size * 0.3, 0, 0, Math.PI * 2);
      this.ctx.fill();
    }
    
    this.ctx.restore();
  }

  drawResource(x, y, type, size) {
    this.ctx.save();
    this.ctx.globalAlpha = 0.6;
    
    // Draw a glowing resource marker
    const resourceColors = {
      wood: '#8B4513',
      steel: '#9C27B0',
      coins: '#FFD700'
    };
    
    this.ctx.fillStyle = resourceColors[type];
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = resourceColors[type];
    
    // Simple geometric shape
    this.ctx.beginPath();
    this.ctx.arc(x, y, size, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Inner glow
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.beginPath();
    this.ctx.arc(x - size * 0.2, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }

  drawGround(width, height, biome) {
    const groundY = height * 0.8;
    
    // Desolate, cracked ground
    this.ctx.fillStyle = '#0f0f17';
    this.ctx.fillRect(0, groundY, width, height - groundY);
    
    // Ground details/cracks
    this.ctx.strokeStyle = biome.palette.highlight2;
    this.ctx.globalAlpha = 0.1;
    this.ctx.lineWidth = 2;
    
    for (let i = 0; i < 20; i++) {
      const x = (i * 50 - this.scrollOffset * 0.3) % width;
      this.ctx.beginPath();
      this.ctx.moveTo(x, groundY);
      this.ctx.lineTo(x + Math.random() * 30 - 15, height);
      this.ctx.stroke();
    }
    
    this.ctx.globalAlpha = 1;
  }

  drawAtmosphere(width, height, biome) {
    // Fog/particle effect
    this.ctx.globalAlpha = 0.05;
    this.ctx.fillStyle = biome.palette.highlight2;
    
    for (let i = 0; i < 30; i++) {
      const x = (Math.sin(this.animationFrame * 0.01 + i) * width + width) % width;
      const y = (Math.cos(this.animationFrame * 0.015 + i * 2) * height * 0.5 + height * 0.3) % height;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
    
    this.ctx.globalAlpha = 1;
  }

  drawWeather(width, height, biome) {
    this.ctx.save();
    this.ctx.fillStyle = biome.id === 'frozenNecropolis' ? '#fff' : biome.palette.highlight2;
    
    this.particles.forEach(p => {
      // Update
      p.y += p.vy;
      p.x += p.vx + (this.state.destination ? -1 : 0); // Drifts against travel
      
      if (p.y > height) p.y = -10;
      if (p.x > width) p.x = 0;
      if (p.x < 0) p.x = width;

      // Render
      this.ctx.globalAlpha = p.opacity;
      this.ctx.beginPath();
      if (biome.id === 'frozenNecropolis') {
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      } else if (biome.id === 'wetlandInferno') {
        this.ctx.rect(p.x, p.y, 1, p.size * 4); // Rain
      } else {
        this.ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2); // Dust
      }
      this.ctx.fill();
    });
    this.ctx.restore();
  }
}