export class Biomes {
  constructor() {
    this.biomes = {
      cyberpunkSlums: {
        name: "Cyberpunk Slums",
        id: "cyberpunkSlums",
        description: "Neon pink and cyan lights pierce through smog",
        maxSize: 7,
        dangerLevel: 4,
        palette: {
          highlight2: "#FF00FF",
          tertiary: "#00F0FF"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M8 16l4-8 4 8m-4-5v5m-4-9h8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'wetlandInferno', weight: 40 },
            { biome: 'syntheticCoral', weight: 30 },
            { biome: 'seedVault', weight: 5 }
          ],
          right: [
            { biome: 'moltenIndustrial', weight: 50 },
            { biome: 'frozenNecropolis', weight: 20 },
            { biome: 'seedVault', weight: 2 }
          ]
        }
      },
      wetlandInferno: {
        name: "Wetland Inferno",
        id: "wetlandInferno",
        description: "Bright orange fire reflects off stagnant waters",
        maxSize: 8,
        dangerLevel: 5,
        palette: {
          highlight2: "#FF4400",
          tertiary: "#4477FF"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 6v12m-4-8l8 4-8 4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'radioactiveAshlands', weight: 60 },
            { biome: 'seedVault', weight: 10 }
          ],
          right: [
            { biome: 'cyberpunkSlums', weight: 40 },
            { biome: 'syntheticCoral', weight: 30 }
          ]
        }
      },
      radioactiveAshlands: {
        name: "Radioactive Ashlands",
        id: "radioactiveAshlands",
        description: "Glowing green waste seeps through purple ash",
        maxSize: 6,
        dangerLevel: 6,
        palette: {
          highlight2: "#44FF00",
          tertiary: "#9900FF"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 6v12m2-10l-4 8m8-8l-4 8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'moltenIndustrial', weight: 50 },
            { biome: 'seedVault', weight: 15 }
          ],
          right: [
            { biome: 'frozenNecropolis', weight: 40 },
            { biome: 'cyberpunkSlums', weight: 25 }
          ]
        }
      },
      moltenIndustrial: {
        name: "Molten Industrial Wasteland",
        id: "moltenIndustrial",
        description: "Sulfurous fumes rise from crimson foundries",
        maxSize: 5,
        dangerLevel: 7,
        palette: {
          highlight2: "#FFFF00",
          tertiary: "#FF0000"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 6v12m4-6H8m8 0a4 4 0 11-8 0" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'frozenNecropolis', weight: 40 },
            { biome: 'seedVault', weight: 20 }
          ],
          right: [
            { biome: 'radioactiveAshlands', weight: 60 },
            { biome: 'syntheticCoral', weight: 15 }
          ]
        }
      },
      frozenNecropolis: {
        name: "Frozen Corporate Necropolis",
        id: "frozenNecropolis",
        description: "Icy billboards flicker over silver towers",
        maxSize: 9,
        dangerLevel: 3,
        palette: {
          highlight2: "#7FD3FF",
          tertiary: "#FFB86C"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 6v12m-4-4l8-8m0 8l-8-8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'cyberpunkSlums', weight: 55 },
            { biome: 'seedVault', weight: 5 }
          ],
          right: [
            { biome: 'wetlandInferno', weight: 40 },
            { biome: 'moltenIndustrial', weight: 20 },
            { biome: 'radioactiveAshlands', weight: 10 }
          ]
        }
      },
      syntheticCoral: {
        name: "Synthetic Coral Deadzone",
        id: "syntheticCoral",
        description: "Bioluminescent coral spreads across the ruins",
        maxSize: 8,
        dangerLevel: 4,
        palette: {
          highlight2: "#FF0066",
          tertiary: "#00FFAA"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 8v8m-4-4h8m-8 0l4-4m-4 4l4 4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'cyberpunkSlums', weight: 40 },
            { biome: 'wetlandInferno', weight: 30 }
          ],
          right: [
            { biome: 'moltenIndustrial', weight: 50 },
            { biome: 'frozenNecropolis', weight: 20 }
          ]
        }
      },
      seedVault: {
        name: "Seed Vault Biosphere",
        id: "seedVault",
        description: "Ancient preservation chambers glow with life",
        maxSize: 6,
        dangerLevel: 2,
        palette: {
          highlight2: "#AA00FF",
          tertiary: "#00FFCC"
        },
        icon: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 12l4 4 4-4m-4 0l-4 4-4-4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        adjacentBiomeChances: {
          left: [
            { biome: 'cyberpunkSlums', weight: 30 },
            { biome: 'wetlandInferno', weight: 20 }
          ],
          right: [
            { biome: 'moltenIndustrial', weight: 40 },
            { biome: 'frozenNecropolis', weight: 10 }
          ]
        }
      }
    };
  }

  applyBiomeStyle(biomeId) {
    const biome = this.biomes[biomeId];
    if (!biome) return;

    document.documentElement.style.setProperty('--color-highlight2', biome.palette.highlight2);
    document.documentElement.style.setProperty('--color-accent', biome.palette.tertiary);

    const caravanView = document.getElementById('caravan-view');
    if (caravanView) {
      caravanView.style.background = `
        linear-gradient(
          180deg,
          var(--color-bg) 0%,
          ${biome.palette.highlight2} 50%,
          ${biome.palette.tertiary} 100%
        )
      `;
    }
  }

  getBiome(id) {
    return this.biomes[id];
  }

  getAllBiomes() {
    return Object.values(this.biomes);
  }
}