export class GameSettings {
  constructor() {
    this.settings = {
      lighting: {
        label: "Lighting Settings",
        settings: {
          maxLightIntensity: {
            label: "Maximum Light Intensity",
            value: 255,
            type: "number",
            min: 0,
            max: 255,
            step: 1
          },
          lightFalloff: {
            label: "Light Falloff Rate",
            value: 0.95,
            type: "number",
            min: 0.1,
            max: 0.95,
            step: 0.05
          },
          baseWallR: {
            label: "Dark Wall Red",
            value: 10,
            type: "number",
            min: 0,
            max: 255,
            step: 1
          },
          baseWallG: {
            label: "Dark Wall Green",
            value: 5,
            type: "number",
            min: 0,
            max: 255,
            step: 1
          },
          baseWallB: {
            label: "Dark Wall Blue",
            value: 4,
            type: "number",
            min: 0,
            max: 255,
            step: 1
          }
        }
      },
      gameplay: {
        label: "Gameplay Settings",
        settings: {
          gridWidth: {
            label: "Grid Width",
            value: 40,
            type: "number",
            min: 20,
            max: 100,
            step: 1
          },
          gridHeight: {
            label: "Grid Height",
            value: 30,
            type: "number",
            min: 15,
            max: 75,
            step: 1
          },
          cellSize: {
            label: "Cell Size (px)",
            value: 16,
            type: "number",
            min: 8,
            max: 32,
            step: 2
          }
        }
      },
      resources: {
        label: "Starting Resources",
        settings: {
          startingHealth: {
            label: "Starting Health",
            value: 100,
            type: "number",
            min: 1,
            max: 100,
            step: 1
          },
          startingFood: {
            label: "Starting Food",
            value: 100,
            type: "number",
            min: 1,
            max: 100,
            step: 1
          },
          startingCoins: {
            label: "Starting Coins",
            value: 10,
            type: "number",
            min: 0,
            max: 100,
            step: 1
          },
          startingWood: {
            label: "Starting Wood",
            value: 100,
            type: "number",
            min: 0,
            max: 100,
            step: 1
          },
          startingStone: {
            label: "Starting Stone",
            value: 10,
            type: "number",
            min: 0,
            max: 100,
            step: 1
          },
          startingSteel: {
            label: "Starting Steel",
            value: 10,
            type: "number",
            min: 0,
            max: 100,
            step: 1
          }
        }
      },
      inventory: {
        label: "Starting Inventory",
        settings: {
          startingWindows: {
            label: "Starting Windows",
            value: 40,
            type: "number",
            min: 0,
            max: 20,
            step: 1
          },
          startingLanterns: {
            label: "Starting Lanterns",
            value: 10,
            type: "number",
            min: 0,
            max: 10,
            step: 1
          }
        }
      }
    };
  }

  getSetting(category, name) {
    return this.settings[category].settings[name].value;
  }

  setSetting(category, name, value) {
    this.settings[category].settings[name].value = value;
  }

  getAllSettings() {
    return this.settings;
  }
}