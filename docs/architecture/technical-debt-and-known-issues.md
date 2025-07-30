# Technical Debt and Known Issues

## Current Technical Debt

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

## Workarounds and Gotchas

- **shadCN Components ONLY**: **NEVER** create custom UI components - always use shadCN/ui components
- **Static Export**: `next.config.js` conditionally enables static export for production only
- **Image Optimization**: Custom loader required due to static export constraints
- **CSS Variables**: Must use CSS custom properties, not dynamic Tailwind classes
- **Font Loading**: Cormorant Upright requires explicit variable definition in layout
- **Touch Targets**: All interactive elements must be minimum 44px for mobile compliance

## Performance Considerations

- **Bundle Analysis**: Current total size ~65KB gzipped (excellent)
- **Render Performance**: Maintains 60fps on iPhone SE (lowest target)
- **Memory Usage**: Roll history limited to 50 entries to prevent memory bloat
- **Critical Path**: Essential tools load first, complex tools load on-demand 