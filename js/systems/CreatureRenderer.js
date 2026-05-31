export class CreatureRenderer {
  constructor(gameState) {
    this.state = gameState;
    this.canvas = null;
    this.ctx = null;
    this.animationFrame = 0;
    this.legPhase = 0;
  }

  initialize() {
    // Create canvas for creature exterior
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'creature-exterior';
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '1';
    
    this.ctx = this.canvas.getContext('2d');
    
    const caravanView = document.getElementById('caravan-view');
    caravanView.appendChild(this.canvas);
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  render(traveling = false) {
    if (!this.ctx) return;
    
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    this.ctx.clearRect(0, 0, width, height);
    
    // Draw creature silhouette
    this.drawSnailShell(width, height, traveling);
    this.drawSnailBody(width, height, traveling);
  }

  drawSnailShell(width, height, traveling) {
    const shellCenterX = width * 0.6;
    const shellCenterY = height * 0.4;
    const shellRadius = Math.min(width, height) * 0.25;
    
    // Shell spiral
    this.ctx.save();
    this.ctx.translate(shellCenterX, shellCenterY);
    
    // Main shell shape
    this.ctx.fillStyle = 'rgba(20, 20, 30, 0.9)';
    this.ctx.beginPath();
    
    let angle = 0;
    let radius = shellRadius * 0.3;
    this.ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    
    for (let i = 0; i < 720; i += 5) {
      angle = (i * Math.PI) / 180;
      radius = shellRadius * 0.3 + (i / 720) * shellRadius * 0.7;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      this.ctx.lineTo(x, y);
    }
    
    this.ctx.closePath();
    this.ctx.fill();
    
    // Shell highlight
    this.ctx.fillStyle = 'rgba(60, 60, 80, 0.3)';
    this.ctx.beginPath();
    this.ctx.arc(-shellRadius * 0.2, -shellRadius * 0.2, shellRadius * 0.4, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }

  drawSnailBody(width, height, traveling) {
    const bodyY = height * 0.7;
    const bodyLength = width * 0.5;
    
    // Body shape
    this.ctx.fillStyle = 'rgba(30, 30, 40, 0.85)';
    this.ctx.beginPath();
    this.ctx.ellipse(width * 0.5, bodyY, bodyLength * 0.6, height * 0.15, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Head
    this.ctx.beginPath();
    this.ctx.ellipse(width * 0.3, bodyY - height * 0.05, bodyLength * 0.15, height * 0.12, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Eyestalks
    const eyeStalkBob = traveling ? Math.sin(this.animationFrame * 0.05) * 3 : 0;
    
    this.ctx.strokeStyle = 'rgba(30, 30, 40, 0.85)';
    this.ctx.lineWidth = 8;
    this.ctx.lineCap = 'round';
    
    // Left eyestalk
    this.ctx.beginPath();
    this.ctx.moveTo(width * 0.28, bodyY - height * 0.1);
    this.ctx.lineTo(width * 0.26, bodyY - height * 0.2 + eyeStalkBob);
    this.ctx.stroke();
    
    // Right eyestalk
    this.ctx.beginPath();
    this.ctx.moveTo(width * 0.32, bodyY - height * 0.1);
    this.ctx.lineTo(width * 0.34, bodyY - height * 0.2 - eyeStalkBob);
    this.ctx.stroke();
    
    // Eyes
    this.ctx.fillStyle = 'rgba(50, 50, 60, 0.9)';
    this.ctx.beginPath();
    this.ctx.arc(width * 0.26, bodyY - height * 0.2 + eyeStalkBob, 5, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.beginPath();
    this.ctx.arc(width * 0.34, bodyY - height * 0.2 - eyeStalkBob, 5, 0, Math.PI * 2);
    this.ctx.fill();
  }

  animate() {
    this.animationFrame++;
    this.legPhase = (this.legPhase + 0.1) % (Math.PI * 2);
    
    const traveling = this.state.destination !== null;
    this.render(traveling);
    
    requestAnimationFrame(() => this.animate());
  }

  startAnimation() {
    this.animate();
  }
}