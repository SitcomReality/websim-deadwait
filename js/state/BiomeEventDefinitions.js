// Centralized biome event definitions

export const biomeEventDefinitions = {
  militaryCheckpoint: {
    title: "Military Checkpoint",
    description:
      "An army has set up a roadblock. Their weapons glow with an unsettling energy signature.",
    choices: [
      {
        text: "Pay Bribe",
        effects: {
          type: "negative",
          coins: -5,
          description: "-5 Coins"
        }
      },
      {
        text: "Barge Through",
        effects: {
          type: "negative",
          creatureHealth: -2,
          description: "-2 Creature Health"
        }
      }
    ],
    validBiomes: ["cyberpunkSlums", "frozenNecropolis", "moltenIndustrial"],
    cooldown: 5
  },
  abandonedCaravan: {
    title: "Abandoned Caravan",
    description:
      "You've found the corpse of a giant, the base on its back mostly looted but some goodies remain.",
    choices: [
      {
        text: "Loot the Creature Food",
        effects: {
          type: "positive",
          creatureFood: 15,
          description: "+15 Creature Food"
        }
      },
      {
        text: "Loot the Building Materials",
        effects: {
          type: "positive",
          wood: 10,
          steel: 4,
          description: "+10 Wood, +4 Steel"
        }
      },
      {
        text: "Loot the Coins",
        effects: {
          type: "positive",
          coins: 5,
          description: "+5 Coins"
        }
      }
    ],
    validBiomes: ["radioactiveAshlands", "wetlandInferno", "syntheticCoral"],
    cooldown: 3
  },
  hostileRobot: {
    title: "Hostile Robot",
    description:
      "You encounter a robot programmed to exterminate all life or collect wood.",
    choices: [
      {
        text: "Give it some wood",
        effects: {
          type: "negative",
          wood: -10,
          description: "-10 Wood"
        }
      },
      {
        text: "Fight the robot",
        effects: {
          type: "negative",
          creatureHealth: -2,
          description: "-2 Creature Health"
        }
      }
    ],
    validBiomes: ["syntheticCoral", "frozenNecropolis", "cyberpunkSlums"],
    cooldown: 4
  },
  cyberneticsBlackMarket: {
    title: "Cybernetics Black Market",
    description:
      "A flickering hologram advertises neural implants 'for the discerning survivor'. The vendor's eyes glitch unnaturally.",
    choices: [
      {
        text: "Trade Steel for Augmented Recruit",
        effects: {
          type: "positive",
          steel: -8,
          npcs: 1,
          description: "-8 Steel, +1 Augmented NPC"
        }
      },
      {
        text: "Buy Stimulants (Coins → Creature Food)",
        effects: {
          type: "neutral",
          coins: -3,
          creatureFood: 5,
          description: "-3 Coins, +5 Creature Food"
        }
      }
    ],
    validBiomes: ["cyberpunkSlums", "moltenIndustrial"],
    cooldown: 4
  },
  mutantRefugees: {
    title: "Mutant Refugees",
    description:
      "A family with glowing skin and extra limbs huddles under a tarp. Their cart holds strange supplies.",
    choices: [
      {
        text: "Offer Shelter (Gain NPCs)",
        effects: {
          type: "positive",
          npcFood: -5,
          npcs: 2,
          description: "-5 NPC Food, +2 Mutant NPCs"
        }
      },
      {
        text: "Take Their Supplies",
        effects: {
          type: "negative",
          creatureHealth: -1,
          coins: 3,
          steel: 2,
          description: "-1 Health, +3 Coins, +2 Steel"
        }
      }
    ],
    validBiomes: ["radioactiveAshlands", "wetlandInferno"],
    cooldown: 3
  },
  cryoVaultSurvivor: {
    title: "Cryo Vault Survivor",
    description:
      "A thawing stasis pod reveals someone in pre-collapse corporate attire. Their intact gear could be priceless.",
    choices: [
      {
        text: "Recruit Executive (Unique NPC)",
        effects: {
          type: "positive",
          npcs: 1,
          description: "+1 Executive NPC (Provides daily coins)"
        }
      },
      {
        text: "Salvage Cryo Tech",
        effects: {
          type: "positive",
          steel: 6,
          creatureFood: 8,
          description: "+6 Steel, +8 Creature Food"
        }
      }
    ],
    validBiomes: ["frozenNecropolis"],
    cooldown: 6
  },
  seedVaultGreenhouse: {
    title: "Vault Greenhouse",
    description:
      "An intact biosphere hums with artificial light. The air smells like soil and ozone.",
    choices: [
      {
        text: "Harvest Rare Crops",
        effects: {
          type: "positive",
          npcFood: 15,
          creatureFood: 10,
          description: "+15 NPC Food, +10 Creature Food"
        }
      },
      {
        text: "Destroy for Materials (Major Resources)",
        effects: {
          type: "negative",
          wood: 20,
          steel: 10,
          creatureHealth: -3,
          description: "+20 Wood, +10 Steel, -3 Health"
        }
      }
    ],
    validBiomes: ["seedVault"],
    cooldown: 8
  },
  moltenAssemblyLine: {
    title: "Molten Assembly Line",
    description:
      "An automated factory half-submerged in lava still produces warped machinery.",
    choices: [
      {
        text: "Salvage Steel (Dangerous)",
        effects: {
          type: "neutral",
          steel: 12,
          creatureHealth: -2,
          description: "+12 Steel, -2 Health"
        }
      },
      {
        text: "Reprogram for Food Production",
        effects: {
          type: "positive",
          creatureFood: 15,
          wood: -5,
          description: "+15 Creature Food, -5 Wood"
        }
      }
    ],
    validBiomes: ["moltenIndustrial"],
    cooldown: 5
  },
  coralSymbiote: {
    title: "Coral Symbiote",
    description:
      "A living growth pulses on the synthetic reef. It whispers chemical promises of power.",
    choices: [
      {
        text: "Bond to Creature (Permanent Buff)",
        effects: {
          type: "positive",
          creatureHealth: 3,
          creatureFood: 10,
          description: "+3 Max Health, +10 Food"
        }
      },
      {
        text: "Harvest for Resources",
        effects: {
          type: "neutral",
          steel: 8,
          creatureFood: 5,
          npcFood: 5,
          description: "+8 Steel, +5 Creature/NPC Food"
        }
      }
    ],
    validBiomes: ["syntheticCoral"],
    cooldown: 7
  },
  radiationDealers: {
    title: "Radiation Dealers",
    description:
      "A convoy sells glowing 'health boosters' from lead-lined tanks. Geiger counters click rhythmically.",
    choices: [
      {
        text: "Buy 'Vitamins' (Risky Buff)",
        effects: {
          type: "neutral",
          coins: -4,
          creatureHealth: 2,
          creatureFood: -3,
          description: "-4 Coins, +2 Health, -3 Food"
        }
      },
      {
        text: "Steal Coolant Materials",
        effects: {
          type: "negative",
          steel: 4,
          creatureHealth: -1,
          description: "+4 Steel, -1 Health"
        }
      }
    ],
    validBiomes: ["radioactiveAshlands"],
    cooldown: 4
  },
  vaultSurvivorAuction: {
    title: "Vault Survivor Auction",
    description:
      "Prisoners hang in stasis fields as a drone announces bids. 'Fresh genetic stock! No mutations!'",
    choices: [
      {
        text: "Spend Coins for Skilled NPC",
        effects: {
          type: "positive",
          coins: -8,
          npcs: 1,
          description: "-8 Coins, +1 Engineer NPC"
        }
      },
      {
        text: "Free Prisoners (Costly Heroism)",
        effects: {
          type: "neutral",
          steel: -6,
          creatureHealth: -2,
          npcs: 3,
          description: "-6 Steel, -2 Health, +3 NPCs"
        }
      }
    ],
    validBiomes: ["seedVault"],
    cooldown: 10
  },
  scavengerGuild: {
    title: "Scavenger Guild Outpost",
    description:
      "A ragged banner marks a trading post run by bone-clad salvagers. Their wares clink with both treasures and horrors.",
    choices: [
      {
        text: "Trade Creature Food for Intel",
        effects: {
          type: "neutral",
          creatureFood: -5,
          coins: 8,
          description: "-5 Creature Food, +8 Coins"
        }
      },
      {
        text: "Fight for First Pick",
        effects: {
          type: "negative",
          creatureHealth: -2,
          steel: 6,
          wood: 10,
          description: "-2 Health, +6 Steel, +10 Wood"
        }
      }
    ],
    validBiomes: [
      "cyberpunkSlums",
      "radioactiveAshlands",
      "moltenIndustrial"
    ],
    cooldown: 4
  },
  droneCourier: {
    title: "Stranded Delivery Drone",
    description:
      "A battered autonomous unit circles a crashed package. Its weapons systems spark dangerously.",
    choices: [
      {
        text: "Pay Delivery Fee",
        effects: {
          type: "neutral",
          coins: -4,
          npcFood: 10,
          description: "-4 Coins, +10 NPC Food"
        }
      },
      {
        text: "Disable Security Systems",
        effects: {
          type: "negative",
          creatureHealth: -1,
          steel: 5,
          windows: 2,
          description: "-1 Health, +5 Steel, +2 Windows"
        }
      }
    ],
    validBiomes: ["cyberpunkSlums", "syntheticCoral"],
    cooldown: 3
  },
  nomadicEngineers: {
    title: "Nomadic Engineers",
    description:
      "A caravan of ex-corporate technicians offers repairs from their mobile forge. The smell of molten metal hangs heavy.",
    choices: [
      {
        text: "Trade Resources for Repairs",
        effects: {
          type: "positive",
          wood: -15,
          steel: -5,
          creatureHealth: 3,
          description: "-15 Wood, -5 Steel, +3 Health"
        }
      },
      {
        text: "Recruit Engineer (Steel Cost)",
        effects: {
          type: "positive",
          steel: -10,
          npcs: 1,
          description: "-10 Steel, +1 Engineer NPC"
        }
      }
    ],
    validBiomes: ["moltenIndustrial", "frozenNecropolis"],
    cooldown: 5
  },
  mushroomForagers: {
    title: "Glowing Mushroom Foragers",
    description:
      "A group harvests bioluminescent fungi from toxic soil. Their leader extends a many-jointed hand in greeting.",
    choices: [
      {
        text: "Trade Coins for Strange Food",
        effects: {
          type: "neutral",
          coins: -3,
          creatureFood: 8,
          npcFood: 8,
          description: "-3 Coins, +8 Food (Both Types)"
        }
      },
      {
        text: "Steal Harvest (Risk Contamination)",
        effects: {
          type: "negative",
          creatureHealth: -2,
          npcFood: 12,
          description: "-2 Health, +12 NPC Food"
        }
      }
    ],
    validBiomes: ["wetlandInferno", "radioactiveAshlands"],
    cooldown: 4
  },
  coralResonance: {
    title: "Coral Resonance",
    description:
      "The synthetic reef emits a haunting melody. Your creature shudders - the vibrations could be harnessed or destructive.",
    choices: [
      {
        text: "Tune Weapons (Steel → Damage Buff)",
        effects: {
          type: "positive",
          steel: -6,
          creatureHealth: 1,
          description: "-6 Steel, +1 Permanent Health"
        }
      },
      {
        text: "Mine Resonant Crystals",
        effects: {
          type: "neutral",
          creatureFood: -3,
          coins: 7,
          description: "-3 Creature Food, +7 Coins"
        }
      }
    ],
    validBiomes: ["syntheticCoral", "seedVault"],
    cooldown: 6
  },
  gamblingDen: {
    title: "Pop-Up Gambling Den",
    description:
      "Dice made from knucklebones clatter across an armor-plated table. The dealer grins with too many teeth.",
    choices: [
      {
        text: "Bet Coins (50/50 Chance)",
        effects: {
          type: "neutral",
          coins: "random(-8|+8)",
          description: "Gamble 8 Coins"
        }
      },
      {
        text: "Bet Building Materials (High Risk)",
        effects: {
          type: "neutral",
          wood: "random(-20|+20)",
          steel: "random(-10|+10)",
          description: "Wild Material Swing"
        }
      }
    ],
    validBiomes: ["cyberpunkSlums", "moltenIndustrial"],
    cooldown: 3
  },
  acidStorm: {
    title: "Acid Storm Front",
    description:
      "Green-black clouds roll in. Your creature needs protection, but some want to harvest the corrosive rain.",
    choices: [
      {
        text: "Take Shelter (Lose Time)",
        effects: {
          type: "negative",
          creatureFood: -4,
          description: "-4 Creature Food"
        }
      },
      {
        text: "Collect Acid Samples",
        effects: {
          type: "neutral",
          creatureHealth: -1,
          steel: 8,
          coins: 5,
          description: "-1 Health, +8 Steel, +5 Coins"
        }
      }
    ],
    validBiomes: [
      "wetlandInferno",
      "radioactiveAshlands",
      "moltenIndustrial"
    ],
    cooldown: 5
  },
  vaultPilgrimage: {
    title: "Vault Pilgrimage",
    description:
      "Emaciated travelers beg to touch your creature's hide. 'The biosphere saints will protect us!'",
    choices: [
      {
        text: "Accept Offerings (Gain Blessings)",
        effects: {
          type: "positive",
          npcFood: -10,
          creatureHealth: 2,
          description: "-10 NPC Food, +2 Health"
        }
      },
      {
        text: "Take Supplies by Force",
        effects: {
          type: "negative",
          creatureHealth: -1,
          npcs: 3,
          description: "-1 Health, +3 NPCs"
        }
      }
    ],
    validBiomes: ["seedVault", "frozenNecropolis"],
    cooldown: 7
  }
};