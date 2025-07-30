# Daggerheart DM Tools Brownfield Enhancement PRD: Encounter Builder

## Intro Project Analysis and Context

### Scope Assessment

This PRD covers a **significant enhancement** to the existing Daggerheart DM Tools project requiring comprehensive planning and multiple coordinated stories. The Encounter Builder represents a major new feature addition that integrates extensively with existing components while adding substantial new functionality.

### Existing Project Overview

**Analysis Source**: IDE-based fresh analysis of loaded project

**Current Project State**: 
Daggerheart DM Tools is a Next.js web application providing RPG tools for Dungeon Masters. Current tools include:
- Monster Builder (MonsterBuilderComponent.tsx)
- Battle Points Calculator (BattlePointsCalculatorComponent.tsx) 
- Loot Generator (LootGeneratorComponent.tsx)
- Fear Tracker (FearTrackerComponent.tsx)
- Dice Rolling system with comprehensive UI components

The project follows a modular tool-based architecture with shared UI components, contexts for state management, and established patterns for mobile-responsive design.

### Available Documentation Analysis

✓ Tech Stack Documentation (Next.js, React, TypeScript, Tailwind, ShadCN)  
✓ Source Tree/Architecture (clear component organization)  
✓ Coding Standards (established in .cursorrules)  
✓ API Documentation (component interfaces documented)  
✓ UX/UI Guidelines (consistent design system in globals.css)  
✓ Technical Debt Documentation (some constraints noted)

### Enhancement Scope Definition

**Enhancement Type**: ☑ New Feature Addition (Encounter Builder as new comprehensive tool)

**Enhancement Description**: Adding a comprehensive Encounter Builder tool that consolidates encounter preparation and live combat management, integrating existing components (Battle Points Calculator, Fear Tracker, Dice Roller) with new monster management, health tracking, and export/import capabilities.

**Impact Assessment**: ☑ Significant Impact (substantial new code with extensive existing component integration)

### Goals and Background Context

**Goals**:
- Reduce DM administrative overhead during combat by 70%
- Integrate all encounter tools into single interface  
- Enhance player experience with visual fear tracker for streaming
- Ensure full mobile functionality
- Eliminate calculation errors through automation
- Improve encounter preparation with export/import

**Background Context**: 
DMs currently juggle multiple separate tools during combat encounters, creating administrative overhead that detracts from gameplay. The Encounter Builder will unify existing tools (Battle Points Calculator, Fear Tracker, Monster Builder integration) with new capabilities (health tracking, status effects, export/import) into a seamless encounter management interface. This builds on the established tool ecosystem while significantly expanding capability.

### Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial Creation | 2024-12-19 | 1.0 | Brownfield PRD adaptation from existing Encounter Builder PRD | PM Agent |

## Requirements

### Functional Requirements

**FR1**: The system must allow DMs to create new encounters with tier selection (1-4) and automatically calculate battle points using existing BattlePointsCalculatorComponent logic

**FR2**: The system must provide real-time battle point adjustments with visual over/under budget indicators that integrate with current battle points calculation patterns

**FR3**: The system must export encounters as human-readable text files and import encounters from text file uploads for cross-session compatibility

**FR4**: The system must allow adversary selection from sidebar interface with multiple instances per monster type within single statblocks

**FR5**: The system must provide individual HP/Stress tracking for each monster instance with clickable circular indicators and hover feedback

**FR6**: The system must display monster type badges with existing color-coding system (Minion=green, Solo=yellow, Standard=gray) from current monster-utils

**FR7**: The system must support inline editing of monster names and stats with immediate visual feedback and auto-calculation based on tier selection

**FR8**: The system must import monster data from MonsterBuilder text exports, with imported stats taking priority over tier-calculated values

**FR9**: The system must integrate existing FearTrackerComponent with increment/decrement controls and popout capability for player streaming

**FR10**: The system must provide comprehensive dice rolling integration using existing DiceRoller component for all monster actions with results in DiceResultCard format

**FR11**: The system must support status effects from predefined dropdown with custom status effect capability, displayed as colored badges

**FR12**: The system must provide undo/redo functionality for all encounter actions with 20-action history stack

### Non-Functional Requirements

**NFR1**: Enhancement must maintain existing performance characteristics and not exceed current memory usage by more than 20% while handling 5-8 monster statblocks

**NFR2**: System must achieve <100ms response time for battle point calculations and HP/Stress updates using debounced calculations

**NFR3**: Mobile interface must maintain 60fps performance on mobile devices with touch targets minimum 44px following existing mobile-first patterns

