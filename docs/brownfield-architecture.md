# Daggerheart DM Tools Brownfield Architecture Document

## Introduction

This document captures the **CURRENT STATE** of the Daggerheart DM Tools codebase, including technical debt, workarounds, and real-world patterns. It serves as a reference for AI agents working on enhancements and understanding the existing system constraints.

### Document Scope

**Comprehensive documentation of entire Daggerheart DM Tools system** - This covers all tools, components, data structures, and patterns currently implemented in the mature Next.js 15 platform.

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| December 2024 | 1.0 | Initial brownfield analysis | Business Analyst |

## Quick Reference - Key Files and Entry Points

### Critical Files for Understanding the System

- **Main Entry**: `src/app/layout.tsx` - Root layout with fantasy theming
- **Configuration**: `src/config/tools.ts` - Tool registry and routing system
- **Core Business Logic**: `src/lib/monster-utils.ts`, `src/lib/dice-utils.ts`, `src/lib/encounter-utils.ts`
- **Game Data Definitions**: `src/data/combat/`, `src/data/loot/`
- **Component Patterns**: `src/components/tools/` - All tool implementations
- **State Management**: `src/contexts/EncounterContext.tsx`, `src/contexts/DiceContext.tsx`
- **Utility Patterns**: `src/utils/data-access.ts` - Data access abstractions

### Key Algorithms and Complex Logic

- **Monster Generation**: `src/lib/monster-utils.ts` - Official Daggerheart adversary tables
- **Dice Rolling**: `src/lib/dice-utils.ts` - Complex advantage/disadvantage/critical mechanics
- **Battle Points**: `src/data/combat/battle-points.ts` - Encounter balancing calculations
- **Encounter State**: `src/contexts/EncounterContext.tsx` - Complex reducer with undo/redo

## High Level Architecture

### Technical Summary

**Architecture Type**: Modern Next.js 15 Static Export SPA  
**Deployment Model**: Static hosting on Netlify with edge optimizations  
**Data Strategy**: JSON-based with TypeScript utilities (no database)  
**State Management**: React Context + Reducers for complex tools, local state for simple tools  
**Component Strategy**: shadCN/ui ONLY + Custom Fantasy wrappers + Tool components (NO custom UI components)

### Actual Tech Stack

| Category | Technology | Version | Notes |
|----------|------------|---------|--------|
| Runtime | Node.js | ^18.18.0 \|\| >=20.0.0 | **Critical constraint for build** |
| Framework | Next.js | 15.x | App Router, React 19, static export |
| Language | TypeScript | Latest | **100% TypeScript coverage required** |
| Styling | Tailwind CSS | 3.4.17 | **v3 only - v4 breaks shadCN** |
| Components | shadCN/ui | Latest | **Radix UI primitives required** |
| Icons | Lucide React | Latest | **Consistent iconography** |
| Testing | Jest | Latest | **60% coverage, mobile-focused** |
| Fonts | Google Fonts | N/A | Inter + Cormorant Upright |

### Repository Structure Reality Check

- **Type**: Single repository (monorepo structure)
- **Package Manager**: npm (lock file committed)
- **Build Tool**: Next.js 15 built-in (webpack under hood)
- **Notable**: Static export configuration in `next.config.js`

## Source Tree and Module Organization

### Project Structure (Actual)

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

### Key Modules and Their Purpose

- **Tool Registration System**: `src/config/tools.ts` - Central registry enabling dynamic routing
- **Game Data Management**: `src/data/` - Official Daggerheart rules as structured JSON
- **Component Architecture**: `src/components/` - Strictly layered system (shadCN base ONLY → Fantasy wrappers → Tools)
- **State Management**: `src/contexts/` - Complex state with undo/redo and persistence
- **Business Logic**: `src/lib/` - Pure functions implementing game mechanics
- **Utility Layer**: `src/utils/data-access.ts` - Abstraction over data operations

## Data Models and APIs

### Data Models

**File-Based Game Data** (no database):
- **Adversary Data**: See `src/data/combat/adversary-stats.json` - Official tier/type stats
- **Battle Points**: See `src/data/combat/battle-points.ts` - Encounter balancing
- **Loot Tables**: See `src/data/loot/items.ts` and `consumables.ts` - Treasure generation
- **Type Definitions**: See `src/types/` - Complete TypeScript coverage

### API Specifications

**Internal Component APIs**:
- **Tool Interface**: See `src/config/tools.ts` - Tool registration contract
- **State Management**: See `src/contexts/` - Context provider patterns
- **Game Utilities**: See `src/lib/` - Pure function interfaces
- **No External APIs**: Fully self-contained static application

## Technical Debt and Known Issues

### Current Technical Debt

