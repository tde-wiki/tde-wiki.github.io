// Tower balance, 20 December 2026. Each stat follows the level order below.
// Null marks a stat with no listed value. A zero is an explicit value.
const towerList = [
  {
    "id": "striker",
    "category": "Starter",
    "tokens": 0,
    "name": "Striker",
    "image": "/assets/gallery/striker/default/1.png",
    "role": "Single target",
    "description": "Striker is a free Starter tower that fires at one enemy at a time. Its third level unlocks HD+ and doubles its damage per shot. The final two upgrades increase both damage and fire rate.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [1, 1, 2, 4, 10],
        "Cooldown": [0.25, 0.2, 0.2, 0.14, 0.12],
        "Range": [10, 11, 13, 15, 16],
        "DPS": [4, 5, 10, 28.6, 83.3],
        "Detection unlock": [null, null, "HD+", null, null]
      },
      "Upgrades": {
        "Price": [500, 200, 700, 2750, 9250],
        "Total spent": [500, 700, 1400, 4150, 13400],
        "Cost per DPS": [125, 140, 140, 145.3, 160.8],
        "HP": [50, 70, 100, 175, 350]
      }
    }
  },
  {
    "id": "survivalist",
    "category": "Starter",
    "tokens": 200,
    "name": "Survivalist",
    "image": "/assets/gallery/survivalist/default/1.png",
    "role": "Melee",
    "description": "Survivalist is a melee tower with a short reach. From level 4, every fourth hit is a critical strike. At level 5, critical strikes also slow the target by 20% for 2 seconds.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [8, 12, 20, 30, 60],
        "Cooldown": [1, 1, 0.9, 0.75, 0.65],
        "Range": [4, 4, 5, 6, 6.5],
        "DPS": [8, 12, 22.2, 56.7, 175],
        "Detection unlock": [null, null, "HD+", null, null]
      },
      "Upgrades": {
        "Price": [550, 450, 1200, 4200, 10100],
        "Total spent": [550, 1000, 2200, 6400, 16500],
        "Cost per DPS": [68.8, 83.3, 99, 112.9, 94.3],
        "HP": [125, 200, 350, 550, 1000]
      },
      "Critical hits": {
        "Critical damage": [null, null, null, 80, 275],
        "Hits per critical": [null, null, null, 4, 4],
        "Slow on critical": [null, null, null, null, "20%"],
        "Slow duration": [null, null, null, null, 2]
      }
    }
  },
  {
    "id": "anarchist",
    "category": "Starter",
    "tokens": 500,
    "name": "Anarchist",
    "image": "/assets/gallery/anarchist/default/1.png",
    "role": "Burn damage",
    "description": "Anarchist sets the ground on fire, burning enemies that pass through it. The burn can stack twice at level 3 and three times at level 5. From level 4, Anarchist also throws bombs.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Range": [8, 9, 9, 11, 11],
        "Cooldown": [5.5, 5, 4, 3.5, 3.5],
        "Aim time": [0.6, 0.6, 0.6, 0.6, 0.6],
        "Minimum DPS": [1.5, 2.9, 8.7, 17.1, 24.4],
        "Maximum DPS": [3.4, 6, 35, 80, 201]
      },
      "Upgrades": {
        "Price": [500, 300, 1440, 3344, 8899],
        "Total spent": [500, 800, 2240, 5584, 14483],
        "HP": [75, 125, 175, 275, 375],
        "Cost per min DPS": [338.9, 280, 258, 327, 594],
        "Cost per max DPS": [145.2, 140, 64, 69, 72]
      },
      "Fire and burn": {
        "Fire pool duration": [4, 4, 4, 5, 5],
        "Fire pool range": [3, 3, 3, 3.5, 4],
        "Burn damage per tick": [3, 4, 5, 7, 10],
        "Tick interval": [1, 1, 0.5, 0.5, 0.5],
        "Burn duration": [3, 4, 4, 5, 5],
        "Burn stacks": [1, 1, 2, 2, 3],
        "Total burn damage": [9, 16, 40, 70, 100]
      },
      "Bombs": {
        "Bomb count": [0, 0, 0, 2, 3],
        "Damage per bomb": [0, 0, 0, 25, 75],
        "Bomb DPS": [0, 0, 0, 12, 55]
      }
    }
  },
  {
    "id": "cryotech",
    "category": "Intermediate",
    "tokens": 1000,
    "name": "Cryotech",
    "image": "/assets/gallery/cryotech/default/1.png",
    "role": "Chill and freeze",
    "description": "Levels 1–3 have a cooldown after each shot. At levels 4–5, Cryotech aims before firing. Switching targets keeps the charge unless no detectable enemies remain in range.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [2, 4, 10, 40, 75],
        "Cooldown or aim": [2, 2, 2, 2, 1.5],
        "Range": [11, 13, 16, 18, 19],
        "DPS": [1, 2, 5, 20, 50],
        "Detection unlock": [null, null, null, null, "HD+"]
      },
      "Upgrades": {
        "Price": [300, 350, 1050, 2222, 5555],
        "Total spent": [300, 650, 1700, 3922, 9477],
        "Cost per DPS": [300, 325, 340, 196.1, 189.5],
        "HP": [40, 60, 120, 150, 200]
      },
      "Chill and freeze": {
        "Chill per hit": ["10%", "15%", "25%", "90%", "100%"],
        "Chill duration": [2.5, 3, 3.5, 5, 7],
        "Chill cap": ["20%", "30%", "50%", "100%", "100%"],
        "Boss chill cap": ["10%", "20%", "35%", "75%", "100%"],
        "Freeze duration": [0, 0, 0, 2, 2.5]
      }
    }
  },
  {
    "id": "assault-outpost",
    "category": "Elite",
    "tokens": 75000,
    "name": "Assault Outpost",
    "image": "/assets/ui/units.png",
    "role": "Unit spawning",
    "description": "Assault Outpost sends vehicles and infantry down the path. It starts with a single Humvee and adds Soldiers at level 2. Each deployment cycle includes the cooldown and the gaps between spawns.",
    "levels": ["1", "2", "3", "4", "5", "6"],
    "groups": {
      "Deployment": {
        "Cooldown": [18, 22, 30, 36, 42, 42],
        "Spawn gap": [2.8, 2.8, 2.8, 2.8, 2.8, 2.8],
        "Cycle duration": [18, 24.8, 35.6, 41.6, 47.6, 53.2],
        "Unit HP per cycle": [120, 200, 750, 1260, 4290, 11550],
        "Unit HP per second": [6.7, 8.1, 21.1, 30.3, 90.1, 217.1]
      },
      "Upgrades": {
        "Price": [2800, 1750, 3500, 7250, 17500, 42500],
        "Total spent": [2800, 4550, 8050, 15300, 32800, 75300],
        "HP": [1800, 2600, 3600, 4800, 7000, 12000]
      },
      "Units per cycle": {
        "Humvee": [1, 1, 1, null, null, null],
        "Elite Humvee": [null, null, 1, 2, 1, 3],
        "Tank": [null, null, null, null, 1, null],
        "Elite Tank": [null, null, null, null, null, 1],
        "Soldier": [null, 2, 2, 4, 6, null],
        "Elite Soldier": [null, null, null, null, null, 4]
      }
    },
    "units": {
      "names": ["Humvee", "Soldier", "Elite Humvee", "Tank", "Elite Tank", "Elite Soldier"],
      "stats": {
        "HP": [120, 40, 550, 3500, 9000, 225],
        "Shot damage": [null, 2, 5, 12, 36, 10],
        "Shot cooldown": [null, 0.25, 0.13, 0.2, 0.2, 0.09],
        "Shell damage": [null, null, null, 750, 1250, null],
        "Shell cooldown": [null, null, null, 6, 5, null],
        "Rocket damage": [null, null, null, null, 40, null],
        "Salvo cooldown": [null, null, null, null, 10, null],
        "Death damage": [0, null, 100, 1000, 2500, null]
      }
    }
  },
  {
    "id": "factory",
    "category": "Intermediate",
    "tokens": 3000,
    "name": "Factory",
    "image": "/assets/ui/cash.png",
    "role": "Income",
    "description": "Factory generates cash at the start of each wave. From level 4, nearby Factories owned by the same player grant a placement bonus. At level 6, the bonus reaches its cap of 25% with three nearby Factories.",
    "levels": ["1", "2", "3", "4", "5", "6"],
    "groups": {
      "Income and range": {
        "Cash per wave": [150, 200, 500, 900, 1800, 4000],
        "Range": [9, 9, 9, 9, 9, 9],
        "Bonus per tower": [null, null, null, "5%", "5%", "10%"],
        "Maximum bonus": [null, null, null, "10%", "15%", "25%"]
      },
      "Upgrades": {
        "Price": [400, 250, 800, 2000, 4500, 20000],
        "Total spent": [400, 650, 1450, 3450, 7950, 27950],
        "HP": [400, 600, 1000, 1500, 2200, 3600]
      },
      "Payback in waves": {
        "Total payback": [3, 4, 3, 4, 5, 7],
        "Upgrade payback": [null, 5, 3, 5, 5, 10]
      }
    }
  },
  {
    "id": "orbital-striker",
    "category": "Unreleased",
    "name": "Orbital Striker",
    "image": "/assets/ui/laser.png",
    "role": "Branching upgrades",
    "description": "Both paths share levels 1–3. Path A switches to laser shots and strengthens the damage buff. Path B keeps bullet fire and adds a pulsing beam.",
    "levels": ["1", "2", "3", "4A", "5A", "6A", "4B", "5B", "6B"],
    "groups": {
      "Attack": {
        "Damage": [11, 18, 26, 70, 120, 190, 20, 31, 42],
        "Cooldown": [0.3, 0.27, 0.24, 0.32, 0.3, 0.28, 0.12, 0.1, 0.08],
        "Range": [14, 16, 18, 23, 26, 30, 22, 24, 26],
        "Shot DPS": [36.7, 66.7, 108.3, 218.8, 400, 678.6, 166.7, 310, 525],
        "Detection unlock": [null, "HD+", null, null, null, null, null, null, null],
        "Shot type": ["Bullet", "Bullet", "Bullet", "Laser", "Laser", "Laser", "Bullet", "Bullet", "Bullet"]
      },
      "Upgrades": {
        "Price": [4500, 3000, 7200, 15000, 23500, 36500, 15000, 23500, 36500],
        "Total spent": [4500, 7500, 14700, 29700, 53200, 89700, 29700, 53200, 89700],
        "Cost per DPS": [122.7, 112.5, 115.2, 103.4, 95.2, 88.4, 102.9, 100.1, 92.9],
        "HP": [350, 800, 1600, 2500, 4200, 6000, 2500, 4050, 6200]
      },
      "Charge and buff": {
        "Charge damage": [null, null, 1200, 2250, 3650, 5400, 2100, 4000, 6100],
        "Buff duration": [null, null, 4.5, 5.5, 6, 6.5, null, null, null],
        "Buff multiplier": [null, null, "×1.60", "×1.90", "×2.00", "×2.10", null, null, null],
        "Average bonus DPS": [null, null, 19.3, 68.6, 158.7, 335.6, null, null, null],
        "Buffed DPS": [null, null, 175, 415.6, 800, 1425, null, null, null],
        "Slow / cap": [null, null, null, null, "1% / 15%", "1% / 15%", null, null, null]
      },
      "Beam": {
        "Beam DPS": [null, null, null, null, null, null, 320, 510, 800],
        "Pulse interval": [null, null, null, null, null, null, 0.2, 0.2, 0.2],
        "Beam duration": [null, null, null, null, null, null, 4.8, 5.6, 6.4],
        "Pulse damage": [null, null, null, null, null, null, 64, 102, 160],
        "Area radius": [null, null, null, null, null, null, 6.5, 8, 9.5],
        "Beam range": [null, null, null, null, null, null, 34, 40, 48],
        "Average beam DPS": [null, null, null, null, null, null, 121.9, 221.3, 440.7],
        "Beam slow": [null, null, null, null, null, null, null, "75%", "75%"],
        "Beam heal": [null, null, null, null, null, null, null, null, "3%"]
      }
    }
  },
  {
    "id": "ashen-reaper",
    "category": "Admin Only",
    "name": "The Ashen Reaper",
    "image": "/assets/ui/explosion.png",
    "role": "Splash damage",
    "description": "The Ashen Reaper is an admin-only tower. Each attack deals splash damage around its target. The splash radius grows from 4.5 to 7.5 across five levels. The placement limit is six.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [26, 44, 68, 110, 180],
        "Cooldown": [2.4, 2.25, 2.1, 2, 1.9],
        "Range": [11, 12.5, 14, 16, 18],
        "Splash range": [4.5, 5, 5.75, 6.5, 7.5],
        "DPS": [10.8, 19.6, 32.4, 55, 94.7],
        "Detection unlock": [null, null, null, null, "HD+"]
      },
      "Upgrades": {
        "Price": [3000, 2400, 4800, 9500, 19000],
        "Total spent": [3000, 5400, 10200, 19700, 38700],
        "Cost per DPS": [277, 276.1, 315, 358.2, 408.5],
        "HP": [300, 475, 725, 1100, 1700]
      }
    }
  }
];
