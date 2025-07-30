# Data Models and APIs

## Data Models

**File-Based Game Data** (no database):
- **Adversary Data**: See `src/data/combat/adversary-stats.json` - Official tier/type stats
- **Battle Points**: See `src/data/combat/battle-points.ts` - Encounter balancing
- **Loot Tables**: See `src/data/loot/items.ts` and `consumables.ts` - Treasure generation
- **Type Definitions**: See `src/types/` - Complete TypeScript coverage

## API Specifications

**Internal Component APIs**:
- **Tool Interface**: See `src/config/tools.ts` - Tool registration contract
- **State Management**: See `src/contexts/` - Context provider patterns
- **Game Utilities**: See `src/lib/` - Pure function interfaces
- **No External APIs**: Fully self-contained static application 