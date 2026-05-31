export class UISystem {
  constructor(gameState, buildSystem) {
    this.state = gameState;
    this.buildSystem = buildSystem;
    this.initializeUI();
  }

  initializeUI() {
    this.createModulePalette();
  }

  createModulePalette() {
    const palette = document.createElement('div');
    palette.className = 'module-palette';

    // Add remove button at top of palette
    const removeBtn = document.createElement('button');
    removeBtn.className = 'module-button remove-button';
    removeBtn.innerHTML = `
      <div class="module-preview">
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M2 5h12M6 5v8m4-8v8M3 5l1-3h8l1 3" 
                stroke="currentColor" fill="none"/>
        </svg>
      </div>
      <div class="module-tooltip">Remove</div>
    `;
    removeBtn.id = 'remove-btn';
    palette.appendChild(removeBtn);

    // Create material categories
    const materials = this.createModuleCategory('Materials', 'cube');
    const objects = this.createModuleCategory('Objects', 'lamp');
    
    palette.appendChild(materials);
    palette.appendChild(objects);

    const buildSection = document.querySelector('.build-section');
    if (buildSection) {
      buildSection.innerHTML = '<h3>Construction</h3>';
      buildSection.appendChild(palette);
      this.setupEventListeners();
    }

    const controlsSection = document.querySelector('.controls-section');
    if (controlsSection) {
      controlsSection.remove();
    }
  }

  createModuleCategory(name, icon) {
    const category = document.createElement('div');
    category.className = 'module-category module-category-' + name;

    category.innerHTML = `
      <div class="category-header">
        <div class="category-icon">${this.getCategoryIcon(icon)}</div>
        <span>${name}</span>
      </div>
      <div class="module-grid">
        ${this.getModuleButtonsHTML(name.toLowerCase())}
      </div>
    `;

    return category;
  }

  getModuleButtonsHTML(category) {
    const currentPlayer = this.state.getCurrentPlayer();
    if (!currentPlayer) return '';

    const resources = this.state.resourceManager.getPlayerResources(currentPlayer.id);
    const inventory = this.state.resourceManager.getPlayerInventory(currentPlayer.id);
    
    if (!resources || !inventory) return '';

    // Get all modules of the specified category
    const moduleEntries = Object.entries(this.buildSystem.modules)
      .filter(([_, module]) => {
        if (category === 'materials') {
          return this.buildSystem.materials[module.name.toLowerCase()];
        } else if (category === 'objects') {
          return this.buildSystem.objects[module.name.toLowerCase()];
        }
        return false;
      });

    return moduleEntries.map(([type, module]) => {
      // Get count based on whether it's a material or object
      let count = 0;
      if (category === 'materials') {
        count = resources[type] || 0;
      } else {
        count = inventory[type] || 0;
      }
          
      return `
        <button class="module-button" data-type="${type}">
          <div class="module-preview ${type}"></div>
          <div class="module-tooltip">
            ${module.name}
          </div>
          <div class="inventory-count">${count}</div>
          ${this.getCostIndicator(module)}
        </button>
      `;
    }).join('');
  }

  getCategoryIcon(icon) {
    const icons = {
      cube: `<svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M8 1L15 4.5V11.5L8 15L1 11.5V4.5L8 1Z" 
        stroke="currentColor" fill="none"/>
      </svg>`,
      lamp: `<svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M6 2H10V4C10 6 12 7 12 10H4C4 7 6 6 6 4V2Z" 
        stroke="currentColor" fill="none"/>
      </svg>`
    };
    return icons[icon] || '';
  }

  getCostIndicator(module) {
    if (!module.cost) return '';
    return `
      <div class="cost-indicator">
        ${Object.entries(module.cost)
          .map(([resource, amount]) => `${amount}`)
          .join('+')}
      </div>
    `;
  }

  setupEventListeners() {
    document.querySelectorAll('.module-button').forEach(button => {
      button.replaceWith(button.cloneNode(true));
    });

    document.querySelectorAll('.module-button').forEach(button => {
      button.addEventListener('click', () => {
        if (window.game.audioSystem) window.game.audioSystem.playClick();
        const type = button.dataset.type;
        
        // Handle remove button
        if (button.id === 'remove-btn') {
          if (this.state.mode === 'remove') {
            this.state.mode = null;
          } else {
            this.state.mode = 'remove';
            this.state.selectedModule = null;
          }
        } else {
          const currentPlayer = this.state.getCurrentPlayer();
          let count = 0;
          if (currentPlayer) {
            if (this.buildSystem.materials[type]) {
              // For materials, use resources
              const resources = this.state.resourceManager.getPlayerResources(currentPlayer.id);
              count = resources[type] || 0;
            } else {
              // For objects, use inventory
              const inventory = this.state.resourceManager.getPlayerInventory(currentPlayer.id);
              count = inventory ? (inventory[type] || 0) : 0;
            }
          }
            
          if (count > 0) {
            this.state.mode = 'build';
            this.state.selectedModule = type;
          }
        }

        this.updateButtonStates();
      });
    });
  }

  updateButtonStates() {
    // Reset all buttons
    document.querySelectorAll('.module-button').forEach(btn => {
      btn.classList.remove('active');
    });
    
    // Highlight active control
    if (this.state.mode === 'remove') {
      const removeBtn = document.getElementById('remove-btn');
      if (removeBtn) removeBtn.classList.add('active');
    } else if (this.state.mode === 'build' && this.state.selectedModule) {
      const activeButton = document.querySelector(`[data-type="${this.state.selectedModule}"]`);
      if (activeButton) activeButton.classList.add('active');
    }
  }

  updateUI() {
    if (!this.state) return;

    this.updateButtonStates();

    // Get current player
    const currentPlayer = this.state.getCurrentPlayer();
    if (!currentPlayer) return;

    // Get current player's resources and inventory
    const resources = this.state.resourceManager.getPlayerResources(currentPlayer.id);
    const inventory = this.state.resourceManager.getPlayerInventory(currentPlayer.id);
    
    if (!resources || !inventory) return;

    // Re-populate module grid
    const materialsCategory = document.querySelector('.module-category-Materials .module-grid');
    const objectsCategory = document.querySelector('.module-category-Objects .module-grid');
  
    if (materialsCategory) {
      materialsCategory.innerHTML = this.getModuleButtonsHTML('materials');
    }
    if (objectsCategory) {
      objectsCategory.innerHTML = this.getModuleButtonsHTML('objects');
    }

    // Update status bars and values in top HUD
    this.updateStatusBars(resources);

    // Update coins in top HUD
    const coinsValue = document.querySelector('.resource-value[data-resource="coins"]');
    if (coinsValue) {
      coinsValue.textContent = resources.coins;
    }

    // Re-attach event listeners after updating module grid
    this.setupEventListeners();
  }

  updateStatusBars(resources) {
    const healthMax = this.state.resourceManager.maxValues.creatureHealth;
    const foodMax = this.state.resourceManager.maxValues.creatureFood;
  
    const healthPercent = (resources.creatureHealth / healthMax) * 100;
    const foodPercent = (resources.creatureFood / foodMax) * 100;
  
    const healthBar = document.querySelector('.top-hud .status-bar-fill.health');
    const foodBar = document.querySelector('.top-hud .status-bar-fill.food');
    
    const healthValue = document.querySelector('.top-hud .status-group:first-child .status-value');
    const foodValue = document.querySelector('.top-hud .status-group:nth-child(2) .status-value');


    if (healthBar && foodBar && healthValue && foodValue) {
      healthBar.style.width = `${healthPercent}%`;
      foodBar.style.width = `${foodPercent}%`;
    
      healthValue.textContent = `${resources.creatureHealth}/${healthMax}`;
      foodValue.textContent = `${resources.creatureFood}/${foodMax}`;

      const toggleWarning = (element, isWarning) => {
        const statusLabel = element.closest('.status-label');
        const statusGroup = element.closest('.status-group');
        const statusBar = statusGroup?.querySelector('.status-bar');

        statusBar?.classList.toggle('warning', isWarning);
        statusLabel?.classList.toggle('warning', isWarning);
      };
      
      toggleWarning(healthValue, healthPercent < 25);
      toggleWarning(foodValue, foodPercent < 25);
    }
  }

  clearModuleGraphics() {
    // Clear all lantern and window elements
    const cells = document.querySelectorAll('.grid-cell');
    cells.forEach(cell => {
      const lantern = cell.querySelector('.lantern-shape');
      const window = cell.querySelector('.window-frame');
      if (lantern) lantern.remove();
      if (window) window.remove();
    });
  }

  resetSelections() {
    this.state.selectedModule = null;
    this.state.mode = null;
    this.updateButtonStates();
  }
}