**NFR4**: System must provide full keyboard navigation and WCAG AA accessibility compliance consistent with existing component standards

**NFR5**: Fear tracker popout must maintain real-time sync via polling mechanism without impacting main interface performance

### Compatibility Requirements

**CR1**: All existing component APIs must remain unchanged - BattlePointsCalculatorComponent, FearTrackerComponent, DiceRoller, and DiceResultCard integration without breaking current functionality

**CR2**: New encounter data models must integrate with existing data structures in /src/data/ without requiring changes to adversary tables or monster utilities

**CR3**: UI consistency must be maintained with existing design system variables (--accent, --background, --foreground) and Tailwind spacing patterns (p-4 sm:p-6, mb-4 sm:mb-6)

**CR4**: Mobile responsive patterns must follow established breakpoints (sm: 640px, md: 768px, lg: 1024px) and existing mobile-first component design

## User Interface Enhancement Goals

### Integration with Existing UI

New Encounter Builder components will integrate seamlessly with the established design system using existing ShadCN components, custom CSS variables, and fantasy-themed styling patterns. The interface will follow the current tool layout patterns with ToolLayout wrapper, consistent navigation via Navbar, and maintain the gold accent/dark purple theme established in globals.css.

### Modified/New Screens and Views

- **New Route**: `/src/app/tools/encounter-builder/page.tsx` (primary encounter management interface)
- **Tool Navigation**: Integration with existing tools menu in Navbar component
- **Mobile Layout**: Responsive design adapting existing mobile patterns for complex encounter data
- **Popout Window**: Fear tracker streaming window for player display integration

### UI Consistency Requirements

- All new components must use existing ShadCN component library and established Tailwind classes
- Monster type badges must integrate with current MONSTER_TYPES color system from monster-utils
- Dice rolling interactions must maintain existing DiceRoller visual feedback patterns
- Form inputs and controls must follow existing form styling from other tools
- Loading states and error handling must match current component patterns

## Technical Constraints and Integration Requirements

### Existing Technology Stack

**Languages**: TypeScript (strict mode), JavaScript  
**Frameworks**: Next.js 14+, React 18+, Tailwind CSS 3.x  
**Database**: Static JSON data files in /src/data/  
**Infrastructure**: Netlify deployment with serverless functions  
**External Dependencies**: ShadCN UI components, React Context for state management

### Integration Approach

**Database Integration Strategy**: Extend existing JSON data structures in /src/data/combat/ for encounter templates and saved encounters using LocalStorage for session persistence

**API Integration Strategy**: Leverage existing utility functions in /src/lib/ (monster-utils.ts, dice-utils.ts) and create new encounter-utils.ts following established patterns

**Frontend Integration Strategy**: Create new EncounterContext following existing DiceContext patterns, implement component hierarchy under /src/components/tools/encounter-builder/ following established tool organization

**Testing Integration Strategy**: Extend existing test patterns in /src/test/ with new encounter-specific test suites following established Jest configuration

### Code Organization and Standards

**File Structure Approach**: 
```
/src/app/tools/encounter-builder/page.tsx
/src/components/tools/encounter-builder/
  ├── EncounterBuilderComponent.tsx
  ├── EncounterHeader.tsx
  ├── EncounterSidebar.tsx
  ├── EncounterWorkspace.tsx
  └── MonsterActions.tsx
/src/contexts/EncounterContext.tsx
/src/hooks/useEncounterState.ts
/src/lib/encounter-utils.ts
/src/types/encounter.ts
```

**Naming Conventions**: Follow existing PascalCase for components, camelCase for functions, kebab-case for files, maintaining established patterns

**Coding Standards**: TypeScript strict mode, functional components with hooks, proper type definitions, React.memo for performance optimization, following existing .cursorrules patterns

**Documentation Standards**: JSDoc comments for complex functions, inline documentation for component props, following existing documentation patterns

### Deployment and Operations

**Build Process Integration**: Standard Next.js build process without additional configuration requirements

**Deployment Strategy**: Netlify automatic deployment via GitHub integration maintaining existing pipeline

**Monitoring and Logging**: Browser console logging for development, following existing error handling patterns

**Configuration Management**: Environment variables through Netlify settings, tool configuration via /src/config/tools.ts extension

### Risk Assessment and Mitigation

**Technical Risks**: 
- Complex state management across multiple monster instances could impact performance
- Real-time fear tracker sync might introduce latency issues
- Mobile layout complexity could affect usability

