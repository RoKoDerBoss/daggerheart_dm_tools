# Migration Guide: shadCN Components Refactor

This document outlines the breaking changes, important considerations, and migration steps for the comprehensive shadCN components refactor completed in the Daggerheart DM Tools project.

## 📋 Overview

**Refactor Scope:** Complete migration from custom CSS components to shadCN/ui-based component system  
**Completion Date:** 2024  
**Impact Level:** High - All UI components affected  
**Backwards Compatibility:** None - Complete rewrite of component system  

## 🚨 Breaking Changes

### 1. Button Component Overhaul

#### BEFORE (Custom CSS)
```typescript
// Old button system
<button className="btn-primary">Action</button>
<button className="btn-secondary">Cancel</button>

// Old CSS classes
.btn-primary {
  background: linear-gradient(to bottom right, #fbbf24, #f59e0b);
  /* ... */
}
```

#### AFTER (shadCN Enhanced)
```typescript
// New shadCN-based system
import { Button } from "@/components/Button"

<Button variant="fantasy-primary">Action</Button>
<Button variant="fantasy-secondary">Cancel</Button>
```

**Migration Required:**
- Replace all `btn-primary` with `Button variant="fantasy-primary"`
- Replace all `btn-secondary` with `Button variant="fantasy-secondary"`
- Update all button imports to use the new component

### 2. Card Component Redesign

#### BEFORE (Custom CSS)
```typescript
// Old card system
<div className="fantasy-card">
  <div className="card-content">
    Content here
  </div>
</div>
```

#### AFTER (shadCN Enhanced)
```typescript
// New shadCN-based system
import { Card, CardContent } from "@/components/Card"
// OR
import { FantasyCard } from "@/components/FantasyCard"

<Card className="fantasy">
  <CardContent>
    Content here
  </CardContent>
</Card>

// OR for more fantasy theming
<FantasyCard variant="default">
  Content here
</FantasyCard>
```

**Migration Required:**
- Replace `fantasy-card` divs with `Card` components
- Wrap content in `CardContent` components
- Update styling approach from CSS classes to component props

### 3. Form Input Standardization

#### BEFORE (Mixed Implementations)
```typescript
// Inconsistent input styling
<input 
  className="w-full bg-background border-2 border-gray-600 rounded-lg px-3 py-2"
  type="text"
/>
```

#### AFTER (shadCN Input)
```typescript
// Standardized input component
import { Input } from "@/components/ui/input"

<Input
  type="text"
  className="w-full bg-background border-2 border-gray-600 rounded-lg px-4 py-3"
/>
```

**Migration Required:**
- Replace all custom input elements with `Input` component
- Ensure 44px minimum height for mobile compliance
- Update styling to use component-based approach

### 4. Navigation System Redesign

#### BEFORE (Custom Dropdown)
```typescript
// Custom hamburger menu and dropdown
<div className="mobile-menu">
  <button onClick={toggleMenu}>☰</button>
  {/* Custom dropdown implementation */}
</div>
```

#### AFTER (shadCN DropdownMenu)
```typescript
// shadCN-based navigation
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline" size="icon">☰</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Menu Item</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

**Migration Required:**
- Replace custom dropdown implementations with shadCN DropdownMenu
- Update navigation state management
- Ensure keyboard accessibility compliance

### 5. Help System Transformation

#### BEFORE (Basic Tooltips)
```typescript
// Simple title attributes or custom tooltips
<span title="Help text">?</span>
```

#### AFTER (Fantasy Help Components)
```typescript
// Rich help system
import { FantasyPopover } from "@/components/FantasyPopover"
import { QuestionTooltip } from "@/components/FantasyTooltip"

<FantasyPopover title="Help Title">
  Detailed help content with rich formatting
</FantasyPopover>

<QuestionTooltip content="Quick help tip" />
```

**Migration Required:**
- Replace all title attributes with proper help components
- Add contextual help throughout the application
- Ensure ARIA compliance for all help elements

## 📦 New Dependencies

### Added Dependencies
```json
{
  "@radix-ui/react-collapsible": "^1.0.3",
  "@radix-ui/react-dialog": "^1.0.5",
  "@radix-ui/react-dropdown-menu": "^2.0.6",
  "@radix-ui/react-hover-card": "^1.0.7",
  "@radix-ui/react-popover": "^1.0.7",
  "@radix-ui/react-select": "^2.0.0",
  "@radix-ui/react-separator": "^1.0.3",
  "@radix-ui/react-slot": "^1.0.2",
  "@radix-ui/react-tooltip": "^1.0.7",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.0.0",
  "lucide-react": "^0.263.1",
  "tailwind-merge": "^1.14.0"
}
```

### Configuration Files Added
- `components.json` - shadCN configuration
- `src/lib/utils.ts` - Utility functions for class merging

## 🎨 CSS Variable Migration

### BEFORE (Direct CSS Values)
```css
.btn-primary {
  background: #fbbf24;
  color: #0a0a0a;
}
```

### AFTER (CSS Custom Properties)
```css
:root {
  --accent: #fbbf24;
  --accent-foreground: #0a0a0a;
}

