export class NotificationSystem {
  constructor() {
    this.container = null;
    this.initialize();
  }

  initialize() {
    if (this.container) {
      this.container.remove();
    }
    this.container = document.createElement('div');
    this.container.className = 'notification-container';
    document.body.appendChild(this.container);
  }

  showEffectResults(messages) {
    const notification = document.createElement('div');
    notification.className = 'effect-notification';

    // Group messages by type
    const positiveMessages = [];
    const negativeMessages = [];
    
    messages.forEach(msg => {
      if (msg.startsWith('-')) {
        negativeMessages.push(msg);
      } else {
        positiveMessages.push(msg);
      }
    });

    // Create message elements with staggered animations
    const createMessageElement = (msg, type, index) => {
      const messageEl = document.createElement('div');
      messageEl.className = `notification-message ${type}`;
      messageEl.style.animationDelay = `${index * 0.15}s`;
      
      // Split into value and resource type
      const [value, ...resourceParts] = msg.trim().split(' ');
      const resource = resourceParts.join(' ');
      
      messageEl.innerHTML = `
        <span class="notification-value">${value}</span>
        <span class="notification-resource">${resource}</span>
        ${this.generateGlowElements()}
      `;
      
      return messageEl;
    };

    // Add positive messages first
    positiveMessages.forEach((msg, i) => {
      notification.appendChild(createMessageElement(msg, 'positive', i));
    });

    // Then negative messages
    negativeMessages.forEach((msg, i) => {
      notification.appendChild(createMessageElement(msg, 'negative', i + positiveMessages.length));
    });

    this.container.appendChild(notification);

    // Remove after animation completes
    const duration = (messages.length * 0.15 + 2) * 1000; // Base duration + stagger time
    setTimeout(() => notification.remove(), duration);
  }

  generateGlowElements() {
    return `
      <div class="glow-line"></div>
      <div class="glow-pulse"></div>
    `;
  }

  // Utility method for other systems to show notifications
  show(content, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        ${content}
        ${this.generateGlowElements()}
      </div>
    `;

    this.container.appendChild(notification);
    setTimeout(() => notification.remove(), duration);
  }
}