**Integration Risks**:
- Breaking existing component APIs during integration
- State conflicts between global dice context and encounter context
- Export/import format compatibility with future enhancements

**Deployment Risks**:
- Bundle size increase affecting load times
- Mobile performance degradation with complex encounter data

**Mitigation Strategies**:
- React.memo optimization for all statblock components
- Debounced state updates for performance
- Comprehensive testing of existing component integration
- Progressive enhancement approach for complex features

## Epic and Story Structure

### Epic Approach

**Epic Structure Decision**: Single comprehensive epic with sequential story delivery because this enhancement represents one cohesive feature (Encounter Builder) that integrates multiple existing components into a unified interface. The stories are designed to build incrementally while maintaining existing system integrity at each step.

## Epic 1: Encounter Builder Implementation

**Epic Goal**: Implement a comprehensive Encounter Builder tool that integrates existing DM tools (Battle Points Calculator, Fear Tracker, Dice Roller) with new monster management, health tracking, and export/import capabilities while maintaining full mobile responsiveness and existing functionality.

**Integration Requirements**: Must preserve all existing component functionality, maintain current performance characteristics, follow established mobile-first design patterns, and integrate seamlessly with existing data structures and utility functions.

### Story 1.1: Core Encounter Infrastructure and Context

As a developer,  
I want to establish the foundational encounter management infrastructure,  
so that subsequent features can build on a solid technical foundation.

**Acceptance Criteria**:
1. EncounterContext provides state management for encounter data with TypeScript interfaces
2. Basic encounter model supports tier selection, monster lists, and battle points calculation
3. useEncounterState hook manages encounter CRUD operations with LocalStorage persistence
4. encounter-utils.ts provides utility functions following existing patterns in monster-utils.ts
5. Basic EncounterBuilderComponent renders with tool layout integration
6. Route `/tools/encounter-builder` accessible via existing navigation patterns

**Integration Verification**:
- IV1: All existing tools remain functional and accessible
- IV2: New encounter route integrates with existing Navbar without breaking navigation
- IV3: No performance impact on existing tool loading times

### Story 1.2: Battle Points Integration and Encounter Setup

As a DM,  
I want to create encounters with automatic battle points calculation,  
so that I can ensure balanced encounters using the existing calculation system.

**Acceptance Criteria**:
1. Encounter creation interface with tier selection (1-4) using existing UI patterns
2. Battle points calculation integrates BattlePointsCalculatorComponent logic without duplication
3. Real-time battle points display updates as monsters are added/removed
4. Visual over/under budget indicators following existing design system
5. Battle adjustments interface matches existing Battle Points Calculator functionality
6. Encounter tier affects monster stat auto-calculation using existing monster-utils

**Integration Verification**:
- IV1: Existing Battle Points Calculator tool continues to function independently
- IV2: Battle points calculations match existing calculator results exactly
- IV3: No duplicate code between encounter builder and standalone calculator

### Story 1.3: Monster Selection and Statblock Display

As a DM,  
I want to add monsters to encounters and see their statblocks,  
so that I can build encounters with multiple adversaries.

