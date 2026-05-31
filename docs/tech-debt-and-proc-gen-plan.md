# Tech Debt Cleanup & Curated Procedural Generation Plan

## 1. Vestigial Remnants & Tech Debt Removal
Our shift from a complex multiplayer simulation to a single-player cozy mail delivery game left behind several outdated systems.

### What We Are Removing/Refactoring
* **`CreatureSpecies` & `bodyGenerators` Complexity**: We no longer need varied procedural generation of different creature bases. We are centralizing to a single `CreatureBody` class representing our reliable Snail caravan. The multi-species generation logic is obsolete and has been removed.
* **Hardcoded `BiomeEventDefinitions`**: The static file of hardcoded events has been deleted. Searching for it caused errors. We are replacing this with a dynamic, curated procedural event generator located directly within `BiomeEvents.js`.
* **Multiplayer/Turn-Based State**: We've scrubbed references to `player.species` and player-specific turns from `GameSetupSystem` and `GameState`.

## 2. New Design Opportunities: "Curated Procedural Generation"

### Dynamic Travel Events
Instead of static text, travel events will now dynamically generate based on:
- **Biome context**: Adjectives and themes match the current location (e.g., "Glitchy Scavenger" in Cyberpunk Slums vs "Frozen Ambush" in the Necropolis).
- **Current cargo**: Events that specifically target the mail you're carrying (e.g., someone trying to steal a valuable package, or fragile packages getting jostled).
- **Reputation**: High reputation might spawn friendly merchant encounters, while low reputation might spawn bandit ambushes.

### Settlement Procedural Elements
To make the fixed world map feel alive, settlements will have shifting properties:
- **Market Fluctuations**: Prices for wood, steel, and food change based on recent events.
- **Dynamic Post Board**: The mail board shouldn't be static. Jobs should proc-gen based on settlement needs (e.g., a settlement in a cold biome frequently requests fuel deliveries).

## 3. Fun & Interesting Additions

### The "Cargo Hold" Mechanics
- **Physical Mail Items**: Packages should physically occupy space in the cutaway interior view. You can see them stacked up.
- **Organization Mini-game**: Arranging packages efficiently could provide buffs or reduce the chance of damage during hazards.

### Upgrades with Purpose
- **Insulation Layers**: Upgrading the shell visibly adds padding to the interior cutaway and reduces food/fuel consumption in cold biomes.
- **Suspension System**: Visibly smooths the walking animation, preventing fragile packages from taking damage during hazard events.

### Weather System Overlay
- A procedural weather system independent of biomes (e.g., "Acid Rain" moving across the map). This adds a strategic layer to route planning on the World Map.