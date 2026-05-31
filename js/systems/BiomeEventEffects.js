export class BiomeEventEffects {
  constructor(gameState) {
    this.state = gameState;
  }

  /**
   * Process effects from a biome event choice
   * @param {Object} effects - The effects to process
   * @param {string} effects.type - 'positive', 'negative', or 'neutral'
   * @returns {string[]} Array of result messages
   */
  processEffects(effects) {
    const resultMessages = [];
    const currentPlayer = this.state.getCurrentPlayer();
    if (!currentPlayer) return resultMessages;

    // Process each effect using ResourceManager
    Object.entries(effects).forEach(([key, value]) => {
      if (key === 'description' || key === 'type') return;

      // Handle randomized values
      if (typeof value === 'string' && value.startsWith('random')) {
        const [min, max] = value.split('|').map(part => 
          parseInt(part.replace(/\D/g,''))
        );
        value = Math.floor(Math.random() * (max - min + 1)) + min;
      }

      // Resource modifications
      if (this.state.resourceManager.isResource(key)) {
        this.state.resourceManager.modifyResource(currentPlayer.id, key, value);
        resultMessages.push(`${value > 0 ? '+' : ''}${value} ${key}`);
      }
      // Inventory modifications
      else if (this.state.resourceManager.isInventoryItem(key)) {
        this.state.resourceManager.modifyInventory(currentPlayer.id, key, value);
        resultMessages.push(`${value > 0 ? '+' : ''}${value} ${key}`);
      }
      // Special cases (npcs, timeBonus, etc.)
      else {
        switch(key) {
          case 'npcs':
            resultMessages.push(`NPCs ${value > 0 ? '+' : ''}${value} (Not implemented)`);
            break;
          case 'npcFood':
            resultMessages.push(`NPC Food ${value > 0 ? '+' : ''}${value} (Not implemented)`);
            break;
          case 'timeBonus':
            resultMessages.push(`Time Bonus: ${value} (Not implemented)`);
            break;
          case 'unlockRecipe':
            resultMessages.push(`New Recipe Unlocked! (Not implemented)`);
            break;
          case 'biomeMemory':
            resultMessages.push(`Biome Memory Gained (Not implemented)`);
            break;
          case 'creatureUpgrade':
            resultMessages.push(`Creature Upgrade Applied (Not implemented)`);
            break;
          case 'carryCapacity':
            resultMessages.push(`Carry Capacity Modified (Not implemented)`);
            break;
          default:
            console.warn(`Unknown effect type: ${key}`);
        }
      }
    });

    // Update UI after processing effects
    if (this.state.uiSystem) {
      this.state.uiSystem.updateUI();
    }

    return resultMessages;
  }

  showEffectResults(messages) {
    this.state.notificationSystem.showEffectResults(messages);
  }
}