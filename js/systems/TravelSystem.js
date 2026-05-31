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
    const oldHud = document.querySelector('.world-map-hud');
    if (oldHud) oldHud.remove();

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

  generateMailJobs() {
    const settlementId = this.state.currentLocation;
    const connections = this.worldMap.getConnectedSettlements(settlementId);
    
    // Generate one job per connection
    return connections.map(conn => ({
      id: `job-${settlementId}-${conn.settlement.id}`,
      origin: settlementId,
      destination: conn.settlement.id,
      destName: conn.settlement.name,
      reward: conn.distance * 5 + Math.floor(Math.random() * 10),
      type: 'Standard Letter'
    }));
  }

  renderSettlementUI() {
    const settlement = this.worldMap.getSettlement(this.state.currentLocation);
    const connections = this.worldMap.getConnectedSettlements(this.state.currentLocation);

    if (this.state.backgroundSystem && settlement) {
      this.state.backgroundSystem.updateBackground(settlement.biome);
      let biomeState = this.state.getCurrentBiomeState();
      if (biomeState) biomeState.currentBiome = settlement.biome;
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

    const jobs = this.generateMailJobs();
    html += `
        <div class="mail-board">
          <div class="mail-board-title">Mail Quests</div>
          ${this.state.currentMail ? `
            <div class="current-mail-active">
              <div style="color: var(--color-highlight2); font-size: 0.8rem;">ACTIVE DELIVERY</div>
              <div>${this.state.currentMail.type} to ${this.state.currentMail.destName}</div>
            </div>
          ` : jobs.map(job => `
            <button class="job-button" data-job='${JSON.stringify(job)}'>
              <span>${job.type} to ${job.destName}</span>
              <span style="color: #daa520">${job.reward} Coins</span>
            </button>
          `).join('')}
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

    this.uiContainer.querySelectorAll('.job-button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const job = JSON.parse(e.currentTarget.dataset.job);
        this.state.currentMail = job;
        if (this.state.notificationSystem) {
          this.state.notificationSystem.show(`Accepted delivery for ${job.destName}`, 'success');
        }
        this.renderSettlementUI();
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
    } else {
        if (window.game.audioSystem) window.game.audioSystem.playClick();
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
    const currentPlayer = this.state.getCurrentPlayer();

    if (this.state.notificationSystem) {
      this.state.notificationSystem.show(`Arrived at ${settlement.name}`, 'success', 4000);
    }
    if (window.game.audioSystem) window.game.audioSystem.playSuccess();

    // Check for mail completion
    if (this.state.currentMail && this.state.currentMail.destination === this.state.currentLocation) {
      const reward = this.state.currentMail.reward;
      this.state.resourceManager.modifyResource(currentPlayer.id, 'coins', reward);
      this.state.resourceManager.modifyResource(currentPlayer.id, 'reputation', 5);
      
      if (this.state.notificationSystem) {
        this.state.notificationSystem.show(`Delivered mail! Earned ${reward} coins.`, 'success', 5000);
      }
      this.state.currentMail = null;
    }

    this.renderUI();

    if (!currentPlayer) return;

    let biomeState = this.state.getCurrentBiomeState();
    if (!biomeState) {
      this.state.initializePlayerBiomeState(currentPlayer.id);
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