// Base tower stats from Core Game, 21 December 2026. Rows follow the listed level order.
// Null marks a stat with no listed value. A zero is an explicit value.
const towerList = [
  {
    "id": "striker",
    "category": "Starter",
    "tokens": 0,
    "name": "Striker",
    "image": "/assets/gallery/striker/default/1.png",
    "role": "Single target",
    "description": "Striker is a free Starter tower that focuses on one target. Level 3 unlocks hidden detection and doubles its damage. At level 5 it fires eight shots per second for 64 DPS.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [1, 1, 2, 4, 8],
        "Cooldown": [0.25, 0.22, 0.2, 0.15, 0.125],
        "Range": [10, 12, 12, 14, 15],
        "DPS": [4, 4.55, 10, 26.67, 64],
        "Detection unlock": [null, null, "HD+", null, null],
        "Damage type": ["Bullet", "Bullet", "Bullet", "Bullet", "Bullet"]
      },
      "Upgrades": {
        "Price": [500, 200, 700, 2750, 9250],
        "Total spent": [500, 700, 1400, 4150, 13400],
        "Cost per DPS": [125, 154, 140, 155.63, 209.38],
        "HP": [50, 70, 100, 175, 350]
      }
    },
    "gameDescription": "The first tower in your loadout.",
    "mastery": {
      "start": {
        "Modules": 3,
        "Tokens": 100
      },
      "stages": [
        ["2–7", "Damage", "+20%"],
        ["8–12", "Range", "+10%"],
        ["13–16", "Cooldown", "-25%"]
      ]
    }
  },
  {
    "id": "survivalist",
    "category": "Starter",
    "tokens": 250,
    "name": "Survivalist",
    "image": "/assets/gallery/survivalist/default/1.png",
    "role": "Melee",
    "description": "Survivalist attacks in melee range. From level 4, every fourth strike deals triple damage. At level 5, a critical strike deals 210 damage and slows the target by 25% for 3 seconds.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [8, 12, 20, 30, 70],
        "Cooldown": [1, 1, 0.9, 0.75, 0.75],
        "Range": [4, 4, 5, 6, 6],
        "DPS": [8, 12, 22.22, 60, 140],
        "Detection unlock": [null, null, "HD+", null, null],
        "Damage type": ["Melee", "Melee", "Melee", "Melee", "Melee"]
      },
      "Upgrades": {
        "Price": [550, 450, 1200, 4200, 9900],
        "Total spent": [550, 1000, 2200, 6400, 16300],
        "Cost per DPS": [68.75, 83.33, 99, 106.67, 116.43],
        "HP": [125, 200, 350, 550, 1000]
      },
      "Critical hits": {
        "Critical damage": [null, null, null, 90, 210],
        "Hits per critical": [null, null, null, 4, 4],
        "Slow on critical": [null, null, null, null, "25%"],
        "Slow duration": [null, null, null, null, 3]
      }
    },
    "gameDescription": "He's still alive somehow.",
    "limit": 10,
    "mastery": {
      "start": {
        "Modules": 3,
        "Tokens": 110
      },
      "stages": [
        ["2–10", "Cooldown", "-20%"],
        ["11–15", "Damage", "+20%"],
        ["16–20", "HP", "+50%"]
      ]
    }
  },
  {
    "id": "anarchist",
    "category": "Starter",
    "tokens": 500,
    "name": "Anarchist",
    "image": "/assets/gallery/anarchist/default/1.png",
    "role": "Burn damage",
    "description": "Anarchist throws Molotovs that leave burning pools on the path. Burn stacks twice at level 3 and three times at level 5. From level 4, each throw also scatters bombs.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Range": [8, 9, 9, 11, 11],
        "Cooldown": [5.5, 5, 4, 3.5, 3.5],
        "Aim time": [0.6, 0.6, 0.6, 0.6, 0.6],
        "Burn DPS": [3, 4, 10, 14, 20],
        "Stacked burn DPS": [3, 4, 20, 28, 60]
      },
      "Upgrades": {
        "Price": [500, 300, 1440, 3344, 8899],
        "Total spent": [500, 800, 2240, 5584, 14483],
        "HP": [75, 125, 175, 275, 375],
        "Cost per burn DPS": [166.67, 200, 224, 398.86, 724.15],
        "Cost per stacked DPS": [166.67, 200, 112, 199.43, 241.38]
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
        "Bomb radius": [null, null, null, 3, 3.5],
        "Fuse duration": [null, null, null, 4, 4.5],
        "Damage per volley": [null, null, null, 50, 225]
      }
    },
    "gameDescription": "A fiery addition to your loadout.",
    "limit": 8,
    "mastery": {
      "start": {
        "Modules": 3,
        "Tokens": 150
      },
      "stages": [
        ["2–8", "Range", "+15%"],
        ["9–13", "Puddle Duration", "+50%"],
        ["14–18", "Burn Damage", "+50%"]
      ]
    }
  },
  {
    "id": "cryotech",
    "category": "Intermediate",
    "tokens": 1250,
    "name": "Cryotech",
    "image": "/assets/gallery/cryotech/default/1.png",
    "role": "Chill and freeze",
    "description": "Cryotech slows enemies with each laser hit. At level 4 it aims before firing and can freeze ordinary enemies. At level 5 the boss chill cap reaches 100% and a freeze lasts 2.5 seconds.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [2, 4, 10, 40, 75],
        "Cooldown or aim": [2, 2, 2, 2, 1.5],
        "Range": [11, 13, 16, 18, 19],
        "DPS": [1, 2, 5, 20, 50],
        "Detection unlock": [null, null, null, null, "HD+"],
        "Damage type": ["Laser", "Laser", "Laser", "Laser", "Laser"]
      },
      "Upgrades": {
        "Price": [300, 350, 1050, 2222, 5555],
        "Total spent": [300, 650, 1700, 3922, 9477],
        "Cost per DPS": [300, 325, 340, 196.1, 189.54],
        "HP": [40, 60, 120, 150, 200]
      },
      "Chill and freeze": {
        "Chill per hit": ["10%", "15%", "25%", "90%", "100%"],
        "Chill duration": [2.5, 3, 3.5, 5, 7],
        "Chill cap": ["20%", "30%", "50%", "100%", "100%"],
        "Boss chill cap": ["10%", "20%", "35%", "75%", "100%"],
        "Freeze duration": [0, 0, 0, 2, 2.5]
      }
    },
    "gameDescription": "Ice technology is nice!",
    "mastery": {
      "start": {
        "Modules": 4,
        "Tokens": 210
      },
      "stages": [
        ["2–7", "Range", "+15%"],
        ["8–12", "Chill Duration", "+30%"],
        ["13–17", "Cooldown", "-15%"]
      ]
    }
  },
  {
    "id": "sharpshooter",
    "category": "Advanced",
    "tokens": 5000,
    "name": "Sharpshooter",
    "image": "/assets/gallery/sharpshooter/default/1.png",
    "role": "Long range",
    "description": "Sharpshooter aims before each shot and reloads after emptying its magazine. Level 2 unlocks hidden detection. From level 4, bullets pierce 25% of resistance. At level 5, each magazine holds five 700-damage rounds.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [25, 45, 90, 220, 700],
        "Cooldown": [1.2, 1.2, 1, 0.9, 0.9],
        "Range": [15, 17, 17, 19, 22],
        "DPS": [7.25, 14.52, 35.06, 104.76, 364.58],
        "Detection unlock": [null, "HD+", null, null, null],
        "Damage type": ["Bullet", "Bullet", "Bullet", "Bullet", "Bullet"],
        "Resistance pierce": [null, null, null, "25%", "25%"]
      },
      "Upgrades": {
        "Price": [1050, 700, 2400, 9900, 30000],
        "Total spent": [1050, 1750, 4150, 14050, 44050],
        "Cost per DPS": [144.9, 120.56, 118.35, 134.11, 120.82],
        "HP": [125, 225, 275, 450, 750]
      },
      "Firing cycle": {
        "Magazine": [2, 2, 3, 4, 5],
        "Aim time": [1.1, 1, 0.9, 0.8, 0.7],
        "Reload duration": [3.5, 3, 3, 2.5, 2.5],
        "Magazine cycle duration": [6.9, 6.2, 7.7, 8.4, 9.6],
        "Stop duration": [2, 2, 1.8, 1.6, 1.4],
        "Tactical reload delay": [3, 3, 3, 3, 3]
      }
    },
    "gameDescription": "I see them",
    "mastery": {
      "start": {
        "Modules": 3,
        "Tokens": 500
      },
      "stages": [
        ["2–9", "Damage", "+10%"],
        ["10", "Magazine", "+1 round"],
        ["11–20", "Damage", "+10%"]
      ]
    },
    "limit": 8
  },
  {
    "id": "assault-outpost",
    "category": "Elite",
    "tokens": 25000,
    "name": "Assault Outpost",
    "image": "/assets/gallery/assault-outpost/default/1.png",
    "role": "Unit spawning",
    "description": "Assault Outpost deploys vehicles and infantry at staggered intervals. Level 5 replaces the Humvee with a Tank. At level 6, each 30-second cycle sends out one Elite Tank, two Elite Humvees and five Elite Soldiers.",
    "levels": ["1", "2", "3", "4", "5", "6"],
    "groups": {
      "Deployment": {
        "Cycle duration": [20, 20, 20, 20, 30, 30],
        "Spawn gap": [2, 2, 2, 2, 2, 2],
        "Unit HP per cycle": [400, 670, 1270, 1745, 3875, 6700],
        "Unit HP per second": [20, 33.5, 63.5, 87.25, 129.17, 223.33],
        "Range": [10, 10, 10, 10, 10, 10]
      },
      "Upgrades": {
        "Price": [2000, 2200, 4800, 9900, 22000, 36000],
        "Total spent": [2000, 4200, 9000, 18900, 40900, 76900],
        "HP": [1800, 2600, 3800, 5400, 7800, 11000]
      },
      "Units per cycle": {
        "Humvee": [1, 1, 1, 1, null, null],
        "Elite Humvee": [null, null, 1, 1, 2, 2],
        "Tank": [null, null, null, null, 1, null],
        "Elite Tank": [null, null, null, null, null, 1],
        "Soldier": [null, 2, 2, 2, null, null],
        "Elite Soldier": [null, null, null, 1, 5, 5]
      },
      "Humvee": {
        "HP": [400, 500, 630, 800, null, null],
        "Speed": [6.4, 6.6, 6.8, 7, null, null]
      },
      "Soldier": {
        "HP": [null, 85, 110, 140, null, null],
        "Speed": [null, 3.1, 3.2, 3.3, null, null],
        "Shot damage": [null, 5, 7, 9, null, null],
        "Shot cooldown": [null, 0.25, 0.24, 0.225, null, null],
        "Range": [null, 16, 17, 19, null, null]
      },
      "Elite Humvee": {
        "HP": [null, null, 420, 540, 650, 850],
        "Speed": [null, null, 6, 6.2, 6.4, 6.6],
        "Shot damage": [null, null, 6, 8, 10, 14],
        "Shot cooldown": [null, null, 0.28, 0.25, 0.235, 0.21],
        "Range": [null, null, 17, 19, 21, 23],
        "Death damage": [null, null, 35, 50, 65, 95],
        "Death radius": [null, null, 4, 4, 4, 4.5]
      },
      "Tank": {
        "HP": [null, null, null, null, 1800, null],
        "Speed": [null, null, null, null, 3.1, null],
        "Shot damage": [null, null, null, null, 20, null],
        "Shot cooldown": [null, null, null, null, 0.25, null],
        "Range": [null, null, null, null, 32, null],
        "Shell damage": [null, null, null, null, 320, null],
        "Shell splash damage": [null, null, null, null, 75, null],
        "Shell cooldown": [null, null, null, null, 7, null],
        "Shell radius": [null, null, null, null, 4.5, null],
        "Death damage": [null, null, null, null, 165, null],
        "Death radius": [null, null, null, null, 4.5, null]
      },
      "Elite Tank": {
        "HP": [null, null, null, null, null, 4000],
        "Speed": [null, null, null, null, null, 3.3],
        "Shot damage": [null, null, null, null, null, 32],
        "Shot cooldown": [null, null, null, null, null, 0.21],
        "Range": [null, null, null, null, null, 38],
        "Shell damage": [null, null, null, null, null, 480],
        "Shell splash damage": [null, null, null, null, null, 100],
        "Shell cooldown": [null, null, null, null, null, 6.4],
        "Shell radius": [null, null, null, null, null, 5],
        "Rocket damage": [null, null, null, null, null, 65],
        "Rocket splash damage": [null, null, null, null, null, 15],
        "Rocket pairs": [null, null, null, null, null, 5],
        "Salvo cooldown": [null, null, null, null, null, 12],
        "Rocket range": [null, null, null, null, null, 52],
        "Rocket radius": [null, null, null, null, null, 3.25],
        "Death damage": [null, null, null, null, null, 320],
        "Death radius": [null, null, null, null, null, 5]
      },
      "Elite Soldier": {
        "HP": [null, null, null, 125, 155, 200],
        "Speed": [null, null, null, 3.4, 3.5, 3.6],
        "Shot damage": [null, null, null, 9, 12, 16],
        "Shot cooldown": [null, null, null, 0.24, 0.22, 0.2],
        "Range": [null, null, null, 20, 22, 25],
        "Shield HP": [null, null, null, 100, 100, 100]
      },
      "Vanguard": {
        "Price": [null, null, null, null, null, 1500],
        "Cooldown": [null, null, null, null, null, 45],
        "HP": [null, null, null, null, null, 750],
        "Damage multiplier": [null, null, null, null, null, "×1.25"],
        "Range multiplier": [null, null, null, null, null, "×1.25"],
        "Headshot multiplier": [null, null, null, null, null, "×1.5"]
      }
    },
    "gameDescription": "A whole army ready to fight for you.",
    "limit": 2,
    "mastery": {
      "start": {
        "Modules": 6,
        "Tokens": 500
      },
      "stages": [
        ["2–8", "Unit Damage", "+15%"],
        ["9–14", "Unit HP", "+25%"],
        ["15–20", "Spawn Cooldown", "-20%"]
      ]
    }
  },
  {
    "id": "factory",
    "category": "Intermediate",
    "tokens": 2000,
    "name": "Factory",
    "image": "/assets/gallery/factory/default/1.png",
    "role": "Income",
    "description": "Factory pays cash at the start of each wave. From level 4, nearby Factories you own increase its income. At level 6, three neighbors raise its payout from $5,000 to $6,500 per wave.",
    "levels": ["1", "2", "3", "4", "5", "6"],
    "groups": {
      "Income and range": {
        "Cash per wave": [200, 325, 625, 1250, 2500, 5000],
        "Range": [10, 10, 10, 10, 10, 10],
        "Bonus per tower": [null, null, null, "5%", "10%", "10%"],
        "Maximum bonus": [null, null, null, "10%", "20%", "30%"],
        "Cash per wave at cap": [200, 325, 625, 1375, 3000, 6500]
      },
      "Upgrades": {
        "Price": [500, 250, 750, 2000, 6000, 25000],
        "Total spent": [500, 750, 1500, 3500, 9500, 34500],
        "HP": [400, 600, 1000, 1500, 2200, 3600]
      },
      "Payback in waves": {
        "Total payback": [3, 3, 3, 3, 4, 7],
        "Upgrade payback": [null, 2, 3, 4, 5, 10]
      }
    },
    "gameDescription": "The base lives as long as its factories run. More factories, more money.",
    "limit": 4,
    "mastery": {
      "start": {
        "Modules": 4,
        "Tokens": 250
      },
      "stages": [
        ["2–6", "HP and Range", "+10%"],
        ["7–11", "HP and Range", "+10%"],
        ["12–15", "Income", "+10%"]
      ]
    }
  },
  {
    "id": "orbital-striker",
    "category": "Unreleased",
    "name": "Orbital Striker",
    "image": "/assets/gallery/orbital-striker/default/1.png",
    "role": "Branching upgrades",
    "description": "Orbital Striker is unreleased. Level 3 unlocks Overcharge. At level 4, Charged Rounds switches to heavy laser shots, while Orbital Beam uses rapid bullet fire to charge a pulsing beam.",
    "levels": ["1", "2", "3", "4A", "5A", "6A", "4B", "5B", "6B"],
    "groups": {
      "Attack": {
        "Damage": [11, 18, 26, 70, 120, 190, 20, 31, 42],
        "Cooldown": [0.3, 0.27, 0.24, 0.32, 0.3, 0.28, 0.12, 0.1, 0.08],
        "Range": [14, 16, 18, 23, 26, 30, 22, 24, 26],
        "Shot DPS": [36.67, 66.67, 108.33, 218.75, 400, 678.57, 166.67, 310, 525],
        "Detection unlock": [null, "HD+", null, null, null, null, null, null, null],
        "Shot type": ["Bullet", "Bullet", "Bullet", "Laser", "Laser", "Laser", "Bullet", "Bullet", "Bullet"]
      },
      "Upgrades": {
        "Price": [4500, 3000, 7200, 15000, 23500, 36500, 15000, 23500, 36500],
        "Total spent": [4500, 7500, 14700, 29700, 53200, 89700, 29700, 53200, 89700],
        "Cost per DPS": [122.73, 112.5, 115.65, 103.36, 95.22, 88.45, 102.92, 100.12, 92.89],
        "HP": [350, 800, 1600, 2500, 4200, 6000, 2500, 4050, 6200]
      },
      "Charge and buff": {
        "Charge damage": [null, null, 1200, 2250, 3650, 5400, 2100, 4000, 6100],
        "Buff duration": [null, null, 4.5, 5.5, 6, 6.5, null, null, null],
        "Buff multiplier": [null, null, "×1.60", "×1.90", "×2.00", "×2.10", null, null, null],
        "Average bonus DPS": [null, null, 18.78, 68.59, 158.68, 335.58, null, null, null],
        "Buffed DPS": [null, null, 173.33, 415.63, 800, 1425, null, null, null],
        "Slow / cap": [null, null, null, null, "1% / 15%", "1% / 15%", null, null, null]
      },
      "Beam": {
        "Beam DPS": [null, null, null, null, null, null, 320, 510, 800],
        "Pulse interval": [null, null, null, null, null, null, 0.2, 0.2, 0.2],
        "Beam duration": [null, null, null, null, null, null, 4.8, 5.6, 6.4],
        "Pulse damage": [null, null, null, null, null, null, 64, 102, 160],
        "Area radius": [null, null, null, null, null, null, 6.5, 8, 9.5],
        "Beam range": [null, null, null, null, null, null, 34, 40, 48],
        "Average beam DPS": [null, null, null, null, null, null, 121.9, 221.34, 440.66],
        "Beam slow": [null, null, null, null, null, null, null, "75%", "75%"],
        "Beam heal": [null, null, null, null, null, null, null, null, "3%"]
      }
    },
    "gameDescription": "A little help from space.",
    "limit": 6
  },
  {
    "id": "ashen-reaper",
    "category": "Admin Only",
    "name": "The Ashen Reaper",
    "image": "/assets/gallery/ashen-reaper/default/1.png",
    "role": "Splash damage",
    "description": "The Ashen Reaper is an admin-only tower that deals splash damage. Every 15 kills it summons a black hole that deals four ticks of damage and slows enemies by 25% for 3 seconds.",
    "levels": ["1", "2", "3", "4", "5"],
    "groups": {
      "Attack": {
        "Damage": [26, 44, 68, 110, 180],
        "Cooldown": [2.4, 2.25, 2.1, 2, 1.9],
        "Range": [11, 12.5, 14, 16, 18],
        "Splash range": [4.5, 5, 5.75, 6.5, 7.5],
        "DPS": [10.83, 19.56, 32.38, 55, 94.74],
        "Detection unlock": [null, null, null, null, "HD+"],
        "Damage type": ["Darkness", "Darkness", "Darkness", "Darkness", "Darkness"]
      },
      "Upgrades": {
        "Price": [3000, 2400, 4800, 9500, 19000],
        "Total spent": [3000, 5400, 10200, 19700, 38700],
        "Cost per DPS": [276.92, 276.14, 315, 358.18, 408.5],
        "HP": [300, 475, 725, 1100, 1700]
      },
      "Black hole": {
        "Damage per tick": [9, 13, 18, 25, 36],
        "Total damage": [36, 52, 72, 100, 144],
        "Tick interval": [0.5, 0.5, 0.5, 0.5, 0.5]
      }
    },
    "gameDescription": "Not all monsters fight against us",
    "limit": 4
  }
];
