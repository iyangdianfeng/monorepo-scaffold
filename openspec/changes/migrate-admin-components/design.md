# Design Document: Admin Components Migration

**Change ID:** `migrate-admin-components`

## Architecture Decisions

### 1. Package Boundary Definition

**Decision:** Separate components based on business coupling, not technical characteristics.

**Rationale:**
- **High business coupling** (admin-specific logic, terminology, permissions) → `feature-admin`
- **Low business coupling** (generic UI patterns) → `repo-ui`

This creates a clear rule: "Does this component know about the admin business domain?" 
- If YES → `feature-admin`
- If NO → `repo-ui`

**Examples:**
- ✅ `AdminHeader` → `feature-admin` (contains "工作台", "Super User", admin theme)
- ✅ `SidebarMenuItem` → `feature-admin` (permission checks, admin navigation structure)
- ✅ `FloatingPanel` → `repo-ui` (generic container, no business logic)

### 2. Component Directory Structure

**Decision:** Use component-per-folder structure with co-located exports.

**Structure:**
```
ComponentName/
├── ComponentName.tsx        # Component implementation
├── ComponentName.stories.tsx # Storybook stories (repo-ui only)
├── ComponentName.test.tsx   # Tests (optional, future)
└── index.ts                 # Re-export
```

**Rationale:**
- **Discoverability:** Easy to find all files related to a component
- **Scalability:** Can add tests, styles, utilities without polluting parent directory
- **Storybook:** Stories co-located with components (repo-ui standard)
- **Clean imports:** `import { ComponentName } from '@repo/ui'` instead of `'@repo/ui/components/ComponentName/ComponentName'`

### 3. Import Path Strategy

**Decision:** Use package aliases (`@repo/ui`, `@feature/admin`) exclusively, no relative imports across packages.

**Before (Reference Project):**
```ts
import { AdminHeader } from '~/routes/admin/AdminHeader'
import { ADMIN_COLORS } from './adminTheme'
```

**After (Monorepo):**
```ts
// In application code
import { AdminHeader } from '@feature/admin'
import { FloatingPanel } from '@repo/ui'

// In feature-admin components
import { Button } from '@repo/ui'
import { ADMIN_COLORS } from '../styles/adminTheme'
```

**Rationale:**
- **TypeScript path mapping:** Already configured in monorepo
- **Clear dependencies:** Easy to see which packages depend on which
- **Build optimization:** Package bundlers can optimize better
- **Refactoring safety:** Moving files within a package doesn't break external imports

### 4. Theme Handling for Generic Components

**Decision:** `FloatingPanel` (and other repo-ui components) should be theme-agnostic.

**Implementation:**
```tsx
// ❌ Before (coupled to admin theme)
<Paper sx={{ bgcolor: '#0f172a', border: '1px solid #1e293b' }}>

// ✅ After (theme-aware, uses MUI theme system)
<Paper sx={{ 
  bgcolor: (theme) => theme.palette.background.paper,
  border: (theme) => `1px solid ${theme.palette.divider}`
}}>
```

**Rationale:**
- **Reusability:** Other features can use `FloatingPanel` with their own themes
- **Consistency:** Follows MUI theme system patterns
- **Flexibility:** Admin can still apply admin theme via ThemeProvider

**Admin Usage:**
```tsx
// In admin layout
<ThemeProvider theme={adminTheme}>
  <FloatingPanel /> {/* Will use admin theme colors */}
</ThemeProvider>
```

### 5. Dependency Management

**Decision:** Establish clear dependency hierarchy.

**Dependency Graph:**
```
┌─────────────┐
│   app       │  (consumer)
└──────┬──────┘
       │
   ┌───┴────────┐
   │            │
┌──▼───────┐ ┌─▼────────┐
│ feature- │ │ feature- │
│  admin   │ │  other   │
└──┬───────┘ └────┬─────┘
   │              │
   └──────┬───────┘
          │
      ┌───▼──────┐
      │ repo-ui  │
      └───┬──────┘
          │
      ┌───▼──────┐
      │repo-core │
      └──────────┘
```

**Rules:**
- `repo-ui` depends on: `repo-core`, `@mui/material`, `@emotion/*`
- `feature-admin` depends on: `repo-ui`, `repo-core`, feature-specific libraries
- Features NEVER depend on other features (circular dependency prevention)

**Implementation:**
```json
// feature-admin/package.json
{
  "dependencies": {
    "@repo/ui": "workspace:*",
    "@repo/core": "workspace:*"
  }
}

// repo-ui/package.json (NO feature dependencies)
{
  "dependencies": {
    "@repo/core": "workspace:*",
    "@mui/material": "...",
    "@emotion/react": "..."
  }
}
```

### 6. Export Strategy

**Decision:** Barrel exports at package level, component-level exports for organization.

