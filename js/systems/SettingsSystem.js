export class SettingsSystem {
  constructor(gameState) {
    this.state = gameState;
    this.pendingSettings = {};
  }

  createSettingsMenu(container) {
    // Remove any existing settings containers
    const existingContainer = container.querySelector('.settings-container');
    if (existingContainer) {
      existingContainer.remove();
    }

    const settingsContainer = document.createElement('div');
    settingsContainer.className = 'settings-container';
    
    // Create fixed button container at top
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'settings-buttons';
    
    const backButton = document.createElement('button');
    backButton.className = 'menu-button';
    backButton.textContent = 'Back';
    backButton.onclick = () => {
      settingsContainer.remove();
      const titleButtons = document.querySelector('.menu-buttons');
      if (titleButtons) {
        titleButtons.style.display = 'flex';
      }
    };
    
    const applyButton = document.createElement('button');
    applyButton.className = 'menu-button';
    applyButton.textContent = 'Apply Changes';
    applyButton.onclick = () => this.applyPendingSettings();
    
    buttonContainer.appendChild(backButton);
    buttonContainer.appendChild(applyButton);
    settingsContainer.appendChild(buttonContainer);

    // Create settings content
    const contentContainer = document.createElement('div');
    contentContainer.className = 'settings-content';
    
    // Create settings sections
    Object.entries(this.state.settings.getAllSettings()).forEach(([categoryKey, category]) => {
      const section = document.createElement('div');
      section.className = 'settings-section';
      
      const sectionTitle = document.createElement('h4');
      sectionTitle.textContent = category.label;
      section.appendChild(sectionTitle);

      Object.entries(category.settings).forEach(([settingKey, setting]) => {
        const settingContainer = document.createElement('div');
        settingContainer.className = 'setting-item';
        
        const label = document.createElement('label');
        label.textContent = setting.label;
        
        const input = document.createElement('input');
        input.type = setting.type;
        input.value = setting.value;
        if (setting.min !== undefined) input.min = setting.min;
        if (setting.max !== undefined) input.max = setting.max;
        if (setting.step !== undefined) input.step = setting.step;
        
        input.onchange = (e) => {
          if (!this.pendingSettings[categoryKey]) {
            this.pendingSettings[categoryKey] = {};
          }
          this.pendingSettings[categoryKey][settingKey] = parseFloat(e.target.value);
        };
        
        settingContainer.appendChild(label);
        settingContainer.appendChild(input);
        section.appendChild(settingContainer);
      });

      contentContainer.appendChild(section);
    });

    settingsContainer.appendChild(contentContainer);
    container.appendChild(settingsContainer);
  }

  applyPendingSettings() {
    Object.entries(this.pendingSettings).forEach(([categoryKey, settings]) => {
      Object.entries(settings).forEach(([settingKey, value]) => {
        this.state.settings.setSetting(categoryKey, settingKey, value);
      });
    });

    this.pendingSettings = {};

    if (this.state.gridSystem) {
      this.state.gridSystem.createGrid();
      this.state.gridSystem.updateGridDisplay();
    }
  }
}