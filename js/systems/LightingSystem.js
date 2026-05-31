export class LightingSystem {
  constructor(gameState) {
    this.state = gameState;
  }

  calculateLighting() {
    const lightSources = this.getLightSources();
    
    // Initialize data containers
    const lightingData = {
      illuminatedCells: new Set(),
      cellLighting: new Map(), // "x,y" -> {r, g, b, flicker}
      flickerData: new Map()   // Kept for structure compatibility
    };

    // Helper for safe accumulation with additive blending
    const addLight = (x, y, r, g, b, flicker) => {
      // Strictly ignore external cells
      if (this.state.isExternalCell(x, y)) return;

      const key = `${x},${y}`;
      let data = lightingData.cellLighting.get(key);
      if (!data) {
        data = { r: 0, g: 0, b: 0, flicker: 0 };
        lightingData.cellLighting.set(key, data);
      }

      // Additive blending with saturation cap
      data.r = Math.min(255, data.r + r);
      data.g = Math.min(255, data.g + g);
      data.b = Math.min(255, data.b + b);
      
      // Use max for flicker to prevent epileptic overlapping frequencies
      data.flicker = Math.max(data.flicker, flicker);

      // Mark as illuminated if visible light exists
      if (data.r > 2 || data.g > 2 || data.b > 2) {
        lightingData.illuminatedCells.add(key);
      }
    };

    // Main lighting loop
    for (const source of lightSources) {
      this.computeLightFromSource(source, addLight);
    }

    // Update GridSystem with the new smooth lighting map
    if (this.state.gridSystem) {
      this.state.gridSystem.updateLightingData(lightingData);
    }
  }

  computeLightFromSource(source, addLight) {
    const intensity = source.level; 
    if (intensity <= 0) return;

    // Calculate effective radius based on intensity
    // Using an inverse quadratic scaling for natural light feel
    const radius = Math.ceil(Math.sqrt(intensity) * 1.5) + 2;
    const bounds = this.getBounds(source.x, source.y, radius);

    // Pre-calculate squared radius for distance checks
    const radiusSq = radius * radius;

    for (let y = bounds.minY; y <= bounds.maxY; y++) {
      for (let x = bounds.minX; x <= bounds.maxX; x++) {
        const dx = x - source.x;
        const dy = y - source.y;
        const distSq = dx*dx + dy*dy;

        // Early out for distance
        if (distSq > radiusSq) continue;

        // Line of Sight check
        // We perform this check to cast shadows, but we allow light to hit the "wall" itself
        if (this.hasLineOfSight(source.x, source.y, x, y)) {
          const dist = Math.sqrt(distSq);
          
          // Smooth quadratic falloff: (1 - d/r)^2
          // This creates a natural soft fade to zero at the radius edge
          let falloff = Math.max(0, 1 - (dist / radius));
          falloff = falloff * falloff; 

          // Apply color scaling
          // Base multiplier ensures intensity feels substantial at the source
          const multiplier = (intensity / 100) * 300; 
          
          const r = source.color.r * falloff * multiplier;
          const g = source.color.g * falloff * multiplier;
          const b = source.color.b * falloff * multiplier;
          
          // Flicker diminishes with distance to stabilize the scene edges
          const flickerFalloff = Math.max(0, 1 - (dist / (radius * 0.8)));
          const flicker = source.flicker * flickerFalloff;

          if (r > 1 || g > 1 || b > 1) {
            addLight(x, y, r, g, b, flicker);
          }
        }
      }
    }
  }

  hasLineOfSight(x0, y0, x1, y1) {
    // Bresenham's line algorithm adjusted for visibility
    // Returns TRUE if the path is clear to the target
    // Allows the target cell (x1,y1) to be solid (so walls get lit)
    
    let x = Math.floor(x0);
    let y = Math.floor(y0);
    const targetX = Math.floor(x1);
    const targetY = Math.floor(y1);

    const dx = Math.abs(targetX - x);
    const dy = Math.abs(targetY - y);
    const sx = x < targetX ? 1 : -1;
    const sy = y < targetY ? 1 : -1;
    let err = dx - dy;

    // Safety limit
    let steps = 0;
    const maxSteps = Math.max(this.state.gridWidth, this.state.gridHeight) * 2;

    while (steps++ < maxSteps) {
      // If we reached the target, we have LOS
      if (x === targetX && y === targetY) return true;

      // If we hit a solid block that ISN'T the start or end, blocked
      if ((x !== Math.floor(x0) || y !== Math.floor(y0)) && this.isSolid(x, y)) {
        return false;
      }

      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
    return false;
  }

  isSolid(x, y) {
    // Check bounds
    if (x < 0 || x >= this.state.gridWidth || y < 0 || y >= this.state.gridHeight) return true;
    
    // External cells act as voids/walls for light blocking
    if (this.state.isExternalCell(x, y)) return true;

    // Check creature body
    if (this.state.isCreatureBody(x, y)) return true;

    // Check grid content (walls/materials)
    const cell = this.state.grid[y][x];
    if (cell && this.state.buildSystem.materials[cell.type]) return true;

    return false;
  }

  getBounds(cx, cy, r) {
    return {
      minX: Math.max(0, Math.floor(cx - r)),
      maxX: Math.min(this.state.gridWidth - 1, Math.ceil(cx + r)),
      minY: Math.max(0, Math.floor(cy - r)),
      maxY: Math.min(this.state.gridHeight - 1, Math.ceil(cy + r))
    };
  }

  getLightSources() {
    const lightSources = [];
    const gridWidth = this.state.gridWidth;
    const gridHeight = this.state.gridHeight;

    // Get current biome color from state for ambient/window tints
    const currentBiomeState = this.state.getCurrentBiomeState();
    const currentBiomeId = currentBiomeState?.currentBiome || 'frozenNecropolis';
    const biomeColor = this.getBiomeColor(currentBiomeId);

    // Collect light sources from grid
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const cell = this.state.grid[y][x];
        if (cell) {
          const module = this.state.buildSystem.modules[cell.type];
          if (module?.lightEmissionLevel > 0) {
            if (module.shape === 'window') {
              // Dynamic window emission from background system
              const emissionLevel = cell.lightEmissionLevel || module.lightEmissionLevel;
              lightSources.push({
                x, y,
                level: emissionLevel,
                color: biomeColor,
                flicker: module.flicker || 0
              });
            } else if (module.shape === 'lantern') {
              lightSources.push({
                x, y,
                level: module.lightEmissionLevel,
                color: module.lightColor || { r: 255, g: 215, b: 0 },
                flicker: module.flicker || 0.5
              });
            }
          }
        }
      }
    }

    return lightSources;
  }

  getBiomeColor(biomeId) {
    const biomeColors = {
      cyberpunkSlums: { r: 255, g: 0, b: 255 },     // Neon pink
      wetlandInferno: { r: 255, g: 68, b: 0 },      // Orange
      radioactiveAshlands: { r: 68, g: 255, b: 0 }, // Toxic green
      moltenIndustrial: { r: 255, g: 255, b: 0 },   // Yellow
      frozenNecropolis: { r: 127, g: 211, b: 255 }, // Ice blue
      syntheticCoral: { r: 255, g: 0, b: 102 },     // Hot pink
      seedVault: { r: 170, g: 0, b: 255 }           // Purple
    };

    return biomeColors[biomeId] || biomeColors.frozenNecropolis;
  }

  // Compatibility helper
  getCellLighting(x, y) {
    return this.state.gridSystem?.getLightingForCell(x, y);
  }
}