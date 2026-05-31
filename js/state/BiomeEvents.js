import { biomeEventDefinitions } from './BiomeEventDefinitions.js';

export class BiomeEvents {
  constructor() {
    this.events = biomeEventDefinitions;
  }

  getEvent(id) {
    return this.events[id];
  }

  getValidEventsForBiome(biomeId) {
    return Object.values(this.events).filter(event =>
      event.validBiomes.includes(biomeId)
    );
  }

  createEventModal(event, biome) {
    const modal = document.createElement('div');
    modal.className = 'event-modal';
    modal.dataset.biome = biome;

    const container = document.createElement('div');
    container.className = 'event-container';

    const currentPlayer = window.game.state.getCurrentPlayer();
    if (currentPlayer) {
      container.style.setProperty('--player-color', currentPlayer.color);

      const playerBanner = document.createElement('div');
      playerBanner.className = 'event-player-banner';
      playerBanner.textContent = `${currentPlayer.name}'s Turn`;
      container.appendChild(playerBanner);

      const colorStreak = document.createElement('div');
      colorStreak.className = 'event-player-streak';
      container.appendChild(colorStreak);
    }

    const canAffordChoice = effects => {
      const currentPlayer = window.game.state.getCurrentPlayer();
      if (!currentPlayer) return false;

      for (const [key, value] of Object.entries(effects)) {
        if (key === 'description' || key === 'type') continue;

        let cost = value;
        if (typeof value === 'string' && value.startsWith('random')) {
          cost = parseInt(value.split('|')[0].replace(/\D/g, '')) * -1;
        }

        if (cost < 0) {
          const resources =
            window.game.state.resourceManager.getPlayerResources(
              currentPlayer.id
            );
          const inventory =
            window.game.state.resourceManager.getPlayerInventory(
              currentPlayer.id
            );
          const resourceValue =
            (resources && resources[key]) ||
            (inventory && inventory[key]) ||
            0;
          if (resourceValue < Math.abs(cost)) return false;
        }
      }
      return true;
    };

    container.innerHTML += `
      <div class="event-header">
        <h2 class="event-title">${event.title}</h2>
        <p class="event-description">${event.description}</p>
      </div>
      <div class="event-choices">
        ${event.choices
          .map(choice => {
            const affordable = canAffordChoice(choice.effects);
            return `
          <button class="event-choice ${affordable ? '' : 'disabled'}" 
                  data-effects='${JSON.stringify(choice.effects)}'
                  ${affordable ? '' : 'disabled'}>
            <span class="choice-text">${choice.text}</span>
            <span class="choice-effects ${choice.effects.type}">
              ${choice.effects.description}
            </span>
          </button>
        `;
          })
          .join('')}
        <button class="event-choice pass-choice" 
                data-effects='${JSON.stringify({
                  type: "negative",
                  creatureHealth: -15,
                  description: "-15 Creature Health"
                })}'>
          <span class="choice-text">Pass (Dangerous)</span>
          <span class="choice-effects negative">-15 Creature Health</span>
        </button>
      </div>
    `;

    modal.appendChild(container);
    return modal;
  }
}