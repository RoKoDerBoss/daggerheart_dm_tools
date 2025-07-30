# Critical Constraints for AI Agents

> ⚠️ **CRITICAL COMPONENT CONSTRAINT**: This project uses ONLY shadCN/ui components for all UI elements. **DO NOT create custom buttons, inputs, cards, or any other UI components from scratch.** Always use the existing shadCN components in `src/components/ui/` and wrap them with Fantasy-themed wrappers when needed. This ensures design consistency, accessibility compliance, and maintainability.

## Must-Follow Patterns

1. **Tool Registration**: New tools MUST be added to `src/config/tools.ts` first
2. **Component Layering**: Always use shadCN base → Fantasy wrapper → Tool component
3. **shadCN Components ONLY**: **CRITICAL** - Use ONLY shadCN/ui components, never create custom UI components from scratch
4. **TypeScript**: 100% coverage required, no `any` types permitted
5. **Mobile-First**: All new features must work on 320px width devices
6. **Touch Targets**: Minimum 44px for all interactive elements
7. **Accessibility**: WCAG 2.1 AA compliance mandatory

## Game Rule Compliance

- **Official Data**: All stats and calculations must match official Daggerheart rules
- **Data Sources**: Use only data files in `src/data/` - DO NOT create new data
- **Calculations**: Implement exactly as specified in Core Rulebook
- **Type System**: Respect tier/type classifications strictly

## Technology Constraints

- **Next.js 15**: App Router only, no Pages Router
- **Tailwind v3**: Do not upgrade to v4 (breaks shadCN compatibility)
- **Static Export**: No server-side features, client-side only
- **React 19**: Use latest patterns but maintain compatibility 