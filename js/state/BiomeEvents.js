export class BiomeEvents {
  constructor() {
    // Procedural generation parts
    this.eventTypes = ['hazard', 'discovery', 'traveler'];
    this.adjectives = {
      cyberpunkSlums: ['neon-lit', 'glitchy', 'smog-choked'],
      wetlandInferno: ['boiling', 'sulfurous', 'ember-lit'],
      radioactiveAshlands: ['glowing', 'toxic', 'mutated'],
      moltenIndustrial: ['scorching', 'slag-covered', 'metallic'],
      frozenNecropolis: ['icy', 'crystalline', 'frozen'],
      syntheticCoral: ['bioluminescent', 'razor-sharp', 'calcified'],
      seedVault: ['overgrown', 'ancient', 'verdant']
    };
    this.nouns = {
      hazard: ['storm', 'sinkhole', 'ambush'],
      discovery: ['cache', 'ruin', 'signal'],
      traveler: ['merchant', 'refugee', 'scavenger']
    };
  }

  getEvent(id) {
    // Stub for existing calls if needed, though mostly we use random generation now
    return this.generateEvent('frozenNecropolis');
  }

  getValidEventsForBiome(biomeId) {
    // Generate 3 random curated events for the current biome
    return [
      this.generateEvent(biomeId),
      this.generateEvent(biomeId),
      this.generateEvent(biomeId)
    ];
  }

  generateEvent(biomeId) {
    const type = this.eventTypes[Math.floor(Math.random() * this.eventTypes.length)];
    const adjList = this.adjectives[biomeId] || ['mysterious'];
    const adj = adjList[Math.floor(Math.random() * adjList.length)];
    const noun = this.nouns[type][Math.floor(Math.random() * this.nouns[type].length)];
    
    const event = {
      id: `${biomeId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: `A ${adj} ${noun}`,
      description: `You encounter a ${adj} ${noun} on your path.`,
      choices: []
    };

    if (type === 'hazard') {
      event.description = `A dangerous ${adj} ${noun} blocks your path!`;
      event.choices.push({
        text: "Push through (Uses Food/Health)",
        effects: {
          type: "negative",
          description: "-10 Food, -5 Health",
          creatureFood: -10,
          creatureHealth: -5
        }
      });
      event.choices.push({
        text: "Careful detour (Uses Time)",
        effects: {
          type: "neutral",
          description: "Safe but slower",
          creatureFood: -5
        }
      });
    } else if (type === 'discovery') {
      event.description = `You notice a ${adj} ${noun} just off the main route.`;
      event.choices.push({
        text: "Scavenge (Gain Materials)",
        effects: {
          type: "positive",
          description: "Found resources",
          wood: "random|5|15",
          steel: "random|0|5"
        }
      });
    } else if (type === 'traveler') {
      event.description = `A ${adj} ${noun} hails your caravan.`;
      event.choices.push({
        text: "Trade (Lose Coins, Gain Resources)",
        effects: {
          type: "positive",
          description: "-5 Coins, +10 Food",
          coins: -5,
          creatureFood: 10
        }
      });
    }

    // Always add a safe pass choice
    event.choices.push({
      text: "Ignore and continue",
      effects: {
        type: "neutral",
        description: "Nothing happens"
      }
    });

    return event;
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