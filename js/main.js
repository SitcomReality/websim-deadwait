import { BuildSystem } from './systems/BuildSystem.js';
import { ResourceSystem } from './systems/ResourceSystem.js';
import { UISystem } from './systems/UISystem.js';
import { SettingsSystem } from './systems/SettingsSystem.js';
import { TravelSystem } from './systems/TravelSystem.js';
import { GameSetupSystem } from './systems/GameSetupSystem.js';
import { BiomeEventEffects } from './systems/BiomeEventEffects.js';
import { NotificationSystem } from './systems/NotificationSystem.js';
import { CreatureRenderer } from './systems/CreatureRenderer.js';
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
    // Grid/Lighting/Background systems were removed; we leave placeholders null
    this.gridSystem = null;
    this.resourceSystem = new ResourceSystem(this.state);
    this.uiSystem = new UISystem(this.state, this.buildSystem);
    this.settingsSystem = new SettingsSystem(this.state);
    this.travelSystem = new TravelSystem(this.state);
    this.notificationSystem = new NotificationSystem();
    this.biomeEventEffects = new BiomeEventEffects(this.state);
    this.creatureRenderer = new CreatureRenderer(this.state);
    
    // Store reference to notification system in gameState
    this.state.notificationSystem = this.notificationSystem;
    
    // Provide remaining systems to gameState; pass nulls for removed systems
    this.state.setGameSystems(
      null, // gridSystem
      null, // lightingSystem
      this.travelSystem, // worldMapSystem (kept as travel/world handling)
      this.creatureBody,
      this.uiSystem,
      this.resourceSystem,
      null, // backgroundSystem
      this.buildSystem,
      this.biomeEventEffects
    );
    
    window.game = this;
  }

  init() {
    this.setupSystem.initialize();
    // gridSystem has been removed; skip grid creation here
    this.uiSystem.initializeUI();
    this.resourceSystem.initializeResources();
    this.travelSystem.createCompass();
    // backgroundSystem removed; CreatureRenderer provides exterior/interior visuals
    this.creatureRenderer.initialize();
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