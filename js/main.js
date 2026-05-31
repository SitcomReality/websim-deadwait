import { GridSystem } from './systems/GridSystem.js';
import { BuildSystem } from './systems/BuildSystem.js';
import { ResourceSystem } from './systems/ResourceSystem.js';
import { UISystem } from './systems/UISystem.js';
import { SettingsSystem } from './systems/SettingsSystem.js';
import { LightingSystem } from './systems/LightingSystem.js';
import { TravelSystem } from './systems/TravelSystem.js';
import { GameSetupSystem } from './systems/GameSetupSystem.js';
import { BackgroundSystem } from './systems/BackgroundSystem.js';
import { BiomeEventEffects } from './systems/BiomeEventEffects.js';
import { NotificationSystem } from './systems/NotificationSystem.js';
import { GameState } from './state/GameState.js';
import { GameSettings } from './state/GameSettings.js';
import { CreatureSpecies } from './state/CreatureSpecies.js';
import { Biomes } from './state/Biomes.js';
import { BiomeEvents } from './state/BiomeEvents.js';

class Game {
  constructor() {
    this.settings = new GameSettings();
    this.state = new GameState(this.settings);
    this.creatureSpecies = new CreatureSpecies();
    this.biomes = new Biomes();
    this.biomeEvents = new BiomeEvents();
    this.setupSystem = new GameSetupSystem(this.creatureSpecies);
    this.buildSystem = new BuildSystem(this.state);
    this.gridSystem = new GridSystem(this.state);
    this.resourceSystem = new ResourceSystem(this.state);
    this.uiSystem = new UISystem(this.state, this.buildSystem);
    this.settingsSystem = new SettingsSystem(this.state);
    this.lightingSystem = new LightingSystem(this.state);
    this.travelSystem = new TravelSystem(this.state);
    this.backgroundSystem = new BackgroundSystem(this.state);
    this.notificationSystem = new NotificationSystem();
    this.biomeEventEffects = new BiomeEventEffects(this.state);
    
    // Store reference to notification system in gameState
    this.state.notificationSystem = this.notificationSystem;
    
    // Set all system references in gameState at once
    this.state.setGameSystems(
      this.gridSystem,
      this.lightingSystem,
      this.travelSystem,
      this.creatureSpecies,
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
    this.backgroundSystem.initialize(); 
    this.setupEventListeners();
  }

  setupEventListeners() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.state.selectedModule = null;
        this.uiSystem.updateUI();
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.init();
});