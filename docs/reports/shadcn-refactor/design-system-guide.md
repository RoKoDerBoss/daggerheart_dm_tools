# Daggerheart DM Tools - Design System Guide

A comprehensive guide to the fantasy-themed design system built on shadCN/ui components.

## 🎨 Color Palette & Mapping

### Core Color System

The design system uses CSS custom properties that seamlessly integrate with shadCN's theming system while maintaining a cohesive fantasy aesthetic.

```css
:root {
  /* Primary Brand Colors */
  --background: #0a0a0a;        /* Deep black - main app background */
  --foreground: #fafafa;        /* Off-white - primary text color */
  --card: #1a1a1a;             /* Dark gray - card/component backgrounds */
  --card-foreground: #fafafa;   /* Card text color */
  --popover: #1a1a1a;          /* Popover background */
  --popover-foreground: #fafafa; /* Popover text */
  
  /* Accent & Interactive Colors */
  --accent: #fbbf24;           /* Gold primary - buttons, links, highlights */
  --accent-hover: #f59e0b;     /* Darker gold - hover states */
  --accent-foreground: #0a0a0a; /* Text on accent backgrounds */
  
  /* Semantic Colors */
  --muted: #a3a3a3;            /* Secondary text, descriptions */
  --muted-foreground: #737373; /* Muted text variant */
  --success: #22c55e;          /* Success states, positive feedback */
  --warning: #eab308;          /* Warning states, cautions */
  --error: #ef4444;            /* Error states, destructive actions */
  --destructive: #ef4444;      /* shadCN destructive variant */
  --destructive-foreground: #fafafa; /* Text on destructive backgrounds */
  
  /* Interactive Element Colors */
  --primary: #fbbf24;          /* Primary button background */
  --primary-foreground: #0a0a0a; /* Primary button text */
  --secondary: #262626;        /* Secondary button background */
  --secondary-foreground: #fafafa; /* Secondary button text */
  
  /* Form & Input Colors */
  --input: #262626;            /* Input field backgrounds */
  --border: #404040;           /* Border color for inputs, cards */
  --ring: #fbbf24;             /* Focus ring color */
  
  /* Chart Colors (for future data visualization) */
  --chart-1: #fbbf24;          /* Gold */
  --chart-2: #8b5cf6;          /* Purple */
  --chart-3: #22c55e;          /* Green */
  --chart-4: #ef4444;          /* Red */
  --chart-5: #06b6d4;          /* Cyan */
}
```

### Color Usage Guidelines

#### When to Use Each Color:

**🏆 Accent Gold (`--accent: #fbbf24`)**
- Primary action buttons
- Navigation active states
- Important highlights and callouts
- Progress indicators
- Links and interactive elements
- Border highlights on focus

**⚫ Background (`--background: #0a0a0a`)**
- Main application background
- Page backgrounds
- Overlay backgrounds

**🃏 Card (`--card: #1a1a1a`)**
- Component containers
- Tool panels
- Information cards
- Modal backgrounds

**📝 Foreground (`--foreground: #fafafa`)**
- Primary text content
- Headings and titles
- Important information

**👤 Muted (`--muted: #a3a3a3`)**
- Secondary text
- Descriptions and help text
- Placeholder text
- Disabled state text

**✅ Success (`--success: #22c55e`)**
- Successful operations
- Positive feedback
- "Complete" states
- Valid form inputs

**⚠️ Warning (`--warning: #eab308`)**
- Caution messages
- "Over budget" warnings
- Important notices
- Pending states

**❌ Error (`--error: #ef4444`)**
- Error messages
- Failed operations
- Invalid form inputs
- Destructive actions

### Gradient Backgrounds

The system includes three fantasy background variants:

```css
/* Standard fantasy background with subtle pattern */
.fantasy-bg {
  background: linear-gradient(135deg, var(--background) 0%, var(--card) 50%, #1e1b4b 100%);
  /* Includes overlay pattern with accent and purple highlights */
}

/* Simple gradient without pattern */
.fantasy-bg-simple {
  background: linear-gradient(135deg, var(--background) 0%, var(--card) 50%, #1e1b4b 100%);
}

/* Enhanced gradient with stronger glow effects */
.fantasy-bg-glow {
  background: linear-gradient(135deg, var(--background) 0%, var(--card) 50%, #1e1b4b 100%);
  /* Includes stronger accent glow patterns */
}
```

## 🧩 Component System

### shadCN Base Components

All components are built on shadCN/ui foundations with fantasy-themed enhancements:

```typescript
// Available shadCN components
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
```

### Enhanced Components

The project includes enhanced versions with fantasy theming:

#### Button Component (`/components/Button.tsx`)

