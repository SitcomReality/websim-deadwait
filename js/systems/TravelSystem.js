import { Biomes } from '../state/Biomes.js';
import { BiomeEvents } from '../state/BiomeEvents.js';
import { BiomeEventEffects } from './BiomeEventEffects.js';

export class TravelSystem {
  constructor(gameState) {
    this.state = gameState;
    this.biomes = new Biomes();
    this.biomeEvents = new BiomeEvents();
    this.biomeEventEffects = new BiomeEventEffects(gameState);
    this.compass = null;
    this.defaultHeaderText = '';
  }

  createCompass() {
    // Remove old compass if it exists
    const oldCompass = document.querySelector('.travel-compass');
    if (oldCompass) oldCompass.remove();

    // Get current biome state
    const currentPlayer = this.state.getCurrentPlayer();
    if (!currentPlayer) return;

    let biomeState = this.state.getCurrentBiomeState();
    if (!biomeState) {
      this.state.initializePlayerBiomeState(currentPlayer.id);
      biomeState = this.state.getCurrentBiomeState();
    }

    const currentBiomeId = biomeState.currentBiome;
    const currentBiome = this.biomes.getBiome(currentBiomeId);

    const compass = document.createElement('div');
    compass.className = 'travel-compass';
    
    compass.innerHTML = `
      <div class="compass-header">
        <div class="compass-header-text">Current Biome: ${currentBiome.name}</div>
      </div>
      <div class="compass-content">
        <div class="compass-direction left-direction">
          <div class="direction-badge"></div>
          <button class="direction-button" data-direction="left">←</button>
        </div>
        <div class="compass-direction center-direction">
          <div class="direction-badge"></div>
          <button class="direction-button" data-direction="center">↑</button>
          <div class="biome-counter"></div>
        </div>
        <div class="compass-direction right-direction">
          <div class="direction-badge"></div>
          <button class="direction-button" data-direction="right">→</button>
        </div>
      </div>
    `;

    // Store default header text when compass is first created
    this.defaultHeaderText = `Current Biome: ${currentBiome.name}`;

    compass.querySelectorAll('.direction-button').forEach(button => {
      button.addEventListener('click', (e) => {
        const direction = e.target.dataset.direction;
        this.handleTravel(direction);
      });

      button.addEventListener('mouseover', (e) => {
        const direction = e.target.dataset.direction;
        const biomeId = e.target.dataset.biome;
        const biomeName = this.biomes.getBiome(biomeId).name;
        
        const headerText = this.compass.querySelector('.compass-header-text');
        if (direction === 'left') {
          headerText.textContent = `Left: ${biomeName}`;
        } else if (direction === 'right') {
          headerText.textContent = `Right: ${biomeName}`;
        } else if (direction === 'center') {
          headerText.textContent = `Continue: ${biomeName}`;
        }
      });

      button.addEventListener('mouseout', () => {
        const headerText = this.compass.querySelector('.compass-header-text');
        headerText.textContent = this.defaultHeaderText;
      });
    });

    const hudContainer = document.getElementById('hud');
    hudContainer.appendChild(compass);
    this.compass = compass;
    
    // Set up initial biome state
    this.updateUIForCurrentBiome();
  }

  updateUIForCurrentBiome() {
    const biomeState = this.state.getCurrentBiomeState();
    if (!biomeState) return;

    const currentBiome = this.biomes.getBiome(biomeState.currentBiome);
    if (!currentBiome) return;

    // Update default header text
    this.defaultHeaderText = `Current Biome: ${currentBiome.name}`;

    // Update compass header
    const headerText = this.compass.querySelector('.compass-header-text');
    headerText.textContent = this.defaultHeaderText;

    // Update background
    if (this.state.backgroundSystem) {
      this.state.backgroundSystem.updateBackground(biomeState.currentBiome);
    }

    // Get biome options for next moves
    const leftOption = this.selectRandomBiome(currentBiome.adjacentBiomeChances.left);
    const rightOption = this.selectRandomBiome(currentBiome.adjacentBiomeChances.right);

    // Update badges and buttons
    const badges = this.compass.querySelectorAll('.direction-badge');
    const buttons = this.compass.querySelectorAll('.direction-button');
    
    // Left direction
    const leftBiome = this.biomes.getBiome(leftOption);
    badges[0].innerHTML = leftBiome.icon;
    badges[0].className = `direction-badge ${leftOption}`;
    buttons[0].setAttribute('data-biome', leftOption);
    
    // Center direction
    badges[1].innerHTML = currentBiome.icon;
    badges[1].className = `direction-badge ${biomeState.currentBiome}`;
    buttons[1].setAttribute('data-biome', biomeState.currentBiome);
    
    // Right direction
    const rightBiome = this.biomes.getBiome(rightOption);
    badges[2].innerHTML = rightBiome.icon;
    badges[2].className = `direction-badge ${rightOption}`;
    buttons[2].setAttribute('data-biome', rightOption);

    // Update center button state
    const centerButton = buttons[1];
    const counter = this.compass.querySelector('.biome-counter');
    
    counter.textContent = `${biomeState.distanceTraveled}/${currentBiome.maxSize}`;
    
    if (biomeState.distanceTraveled >= currentBiome.maxSize) {
      centerButton.disabled = true;
      badges[1].style.filter = 'grayscale(100%)';
      counter.classList.add('depleted');
    } else {
      centerButton.disabled = false;
      badges[1].style.filter = '';
      counter.classList.remove('depleted');
    }

    // Store biome choices for travel handling
    this.compass.dataset.leftBiome = leftOption;
    this.compass.dataset.rightBiome = rightOption;
  }