1. **Performance**: Encounter builder with 5-8 monsters can impact performance on low-end devices
   - **Impact**: React.memo used but complex reducer causes re-renders
   - **Workaround**: Optimized with useCallback and strategic memoization
   - **Location**: `src/contexts/EncounterContext.tsx`

2. **Bundle Size**: Dice utilities import all functions even when only some are needed
   - **Impact**: Slightly larger bundle than optimal
   - **Workaround**: Dynamic imports used in DiceRoller component
   - **Location**: `src/lib/dice-utils.ts`

3. **Type Safety**: Some data access patterns use type assertions
   - **Impact**: Potential runtime errors with malformed data
   - **Workaround**: Validation functions in `src/utils/data-access.ts`
   - **Location**: Various data access points

### Workarounds and Gotchas

- **shadCN Components ONLY**: **NEVER** create custom UI components - always use shadCN/ui components
- **Static Export**: `next.config.js` conditionally enables static export for production only
- **Image Optimization**: Custom loader required due to static export constraints
- **CSS Variables**: Must use CSS custom properties, not dynamic Tailwind classes
- **Font Loading**: Cormorant Upright requires explicit variable definition in layout
- **Touch Targets**: All interactive elements must be minimum 44px for mobile compliance

### Performance Considerations

- **Bundle Analysis**: Current total size ~65KB gzipped (excellent)
- **Render Performance**: Maintains 60fps on iPhone SE (lowest target)
- **Memory Usage**: Roll history limited to 50 entries to prevent memory bloat
- **Critical Path**: Essential tools load first, complex tools load on-demand

## Integration Points and External Dependencies

### External Services

| Service | Purpose | Integration Type | Key Files |
|---------|---------|------------------|-----------|
| Google Fonts | Typography | CDN | `src/app/layout.tsx` |
| Netlify | Hosting | Static files | `netlify.toml` |

**No External APIs**: System is fully self-contained for offline gaming sessions.

### Internal Integration Points

- **Tool Registration**: Central registry enables automatic routing and navigation
- **State Management**: Context providers enable tool intercommunication
- **Component System**: shadCN base → Fantasy wrappers → Tool components
- **Data Flow**: JSON files → Utility functions → Components → User interface

## Development and Deployment

### Local Development Setup

**Working Steps**:
```bash
# 1. Clone and install (Node.js 18+ required)
npm install

# 2. Start development server
npm run dev

# 3. Test on mobile viewport (required)
# Open browser dev tools, test mobile viewport

# 4. Run tests
npm run test
```

**Known Development Issues**:
- **Port 3000 Conflicts**: Use `npm run dev -- --port 3001` if needed
- **Node Modules**: Sometimes need to clear and reinstall for font loading
- **Build Cache**: Run `npm run clean` before production builds

### Build and Deployment Process

**Build Commands**:
- `npm run build` - Production build with static export (creates `out/` directory)
- `npm run netlify:build` - Clean build specifically for Netlify
- `npm run verify:netlify` - Validates build for deployment

**Deployment**:
- **Target**: Netlify static hosting
- **Process**: Automatic deployment from Git push
- **Configuration**: See `netlify.toml` for redirects and headers

## Testing Reality

### Current Test Coverage

- **Unit Tests**: Core utility functions (dice-utils, monster-utils)
- **Integration Tests**: Component interactions and data flow
- **E2E Tests**: Full user workflows across device profiles
- **Performance Tests**: Mobile device performance validation
- **Accessibility Tests**: WCAG 2.1 AA compliance validation

### Running Tests

```bash
npm test                    # Unit and integration tests
npm run test:coverage       # Coverage report
npm run build && npm run verify:netlify  # Deployment validation
```

**Test Quality**: Comprehensive test suite focusing on mobile performance and accessibility compliance.

## Critical Constraints for AI Agents

> ⚠️ **CRITICAL COMPONENT CONSTRAINT**: This project uses ONLY shadCN/ui components for all UI elements. **DO NOT create custom buttons, inputs, cards, or any other UI components from scratch.** Always use the existing shadCN components in `src/components/ui/` and wrap them with Fantasy-themed wrappers when needed. This ensures design consistency, accessibility compliance, and maintainability.

### Must-Follow Patterns

1. **Tool Registration**: New tools MUST be added to `src/config/tools.ts` first
2. **Component Layering**: Always use shadCN base → Fantasy wrapper → Tool component
3. **shadCN Components ONLY**: **CRITICAL** - Use ONLY shadCN/ui components, never create custom UI components from scratch
4. **TypeScript**: 100% coverage required, no `any` types permitted
5. **Mobile-First**: All new features must work on 320px width devices
6. **Touch Targets**: Minimum 44px for all interactive elements
7. **Accessibility**: WCAG 2.1 AA compliance mandatory

### Game Rule Compliance