**Implementation:**
```ts
// packages/feature-admin/src/components/AdminHeader/index.ts
export { AdminHeader } from './AdminHeader'
export type { AdminHeaderProps } from './AdminHeader'

// packages/feature-admin/src/components/index.ts
export { AdminHeader } from './AdminHeader'
export { SidebarMenuItem } from './Sidebar'
export * from './system'

// packages/feature-admin/src/index.ts
export * from './components'
export * from './styles'
export * from './api'
```

**Rationale:**
- **Single import point:** `import { AdminHeader, SidebarMenuItem } from '@feature/admin'`
- **Tree-shakeable:** Modern bundlers can eliminate unused exports
- **Organized:** Internal structure hidden from consumers
- **Flexible:** Can reorganize internals without breaking external imports

### 7. Storybook Integration (repo-ui only)

**Decision:** Create stories for all `repo-ui` components, skip for `feature-admin`.

**Rationale:**
- **repo-ui:** Shared component library, stories serve as documentation and visual testing
- **feature-admin:** Business components, often require complex context (permissions, routing), stories less valuable

**Example Story:**
```tsx
// packages/repo-ui/src/components/FloatingPanel/FloatingPanel.stories.tsx
import type { Meta, StoryObj } from '@storybook/react'
import { FloatingPanel } from './FloatingPanel'

const meta: Meta<typeof FloatingPanel> = {
  title: 'Components/FloatingPanel',
  component: FloatingPanel,
  parameters: { layout: 'fullscreen' },
}

export default meta
type Story = StoryObj<typeof FloatingPanel>

export const Default: Story = {
  args: {
    defaultMinimized: false,
  },
}

export const Minimized: Story = {
  args: {
    defaultMinimized: true,
  },
}
```

### 8. Migration Path for Consumers

**Decision:** No backward compatibility layer, clean break with clear migration guide.

**Rationale:**
- **Internal refactoring:** No external consumers yet
- **Simpler:** No need to maintain old paths
- **Cleaner:** Encourages proper package usage from the start

**Migration Guide Structure:**
```md
# Import Path Migration Guide

## AdminHeader
- ❌ Before: `import { AdminHeader } from '~/routes/admin/AdminHeader'`
- ✅ After: `import { AdminHeader } from '@feature/admin'`

## FloatingPanel
- ❌ Before: `import { FloatingPanel } from '~/routes/admin/FloatingPanel'`
- ✅ After: `import { FloatingPanel } from '@repo/ui'`

... (complete list)
```

## Technical Considerations

### TypeScript Configuration

Both packages need proper TypeScript setup:

```json
// tsconfig.json (in each package)
{
  "compilerOptions": {
    "paths": {
      "@repo/ui": ["../repo-ui/src"],
      "@repo/core": ["../repo-core/src"],
      "@feature/admin": ["../feature-admin/src"]
    }
  }
}
```

### Build Order

No special build order required:
- `repo-ui` and `feature-admin` both use source imports (`./src/index.ts`)
- No pre-build step needed for development
- Production builds can be optimized later

### Testing Strategy (Future)

When adding tests:
- **Unit tests:** Co-locate with component (`ComponentName.test.tsx`)
- **Integration tests:** In package `__tests__` directory
- **Visual tests:** Storybook interaction tests for `repo-ui`

## Risks & Mitigations

### Risk 1: Hidden Dependencies

**Risk:** Components may have undocumented dependencies on global context/providers.

**Mitigation:**
- Test each component after migration
- Check for runtime errors related to missing context
- Document required providers in component docs

### Risk 2: Circular Dependencies

**Risk:** `AdminHeader` imports from `FloatingPanel` which imports from `AdminHeader`

**Mitigation:**
- Dependency graph enforces one-way flow (features → ui → core)
- TypeScript will catch circular imports at compile time
- Review imports during migration

### Risk 3: Type Mismatches

**Risk:** Type definitions may not align between packages.

**Mitigation:**
- Keep shared types in `@repo/core`
- Use TypeScript strict mode
- Run type-check after each migration phase

## Future Enhancements

### Potential Improvements (Out of Scope)

1. **Lazy Loading:** Code-split admin components for better performance
2. **Theme System:** Expand to support multiple tenant themes
3. **Component Library Documentation:** Auto-generate docs from TypeScript + Storybook
4. **Visual Regression Testing:** Chromatic or similar for UI components
5. **Accessibility Testing:** Automated a11y checks in Storybook

### Extension Points

The migration creates clear extension points:
- New admin features can follow the same pattern
- Other features (`feature-customer`, `feature-analytics`) can use `repo-ui` components
- Admin theme can be extracted to a theme builder system

## References

- [Monorepo Best Practices](https://monorepo.tools/)
- [MUI Theming Guide](https://mui.com/material-ui/customization/theming/)
- [Storybook Component Story Format](https://storybook.js.org/docs/react/api/csf)
- TypeScript Path Mapping: `tsconfig.json` in root