.fantasy-primary {
  background: var(--accent);
  color: var(--accent-foreground);
}
```

**Migration Impact:**
- All colors now use CSS custom properties
- Better integration with shadCN theming system
- Consistent color management across components

## 🏗️ Component Architecture Changes

### File Structure Transformation

#### BEFORE
```
src/components/
├── Button.tsx          # Custom button component
├── Card.tsx            # Custom card component
├── Navbar.tsx          # Navigation component
└── tools/              # Tool components
```

#### AFTER
```
src/components/
├── ui/                 # shadCN base components
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   └── ...
├── Button.tsx          # Enhanced shadCN button
├── Card.tsx            # Enhanced shadCN card
├── FantasyCard.tsx     # Custom fantasy wrapper
├── FantasyPopover.tsx  # Custom help component
├── FantasyTooltip.tsx  # Custom tooltip component
├── FantasyHoverCard.tsx # Custom hover component
├── Navbar.tsx          # Updated navigation
└── tools/              # Updated tool components
```

### Import Path Changes

#### BEFORE
```typescript
import Button from '@/components/Button'
import Card from '@/components/Card'
```

#### AFTER
```typescript
// For enhanced components
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'

// For base shadCN components
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

// For fantasy components
import { FantasyCard } from '@/components/FantasyCard'
import { FantasyPopover } from '@/components/FantasyPopover'
```

## ♿ Accessibility Improvements

### Touch Target Compliance

#### BEFORE (Inconsistent Sizes)
```css
.btn-small { height: 32px; }  /* Below 44px minimum */
.btn-icon { width: 36px; height: 36px; }  /* Below 44px minimum */
```

#### AFTER (Mobile Compliant)
```typescript
// All buttons now meet 44px minimum
<Button size="sm">Small</Button>      // 44px height
<Button size="icon">Icon</Button>     // 44px × 44px
<Button size="default">Default</Button> // 44px height
```

### ARIA Enhancement

#### BEFORE (Limited ARIA)
```html
<button>Generate</button>
<input type="number" />
```

#### AFTER (Full ARIA Support)
```typescript
<Button
  aria-label="Generate monster"
  aria-describedby="generate-help"
>
  Generate
</Button>

<Input
  aria-label="Monster tier"
  aria-describedby="tier-help"
  role="spinbutton"
  aria-valuenow={tier}
  aria-valuemin={1}
  aria-valuemax={4}
/>
```

## 🚧 Breaking Changes by Component

### MonsterBuilderComponent
- **Changed:** All buttons now use `Button` component with proper variants
- **Changed:** Form inputs use `Input` and `Select` components
- **Added:** FantasyPopover for contextual help
- **Added:** Proper ARIA labels and descriptions

### LootGeneratorComponent
- **Changed:** Card layout uses `Card` components
- **Changed:** Form controls use shadCN components
- **Added:** FantasyPopover for help content

### BattlePointsCalculatorComponent
- **Changed:** Export/Reset buttons use `Button` component
- **Changed:** Input fields use `Input` component
- **Added:** Proper accessibility attributes

### FearTrackerComponent
- **Changed:** Fear control buttons use `Button variant="fear-control"`
- **Enhanced:** Maintained custom fear-specific styling

### Navbar
- **Completely Rewritten:** Now uses `DropdownMenu` for navigation
- **Changed:** Mobile menu uses shadCN components
- **Enhanced:** Better keyboard navigation support

### ToolLayout
- **Changed:** All buttons use `Button` component
- **Changed:** Tool switcher uses `DropdownMenu`
- **Enhanced:** Better responsive behavior

## 📱 Mobile Responsiveness Changes

### Touch Target Enforcement

#### New Mobile CSS Rules
```css
@media (max-width: 768px) {
  button,
  [role="button"],
  input[type="button"],
  input[type="submit"],
  input[type="reset"] {
    min-height: 44px;
    min-width: 44px;
  }
  
  input[type="text"],
  input[type="number"],
  input[type="email"],
  input[type="password"],
  textarea {
    min-height: 44px;
    padding: 12px 16px;
  }
}
```

### Responsive Button Sizing
- All button sizes now ensure 44px minimum on mobile
- Icon buttons automatically scale appropriately
- Fantasy buttons include responsive classes

## 🛠️ Development Workflow Changes

### Component Development

#### BEFORE (CSS-First)
1. Create component function
2. Add custom CSS classes
3. Style with custom CSS

#### AFTER (shadCN-First)
1. Start with shadCN base component
2. Enhance with fantasy theming
3. Add proper TypeScript types
4. Ensure accessibility compliance
5. Test mobile touch targets

### Styling Approach

#### BEFORE (Custom CSS)
```css
/* Custom CSS file */
.my-button {
  background: #fbbf24;
  padding: 12px 24px;
  border-radius: 8px;
}
```

#### AFTER (Component-Based)
```typescript
// Component with variant system
const buttonVariants = cva("base-classes", {
  variants: {
    variant: {
      "fantasy-primary": "bg-accent text-accent-foreground px-6 py-3"
    }
  }
})
```

## 🔧 Migration Steps for Existing Code

### Step 1: Update Imports
```bash
# Find and replace button imports
find src -name "*.tsx" -exec sed -i 's/import Button from/import { Button } from/g' {} +

