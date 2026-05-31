import { ResourceManager } from '../systems/ResourceManager.js';

export class GameState {
  constructor(settings) {
    this.settings = settings;
    this.grid = [];
    this.gridWidth = this.settings.getSetting('gameplay', 'gridWidth');
    this.gridHeight = this.settings.getSetting('gameplay', 'gridHeight');
    this.cellSize = this.settings.getSetting('gameplay', 'cellSize');
    this.mode = null;
    
    // Initialize ResourceManager
    this.resourceManager = new ResourceManager(this);
    
    // Single player state
    this.player = null;
    this.mapConfig = null;
    
    // World map state
    this.currentLocation = 'haven';
    this.destination = null;
    this.journeyProgress = 0;
    this.journeyDistance = 0;
    this.currentMail = null;
    this.reputation = 0;
    
    // Player base storage
    this.creatureBody = new Set();
    this.externalCells = new Set();
    this.biomeState = null;
    
    // Initialize system references as null
    this.gridSystem = null;
    this.lightingSystem = null;
    this.worldMapSystem = null;
    this.uiSystem = null;
    this.resourceSystem = null;
    this.backgroundSystem = null;
    this.buildSystem = null;
    this.biomeEventEffects = null;
    this.notificationSystem = null;
    this.creatureBodySystem = null;
  }

  setGameSystems(gridSystem, lightingSystem, worldMapSystem, creatureBody, uiSystem, resourceSystem, backgroundSystem, buildSystem, biomeEventEffects) {
    this.gridSystem = gridSystem;
    this.lightingSystem = lightingSystem;
    this.worldMapSystem = worldMapSystem;
    this.creatureBodySystem = creatureBody;
    this.uiSystem = uiSystem;
    this.resourceSystem = resourceSystem;
    this.backgroundSystem = backgroundSystem;
    this.buildSystem = buildSystem;
    this.biomeEventEffects = biomeEventEffects;
    // notificationSystem is set directly in Game constructor
  }

  getCurrentPlayer() {
    return this.player;
  }

  isCreatureBody(x, y) {
    return this.creatureBody.has(`${x},${y}`);
  }

  isExternalCell(x, y) {
    return this.externalCells.has(`${x},${y}`);
  }



  canAfford(moduleType) {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return false;
    return this.resourceManager.canAfford(currentPlayer.id, {[moduleType]: 1});
  }

  deductCosts(moduleType) {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return;
    return this.resourceManager.deductCosts(currentPlayer.id, {[moduleType]: 1});
  }

  initializePlayerBiomeState(playerId) {
    const startingBiome = 'frozenNecropolis';
    this.biomeState = {
      currentBiome: startingBiome,
      previousBiome: startingBiome,
      distanceTraveled: 0
    };
  }

  getCurrentBiomeState() {
    return this.biomeState;
  }
}