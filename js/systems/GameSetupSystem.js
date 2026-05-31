export class GameSetupSystem {
  constructor(creatureSpecies) {
    this.titleScreen = null;
    this.setupScreen = null;
    this.creatureSpecies = creatureSpecies;
    
    // Single player game - always use snail
    this.gameConfig = {
      player: {
        name: "Mail Courier",
        color: "#daa520",
        id: 1,
        species: 'snail' // Fixed to snail for initial implementation
      },
      map: {
        seed: Math.floor(Math.random() * 1000000),
        resourceDensity: 1.0,
        landmarks: 10,
        size: 100
      }
    };
  }

  initialize() {
    this.createTitleScreen();
    this.createSetupScreen();
    this.attachEventListeners();
  }

  createTitleScreen() {
    this.titleScreen = document.createElement('div');
    this.titleScreen.className = 'title-screen';
    this.titleScreen.innerHTML = `
      <div class="title-container">
        <h1 class="game-title">Deadwait</h1>
        <h2 class="game-subtitle">Build on the backs of broken gods</h2>
        <div class="floating-creatures">
          <div class="creature snail"></div>
          <div class="creature turtle"></div>
          <div class="creature pangolin"></div>
        </div>
        <div class="menu-buttons">
          <button class="menu-button" id="new-game">New Game</button>
          <button class="menu-button" id="load-game" disabled>Load Game</button>
          <button class="menu-button" id="settings">Settings</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.titleScreen);
  }

  createSetupScreen() {
    this.setupScreen = document.createElement('div');
    this.setupScreen.className = 'setup-screen';
    this.updateSetupScreen();
    document.body.appendChild(this.setupScreen);
  }

  updateSetupScreen() {
    this.setupScreen.innerHTML = `
      <div class="setup-panel">
        <h2>New Game Setup</h2>
        
        <h3>Courier Information</h3>
        <div class="player-list">
          <div class="player-card">
            <div class="player-settings">
              <div class="input-group name-group">
                <label>Name</label>
                <input type="text" class="player-name" value="${this.gameConfig.player.name}">
              </div>
              <div class="input-group color-group">
                <label>Color</label>
                <input type="color" class="player-color" value="${this.gameConfig.player.color}">
              </div>
            </div>
          </div>
        </div>
        
        <div class="setup-buttons">
          <button class="menu-button" id="back-to-title">Back</button>
          <button class="menu-button" id="start-game">Start Game</button>
        </div>
      </div>
    `;
  }

  attachEventListeners() {
    document.getElementById('new-game').addEventListener('click', () => {
      this.titleScreen.style.display = 'none';
      this.setupScreen.style.display = 'flex';
    });

    document.getElementById('settings').addEventListener('click', () => {
      this.titleScreen.querySelector('.menu-buttons').style.display = 'none';
      window.game.settingsSystem.createSettingsMenu(this.titleScreen.querySelector('.title-container'));
    });

    this.setupScreen.addEventListener('click', (e) => {
      if (e.target.id === 'back-to-title') {
        this.setupScreen.style.display = 'none';
        this.titleScreen.style.display = 'flex';
      } else if (e.target.id === 'start-game') {
        this.startGame();
      }
    });

    this.setupScreen.addEventListener('change', (e) => {
      if (e.target.classList.contains('player-name')) {
        this.gameConfig.player.name = e.target.value;
      } else if (e.target.classList.contains('player-color')) {
        this.gameConfig.player.color = e.target.value;
      }
    });
  }

  startGame() {
    const game = window.game;
    
    // Single player setup
    game.state.player = this.gameConfig.player;
    game.state.mapConfig = this.gameConfig.map;

    // Generate and store body configuration for the player
    const { bodyCells, externalCells } = game.creatureSpecies.generateBodyConfiguration(
      this.gameConfig.player.species,
      game.state.gridWidth,
      game.state.gridHeight
    );

    game.state.creatureSpecies = this.gameConfig.player.species;
    game.state.creatureBody = new Set(bodyCells);
    game.state.externalCells = new Set(externalCells);
    
    // Initialize player resources and biome state
    game.state.resourceManager.initializePlayerResources(this.gameConfig.player.id);
    game.state.initializePlayerBiomeState(this.gameConfig.player.id);

    // Initialize background system with player's biome
    const biomeState = game.state.getCurrentBiomeState();
    if (biomeState && game.state.backgroundSystem) {
      game.state.backgroundSystem.updateBackground(biomeState.currentBiome);
    }

    this.setupScreen.style.display = 'none';
    this.titleScreen.classList.add('fade-out');

    // Start background animation
    if (game.state.backgroundSystem) {
      game.state.backgroundSystem.startAnimationLoop();
    }
    
    // Initialize the travel compass
    if (game.travelSystem) {
      game.travelSystem.createCompass();
    }
    
    // Ensure the grid displays properly
    setTimeout(() => {
      this.titleScreen.style.display = 'none';
      if (game.state.gridSystem) {
        game.state.gridSystem.render(); 
        game.state.lightingSystem.calculateLighting();
      }
    }, 500);
  }
}