# Find and replace card imports  
find src -name "*.tsx" -exec sed -i 's/import Card from/import { Card } from/g' {} +
```

### Step 2: Replace CSS Classes
```bash
# Replace button classes
find src -name "*.tsx" -exec sed -i 's/className="btn-primary"/variant="fantasy-primary"/g' {} +
find src -name "*.tsx" -exec sed -i 's/className="btn-secondary"/variant="fantasy-secondary"/g' {} +

# Replace card classes
find src -name "*.tsx" -exec sed -i 's/className="fantasy-card"/className="fantasy"/g' {} +
```

### Step 3: Update Component Structure
```typescript
// BEFORE
<div className="fantasy-card">
  <div className="content">
    Content
  </div>
</div>

// AFTER
<Card className="fantasy">
  <CardContent>
    Content
  </CardContent>
</Card>
```

### Step 4: Add Accessibility Attributes
```typescript
// Add ARIA labels to all interactive elements
<Button
  variant="fantasy-primary"
  aria-label="Generate monster"
  aria-describedby="generate-help"
>
  Generate
</Button>
```

## ⚠️ Important Considerations

### 1. No Backwards Compatibility
- **Critical:** Old CSS classes have been completely removed
- **Action Required:** All components must be updated to use new system
- **No Fallback:** Custom CSS is no longer supported

### 2. Mobile-First Requirement
- **All new components must meet 44px touch target minimum**
- **Test on actual mobile devices required**
- **Responsive design is mandatory, not optional**

### 3. Accessibility Compliance
- **WCAG 2.1 AA compliance is now enforced**
- **All interactive elements need proper ARIA labels**
- **Keyboard navigation must be tested**

### 4. TypeScript Enforcement
- **All components must have proper TypeScript types**
- **Props interfaces are required**
- **No `any` types permitted**

### 5. Component Consistency
- **Use shadCN base components when possible**
- **Follow fantasy theming guidelines**
- **Maintain consistent spacing and sizing**

## 🧪 Testing Requirements

### Pre-Deployment Checklist
- [ ] All buttons meet 44px minimum touch targets
- [ ] All form inputs are accessible via keyboard
- [ ] Screen reader compatibility verified
- [ ] Mobile device testing completed
- [ ] Desktop functionality unchanged
- [ ] TypeScript compilation successful
- [ ] No console errors or warnings
- [ ] Visual consistency maintained across all tools

### Regression Testing
- [ ] All tools function identically to pre-refactor
- [ ] Export functionality works correctly
- [ ] Navigation system functions properly
- [ ] Help system provides adequate information
- [ ] No performance degradation

## 📚 Resources for Developers

### Documentation
- [Design System Guide](./design-system-guide.md) - Complete component usage guidelines
- [README.md](./README.md) - Updated architecture documentation
- [shadCN/ui Documentation](https://ui.shadcn.com/) - Base component reference

### Code Examples
- See individual tool components for implementation patterns
- Reference `FantasyCard.tsx` for custom component creation
- Use `Button.tsx` as example of shadCN enhancement

### Support
- All fantasy components include TypeScript interfaces
- Component props are documented with JSDoc comments
- Error boundaries provide helpful development feedback

## 🚀 Future Considerations

### Extensibility
- New components should follow established patterns
- Use shadCN base components when available
- Maintain fantasy theming consistency

### Performance
- Component bundle sizes have been optimized
- Tree shaking eliminates unused code
- Static generation remains efficient

### Maintenance
- Regular shadCN updates should be evaluated
- Accessibility standards may evolve
- Mobile device landscape continues changing

---

**Migration Status:** ✅ Complete  
**Backwards Compatibility:** ❌ None  
**Testing Required:** ✅ Comprehensive  
**Documentation Updated:** ✅ Complete  

*This migration represents a complete modernization of the component system with improved accessibility, maintainability, and developer experience.* 