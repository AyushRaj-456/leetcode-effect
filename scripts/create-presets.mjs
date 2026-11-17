import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const presets = [
  // Group 1: Anime
  {
    schema: 1,
    id: "shonen-spark",
    name: "Shonen Spark",
    description: "High-voltage lightning aura inspired by classic battle anime.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["anime", "action", "lightning"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ffb300", "#ff3d00"] },
        text: { main: "限界突破!", sub: "LIMIT BROKEN · BEATS {runtimePercentile}%", subFallback: "LIMIT BROKEN · {difficulty}", color: "#ffffff", font: "brush" },
        accentColor: "#fff59d",
        image: { src: "assets/images/lightning.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 179, 0, 0.22)" },
      sound: { sources: ["builtin:power-up"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1c1917", "#44403c"] },
        text: { main: "修行不足", sub: "{verdictLabel}", color: "#ffffff", font: "brush" },
        accentColor: "#ff3d00",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-buzz"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "samurai-edge",
    name: "Samurai Edge",
    description: "Honorable blade strike with deep midnight navy steel tones.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["anime", "katana", "zen"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#0d1b2a", "#1b263b", "#415a77"] },
        text: { main: "一刀両断!", sub: "CLEAN CUT · BEATS {runtimePercentile}%", subFallback: "CLEAN CUT · {difficulty}", color: "#ffffff", font: "brush" },
        accentColor: "#e0e1dd",
        image: { src: "assets/images/katana.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(65, 90, 119, 0.25)" },
      sound: { sources: ["builtin:katana-slash"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1a0505", "#3a0909"] },
        text: { main: "刃折れる", sub: "{verdictLabel}", color: "#ffffff", font: "brush" },
        accentColor: "#e63946",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },

  // Group 2: Vintage and paper
  {
    schema: 1,
    id: "edo-scroll",
    name: "Edo Scroll",
    description: "Traditional aged Japanese parchment and woodblock torii stamp.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["vintage", "japanese", "tradition"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#d4a373", "#faedcd"] },
        text: { main: "巻物完成", sub: "SCROLL COMPLETED · {difficulty}", subFallback: "SCROLL COMPLETED", color: "#2b1810", font: "brush" },
        accentColor: "#bc6c25",
        image: { src: "assets/images/torii.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(212, 163, 115, 0.18)" },
      sound: { sources: ["builtin:zen-gong"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#3d312a", "#1f1814"] },
        text: { main: "墨滲み", sub: "{verdictLabel}", color: "#faedcd", font: "brush" },
        accentColor: "#d4a373",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "antique-quill",
    name: "Antique Quill",
    description: "Scholarly leather-bound mathematical proof manuscript.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["vintage", "academic", "parchment"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#3e2723", "#6d4c41", "#8d6e63"] },
        text: { main: "PROVED Q.E.D.", sub: "MATHEMATICAL TRIUMPH · {runtimePercentile}%", subFallback: "MATHEMATICAL TRIUMPH · {difficulty}", color: "#fbe9e7", font: "serif" },
        accentColor: "#ffccbc",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(62, 39, 35, 0.25)" },
      sound: { sources: ["builtin:fanfare"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#261914", "#150d0a"] },
        text: { main: "ERRATUM", sub: "{verdictLabel}", color: "#d7ccc8", font: "serif" },
        accentColor: "#b71c1c",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },

  // Group 3: Cyberpunk and neon
  {
    schema: 1,
    id: "synthwave-80s",
    name: "Synthwave 80s",
    description: "Retro outrun aesthetic bathed in vibrant magenta and cyan lasers.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["cyberpunk", "synthwave", "retro"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ff007f", "#7928ca", "#00dfd8"] },
        text: { main: "OUTRUN WINNER", sub: "TURBO CHARGED · {runtimePercentile}%", subFallback: "TURBO CHARGED · {difficulty}", color: "#ffffff", font: "impact" },
        accentColor: "#00dfd8",
        image: { src: "assets/images/lightning.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 0, 127, 0.22)" },
      sound: { sources: ["builtin:laser-blast"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#110022", "#330044"] },
        text: { main: "GRID COLLAPSE", sub: "{verdictLabel}", color: "#ff007f", font: "impact" },
        accentColor: "#7928ca",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:glitch"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "neon-tokyo",
    name: "Neon Tokyo",
    description: "Futuristic Shinjuku skyline with cyan superconducting data flows.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["cyberpunk", "tokyo", "neon"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#05051a", "#00f0ff"] },
        text: { main: "超電導 ACCESS", sub: "NEO TOKYO LINK · {runtimePercentile}%", subFallback: "NEO TOKYO LINK · {difficulty}", color: "#ffffff", font: "mono" },
        accentColor: "#00f0ff",
        image: { src: "assets/images/circuit.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(0, 240, 255, 0.2)" },
      sound: { sources: ["builtin:cyber-glitch"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#190019", "#3d003d"] },
        text: { main: "CONNECTION DROP", sub: "{verdictLabel}", color: "#ff0055", font: "mono" },
        accentColor: "#ff0055",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:glitch"], volume: 1 }
    }
  },

  // Group 4: Minimal
  {
    schema: 1,
    id: "monochrome-swiss",
    name: "Monochrome Swiss",
    description: "High-contrast Swiss international typographic grid style.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["minimal", "typography", "swiss"],
    accepted: {
      strip: {
        background: { value: "#ffffff" },
        text: { main: "PASS", sub: "BEATS {runtimePercentile}% OF SUBMISSIONS", subFallback: "ACCEPTED · {difficulty}", color: "#000000", font: "clean" },
        accentColor: "#000000",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(255, 255, 255, 0.2)" },
      sound: { sources: ["builtin:combo-ping"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { value: "#000000" },
        text: { main: "FAIL", sub: "{verdictLabel}", color: "#ffffff", font: "clean" },
        accentColor: "#ffffff",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:buzzer-deny"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "nordic-frost",
    name: "Nordic Frost",
    description: "Crisp Scandinavian glacial blues with delicate ice crystal motif.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["minimal", "nordic", "frost"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#e0f2fe", "#bae6fd", "#7dd3fc"] },
        text: { main: "RESOLVED", sub: "CLEAN LOGIC · BEATS {runtimePercentile}%", subFallback: "CLEAN LOGIC · {difficulty}", color: "#0369a1", font: "clean" },
        accentColor: "#0284c7",
        image: { src: "assets/images/snowflake.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(186, 230, 253, 0.25)" },
      sound: { sources: ["builtin:magic-sparkle"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#0f172a", "#1e293b"] },
        text: { main: "UNRESOLVED", sub: "{verdictLabel}", color: "#94a3b8", font: "clean" },
        accentColor: "#38bdf8",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },

  // Group 5: Retro arcade
  {
    schema: 1,
    id: "pixel-dungeon",
    name: "Pixel Dungeon",
    description: "Classic 8-bit dungeon crawler victory with 1-up pixel heart.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["arcade", "pixel", "dungeon"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#2e7d32", "#43a047", "#aeea00"] },
        text: { main: "STAGE CLEAR", sub: "DUNGEON CLEARED · EXP +{runtimePercentile}", subFallback: "DUNGEON CLEARED · {difficulty}", color: "#ffffff", font: "mono" },
        accentColor: "#ffd600",
        image: { src: "assets/images/pixel-heart.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(67, 160, 71, 0.22)" },
      sound: { sources: ["builtin:pixel-jump"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#212121", "#3e2723"] },
        text: { main: "DEATH TRAP", sub: "{verdictLabel}", color: "#ff5252", font: "mono" },
        accentColor: "#ff1744",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:retro-game-over"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "bit-champion",
    name: "8-Bit Champion",
    description: "Arcade cabinet championship high-score celebration with gold cup.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["arcade", "8bit", "champion"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ff6f00", "#ffb300", "#ffd54f"] },
        text: { main: "HIGH SCORE!", sub: "NEW RECORD · BEATS {runtimePercentile}%", subFallback: "NEW RECORD · {difficulty}", color: "#212121", font: "mono" },
        accentColor: "#ffffff",
        image: { src: "assets/images/trophy.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 179, 0, 0.25)" },
      sound: { sources: ["builtin:coin-cascade"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#263238", "#37474f"] },
        text: { main: "CONTINUE? 9", sub: "{verdictLabel}", color: "#ffd54f", font: "mono" },
        accentColor: "#ff1744",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:retro-game-over"], volume: 1 }
    }
  },

  // Group 6: Sports and stadium
  {
    schema: 1,
    id: "stadium-glory",
    name: "Stadium Glory",
    description: "Electric stadium atmosphere with roaring crowd and golden trophy.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["sports", "stadium", "champion"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#00796b", "#00e676"] },
        text: { main: "CHAMPIONS!", sub: "GOLD TROPHY · BEATS {runtimePercentile}%", subFallback: "GOLD TROPHY · {difficulty}", color: "#ffffff", font: "impact" },
        accentColor: "#ffd700",
        image: { src: "assets/images/trophy.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(0, 230, 118, 0.22)" },
      sound: { sources: ["builtin:applause-burst"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#b71c1c", "#e53935"] },
        text: { main: "RED CARD", sub: "{verdictLabel}", color: "#ffffff", font: "impact" },
        accentColor: "#ffd600",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:buzzer-deny"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "el-clasico",
    name: "El Clásico",
    description: "Passionate Spanish football spectacle with electrifying roar.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["sports", "football", "spanish"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ffd600", "#d50000"] },
        text: { main: "¡GOLAZO!", sub: "VICTORIA TOTAL · {runtimePercentile}%", subFallback: "VICTORIA TOTAL · {difficulty}", color: "#ffffff", font: "impact" },
        accentColor: "#ffd600",
        image: { src: "assets/images/trophy.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(213, 0, 0, 0.25)" },
      sound: { sources: ["builtin:applause-burst"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1a237e", "#283593"] },
        text: { main: "TIRO FALLADO", sub: "{verdictLabel}", color: "#ff5252", font: "impact" },
        accentColor: "#ffd600",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:sad-trombone"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "cricket-fever",
    name: "Cricket Fever",
    description: "High-octane T20 match winning boundary with triumphant fanfare.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["sports", "cricket", "hindi"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#0d47a1", "#1976d2", "#29b6f6"] },
        text: { main: "शानदार छक्का!", sub: "मैच विजयी पारी · BEATS {runtimePercentile}%", subFallback: "मैच विजयी पारी · {difficulty}", color: "#ffffff", font: "impact" },
        accentColor: "#ffea00",
        image: { src: "assets/images/trophy.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(41, 182, 246, 0.25)" },
      sound: { sources: ["builtin:fanfare"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#3e2723", "#4e342e"] },
        text: { main: "क्लीन बोल्ड!", sub: "{verdictLabel}", color: "#ff8a80", font: "impact" },
        accentColor: "#ff5252",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-buzz"], volume: 1 }
    }
  },

  // Group 7: Fantasy RPG
  {
    schema: 1,
    id: "legendary-loot",
    name: "Legendary Loot",
    description: "Radiant golden chest burst with legendary mythic rarity.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["rpg", "loot", "fantasy"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ff8f00", "#ffb300", "#ffe082"] },
        text: { main: "MYTHIC DROP!", sub: "ITEM RARITY: LEGENDARY · {difficulty}", subFallback: "ITEM RARITY: LEGENDARY", color: "#3e2723", font: "serif" },
        accentColor: "#ffffff",
        image: { src: "assets/images/swords-crossed.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 179, 0, 0.25)" },
      sound: { sources: ["builtin:magic-sparkle"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#311b92", "#4a148c"] },
        text: { main: "CURSED ITEM", sub: "{verdictLabel}", color: "#ea80fc", font: "serif" },
        accentColor: "#b388ff",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:dramatic-sting"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "dragon-slayer",
    name: "Dragon Slayer",
    description: "Fiery conquest of the ancient wyrm with blazing crest.",
    author: "LeetCode Effects",
    version: "1.0.0",
    unlock: "first_hard",
    tags: ["rpg", "dragon", "quest"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#bf360c", "#ff5722", "#ffab91"] },
        text: { main: "DRAGON VANQUISHED!", sub: "HONOR RESTORED · BEATS {runtimePercentile}%", subFallback: "HONOR RESTORED · {difficulty}", color: "#ffffff", font: "brush" },
        accentColor: "#ffe082",
        image: { src: "assets/images/flame.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 87, 34, 0.28)" },
      sound: { sources: ["builtin:boss-ko"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#212121", "#424242"] },
        text: { main: "CONSUMED IN FLAMES", sub: "{verdictLabel}", color: "#ff7043", font: "brush" },
        accentColor: "#bf360c",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:dramatic-sting"], volume: 1 }
    }
  },

  // Group 8: Sci-fi and space
  {
    schema: 1,
    id: "deep-space",
    name: "Deep Space",
    description: "Quiet majesty of deep interstellar space exploration.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["scifi", "space", "galaxy"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#000428", "#004e92"] },
        text: { main: "MISSION ACCOMPLISHED", sub: "ORBIT STABILIZED · BEATS {runtimePercentile}%", subFallback: "ORBIT STABILIZED · {difficulty}", color: "#e0f2fe", font: "clean" },
        accentColor: "#38bdf8",
        image: { src: "assets/images/rocket.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(0, 78, 146, 0.25)" },
      sound: { sources: ["builtin:sub-drop"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#200122", "#6f0000"] },
        text: { main: "HULL BREACH", sub: "{verdictLabel}", color: "#ff5252", font: "clean" },
        accentColor: "#ff1744",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:glitch"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "warp-speed",
    name: "Warp Speed",
    description: "FTL hyperdrive jump through purple starfields.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["scifi", "warp", "stars"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#4a00e0", "#8e2de2"] },
        text: { main: "WARP 9 ENGAGED", sub: "HYPERLANE CLEARED · {runtimePercentile}%", subFallback: "HYPERLANE CLEARED · {difficulty}", color: "#ffffff", font: "mono" },
        accentColor: "#e0aaff",
        image: { src: "assets/images/rocket.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(142, 45, 226, 0.25)" },
      sound: { sources: ["builtin:speed-whoosh"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#141e30", "#243b55"] },
        text: { main: "ENGINE FLAMEOUT", sub: "{verdictLabel}", color: "#ff80ab", font: "mono" },
        accentColor: "#d500f9",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-buzz"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "quantum-core",
    name: "Quantum Core",
    description: "Quantum superposition collapse into pure coherent calculation.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["scifi", "quantum", "neon"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#00c6ff", "#0072ff"] },
        text: { main: "QUANTUM COHERENCE", sub: "STATE COLLAPSED · BEATS {runtimePercentile}%", subFallback: "STATE COLLAPSED · {difficulty}", color: "#ffffff", font: "mono" },
        accentColor: "#00c6ff",
        image: { src: "assets/images/circuit.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(0, 114, 255, 0.22)" },
      sound: { sources: ["builtin:laser-blast"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1f1c2c", "#928dab"] },
        text: { main: "DECOHERENCE", sub: "{verdictLabel}", color: "#ff6e40", font: "mono" },
        accentColor: "#00c6ff",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:cyber-glitch"], volume: 1 }
    }
  },

  // Group 9: Horror-lite
  {
    schema: 1,
    id: "midnight-curse",
    name: "Midnight Curse",
    description: "Eerie supernatural banishment with dark gothic thunder.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["horror", "dark", "gothic"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#2b1055", "#7597de"] },
        text: { main: "CURSE BANISHED", sub: "THE ENTITY RECOILS · {runtimePercentile}%", subFallback: "THE ENTITY RECOILS · {difficulty}", color: "#ffffff", font: "serif" },
        accentColor: "#b388ff",
        image: { src: "assets/images/skull.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(43, 16, 85, 0.3)" },
      sound: { sources: ["builtin:thunder"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#0f051d", "#2d0b38"] },
        text: { main: "SOUL CONSUMED", sub: "{verdictLabel}", color: "#ff5252", font: "serif" },
        accentColor: "#ea80fc",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.5)" },
      sound: { sources: ["builtin:dramatic-sting"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "haunted-crypt",
    name: "Haunted Crypt",
    description: "Survival of ancient subterranean chambers with pulsing heartbeat.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["horror", "crypt", "shadows"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#191919", "#348ac7"] },
        text: { main: "SANCTUARY FOUND", sub: "SURVIVED THE CRYPT · {difficulty}", subFallback: "SURVIVED THE CRYPT", color: "#ffffff", font: "brush" },
        accentColor: "#80d8ff",
        image: { src: "assets/images/skull.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(52, 138, 199, 0.2)" },
      sound: { sources: ["builtin:heartbeat"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#050505", "#1a0000"] },
        text: { main: "HAUNTED ETERNALLY", sub: "{verdictLabel}", color: "#ff1744", font: "brush" },
        accentColor: "#d50000",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.55)" },
      sound: { sources: ["builtin:dramatic-sting"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "blood-moon",
    name: "Blood Moon",
    description: "Ominous midnight lunar eclipse conquered by late night grinders.",
    author: "LeetCode Effects",
    version: "1.0.0",
    unlock: "night_owl",
    tags: ["horror", "blood", "night"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#4a0000", "#b71c1c", "#ff1744"] },
        text: { main: "BLOOD MOON SURVIVED", sub: "MIDNIGHT MASTER · {runtimePercentile}%", subFallback: "MIDNIGHT MASTER · {difficulty}", color: "#ffffff", font: "serif" },
        accentColor: "#ff8a80",
        image: { src: "assets/images/skull.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(183, 28, 28, 0.35)" },
      sound: { sources: ["builtin:thunder"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#110000", "#220000"] },
        text: { main: "FELL TO THE NIGHT", sub: "{verdictLabel}", color: "#ff5252", font: "serif" },
        accentColor: "#ff1744",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.55)" },
      sound: { sources: ["builtin:heartbeat"], volume: 1 }
    }
  },

  // Group 10: Nature and zen
  {
    schema: 1,
    id: "zen-garden",
    name: "Zen Garden",
    description: "Peaceful bamboo grove and raked stone meditation.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["zen", "nature", "peace"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#2e7d32", "#43a047", "#81c784"] },
        text: { main: "悟り ENLIGHTENED", sub: "MINDFUL SOLUTION · {difficulty}", subFallback: "MINDFUL SOLUTION", color: "#ffffff", font: "brush" },
        accentColor: "#c8e6c9",
        image: { src: "assets/images/bamboo.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(46, 125, 50, 0.2)" },
      sound: { sources: ["builtin:zen-gong"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#424242", "#616161"] },
        text: { main: "無念 DISTRACTED", sub: "{verdictLabel}", color: "#e0e0e0", font: "brush" },
        accentColor: "#81c784",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "sakura-breeze",
    name: "Sakura Breeze",
    description: "Gentle spring cherry blossoms fluttering in the soft sunlight.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["zen", "sakura", "spring"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#f48fb1", "#f8bbd0", "#ffffff"] },
        text: { main: "桜満開 FULL BLOOM", sub: "HARMONIOUS CODE · {runtimePercentile}%", subFallback: "HARMONIOUS CODE · {difficulty}", color: "#880e4f", font: "serif" },
        accentColor: "#ad1457",
        image: { src: "assets/images/sakura.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(244, 143, 177, 0.25)" },
      sound: { sources: ["builtin:magic-sparkle"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#4a3f44", "#2e272a"] },
        text: { main: "散る花 FALLEN PETALS", sub: "{verdictLabel}", color: "#f8bbd0", font: "serif" },
        accentColor: "#f48fb1",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "monsoon-rain",
    name: "Monsoon Rain",
    description: "Rejuvenating downpour leaving lush green earth and clear skies.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["zen", "rain", "hindi"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#00695c", "#00897b", "#4db6ac"] },
        text: { main: "सुखद समाधान", sub: "CLEAR SKIES · BEATS {runtimePercentile}%", subFallback: "CLEAR SKIES · {difficulty}", color: "#ffffff", font: "clean" },
        accentColor: "#80cbc4",
        image: { src: "assets/images/bamboo.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(0, 137, 123, 0.2)" },
      sound: { sources: ["builtin:zen-gong"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#37474f", "#263238"] },
        text: { main: "तूफान THUNDERSTORM", sub: "{verdictLabel}", color: "#ffab91", font: "clean" },
        accentColor: "#ff7043",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },

  // Group 11: Comedy and meme-style
  {
    schema: 1,
    id: "party-horn",
    name: "Party Horn",
    description: "Airhorn blast and confetti explosions for accidental geniuses.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["comedy", "meme", "party"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ff007f", "#ffea00", "#00e5ff"] },
        text: { main: "TASK FAILED SUCCESSFULLY", sub: "DID IT ON ACCIDENT · {runtimePercentile}%", subFallback: "DID IT ON ACCIDENT · {difficulty}", color: "#000000", font: "impact" },
        accentColor: "#ff007f",
        image: null,
        speedLines: true
      },
      overlay: { tint: "rgba(255, 234, 0, 0.25)" },
      sound: { sources: ["builtin:airhorn-burst"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#333333", "#555555"] },
        text: { main: "BRUH MOMENT", sub: "{verdictLabel}", color: "#ffffff", font: "impact" },
        accentColor: "#ff5252",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:sad-trombone"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "record-scratch-comedy",
    name: "Record Scratch",
    description: "Hilarious freeze-frame comedown when a clutch solution passes.",
    author: "LeetCode Effects",
    version: "1.0.0",
    unlock: "comeback",
    tags: ["comedy", "record", "clutch"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ffab00", "#ff6d00"] },
        text: { main: "HOLD UP... IT WORKED?!", sub: "COMEBACK VICTORY · {difficulty}", subFallback: "COMEBACK VICTORY", color: "#000000", font: "impact" },
        accentColor: "#ffffff",
        image: null,
        speedLines: true
      },
      overlay: { tint: "rgba(255, 171, 0, 0.25)" },
      sound: { sources: ["builtin:record-scratch"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#212121", "#424242"] },
        text: { main: "WAMP WAMP...", sub: "{verdictLabel}", color: "#ffffff", font: "impact" },
        accentColor: "#ff6d00",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:sad-trombone"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "speedrunner-doge",
    name: "Speedrunner Doge",
    description: "Much algorithm. Very speed. Wow.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["comedy", "doge", "speed"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ffd54f", "#ffb300"] },
        text: { main: "MUCH RUNTIME. VERY O(1).", sub: "SUCH ALGORITHM · BEATS {runtimePercentile}%", subFallback: "SUCH ALGORITHM · {difficulty}", color: "#3e2723", font: "impact" },
        accentColor: "#ffffff",
        image: null,
        speedLines: true
      },
      overlay: { tint: "rgba(255, 213, 79, 0.25)" },
      sound: { sources: ["builtin:airhorn-burst"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#757575", "#424242"] },
        text: { main: "VERY TLE. WOW.", sub: "{verdictLabel}", color: "#ffcdd2", font: "impact" },
        accentColor: "#e53935",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:record-scratch"], volume: 1 }
    }
  },

  // Group 12: Hacker terminal
  {
    schema: 1,
    id: "matrix-green",
    name: "Matrix Terminal",
    description: "Classic phosphorus monochrome terminal green stream.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["hacker", "terminal", "matrix"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#001100", "#003b00", "#00ff66"] },
        text: { main: "ACCESS GRANTED [200 OK]", sub: "SYSTEM INFILTRATED · BEATS {runtimePercentile}%", subFallback: "SYSTEM INFILTRATED · {difficulty}", color: "#ffffff", font: "mono" },
        accentColor: "#00ff66",
        image: { src: "assets/images/terminal.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(0, 255, 102, 0.2)" },
      sound: { sources: ["builtin:cyber-glitch"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#110000", "#330000"] },
        text: { main: "SEGMENTATION FAULT", sub: "{verdictLabel}", color: "#ff3333", font: "mono" },
        accentColor: "#ff0000",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:buzzer-deny"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "root-shell",
    name: "Root Shell",
    description: "Superuser elevation for sub-second 99th percentile speed demons.",
    author: "LeetCode Effects",
    version: "1.0.0",
    unlock: "speed_demon",
    tags: ["hacker", "root", "exploit"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#0f2027", "#203a43", "#2c5364"] },
        text: { main: "# ROOT PRIVILEGES GAINED", sub: "SPEED DEMON · BEATS {runtimePercentile}%", subFallback: "SPEED DEMON · {difficulty}", color: "#00ffc8", font: "mono" },
        accentColor: "#00ffc8",
        image: { src: "assets/images/terminal.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(0, 255, 200, 0.2)" },
      sound: { sources: ["builtin:sub-drop"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1a0000", "#330000"] },
        text: { main: "# PERMISSION DENIED", sub: "{verdictLabel}", color: "#ff5252", font: "mono" },
        accentColor: "#ff1744",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:buzzer-deny"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "hex-dump",
    name: "Hex Dump",
    description: "Raw low-level byte stream inspection with glowing memory addresses.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["hacker", "hex", "low-level"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#121212", "#00e676"] },
        text: { main: "0x00: BUFFER PROCESSED", sub: "RETURN CODE 0 · BEATS {runtimePercentile}%", subFallback: "RETURN CODE 0 · {difficulty}", color: "#ffffff", font: "mono" },
        accentColor: "#00e676",
        image: { src: "assets/images/circuit.svg", position: "right" },
        speedLines: false
      },
      overlay: { tint: "rgba(0, 230, 118, 0.18)" },
      sound: { sources: ["builtin:cyber-glitch"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1a1a1a", "#d50000"] },
        text: { main: "0xFF: KERNEL PANIC", sub: "{verdictLabel}", color: "#ffffff", font: "mono" },
        accentColor: "#d50000",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:glitch"], volume: 1 }
    }
  },

  // Group 13: Seasonal
  {
    schema: 1,
    id: "halloween-spooky",
    name: "Spooky Jack",
    description: "Autumn jack-o'-lantern grin with eerie glowing orange embers.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["seasonal", "halloween", "pumpkin"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ff6f00", "#ff3d00", "#212121"] },
        text: { main: "TREAT ACQUIRED!", sub: "NO TRICKS TODAY · BEATS {runtimePercentile}%", subFallback: "NO TRICKS TODAY · {difficulty}", color: "#ffffff", font: "brush" },
        accentColor: "#ff9100",
        image: { src: "assets/images/pumpkin.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 111, 0, 0.28)" },
      sound: { sources: ["builtin:thunder"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#1b0000", "#311b92"] },
        text: { main: "TRICKED & TRAPPED!", sub: "{verdictLabel}", color: "#ffab40", font: "brush" },
        accentColor: "#ff3d00",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.5)" },
      sound: { sources: ["builtin:dramatic-sting"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "winter-blizzard",
    name: "Winter Blizzard",
    description: "Crystalline snowstorm summit with sharp arctic blue hues.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["seasonal", "winter", "ice"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#e1f5fe", "#81d4fa", "#0288d1"] },
        text: { main: "FROST PEAK CONQUERED", sub: "ICE COLD LOGIC · BEATS {runtimePercentile}%", subFallback: "ICE COLD LOGIC · {difficulty}", color: "#01579b", font: "clean" },
        accentColor: "#ffffff",
        image: { src: "assets/images/snowflake.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(129, 212, 250, 0.25)" },
      sound: { sources: ["builtin:magic-sparkle"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#263238", "#37474f"] },
        text: { main: "AVALANCHE", sub: "{verdictLabel}", color: "#b0bec5", font: "clean" },
        accentColor: "#81d4fa",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:defeat-down"], volume: 1 }
    }
  },
  {
    schema: 1,
    id: "spring-festival",
    name: "Spring Festival",
    description: "Celebration of new beginnings, warm blossoms, and vibrant renewal.",
    author: "LeetCode Effects",
    version: "1.0.0",
    tags: ["seasonal", "spring", "festival"],
    accepted: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#ff4081", "#ff80ab", "#ffe57f"] },
        text: { main: "वसंत उत्सव / FIESTA!", sub: "NEW BEGINNINGS · BEATS {runtimePercentile}%", subFallback: "NEW BEGINNINGS · {difficulty}", color: "#880e4f", font: "brush" },
        accentColor: "#ffffff",
        image: { src: "assets/images/sakura.svg", position: "right" },
        speedLines: true
      },
      overlay: { tint: "rgba(255, 64, 129, 0.22)" },
      sound: { sources: ["builtin:fanfare"], volume: 1 }
    },
    rejected: {
      strip: {
        background: { type: "gradient", angle: 90, stops: ["#4e342e", "#3e2723"] },
        text: { main: "WILTING BLOSSOM", sub: "{verdictLabel}", color: "#ff80ab", font: "brush" },
        accentColor: "#ff4081",
        image: null,
        speedLines: false
      },
      overlay: { tint: "rgba(0, 0, 0, 0.45)" },
      sound: { sources: ["builtin:sad-trombone"], volume: 1 }
    }
  }
];

const targetDir = resolve('themes/presets');
for (const p of presets) {
  const file = resolve(targetDir, `${p.id}.json`);
  writeFileSync(file, JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${p.id}.json`);
}
