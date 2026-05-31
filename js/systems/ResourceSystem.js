export class ResourceSystem {
  constructor(gameState) {
    this.state = gameState;
  }

  initializeResources() {
    // Resources and counters will be handled by UISystem now
    // This is kept for backwards compatibility
  }

  collectResource(type, amount, sourceElement = null) {
    this.state.resources[type] += amount;
    
    // Find and update the relevant counter in the top HUD
    const counter = document.querySelector(`[data-resource="${type}"]`);
    if (counter) {
      counter.textContent = this.state.resources[type];
      
      // Add change animation classes
      counter.classList.remove('change');
      if (amount > 0) {
        counter.classList.add('increase');
      } else if (amount < 0) {
        counter.classList.add('decrease');
      }
      
      // Force reflow
      void counter.offsetWidth;
      counter.classList.add('change');
    }
    
    // Show popup if there's a source element
    if (sourceElement && amount > 0) {
      this.showResourcePopup(type, amount, sourceElement);
    }
  }

  showResourcePopup(type, amount, sourceElement) {
    const rect = sourceElement.getBoundingClientRect();
    const popup = document.createElement('div');
    popup.className = 'resource-popup';
    popup.textContent = `+${amount} ${type}`;
    
    popup.style.left = `${rect.left + rect.width / 2}px`;
    popup.style.top = `${rect.top}px`;
    
    document.body.appendChild(popup);
    
    popup.addEventListener('animationend', () => popup.remove());
  }

  getResourceCount(type) {
    return this.state.resources[type];
  }
}