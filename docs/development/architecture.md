# Architecture Overview

This document provides a comprehensive overview of the Daggerheart DM Tools architecture, design patterns, and key architectural decisions.

## High-Level Architecture

The application follows a **modern Next.js 15 architecture** with static export capabilities, built for scalability and maintainability.

### Technology Stack

- **Framework**: Next.js 15 with App Router
- **Runtime**: React 19 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Components**: shadCN/ui with Radix UI primitives
- **Build**: Static export for deployment
- **Testing**: Jest with React Testing Library

## Core Architecture Patterns

### 1. Tool Registration System

**Central Pattern**: Tools are centrally managed through a registry system.

```typescript
// src/config/tools.ts
export const TOOLS_REGISTRY: Record<string, Tool> = {
  'monster-builder': {
    id: 'monster-builder',
    name: 'Monster Builder',
    component: 'MonsterBuilderComponent',
    // ... other metadata
  }
}
```

**Benefits**:
- Automatic routing via `[toolName]/page.tsx`
- Centralized metadata management
- Easy tool discovery and navigation
- Consistent tool interface

### 2. Component Architecture

**Layered Component System**:

```
UI Foundation (shadCN/ui)
    ↓
Fantasy Components (themed wrappers)
    ↓
Tool Components (business logic)
    ↓
Layout Components (page structure)
```

**Key Principles**:
- **Composition over inheritance**
- **Single responsibility principle**
- **Consistent styling patterns**
- **Accessibility-first design**

### 3. Data Management

**Pattern**: JSON-based data with TypeScript safety

```typescript
// Data Flow
JSON Files (src/data/) → Utility Functions (src/lib/) → Components
```

**Structure**:
- `src/data/combat/` - Monster stats, battle points
- `src/data/loot/` - Items and consumables
- `src/lib/` - Processing utilities
- `src/types/` - TypeScript definitions

### 4. Styling System

**Pattern**: Utility-first with systematic theming

```css
/* CSS Variables for theming */
:root {
  --accent: #fbbf24;
  --background: /* dark theme */;
  --foreground: /* light text */;
}
```

**Benefits**:
- Consistent theming across components
- Easy theme switching capability
- Maintainable color system
- Responsive design patterns

## Directory Structure Deep Dive

### `/src/app/` - Next.js App Router

```
app/
├── globals.css         # Global styles and CSS variables
├── layout.tsx          # Root layout with navigation
├── page.tsx            # Homepage
├── not-found.tsx       # 404 page
└── tools/
    ├── [toolName]/
    │   └── page.tsx    # Dynamic tool routing
    └── page.tsx        # Tools overview page
```

**Key Features**:
- **Dynamic routing** for tools
- **Static generation** for all routes
- **Consistent layouts** across pages
- **SEO optimization** with metadata

### `/src/components/` - Component Library

```
components/
├── ui/                 # shadCN base components
│   ├── button.tsx      # Button primitives
│   ├── card.tsx        # Card components
│   └── ...
├── tools/              # Tool implementations
│   ├── MonsterBuilderComponent.tsx
│   ├── LootGeneratorComponent.tsx
│   └── ...
├── Fantasy*.tsx        # Themed component wrappers
├── ToolLayout.tsx      # Tool page layout
└── Navbar.tsx          # Navigation
```

**Design Principles**:
- **Reusable components** with consistent APIs
- **Accessible by default** with ARIA labels
- **Mobile-first responsive** design
- **TypeScript enforced** prop validation

### `/src/lib/` - Business Logic

```
lib/
├── monster-utils.ts    # Monster generation logic
├── dice-utils.ts       # Dice rolling utilities
├── encounter-utils.ts  # Encounter management
└── utils.ts            # General utilities
```

**Patterns**:
- **Pure functions** for game logic
- **Type-safe interfaces** for all data
- **Testable utilities** with clear inputs/outputs
- **Game rule compliance** with official mechanics

### `/src/data/` - Game Data

```
data/
├── combat/
│   ├── adversary-stats.json     # Official monster stats
│   ├── adversary-features.json  # Monster abilities
│   └── battle-points.ts         # Point calculation rules
└── loot/
    ├── items.ts                 # Item definitions
    └── consumables.ts           # Consumable items
```

**Data Principles**:
- **JSON for static data** (monster stats, items)
- **TypeScript for logic** (calculations, rules)
- **Official game compliance** with source material
- **Extensible structure** for future content

## Key Design Decisions

### 1. Static Export Strategy

**Decision**: Use Next.js static export for deployment

**Benefits**:
- **Fast loading** - No server-side processing
- **Easy deployment** - Works on any static host
- **Reliable performance** - Consistent load times
- **Cost effective** - No server infrastructure needed

**Trade-offs**:
- No server-side features (API routes, etc.)
- All data must be bundled at build time

