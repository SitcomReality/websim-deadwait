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
    const shellCenterX = width * 0.5;
    const shellCenterY = height * 0.5;
    const shellRadius = Math.min(width, height) * 0.4;
    
    this.ctx.save();
    this.ctx.translate(shellCenterX, shellCenterY);
    
    // Main shell shadow
    this.ctx.shadowBlur = 40;
    this.ctx.shadowColor = 'black';

    // Snail Shell Path
    const drawShellPath = (radiusMult) => {
      this.ctx.beginPath();
      let angle = 0;
      let radius = shellRadius * 0.3 * radiusMult;
      this.ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      for (let i = 0; i < 720; i += 5) {
        angle = (i * Math.PI) / 180;
        radius = (shellRadius * 0.3 + (i / 720) * shellRadius * 0.7) * radiusMult;
        this.ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      this.ctx.closePath();
    };

    // Draw Outer Shell
    this.ctx.fillStyle = 'rgba(15, 15, 20, 0.95)';
    drawShellPath(1);
    this.ctx.fill();
    this.ctx.strokeStyle = '#2a2a35';
    this.ctx.lineWidth = 4;
    this.ctx.stroke();

    // Draw Cutaway / Warm Interior Glow
    this.ctx.save();
    drawShellPath(0.85); // Slightly smaller interior
    this.ctx.clip();
    
    // Warm radial glow for "Home"
    const interiorGlow = this.ctx.createRadialGradient(0, 0, 0, 0, 0, shellRadius);
    interiorGlow.addColorStop(0, 'rgba(255, 140, 0, 0.2)'); // Amber core
    interiorGlow.addColorStop(0.7, 'rgba(40, 20, 10, 0.8)'); // Deep warm brown
    interiorGlow.addColorStop(1, 'rgba(10, 10, 15, 1)'); // Dark edges
    this.ctx.fillStyle = interiorGlow;
    this.ctx.fillRect(-shellRadius, -shellRadius, shellRadius * 2, shellRadius * 2);

    // Dust Motes (Cozy effect)
    this.ctx.fillStyle = 'rgba(255, 220, 150, 0.1)';
    for (let i = 0; i < 10; i++) {
        const mx = Math.sin(this.animationFrame * 0.01 + i) * shellRadius * 0.6;
        const my = Math.cos(this.animationFrame * 0.008 + i * 2) * shellRadius * 0.6;
        this.ctx.beginPath();
        this.ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
        this.ctx.fill();
    }
    this.ctx.restore();
    
    this.ctx.restore();
  }

  drawSnailBody(width, height, traveling) {
    const bodyY = height * 0.85;
    const bodyLength = width * 0.8;
    const bodyBob = traveling ? Math.sin(this.animationFrame * 0.1) * 2 : 0;
    
    // Body shape (Footer/Slug part)
    this.ctx.fillStyle = 'rgba(20, 20, 25, 0.98)';
    this.ctx.beginPath();
    this.ctx.ellipse(width * 0.4, bodyY + bodyBob, bodyLength * 0.5, height * 0.08, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Head (Longer neck)
    this.ctx.beginPath();
    this.ctx.ellipse(width * 0.15, bodyY - height * 0.1 + bodyBob, width * 0.08, height * 0.12, 0.2, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Eyestalks
    const eyeStalkBob = traveling ? Math.sin(this.animationFrame * 0.05) * 5 : 0;
    
    this.ctx.strokeStyle = 'rgba(20, 20, 25, 0.98)';
    this.ctx.lineWidth = 10;
    this.ctx.lineCap = 'round';
    
    // Left eyestalk
    this.ctx.beginPath();
    this.ctx.moveTo(width * 0.12, bodyY - height * 0.18 + bodyBob);
    this.ctx.lineTo(width * 0.08, bodyY - height * 0.32 + eyeStalkBob + bodyBob);
    this.ctx.stroke();
    
    // Right eyestalk
    this.ctx.beginPath();
    this.ctx.moveTo(width * 0.18, bodyY - height * 0.18 + bodyBob);
    this.ctx.lineTo(width * 0.22, bodyY - height * 0.32 - eyeStalkBob + bodyBob);
    this.ctx.stroke();
    
    // Eyes
    this.ctx.fillStyle = '#00F0FF';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#00F0FF';
    this.ctx.beginPath();
    this.ctx.arc(width * 0.08, bodyY - height * 0.32 + eyeStalkBob + bodyBob, 4, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.beginPath();
    this.ctx.arc(width * 0.22, bodyY - height * 0.32 - eyeStalkBob + bodyBob, 4, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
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