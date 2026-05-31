import { Biomes } from '../state/Biomes.js';

export class BackgroundSystem {
  constructor(gameState) {
    this.state = gameState;
    this.biomes = new Biomes();
    this.currentBiome = null;
    this.animationFrame = 0;
    this.setupBackgrounds();
  }

  setupBackgrounds() {
    const images = document.querySelectorAll('.biome-background-image');
    images.forEach(img => img.classList.add('hidden'));
  }

  updateBackground(biomeId) {
    this.currentBiome = biomeId;
    const biome = this.biomes.getBiome(biomeId);
    
    if (biome) {
      this.biomes.applyBiomeStyle(biomeId);
    }
    
    const images = document.querySelectorAll('.biome-background-image');
    images.forEach(img => {
      if (img.dataset.biome === biomeId) {
        img.classList.remove('hidden');
      } else {
        img.classList.add('hidden');
      }
    });
  }

  startAnimationLoop() {
    const animate = () => {
      this.animationFrame++;
      requestAnimationFrame(animate);
    };
    animate();
  }
}