  selectRandomBiome(chances) {
    const totalWeight = chances.reduce((sum, chance) => sum + chance.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const chance of chances) {
      random -= chance.weight;
      if (random <= 0) {
        return chance.biome;
      }
    }
    
    return chances[0].biome;
  }

  async handleTravel(direction) {
    const biomeState = this.state.getCurrentBiomeState();
    if (!biomeState) return;
    
    if (direction === 'center') {
      if (biomeState.distanceTraveled < this.biomes.getBiome(biomeState.currentBiome).maxSize) {
        biomeState.distanceTraveled++;
      }
    } else {
      const newBiome = direction === 'left' 
        ? this.compass.dataset.leftBiome 
        : this.compass.dataset.rightBiome;
      
      biomeState.previousBiome = biomeState.currentBiome;
      biomeState.currentBiome = newBiome;
      biomeState.distanceTraveled = 0;
    }

    // Apply food/health cost before turn change
    const currentPlayer = this.state.getCurrentPlayer();
    const resources = this.state.resourceManager.getPlayerResources(currentPlayer.id);
    
    if (resources.creatureFood > 0) {
      this.state.resourceManager.modifyResource(currentPlayer.id, 'creatureFood', -1);
    } else {
      this.state.resourceManager.modifyResource(currentPlayer.id, 'creatureHealth', -1);
    }

    this.endTurn();
  }

  async endTurn() {
    const game = window.game;
    const turnIndicator = document.querySelector('.travel-compass');
    const overlay = this.createTransitionOverlay();
    
    // Hide compass during transition
    turnIndicator.style.display = 'none';
    
    // Save current player's state
    game.state.saveCurrentBase();
    
    // Get next player
    const nextPlayerIndex = (game.state.currentPlayerIndex + 1) % game.state.players.length;
    const nextPlayer = game.state.players[nextPlayerIndex];
    
    // Update game state
    game.state.currentPlayerIndex = nextPlayerIndex;
    
    // Clear current grid and graphics
    game.state.gridSystem.resetGrid();
    game.state.uiSystem.clearModuleGraphics();
    
    // Load next player's state
    game.state.loadPlayerBase(nextPlayer.id);
    
    // Update UI for new player's biome state
    this.updateUIForCurrentBiome();
    
    // Update grid display and lighting
    game.state.gridSystem.updateGridDisplay();
    game.state.lightingSystem.calculateLighting();

    // Show event for new turn
    await this.showBiomeEvent();

    // Fade out overlay
    overlay.style.opacity = '0';
    
    // Show compass again
    turnIndicator.style.display = 'flex';
    
    // Remove overlay after fade
    setTimeout(() => overlay.remove(), 500);
    
    // Update UI at the end
    if (game.uiSystem) {
      game.uiSystem.updateUI();
    }
  }

  async showBiomeEvent() {
    const biomeState = this.state.getCurrentBiomeState();
    if (!biomeState) return;

    // Get valid events for current biome
    const validEvents = this.biomeEvents.getValidEventsForBiome(biomeState.currentBiome);
    if (validEvents.length === 0) return;

    // Select random event
    const event = validEvents[Math.floor(Math.random() * validEvents.length)];
    const eventModal = this.biomeEvents.createEventModal(event, biomeState.currentBiome);
  
    // Add to DOM
    document.body.appendChild(eventModal);
  
    // Wait for player choice
    return new Promise(resolve => {
      eventModal.querySelectorAll('.event-choice').forEach(button => {
        button.addEventListener('click', async (e) => {
          // Parse effects from the clicked button
          const effects = JSON.parse(button.dataset.effects || e.target.closest('.event-choice').dataset.effects);

          // Process effects and get result messages
          const resultMessages = this.biomeEventEffects.processEffects(effects);
          
          // Show the results to the player
          this.biomeEventEffects.showEffectResults(resultMessages);

          // Remove modal
          eventModal.remove();
          resolve();
        });
      });
    });
  }

  createTransitionOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'turn-transition-overlay';
    overlay.innerHTML = `
      <div class="transition-content">
        <div class="next-player"></div>
      </div>
    `;
    document.getElementById('caravan-view').appendChild(overlay);
    return overlay;
  }
}