**Acceptance Criteria**:
1. Sidebar adversary selection interface using existing monster data from /src/data/combat/
2. Monster type badges display with existing color-coding (Minion=green, Solo=yellow, Standard=gray)
3. Multiple instances of same monster type supported within single statblocks (#1, #2, etc.)
4. Monster statblocks display using enhanced MonsterStatBlock component
5. Monster stats auto-calculate based on tier selection using existing monster-utils logic
6. Remove monster functionality with confirmation dialogs

**Integration Verification**:
- IV1: Existing monster data structures remain unchanged and accessible to other tools
- IV2: Monster Builder tool export compatibility maintained
- IV3: Monster type classification system consistent across all tools

### Story 1.4: Health and Status Tracking System

As a DM,  
I want to track monster HP/Stress and status effects,  
so that I can manage combat state effectively.

**Acceptance Criteria**:
1. Clickable circular HP/Stress indicators with hover feedback and dot patterns
2. Values constrained to 0-maximum range with clear visual feedback
3. Dead monsters visually distinguished (grayed out) without removal
4. Status effects dropdown with predefined options (vulnerable, constrained, marked, hidden, dazed)
5. Custom status effects input capability with manual text entry
6. Status effects display as colored badges below monster names
7. Individual tracking for each monster instance within statblocks

**Integration Verification**:
- IV1: Health tracking doesn't interfere with existing dice rolling functionality
- IV2: Status effect styling consistent with existing badge components
- IV3: Performance remains stable with multiple monster instances

### Story 1.5: Fear Tracker and Dice Integration

As a DM,  
I want integrated fear tracking and dice rolling for monsters,  
so that I can manage all encounter mechanics in one interface.

**Acceptance Criteria**:
1. Fear tracker integration using existing FearTrackerComponent without code duplication
2. Fear increment/decrement controls with visual feedback
3. Manual countdown timer adjustment capability
4. All monster dice expressions clickable using existing DiceRoller component
5. Dice results display in consistent DiceResultCard format
6. Multiple dice rolling capability with clear attribution to specific monsters
7. Fear tracker popout capability for player streaming with polling sync

**Integration Verification**:
- IV1: Existing Fear Tracker tool continues to function independently
- IV2: Dice rolling integrates with global dice context without conflicts
- IV3: Fear tracker popout sync doesn't impact main interface performance

### Story 1.6: Monster Management and Organization

As a DM,  
I want to manage monster organization and details,  
so that I can customize encounters during gameplay.

**Acceptance Criteria**:
1. Inline monster name editing with pencil icon indicators
2. Monster stat editing capability with immediate visual updates
3. Monster statblock reordering using up/down arrow controls
4. Responsive layout for desktop (sidebar) and mobile (vertical stacking)
5. Touch-optimized controls for mobile devices with 44px minimum targets
6. Monster import from MonsterBuilder text exports with stat priority override
7. Editing preserves existing functionality while adding customization

**Integration Verification**:
- IV1: Monster import maintains compatibility with existing MonsterBuilder exports
- IV2: Stat editing doesn't break auto-calculation for new monsters
- IV3: Mobile layout maintains existing responsive design patterns

### Story 1.7: Export/Import and Encounter Persistence

As a DM,  
I want to export and import encounters,  
so that I can prepare sessions in advance and reuse encounters.

**Acceptance Criteria**:
1. Human-readable text export format for cross-session compatibility
2. Export includes all encounter data (monsters, HP/status, environment, battle points)
3. Import functionality from text file uploads with validation
4. Exported encounters are printable and readable outside the application
5. LocalStorage persistence for active encounter sessions
6. Export format includes monster stats, current HP/stress, and status effects
7. Import preserves all encounter state including individual monster instances

**Integration Verification**:
- IV1: Export format compatible with existing tool ecosystem
- IV2: Import doesn't break existing encounter functionality
- IV3: File handling uses existing patterns and security considerations

### Story 1.8: Undo/Redo and Environmental Effects

As a DM,  
I want undo/redo capability and environmental effect tracking,  
so that I can correct mistakes and manage encounter context.

**Acceptance Criteria**:
1. Undo/redo functionality for all encounter actions (HP changes, monster additions, status effects)
2. 20-action history stack with clear action descriptions
3. Environmental effects popover editor with save capability
4. Environmental effects display as informational context (non-battle-point-affecting)
5. Undo/redo doesn't persist across browser sessions
6. Environmental effects configurable via popover interface
7. Action history provides meaningful descriptions for each undoable action

**Integration Verification**:
- IV1: Undo/redo doesn't interfere with existing component state management
- IV2: Environmental effects don't conflict with existing encounter data
- IV3: Action history memory usage remains within reasonable bounds

## Success Metrics

- Time to set up encounters reduced by 50%
- User retention rate >80% after 30 days
- Mobile usage accounts for >40% of total usage
- Zero calculation errors in battle points system
- User engagement: >70% of users create encounters within first week
- Performance: <2 second load times, <100ms interaction response
- Error rate: <1% calculation errors

## Export Format Specification

Human-readable text format for cross-session compatibility:
```
ENCOUNTER: [Encounter Name] (Tier [X])
Battle Points: [Used]/[Available]
Players: [Number]
Fear: [Current Level]
Countdown: [Current Value]

ENVIRONMENT:
- [Effect 1]
- [Effect 2]

MONSTERS:
- [Monster Name] #1 ([Type])
  HP: [Current]/[Max], Stress: [Current]/[Max]
  Status: [Effects]
  Stats: AC [X], Attack [Dice], Damage [Dice]
  
- [Monster Name] #2 ([Type])
  HP: [Current]/[Max], Stress: [Current]/[Max]
  Status: [Effects]
  Stats: AC [X], Attack [Dice], Damage [Dice]

PLAYERS: (Optional)
- [Player Name]: HP [Current]/[Max], Stress [Current]/[Max], Spotlight: [Y/N]
``` 