- **Official Data**: All stats and calculations must match official Daggerheart rules
- **Data Sources**: Use only data files in `src/data/` - DO NOT create new data
- **Calculations**: Implement exactly as specified in Core Rulebook
- **Type System**: Respect tier/type classifications strictly

### Technology Constraints

- **Next.js 15**: App Router only, no Pages Router
- **Tailwind v3**: Do not upgrade to v4 (breaks shadCN compatibility)
- **Static Export**: No server-side features, client-side only
- **React 19**: Use latest patterns but maintain compatibility

## Common Patterns for AI Agents

### Adding a New Tool

1. **Register Tool**: Add to `src/config/tools.ts`
```typescript
'new-tool': {
  id: 'new-tool',
  name: 'New Tool',
  description: 'Tool description',
  icon: '🎯',
  category: TOOL_CATEGORIES.UTILITIES,
  status: 'active',
  features: ['Feature 1', 'Feature 2'],
  component: 'NewToolComponent'
}
```

2. **Create Component**: `src/components/tools/NewToolComponent.tsx`
```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
// Import ONLY shadCN components, never create custom UI

export default function NewToolComponent() {
  return (
    <Card className="p-8">
      <CardContent>
        {/* Use ONLY shadCN components: Button, Input, Card, etc. */}
        <Button variant="default" className="mb-4">
          Tool Action
        </Button>
        <Input placeholder="Enter value..." />
        {/* NO custom buttons, inputs, or UI components */}
      </CardContent>
    </Card>
  )
}
```

3. **Update Routing**: Tool automatically appears in navigation and routes

### Available Components (shadCN ONLY)

**✅ ALLOWED - shadCN/ui components** (always import from `@/components/ui/`):
- `Button` - All variants (default, outline, ghost, etc.)
- `Card`, `CardContent`, `CardHeader`, `CardTitle`, `CardFooter`
- `Input`, `Label`, `Checkbox`, `Select`
- `Badge`, `Alert`, `Progress`, `Separator`
- `Dialog`, `Popover`, `Tooltip`, `Collapsible`
- `Tabs`, `TabsContent`, `TabsList`, `TabsTrigger`
- All other components in `src/components/ui/`

**❌ FORBIDDEN - Custom UI components**:
- NO custom `<button>` elements (use `Button`)
- NO custom `<input>` elements (use `Input`)
- NO custom `<div>` cards (use `Card`)
- NO custom modals (use `Dialog`)
- NO custom dropdowns (use `Select` or `DropdownMenu`)
- NO CSS-only UI components

### Extending Existing Tools

- **Follow Existing Patterns**: Study similar tools for state management approach
- **Use Existing Utilities**: Leverage `src/lib/` functions for game mechanics
- **shadCN Components Only**: Never create custom UI, always use shadCN base components
- **Maintain Performance**: Use React.memo and useCallback for expensive operations
- **Test Mobile**: Always test on actual mobile devices or realistic viewports

### Working with Game Data

- **Read Data**: Import from `src/data/` files
- **Process Data**: Use utilities in `src/lib/` 
- **Type Safety**: Always use provided TypeScript interfaces
- **Validation**: Use validation functions from `src/utils/data-access.ts`

## Performance and Mobile Considerations

### Performance Thresholds

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| Render Time | <10ms | <16ms | ≥50ms |
| Memory Usage | <5MB | <10MB | ≥20MB |
| Interaction Latency | <50ms | <100ms | ≥300ms |
| Bundle Size | <50KB | <100KB | ≥200KB |

### Mobile Optimization

- **Touch Targets**: Minimum 44px × 44px
- **Responsive Design**: Mobile-first approach
- **Performance**: Tested on iPhone SE (lowest-end target)
- **Offline Support**: Works without internet connection
- **Battery Optimization**: Efficient animations and interactions

## Appendix - Useful Commands and Scripts

### Frequently Used Commands

```bash
npm run dev                 # Start development server
npm run build              # Production build
npm run test               # Run test suite
npm run lint               # Check code quality
npm run type-check         # TypeScript validation
npm run clean              # Clear build cache
npm run netlify:build      # Clean production build
npm run verify:netlify     # Validate deployment readiness
```

### Debugging and Troubleshooting

- **Build Issues**: Check `scripts/verify-build.js` output for detailed diagnostics
- **Performance**: Use built-in performance test components in `src/test/dice/`
- **Mobile Issues**: Test with actual devices or accurate viewport simulation
- **Type Errors**: Ensure all game data files have proper TypeScript definitions

### Adding Documentation

- **Location**: All documentation goes in `docs/` directory (NOT root)
- **Categories**: Use existing subdirectories (development/, game-systems/, etc.)
- **Format**: Follow existing markdown patterns
- **Navigation**: Update `docs/README.md` when adding new docs

---

**Remember**: This is a mature, well-architected system with excellent documentation and testing. Focus on understanding existing patterns before making changes, and always maintain the high quality standards already established. 