### 2. Tool Registration Pattern

**Decision**: Central registry with dynamic routing

**Benefits**:
- **Automatic routing** - No manual route configuration
- **Consistent metadata** - All tools have same interface
- **Easy navigation** - Automatic menu generation
- **Scalable architecture** - Easy to add new tools

**Implementation**:
```typescript
// Tools are automatically routed to /tools/[toolName]
// Component mapping handled in page.tsx
```

### 3. Component Architecture

**Decision**: Layered component system with shadCN/ui

**Benefits**:
- **Consistency** - All components share base styling
- **Maintainability** - Clear separation of concerns
- **Accessibility** - Built-in ARIA support
- **Customization** - Easy to theme and modify

**Pattern**:
```typescript
// Base component (shadCN)
import { Button } from '@/components/ui/button'

// Fantasy wrapper (themed)
import { FantasyButton } from '@/components/FantasyButton'

// Tool usage
<FantasyButton onClick={handleAction}>
  Generate Monster
</FantasyButton>
```

### 4. Data Management Strategy

**Decision**: JSON files with TypeScript utilities

**Benefits**:
- **Type safety** - Full TypeScript coverage
- **Performance** - Data bundled at build time
- **Maintainability** - Clear separation of data and logic
- **Extensibility** - Easy to add new content

**Pattern**:
```typescript
// Data definition
interface MonsterStats { /* ... */ }

// Utility function
export function generateMonster(type: string): MonsterStats {
  // Processing logic
}

// Component usage
const monster = generateMonster('bruiser')
```

## Performance Considerations

### 1. Build Optimization

- **Code splitting** - Automatic by Next.js
- **Tree shaking** - Unused code elimination
- **Static generation** - Pre-built pages
- **Asset optimization** - Automatic image/CSS optimization

### 2. Runtime Performance

- **React 19 features** - Concurrent rendering
- **Memoization** - Strategic use of React.memo
- **Lazy loading** - Component-level code splitting
- **Efficient re-renders** - Optimized state management

### 3. Bundle Size Management

- **Selective imports** - Import only needed components
- **Dynamic imports** - Load tools on demand
- **Asset optimization** - Optimized images and fonts
- **Dead code elimination** - Unused code removal

## Security Considerations

### 1. Static Site Security

- **No server vulnerabilities** - Static files only
- **CSP headers** - Content Security Policy
- **HTTPS enforcement** - Secure connections
- **Input validation** - Client-side sanitization

### 2. Data Integrity

- **TypeScript validation** - Compile-time checks
- **Input sanitization** - User input cleaning
- **Error boundaries** - Graceful error handling
- **Data validation** - Runtime type checking

## Testing Strategy

### 1. Component Testing

```typescript
// Jest + React Testing Library
import { render, screen } from '@testing-library/react'
import { MonsterBuilderComponent } from '@/components/tools/MonsterBuilderComponent'

test('renders monster builder', () => {
  render(<MonsterBuilderComponent />)
  expect(screen.getByText('Generate Monster')).toBeInTheDocument()
})
```

### 2. Utility Testing

```typescript
// Pure function testing
import { generateMonster } from '@/lib/monster-utils'

test('generates valid monster', () => {
  const monster = generateMonster('bruiser', 2)
  expect(monster.type).toBe('bruiser')
  expect(monster.tier).toBe(2)
})
```

### 3. Integration Testing

- **End-to-end workflows** - Complete user journeys
- **Cross-component integration** - Component interactions
- **Data flow testing** - Data processing pipelines
- **Accessibility testing** - WCAG compliance

## Scalability Patterns

### 1. Adding New Tools

1. **Define tool** in `src/config/tools.ts`
2. **Create component** in `src/components/tools/`
3. **Add routing** in `src/app/tools/[toolName]/page.tsx`
4. **Update navigation** (automatic from registry)

### 2. Extending Data

1. **Add JSON files** to `src/data/`
2. **Create utilities** in `src/lib/`
3. **Define types** in `src/types/`
4. **Update components** to use new data

### 3. Theme Customization

1. **Update CSS variables** in `globals.css`
2. **Modify component variants** in shadCN components
3. **Extend fantasy components** for new themes
4. **Test across all tools** for consistency

## Future Architecture Considerations

### 1. Potential Enhancements

- **Database integration** - For user data persistence
- **API routes** - For dynamic content
- **Authentication** - For user accounts
- **Real-time features** - WebSocket integration

### 2. Migration Strategies

- **Incremental updates** - Gradual feature additions
- **Backwards compatibility** - Maintain existing APIs
- **Data migration** - Structured data updates
- **Component evolution** - Gradual component improvements

This architecture provides a solid foundation for the Daggerheart DM Tools while maintaining flexibility for future enhancements and scalability.