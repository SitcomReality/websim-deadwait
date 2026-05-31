import { BuildSystem } from './systems/BuildSystem.js';
import { ResourceSystem } from './systems/ResourceSystem.js';
import { UISystem } from './systems/UISystem.js';
import { SettingsSystem } from './systems/SettingsSystem.js';
import { TravelSystem } from './systems/TravelSystem.js';
import { GameSetupSystem } from './systems/GameSetupSystem.js';
import { BiomeEventEffects } from './systems/BiomeEventEffects.js';
import { NotificationSystem } from './systems/NotificationSystem.js';
import { CreatureRenderer } from './systems/CreatureRenderer.js';
import { GridSystem } from './systems/GridSystem.js';
import { LightingSystem } from './systems/LightingSystem.js';
import { BackgroundSystem } from './systems/BackgroundSystem.js';
import { AudioSystem } from './systems/AudioSystem.js';
import { GameState } from './state/GameState.js';
import { GameSettings } from './state/GameSettings.js';
import { CreatureBody } from './state/CreatureBody.js';
import { Biomes } from './state/Biomes.js';
import { BiomeEvents } from './state/BiomeEvents.js';

class Game {
  constructor() {
    this.settings = new GameSettings();
    this.state = new GameState(this.settings);
    this.creatureBody = new CreatureBody();
    this.biomes = new Biomes();
    this.biomeEvents = new BiomeEvents();
    this.setupSystem = new GameSetupSystem(this.creatureBody);
    this.buildSystem = new BuildSystem(this.state);
    this.gridSystem = new GridSystem(this.state);
    this.lightingSystem = new LightingSystem(this.state);
    this.backgroundSystem = new BackgroundSystem(this.state);
    this.resourceSystem = new ResourceSystem(this.state);
    this.uiSystem = new UISystem(this.state, this.buildSystem);
    this.settingsSystem = new SettingsSystem(this.state);
    this.travelSystem = new TravelSystem(this.state);
    this.notificationSystem = new NotificationSystem();
    this.biomeEventEffects = new BiomeEventEffects(this.state);
    this.creatureRenderer = new CreatureRenderer(this.state);
    this.audioSystem = new AudioSystem();
    
    // Store reference to notification system in gameState
    this.state.notificationSystem = this.notificationSystem;
    
    // Provide systems to gameState
    this.state.setGameSystems(
      this.gridSystem,
      this.lightingSystem,
      this.travelSystem,
      this.creatureBody,
      this.uiSystem,
      this.resourceSystem,
      this.backgroundSystem,
      this.buildSystem,
      this.biomeEventEffects
    );
    
    window.game = this;
  }

  init() {
    this.setupSystem.initialize();
    this.gridSystem.createGrid();
    this.uiSystem.initializeUI();
    this.resourceSystem.initializeResources();
    this.travelSystem.createCompass();
    // BackgroundSystem doesn't expose setupBackgrounds(); set an initial biome instead
    const initialBiome = this.state.getCurrentBiomeState()?.currentBiome || 'frozenNecropolis';
    this.backgroundSystem.updateBackground(initialBiome);
    this.creatureRenderer.initialize();
    this.setupEventListeners();
    this.setupCanvasClickHandler();
  }

  setupEventListeners() {
    document.addEventListener('mousedown', () => {
        if (!this.audioSystem.initialized) {
            this.audioSystem.init();
            this.audioSystem.startAmbientDrone();
        }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.state.selectedModule = null;
        this.uiSystem.updateUI();
      }
    });
  }

  setupCanvasClickHandler() {
    const canvas = document.getElementById('grid-canvas');
    if (canvas) {
      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.gridSystem.handleCellClick(x, y);
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.init();
});