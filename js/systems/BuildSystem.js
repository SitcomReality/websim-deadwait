export class BuildSystem {
  constructor(gameState) {
    this.state = gameState;
    
    this.materials = {
      wood: {
        name: 'Wood',
        color: '#8B4513',
        texture: 'repeating-linear-gradient(45deg, #8B4513 0px, #A0522D 2px, #8B4513 4px)',
        category: 'materials'
      },
      stone: {
        name: 'Stone',
        color: '#4CAF50',
        texture: 'radial-gradient(circle at 30% 30%, #7a7a7a 0%, #696969 25%, #5a5a5a 50%)',
        category: 'materials'
      },
      steel: {
        name: 'Steel',
        color: '#9C27B0', 
        texture: 'linear-gradient(45deg, #B87333 0%, #da8a67 50%, #B87333 100%)',
        category: 'materials'
      }
    };

    this.objects = {
      window: {
        name: 'Window',
        lightEmissionLevel: 50,
        color: 'rgba(173, 216, 230, 0.1)',
        shape: 'window',
        category: 'objects',
        flicker: 0,
      },
      lantern: {
        name: 'Lantern',
        lightEmissionLevel: 100,
        color: '#FFD700',
        shape: 'lantern',
        category: 'objects',
        flicker: 0.5,
        lightColor: { r: 255, g: 215, b: 0 } // Warm yellow light
      }
    };

    // Create a unified modules object that combines both materials and objects
    this.modules = {};
    Object.entries(this.materials).forEach(([key, value]) => {
      this.modules[key] = { ...value, name: value.name.toLowerCase() };
    });
    Object.entries(this.objects).forEach(([key, value]) => {
      this.modules[key] = { ...value, name: value.name.toLowerCase() };
    });
  }

  selectModule(moduleType) {
    this.state.selectedModule = moduleType;
  }

  rotateSelectedModule() {
    this.state.moduleRotation = (this.state.moduleRotation + 90) % 360;
  }

  getModules() {
    return this.modules;
  }

  getMaterials() {
    return this.materials;
  }

  getObjects() {
    return this.objects;
  }
}