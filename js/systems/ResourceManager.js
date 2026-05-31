export class ResourceManager {
  constructor(gameState) {
    this.state = gameState;
    this.defaultResources = {
      // Core stats
      creatureHealth: this.state.settings.getSetting('resources', 'startingHealth') || 100,
      creatureFood: this.state.settings.getSetting('resources', 'startingFood') || 100,
      
      // Currency
      coins: this.state.settings.getSetting('resources', 'startingCoins') || 10,
      
      // Construction materials
      wood: this.state.settings.getSetting('resources', 'startingWood') || 10,
      stone: this.state.settings.getSetting('resources', 'startingStone') || 0,
      steel: this.state.settings.getSetting('resources', 'startingSteel') || 0,
      reputation: 0
    };
    
    this.defaultInventory = {
      // Construction items
      window: this.state.settings.getSetting('inventory', 'startingWindows') || 4,
      lantern: this.state.settings.getSetting('inventory', 'startingLanterns') || 1
    };
    
    // Maps to store player-specific data
    this.playerResources = new Map();
    this.playerInventories = new Map();
    
    // Resource limits
    this.maxValues = {
      creatureHealth: 100,
      creatureFood: 100,
      coins: 999,
      wood: 999,
      stone: 999,
      steel: 999
    };
  }

  initializePlayerResources(playerId) {
    // Deep clone default resources for new player
    this.playerResources.set(playerId, JSON.parse(JSON.stringify(this.defaultResources)));
    this.playerInventories.set(playerId, JSON.parse(JSON.stringify(this.defaultInventory)));
  }

  getPlayerResources(playerId) {
    return this.playerResources.get(playerId);
  }

  getPlayerInventory(playerId) {
    return this.playerInventories.get(playerId);
  }

  modifyResource(playerId, resourceType, amount) {
    console.log("modifying resources, changing " + resourceType + " by " + amount);
    const resources = this.playerResources.get(playerId);
    console.log(resources);
    if (!resources || !(resourceType in resources)) {
      console.warn(`Invalid resource type: ${resourceType}`);
      return false;
    }

    const newValue = Math.max(0, Math.min(
      resources[resourceType] + amount,
      this.maxValues[resourceType] || Infinity
    ));
    
    resources[resourceType] = newValue;
    
    // Update UI
    if (this.state.uiSystem) {
      this.state.uiSystem.updateUI();
    }
    
    return true;
  }

  modifyInventory(playerId, itemType, amount) {
    console.log("modifying inventory, changing " + itemType + " by " + amount);
    const inventory = this.playerInventories.get(playerId);
    if (!inventory) {
      console.warn(`No inventory found for player ${playerId}`);
      return false;
    }

    if (!(itemType in inventory)) {
      inventory[itemType] = 0;
    }

    inventory[itemType] = Math.max(0, inventory[itemType] + amount);
    
    // Update UI
    if (this.state.uiSystem) {
      this.state.uiSystem.updateUI();
    }
    
    return true;
  }

  canAfford(playerId, costs) {
    const resources = this.playerResources.get(playerId);
    const inventory = this.playerInventories.get(playerId);
    
    if (!resources || !inventory) return false;

    for (const [type, amount] of Object.entries(costs)) {
      if (type in resources) {
        if (resources[type] < amount) return false;
      } else if (type in inventory) {
        if (inventory[type] < amount) return false;
      } else {
        return false;
      }
    }
    
    return true;
  }

  deductCosts(playerId, costs) {
    console.log("deducting " + costs);
    if (!this.canAfford(playerId, costs)) return false;

    for (const [type, amount] of Object.entries(costs)) {
      if (type in this.playerResources.get(playerId)) {
        this.modifyResource(playerId, type, -amount);
      } else if (type in this.playerInventories.get(playerId)) {
        this.modifyInventory(playerId, type, -amount);
      }
    }
    
    return true;
  }

  savePlayerState(playerId) {
    return {
      resources: JSON.parse(JSON.stringify(this.playerResources.get(playerId))),
      inventory: JSON.parse(JSON.stringify(this.playerInventories.get(playerId)))
    };
  }

  loadPlayerState(playerId, savedState) {
    if (savedState.resources) {
      this.playerResources.set(playerId, savedState.resources);
    }
    if (savedState.inventory) {
      this.playerInventories.set(playerId, savedState.inventory);
    }
  }

  // Utility method to check if a type is a resource or inventory item
  isResource(type) {
    return type in this.defaultResources;
  }

  isInventoryItem(type) {
    return type in this.defaultInventory;
  }
}