export class WorldMap {
  constructor() {
    this.settlements = {
      'haven': { id: 'haven', name: 'Haven', biome: 'seedVault', desc: 'A verdant sanctuary enclosed in glass.' },
      'rust-point': { id: 'rust-point', name: 'Rust Point', biome: 'moltenIndustrial', desc: 'A trading post built on cooling slag.' },
      'neon-edge': { id: 'neon-edge', name: 'Neon Edge', biome: 'cyberpunkSlums', desc: 'A chaotic jumble of holographic ads and misery.' },
      'ash-gate': { id: 'ash-gate', name: 'Ash Gate', biome: 'radioactiveAshlands', desc: 'A heavily fortified bunker town.' },
      'frozen-spire': { id: 'frozen-spire', name: 'Frozen Spire', biome: 'frozenNecropolis', desc: 'An elite corp-city trapped in eternal winter.' },
      'mire-station': { id: 'mire-station', name: 'Mire Station', biome: 'wetlandInferno', desc: 'A humid stilt-village above boiling waters.' },
      'coral-reef': { id: 'coral-reef', name: 'Synthetic Reef', biome: 'syntheticCoral', desc: 'A beautiful but deadly maze of razor-sharp growth.' }
    };

    // Connections between settlements
    this.routes = [
      { from: 'haven', to: 'rust-point', distance: 10 },
      { from: 'haven', to: 'neon-edge', distance: 12 },
      { from: 'rust-point', to: 'ash-gate', distance: 15 },
      { from: 'neon-edge', to: 'ash-gate', distance: 14 },
      { from: 'ash-gate', to: 'frozen-spire', distance: 18 },
      { from: 'ash-gate', to: 'mire-station', distance: 16 },
      { from: 'mire-station', to: 'coral-reef', distance: 8 },
      { from: 'frozen-spire', to: 'coral-reef', distance: 20 },
      { from: 'neon-edge', to: 'mire-station', distance: 22 }
    ];
  }
  
  getSettlement(id) {
    return this.settlements[id];
  }
  
  getConnectedSettlements(id) {
    return this.routes
      .filter(r => r.from === id || r.to === id)
      .map(r => {
        const targetId = r.from === id ? r.to : r.from;
        return {
          settlement: this.settlements[targetId],
          distance: r.distance
        };
      });
  }
}