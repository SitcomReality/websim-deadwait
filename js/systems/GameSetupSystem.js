export class GameSetupSystem {
  constructor(creatureSpecies) {
    this.titleScreen = null;
    this.setupScreen = null;
    this.creatureSpecies = creatureSpecies;
    
    // Get initial random species
    const species = this.creatureSpecies.getAllSpecies();
    const randomSpecies = species[Math.floor(Math.random() * species.length)].id;
    
    this.gameConfig = {
      players: [{
        name: "Player 1",
        color: "#daa520",
        id: 1,
        species: randomSpecies
      }],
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
        
        <h3>Players</h3>
        <div class="player-list">
          ${this.gameConfig.players.map((player, index) => `
            <div class="player-card">
              <div class="player-settings">
                <div class="input-group name-group">
                  <label>Name</label>
                  <input type="text" class="player-name" value="${player.name}" data-player="${index}">
                </div>
                <div class="input-group color-group">
                  <label>Color</label>
                  <input type="color" class="player-color" value="${player.color}" data-player="${index}">
                </div>
                <div class="input-group species-group">
                  <label>Species</label>
                  <select class="player-species" data-player="${index}">
                    ${this.creatureSpecies.getAllSpecies().map(species => `
                      <option value="${species.id}" ${player.species === species.id ? 'selected' : ''}>
                        ${species.name}
                      </option>
                    `).join('')}
                  </select>
                </div>
              </div>
              ${this.gameConfig.players.length > 1 ? `
                <button class="remove-player" data-player="${index}">×</button>
              ` : ''}
            </div>
          `).join('')}
        </div>
        
        <button class="add-player">Add Player</button>
        
        <h3>Map Settings</h3>
        <div class="map-settings">
          <label>Seed:</label>
          <input type="number" id="map-seed" value="${this.gameConfig.map.seed}">
          
          <label>Resource Density:</label>
          <input type="number" id="resource-density" value="${this.gameConfig.map.resourceDensity}" 
                 min="0.1" max="2.0" step="0.1">
          
          <label>Landmarks:</label>
          <input type="number" id="landmarks" value="${this.gameConfig.map.landmarks}" 
                 min="5" max="50">
          
          <label>Map Size:</label>
          <input type="number" id="map-size" value="${this.gameConfig.map.size}" 
                 min="50" max="200" step="10">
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
      if (e.target.classList.contains('add-player')) {
        this.addPlayer();
      } else if (e.target.classList.contains('remove-player')) {
        this.removePlayer(parseInt(e.target.dataset.player));
      } else if (e.target.id === 'back-to-title') {
        this.setupScreen.style.display = 'none';
        this.titleScreen.style.display = 'flex';
      } else if (e.target.id === 'start-game') {
        this.startGame();
      }
    });

    this.setupScreen.addEventListener('change', (e) => {
      if (e.target.classList.contains('player-name')) {
        const index = parseInt(e.target.dataset.player);
        this.gameConfig.players[index].name = e.target.value;
      } else if (e.target.classList.contains('player-color')) {
        const index = parseInt(e.target.dataset.player);
        this.gameConfig.players[index].color = e.target.value;
      } else if (e.target.classList.contains('player-species')) {
        const index = parseInt(e.target.dataset.player);
        this.gameConfig.players[index].species = e.target.value;
      } else if (e.target.id === 'map-seed') {
        this.gameConfig.map.seed = parseInt(e.target.value);
      } else if (e.target.id === 'resource-density') {
        this.gameConfig.map.resourceDensity = parseFloat(e.target.value);
      } else if (e.target.id === 'landmarks') {
        this.gameConfig.map.landmarks = parseInt(e.target.value);
      } else if (e.target.id === 'map-size') {
        this.gameConfig.map.size = parseInt(e.target.value);
      }
    });
  }

  addPlayer() {
    const species = this.creatureSpecies.getAllSpecies();
    const randomSpecies = species[Math.floor(Math.random() * species.length)].id;
    
    const newPlayer = {
      name: `Player ${this.gameConfig.players.length + 1}`,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
      id: Date.now(),
      species: randomSpecies
    };
    this.gameConfig.players.push(newPlayer);
    this.updateSetupScreen();
  }

  removePlayer(index) {
    if (this.gameConfig.players.length > 1) {
      this.gameConfig.players.splice(index, 1);
      this.updateSetupScreen();
    }
  }

  startGame() {
    const game = window.game;
    game.state.players = this.gameConfig.players;
    game.state.currentPlayerIndex = 0;
    game.state.mapConfig = this.gameConfig.map;

    // Initialize species configurations for all players
    game.state.players.forEach(player => {
      // Generate and store body configuration for each player
      const { bodyCells, externalCells } = game.creatureSpecies.generateBodyConfiguration(
        player.species,
        game.state.gridWidth,
        game.state.gridHeight
      );

      game.state.playerSpecies.set(player.id, player.species);
      game.state.storeCreatureConfig(player.id, {
        bodyCells: bodyCells,
        externalCells: externalCells 
      });
      
      // Initialize biome state for each player
      game.state.initializePlayerBiomeState(player.id);
    });

    // Set initial player's species configuration AND load their base/resources
    const firstPlayer = game.state.players[0];
    game.state.creatureSpecies = firstPlayer.species;
    const firstConfig = game.state.creatureBodyConfig.get(firstPlayer.id);
    game.state.creatureBody = new Set(firstConfig?.bodyCells || []);
    game.state.externalCells = new Set(firstConfig?.externalCells || []);
    game.state.loadPlayerBase(firstPlayer.id);

    // Initialize background system with first player's biome
    const firstBiomeState = game.state.getCurrentBiomeState();
    if (firstBiomeState && game.state.backgroundSystem) {
      game.state.backgroundSystem.updateBackground(firstBiomeState.currentBiome);
    }

    this.setupScreen.style.display = 'none';
    this.titleScreen.classList.add('fade-out');

    // Start background animation
    if (game.state.backgroundSystem) {
      game.state.backgroundSystem.startAnimationLoop();
    }

    // Show turn indicator if multiplayer
    if (this.gameConfig.players.length > 1) {
      this.createTurnIndicator();
    }
    
    // Initialize the travel compass after player state is loaded
    if (game.travelSystem) {
      game.travelSystem.createCompass();
    }
    
    // Ensure the grid displays properly for the first turn
    setTimeout(() => {
      this.titleScreen.style.display = 'none';
      if (game.state.gridSystem) {
        game.state.gridSystem.render(); 
        game.state.lightingSystem.calculateLighting();
      }
    }, 500);
  }

  createTurnIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'turn-indicator';
    indicator.innerHTML = `
      <button class="end-turn-button">End Turn</button>
    `;
    
    document.body.appendChild(indicator);
    indicator.style.display = 'block';

    const endTurnBtn = indicator.querySelector('.end-turn-button');
    endTurnBtn.addEventListener('click', () => this.endTurn());
    
    // Create player banner
    const banner = document.createElement('div');
    banner.className = 'current-player-banner';
    document.getElementById('caravan-view').parentElement.appendChild(banner);
    
    this.updateTurnDisplay();
  }

  updateTurnDisplay() {
    const player = window.game.state.getCurrentPlayer();
    const banner = document.querySelector('.current-player-banner');
    const caravanView = document.getElementById('caravan-view');
    
    if (banner) {
      banner.textContent = player.name;
      banner.style.color = player.color;
    }
    
    if (caravanView) {
      caravanView.style.borderColor = player.color;
    }
  }

  createTransitionOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'turn-transition-overlay';
    overlay.innerHTML = `
      <div class="transition-content">
        <div class="countdown">3</div>
        <div class="next-player"></div>
      </div>
    `;
    document.getElementById('caravan-view').appendChild(overlay);
    return overlay;
  }

  async endTurn() {
    const game = window.game;
    const turnIndicator = document.querySelector('.turn-indicator');
    const overlay = this.createTransitionOverlay();
    
    // Hide end turn button during transition
    turnIndicator.style.display = 'none';
    
    // Save current player's state
    game.state.saveCurrentBase();
    
    // Get next player
    const nextPlayerIndex = (game.state.currentPlayerIndex + 1) % game.state.players.length;
    const nextPlayer = game.state.players[nextPlayerIndex];
    
    // Show next player name in overlay
    overlay.querySelector('.next-player').textContent = `${nextPlayer.name}'s Turn`;
    
    // Fade in overlay
    overlay.style.opacity = '1';
    
    // Countdown animation - now reduced to 1 second
    for (let i = 1; i > 0; i--) {
      overlay.querySelector('.countdown').textContent = i;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Update game state
    game.state.currentPlayerIndex = nextPlayerIndex;
    
    // Clear current grid and graphics
    game.state.gridSystem.resetGrid();
    game.uiSystem.clearModuleGraphics();
    
    // Load next player's state
    game.state.loadPlayerBase(nextPlayer.id);
    
    // Update grid display and lighting
    game.state.gridSystem.updateGridDisplay();
    game.lightingSystem.calculateLighting();
    
    // Update UI elements
    game.uiSystem.updateUI();
    this.updateTurnDisplay();
    
    // Fade out overlay
    overlay.style.opacity = '0';
    
    // Show end turn button again
    turnIndicator.style.display = 'block';
    
    // Remove overlay after fade
    setTimeout(() => overlay.remove(), 500);
  }
}