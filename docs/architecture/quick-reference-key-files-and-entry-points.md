# Quick Reference - Key Files and Entry Points

## Critical Files for Understanding the System

- **Main Entry**: `src/app/layout.tsx` - Root layout with fantasy theming
- **Configuration**: `src/config/tools.ts` - Tool registry and routing system
- **Core Business Logic**: `src/lib/monster-utils.ts`, `src/lib/dice-utils.ts`, `src/lib/encounter-utils.ts`
- **Game Data Definitions**: `src/data/combat/`, `src/data/loot/`
- **Component Patterns**: `src/components/tools/` - All tool implementations
- **State Management**: `src/contexts/EncounterContext.tsx`, `src/contexts/DiceContext.tsx`
- **Utility Patterns**: `src/utils/data-access.ts` - Data access abstractions

## Key Algorithms and Complex Logic

- **Monster Generation**: `src/lib/monster-utils.ts` - Official Daggerheart adversary tables
- **Dice Rolling**: `src/lib/dice-utils.ts` - Complex advantage/disadvantage/critical mechanics
- **Battle Points**: `src/data/combat/battle-points.ts` - Encounter balancing calculations
- **Encounter State**: `src/contexts/EncounterContext.tsx` - Complex reducer with undo/redo 