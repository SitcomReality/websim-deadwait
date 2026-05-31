import { Biomes } from '../state/Biomes.js';
import { BiomeEvents } from '../state/BiomeEvents.js';
import { BiomeEventEffects } from './BiomeEventEffects.js';
import { WorldMap } from '../state/WorldMap.js';

export class TravelSystem {
  constructor(gameState) {
    this.state = gameState;
    this.biomes = new Biomes();
    this.biomeEvents = new BiomeEvents();
    this.biomeEventEffects = new BiomeEventEffects(gameState);
    this.worldMap = new WorldMap();
    this.uiContainer = null;
  }

  createCompass() {
    // We repurpose createCompass to initialize our Map & Travel HUD
    const oldCompass = document.querySelector('.travel-compass');
    if (oldCompass) oldCompass.remove();
    
    const oldMapHud = document.querySelector('.world-map-hud');
    if (oldMapHud) oldMapHud.remove();

    this.uiContainer = document.createElement('div');
    this.uiContainer.className = 'world-map-hud';
    document.getElementById('hud').appendChild(this.uiContainer);

    this.renderUI();
  }

  renderUI() {
    if (this.state.destination) {
      this.renderJourneyUI();
    } else {
      this.renderSettlementUI();
    }
  }

  renderSettlementUI() {
    const settlement = this.worldMap.getSettlement(this.state.currentLocation);
    const connections = this.worldMap.getConnectedSettlements(this.state.currentLocation);

    // Ensure biome is correctly set for background and events
    if (this.state.backgroundSystem && settlement) {
      this.state.backgroundSystem.updateBackground(settlement.biome);
      let biomeState = this.state.getCurrentBiomeState();
      if (biomeState) {
        biomeState.currentBiome = settlement.biome;
      }
    }

    let html = `
      <div class="settlement-header">
        ${settlement.name}
        <div class="settlement-desc">${settlement.desc}</div>
      </div>
      <div class="travel-options">
        <h4 style="margin: 0; color: var(--color-text-secondary); margin-bottom: 8px;">Available Routes</h4>
    `;

    connections.forEach(conn => {
      const destBiome = this.biomes.getBiome(conn.settlement.biome);
      html += `
        <button class="route-button" data-dest="${conn.settlement.id}" data-dist="${conn.distance}">
          <div class="route-dest">${conn.settlement.name}</div>
          <div class="route-meta">
            <span>${conn.distance} Days</span>
            <span style="color: ${destBiome.palette.highlight2}">${destBiome.name}</span>
          </div>
        </button>
      `;
    });

    html += `
        <div class="mail-board">
          <div class="mail-board-title">Post Office (Coming Soon)</div>
          <button class="job-button">
            <span>No Deliveries Available</span>
            <span>0 Coins</span>
          </button>
        </div>
      </div>
    `;
    this.uiContainer.innerHTML = html;

    this.uiContainer.querySelectorAll('.route-button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const destId = e.currentTarget.dataset.dest;
        const distance = parseInt(e.currentTarget.dataset.dist);
        this.startJourney(destId, distance);
      });
    });
  }

  startJourney(destId, distance) {
    this.state.destination = destId;
    this.state.journeyDistance = distance;
    this.state.journeyProgress = 0;
    
    // Switch biome to the route's destination biome
    const destSettlement = this.worldMap.getSettlement(destId);
    let biomeState = this.state.getCurrentBiomeState();
    if (biomeState) {
      biomeState.currentBiome = destSettlement.biome;
    }
    if (this.state.backgroundSystem) {
      this.state.backgroundSystem.updateBackground(destSettlement.biome);
    }

    this.renderUI();
  }

  renderJourneyUI() {
    const destSettlement = this.worldMap.getSettlement(this.state.destination);
    const progressPercent = (this.state.journeyProgress / this.state.journeyDistance) * 100;

    this.uiContainer.innerHTML = `
      <div class="settlement-header">
        En Route to ${destSettlement.name}
      </div>
      <div class="journey-hud">
        <div class="journey-stats">
          <span style="color: var(--color-text-secondary)">Distance:</span> 
          <span>${this.state.journeyProgress} / ${this.state.journeyDistance} days</span>
        </div>
        <div class="journey-progress-bar">
          <div class="journey-progress-fill" style="width: ${progressPercent}%"></div>
        </div>
        <button class="advance-journey-btn">Travel Forward</button>
      </div>
    `;

    this.uiContainer.querySelector('.advance-journey-btn').addEventListener('click', () => {
      this.handleTravelStep();
    });
  }

  async handleTravelStep() {
    const currentPlayer = this.state.getCurrentPlayer();
    const resources = this.state.resourceManager.getPlayerResources(currentPlayer.id);
    
    // Consume food or health for traveling
    if (resources.creatureFood > 0) {
      this.state.resourceManager.modifyResource(currentPlayer.id, 'creatureFood', -2);
    } else {
      this.state.resourceManager.modifyResource(currentPlayer.id, 'creatureHealth', -2);
    }

    this.state.journeyProgress += 1;
    
    // Hide UI during event evaluation
    this.uiContainer.style.display = 'none';
    
    if (window.game.state.gridSystem) {
      window.game.state.gridSystem.updateGridDisplay();
    }
    if (window.game.state.lightingSystem) {
      window.game.state.lightingSystem.calculateLighting();
    }

    // 30% chance for a biome event each step of travel
    if (Math.random() < 0.3) {
      await this.showBiomeEvent();
    }

    if (window.game.uiSystem) {
      window.game.uiSystem.updateUI();
    }

    this.uiContainer.style.display = 'flex';

    if (this.state.journeyProgress >= this.state.journeyDistance) {
      this.arriveAtDestination();
    } else {
      this.renderUI();
    }
  }

  arriveAtDestination() {
    this.state.currentLocation = this.state.destination;
    this.state.destination = null;
    this.state.journeyProgress = 0;
    this.state.journeyDistance = 0;
    
    const settlement = this.worldMap.getSettlement(this.state.currentLocation);
    if (this.state.notificationSystem) {
      this.state.notificationSystem.show(`Arrived at ${settlement.name}`, 'success', 4000);
    }
    this.renderUI();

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


}