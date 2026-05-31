// New system for managing biome visual effects
export class BiomeEffectSystem {
  constructor(gameState) {
    this.state = gameState;
    this.windowEffect = null;
    this.setupWindowEffect();
    this.setupEventListeners();
  }

  setupWindowEffect() {
    const effect = document.createElement('div');
    effect.className = 'window-effect';
    document.getElementById('caravan-view').appendChild(effect);
    this.windowEffect = effect;
  }

  setupEventListeners() {
    const caravan = document.getElementById('caravan-view');
    
    caravan.addEventListener('mousemove', (e) => {
      if (this.state.currentBiome === 'wetlandInferno') {
        const rect = caravan.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        this.windowEffect.style.setProperty('--mouse-x', `${x}%`);
        this.windowEffect.style.setProperty('--mouse-y', `${y}%`);
      }
    });
  }

  updateBiomeEffect(biomeId) {
    if (!this.windowEffect) return;
    
    // Clear previous biome classes
    this.windowEffect.className = 'window-effect';
    this.windowEffect.dataset.biome = biomeId;

    // Update window appearances
    const windows = document.querySelectorAll('.grid-cell.window');
    windows.forEach(window => {
      window.style.setProperty('--biome-primary', this.state.biomes[biomeId].palette.primary);
      window.style.setProperty('--biome-secondary', this.state.biomes[biomeId].palette.secondary);
    });
  }
}