```typescript
// Enhanced button with fantasy variants
import { Button } from "@/components/Button"

// Standard shadCN variants
<Button variant="default">Standard</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Fantasy-themed variants
<Button variant="fantasy-primary">Primary Action</Button>
<Button variant="fantasy-secondary">Secondary Action</Button>
<Button variant="fear-control">Fear Control</Button>

// Sizes (all mobile-compliant with 44px minimum)
<Button size="sm">Small</Button>          // 44px height
<Button size="default">Default</Button>   // 44px height
<Button size="lg">Large</Button>          // 48px height
<Button size="icon">Icon</Button>         // 44px × 44px
<Button size="fantasy-sm">Fantasy Small</Button>
<Button size="fantasy-default">Fantasy Default</Button>
<Button size="fantasy-lg">Fantasy Large</Button>
```

#### Card Component (`/components/Card.tsx`)

```typescript
// Enhanced card with fantasy styling
import { Card } from "@/components/Card"

<Card className="fantasy">
  <CardContent>
    Fantasy-themed card with gradient border
  </CardContent>
</Card>
```

### Custom Fantasy Components

#### FantasyCard (`/components/FantasyCard.tsx`)

```typescript
import { FantasyCard } from "@/components/FantasyCard"

// Variants
<FantasyCard variant="default">Standard fantasy card</FantasyCard>
<FantasyCard variant="elegant">Elegant with subtle animations</FantasyCard>
<FantasyCard variant="magical">Magical with enhanced glow effects</FantasyCard>

// With content
<FantasyCard variant="elegant" className="p-6">
  <h3>Monster Stats</h3>
  <p>Content goes here</p>
</FantasyCard>
```

#### FantasyPopover (`/components/FantasyPopover.tsx`)

```typescript
import { FantasyPopover } from "@/components/FantasyPopover"

// For contextual help
<FantasyPopover title="Help Title">
  Detailed explanation of the feature or concept
</FantasyPopover>

// Usage in forms
<label>
  Monster Tier
  <FantasyPopover title="Monster Tier">
    Determines the monster's power level and challenge rating.
  </FantasyPopover>
</label>
```

#### FantasyHoverCard (`/components/FantasyHoverCard.tsx`)

```typescript
import { FantasyHoverCard } from "@/components/FantasyHoverCard"

// For dice roll details
<FantasyHoverCard
  trigger={<span className="underline">Feature Name</span>}
  title="Feature Details"
  content="Detailed description with dice mechanics"
/>
```

#### FantasyTooltip (`/components/FantasyTooltip.tsx`)

```typescript
import { FantasyTooltip, QuestionTooltip } from "@/components/FantasyTooltip"

// Standard tooltip
<FantasyTooltip content="Quick help text">
  <button>Hover me</button>
</FantasyTooltip>

// Question mark tooltip for help
<QuestionTooltip content="Explains what this control does" />
```

## 📋 Usage Guidelines

### Component Selection Matrix

| Use Case | Recommended Component | Example |
|----------|----------------------|---------|
| Primary actions | `Button variant="fantasy-primary"` | Generate, Export, Save |
| Secondary actions | `Button variant="fantasy-secondary"` | Cancel, Reset, Back |
| Destructive actions | `Button variant="destructive"` | Delete, Clear All |
| Tool containers | `FantasyCard variant="default"` | Tool panels, result displays |
| Form inputs | `Input` with mobile styling | Text inputs, numbers |
| Dropdowns | `Select` components | Rarity selection, type selection |
| Help content | `FantasyPopover` | Feature explanations |
| Quick tips | `FantasyTooltip` or `QuestionTooltip` | Button help, quick info |
| Detailed info | `FantasyHoverCard` | Dice roll details, stats |
| Expandable sections | `Collapsible` | Tool information, advanced options |

### Layout Patterns

#### Tool Page Structure
```typescript
export default function MyToolComponent() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center -mt-2">
        <h1 className="text-3xl font-cormorant font-bold text-foreground mb-4">
          Tool Title
        </h1>
        <p className="text-lg text-muted italic leading-relaxed max-w-2xl mx-auto">
          Tool description
        </p>
      </div>

      {/* Main Tool Content */}
      <div className="grid lg:grid-cols-2 gap-8">
        <FantasyCard variant="default" className="p-6">
          {/* Tool controls */}
        </FantasyCard>
        
        <FantasyCard variant="default" className="p-6">
          {/* Tool results */}
        </FantasyCard>
      </div>

      {/* Information Section */}
      <ToolInfo title="About This Tool">
        {/* Detailed information */}
      </ToolInfo>
    </div>
  )
}
```

#### Form Field Pattern
```typescript
// Standard form field with help
<div>
  <label htmlFor="field-id" className="block text-sm font-medium text-muted mb-2 uppercase tracking-wide">
    <div className="flex items-center gap-2">
      Field Label
      <FantasyPopover title="Field Help">
        Explanation of what this field does
      </FantasyPopover>
    </div>
  </label>
  <Input
    id="field-id"
    type="text"
    value={value}
    onChange={handleChange}
    className="w-full bg-background border-2 border-gray-600 rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-accent transition-colors"
    aria-describedby="field-help"
  />
  <div id="field-help" className="sr-only">
    Accessible description for screen readers
  </div>
</div>
```

