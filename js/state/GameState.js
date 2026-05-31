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
    
    // Add player-related state
    this.players = [];
    this.currentPlayerIndex = 0;
    this.mapConfig = null;
    
    // Add player base storage
    this.playerBases = new Map();
    this.playerResourceStates = new Map();
    this.playerBiomeStates = new Map();
    this.creatureBody = new Set();
    this.externalCells = new Set();
    this.creatureSpecies = null;
    this.playerSpecies = new Map();
    this.creatureBodyConfig = new Map();
    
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
  }

  setGameSystems(gridSystem, lightingSystem, worldMapSystem, creatureSpecies, uiSystem, resourceSystem, backgroundSystem, buildSystem, biomeEventEffects) {
    this.gridSystem = gridSystem;
    this.lightingSystem = lightingSystem;
    this.worldMapSystem = worldMapSystem;
    this.creatureSpecies = creatureSpecies;
    this.uiSystem = uiSystem;
    this.resourceSystem = resourceSystem;
    this.backgroundSystem = backgroundSystem;
    this.buildSystem = buildSystem;
    this.biomeEventEffects = biomeEventEffects;
    // notificationSystem is set directly in Game constructor
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  saveCurrentBase() {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return;
    
    // Save base state
    const baseState = [];
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        if (this.grid[y][x]) {
          baseState.push({
            x,
            y,
            type: this.grid[y][x].type
          });
        }
      }
    }
    this.playerBases.set(currentPlayer.id, baseState);
    
    // Save resource state using ResourceManager
    const savedState = this.resourceManager.savePlayerState(currentPlayer.id);
    this.playerResourceStates.set(currentPlayer.id, savedState);
  }

  loadPlayerBase(playerId) {
    // Reset any existing animations before loading new state
    if (this.gridSystem) {
      this.gridSystem.cleanup();
    }
    
    // Load species configuration for player
    const species = this.playerSpecies.get(playerId);
    if (species) {
      this.creatureSpecies = species;
      const config = this.creatureBodyConfig.get(playerId);
      if (config) {
        this.creatureBody = new Set(config.bodyCells);
        this.externalCells = new Set(config.externalCells);
      }
    }

    for (let y = 0; y < this.gridHeight; y++) {
      this.grid[y] = [];
      for (let x = 0; x < this.gridWidth; x++) {
        this.grid[y][x] = null;
      }
    }

    const baseState = this.playerBases.get(playerId);
    if (baseState) {
      baseState.forEach(cell => {
        this.grid[cell.y][cell.x] = { type: cell.type };
      });
    }

    const savedState = this.playerResourceStates.get(playerId);
    if (savedState) {
      this.resourceManager.loadPlayerState(playerId, savedState);
    } else {
      this.resourceManager.initializePlayerResources(playerId);
    }
    
    const biomeState = this.playerBiomeStates.get(playerId);
    if (biomeState && this.backgroundSystem) {
      this.backgroundSystem.updateBackground(biomeState.currentBiome);
    }

    if (this.uiSystem) {
      this.uiSystem.clearModuleGraphics();
      this.uiSystem.updateUI();
    }

    if (this.gridSystem) {
      this.gridSystem.render();
      if (this.lightingSystem) {
        this.lightingSystem.calculateLighting();
      }
    }
  }

  isCreatureBody(x, y) {
    return this.creatureBody.has(`${x},${y}`);
  }

  isExternalCell(x, y) {
    return this.externalCells.has(`${x},${y}`);
  }

  storeCreatureConfig(playerId, config) {
    this.creatureBodyConfig.set(playerId, {
      bodyCells: Array.from(config.bodyCells),
      externalCells: Array.from(config.externalCells).map(cell => `${cell.x},${cell.y}`)
    });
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
    this.playerBiomeStates.set(playerId, {
      currentBiome: startingBiome,
      previousBiome: startingBiome,
      distanceTraveled: 0
    });
    
    if (!this.playerBases.has(playerId)) {
      this.playerBases.set(playerId, []);
    }
    
    this.resourceManager.initializePlayerResources(playerId);
  }

  getCurrentBiomeState() {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return null;
    return this.playerBiomeStates.get(currentPlayer.id);
  }
}