# Common Patterns for AI Agents

## Adding a New Tool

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

## Available Components (shadCN ONLY)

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

## Extending Existing Tools

- **Follow Existing Patterns**: Study similar tools for state management approach
- **Use Existing Utilities**: Leverage `src/lib/` functions for game mechanics
- **shadCN Components Only**: Never create custom UI, always use shadCN base components
- **Maintain Performance**: Use React.memo and useCallback for expensive operations
- **Test Mobile**: Always test on actual mobile devices or realistic viewports

## Working with Game Data

- **Read Data**: Import from `src/data/` files
- **Process Data**: Use utilities in `src/lib/` 
- **Type Safety**: Always use provided TypeScript interfaces
- **Validation**: Use validation functions from `src/utils/data-access.ts` 