### Responsive Design Guidelines

#### Mobile-First Approach
- All interactive elements have 44px minimum touch targets
- Use responsive grid layouts: `grid lg:grid-cols-2`
- Text scales appropriately: `text-xl lg:text-2xl`
- Spacing scales: `p-4 sm:p-6`

#### Breakpoints
```css
/* Tailwind breakpoints used in the project */
sm: 640px   /* Small devices */
md: 768px   /* Medium devices */
lg: 1024px  /* Large devices */
xl: 1280px  /* Extra large devices */
```

#### Common Responsive Patterns
```typescript
// Responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

// Responsive text
<h1 className="text-3xl lg:text-5xl font-bold">

// Responsive spacing
<div className="p-4 sm:p-6 lg:p-8">

// Responsive button layout
<div className="flex flex-col sm:flex-row gap-4">
```

## ♿ Accessibility Guidelines

### ARIA Labels & Descriptions
- All interactive elements have proper ARIA labels
- Form fields include `aria-describedby` for help text
- Complex widgets use appropriate ARIA roles
- Live regions for dynamic content updates

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Tab order follows logical flow
- Focus indicators are clearly visible
- Skip links provided for main content

### Screen Reader Support
- Semantic HTML structure
- Descriptive alt text for images
- Proper heading hierarchy (h1 → h2 → h3)
- Screen reader only content with `.sr-only`

### Color & Contrast
- All text meets WCAG AA contrast requirements
- Color is not the only indicator for information
- Focus states are clearly visible
- High contrast mode support

## 🎨 Typography System

### Font Families
```css
/* Primary font for body text */
.font-inter { font-family: 'Inter', sans-serif; }

/* Display font for headings */
.font-cormorant { font-family: 'Cormorant', serif; }
.font-cormorant-upright { font-family: 'Cormorant Upright', serif; }
```

### Typography Scale
```typescript
// Headings
<h1 className="text-5xl lg:text-7xl font-bold font-cormorant">Hero Title</h1>
<h2 className="text-3xl lg:text-4xl font-bold font-cormorant">Section Title</h2>
<h3 className="text-2xl font-bold text-foreground">Subsection</h3>
<h4 className="text-xl font-semibold text-accent">Feature Title</h4>

// Body text
<p className="text-lg text-muted leading-relaxed">Description text</p>
<p className="text-base text-foreground">Standard body text</p>
<span className="text-sm text-muted">Helper text</span>
<span className="text-xs text-muted uppercase tracking-wide">Labels</span>
```

## 🚀 Development Best Practices

### Component Creation Checklist
- [ ] Built on shadCN foundation when possible
- [ ] Follows fantasy theming guidelines
- [ ] Includes proper TypeScript types
- [ ] Has mobile-compliant touch targets (44px minimum)
- [ ] Includes proper ARIA labels
- [ ] Supports keyboard navigation
- [ ] Uses semantic HTML structure
- [ ] Follows responsive design patterns
- [ ] Includes JSDoc documentation
- [ ] Tested on mobile and desktop

### Code Style Guidelines
```typescript
// Use proper TypeScript interfaces
interface ComponentProps {
  title: string
  description?: string
  onAction: () => void
}

// Export component with display name
const MyComponent = React.forwardRef<HTMLDivElement, ComponentProps>(
  ({ title, description, onAction }, ref) => {
    return (
      <div ref={ref} className="component-styles">
        {/* Component content */}
      </div>
    )
  }
)
MyComponent.displayName = "MyComponent"

export { MyComponent }
```

### File Organization
```
src/components/
├── ui/                    # shadCN base components (don't modify)
├── FantasyComponent.tsx   # Custom fantasy-themed components
├── Component.tsx          # Enhanced shadCN components
└── tools/                 # Tool-specific components
    └── ToolComponent.tsx
```

## 📚 Resources

### Design Tokens Reference
- [Color palette generator](https://coolors.co/0a0a0a-1a1a1a-fbbf24-f59e0b-fafafa)
- [Contrast checker](https://webaim.org/resources/contrastchecker/)
- [Typography scale calculator](https://type-scale.com/)

### Component Documentation
- [shadCN/ui documentation](https://ui.shadcn.com/)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)
- [Radix UI primitives](https://www.radix-ui.com/primitives)

### Accessibility Resources
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [A11y checklist](https://www.a11yproject.com/checklist/)
- [Touch target guidelines](https://www.w3.org/WAI/WCAG21/Understanding/target-size.html)

---

*This design system guide ensures consistency, accessibility, and maintainability across the Daggerheart DM Tools application.* 