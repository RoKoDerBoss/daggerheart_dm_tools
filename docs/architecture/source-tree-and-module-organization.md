# Source Tree and Module Organization

## Project Structure (Actual)

```text
daggerheart_dm_tools/
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── layout.tsx           # Root layout with global providers
│   │   ├── globals.css          # CSS variables and base styles
│   │   ├── page.tsx             # Homepage with tool showcase
│   │   └── tools/[toolName]/    # Dynamic tool routing
│   ├── components/
│   │   ├── ui/                  # shadCN base components (DO NOT MODIFY - USE ONLY)
│   │   ├── tools/               # Tool implementations (MAIN DEVELOPMENT AREA)
│   │   ├── dice/                # Dice system integration
│   │   ├── Fantasy*.tsx         # Custom themed wrappers (wrap shadCN components only)
│   │   └── [Various].tsx        # Layout and utility components (use shadCN base)
│   ├── config/
│   │   └── tools.ts             # **CRITICAL** - Tool registry system
│   ├── contexts/                # React Context providers
│   │   ├── DiceContext.tsx      # Global dice rolling state
│   │   └── EncounterContext.tsx # Complex encounter state management
│   ├── data/                    # **GAME DATA** - JSON files with TypeScript
│   │   ├── combat/              # Adversary stats, battle points, features
│   │   └── loot/                # Items and consumables
│   ├── hooks/                   # Custom React hooks
│   ├── lib/                     # **CORE UTILITIES** - Game logic
│   │   ├── dice-utils.ts        # Complex dice mechanics
│   │   ├── monster-utils.ts     # Monster generation algorithms
│   │   └── encounter-utils.ts   # Encounter management
│   ├── types/                   # TypeScript definitions
│   ├── utils/                   # Generic utilities
│   └── test/                    # Comprehensive testing suite
├── docs/                        # **EXTENSIVE DOCUMENTATION**
├── public/                      # Static assets
├── scripts/                     # Build and deployment scripts
└── [Config Files]               # Build, deployment, and tool configs
```

## Key Modules and Their Purpose

- **Tool Registration System**: `src/config/tools.ts` - Central registry enabling dynamic routing
- **Game Data Management**: `src/data/` - Official Daggerheart rules as structured JSON
- **Component Architecture**: `src/components/` - Strictly layered system (shadCN base ONLY → Fantasy wrappers → Tools)
- **State Management**: `src/contexts/` - Complex state with undo/redo and persistence
- **Business Logic**: `src/lib/` - Pure functions implementing game mechanics
- **Utility Layer**: `src/utils/data-access.ts` - Abstraction over data operations 