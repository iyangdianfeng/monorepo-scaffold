# feature-admin Specification Delta

## ADDED Requirements

### Requirement: Admin Header Component
The feature-admin package SHALL provide an AdminHeader component that serves as the top navigation bar for admin interfaces with admin-specific branding and functionality.

#### Scenario: Render admin header with breadcrumbs
```tsx
// Given: An admin layout component
// When: Rendering AdminHeader
<AdminHeader 
  drawerWidth={264}
  activeTitle="Dashboard"
  onDrawerToggle={() => {}}
  currentLocale="en"
  // ... other props
/>

// Then: The header displays:
//   - "工作台" (Workbench) as the root breadcrumb
//   - Active page title in breadcrumb
//   - Admin-specific styling from ADMIN_COLORS
//   - User avatar with "Super User" badge
```

#### Scenario: Admin header uses admin theme colors
```tsx
// Given: AdminHeader component
// When: Component is rendered
// Then: It uses ADMIN_COLORS constants:
//   - bgcolor: ADMIN_COLORS.surface (#0f172a)
//   - borderBottom: ADMIN_COLORS.border (#1e293b)
//   - color: #e2e8f0 (admin text color)
```

### Requirement: Sidebar Menu Item Component
The feature-admin package SHALL provide a SidebarMenuItem component that renders hierarchical navigation menus with permission-based visibility.

#### Scenario: Render menu item with permission check
```tsx
// Given: A menu node with permission requirement
const menuNode = {
  id: 'users',
  title: 'User Management',
  permission: 'admin.users.view',
  children: []
}

// When: Rendering SidebarMenuItem
<SidebarMenuItem
  node={menuNode}
  expandedItems={{}}
  activeLeafId={null}
  currentPath="/admin/users"
  // ... other props
/>

// Then: The component:
//   - Checks permission using usePermission hook
//   - Only renders if user has 'admin.users.view' permission
//   - Returns null if permission is denied
```

#### Scenario: Render hierarchical menu with active state
```tsx
// Given: A nested menu structure
const menuNode = {
  id: 'system',
  level: 0,
  title: 'System',
  children: [
    { id: 'menu', level: 1, title: 'Menu Management', path: '/admin/system/menu' }
  ]
}

// When: Current path is '/admin/system/menu'
// Then: Both parent and child show active styling:
//   - Level 0: bgcolor '#1e293b', borderLeft '#38bdf8'
//   - Level 1: bgcolor 'rgba(56, 189, 248, 0.15)'
```

### Requirement: Admin Theme Constants
The feature-admin package SHALL export admin-specific color palette and style constants.

#### Scenario: Use admin theme colors
```typescript
// Given: Admin theme module
import { ADMIN_COLORS, SURFACE_SHADOW } from '@feature/admin'

// When: Applying admin colors to component
const styles = {
  background: ADMIN_COLORS.background,  // #020617
  surface: ADMIN_COLORS.surface,        // #0f172a
  border: ADMIN_COLORS.border,          // #1e293b
  accent: ADMIN_COLORS.accent,          // #38bdf8
}

// Then: Component uses consistent admin color scheme
```

### Requirement: System Management Form Components
The feature-admin package SHALL provide form control components optimized for system management interfaces.

#### Scenario: Render FormInput with admin styling
```tsx
// Given: System management form
<FormInput
  label="Menu Name"
  name="menuName"
  value={formData.menuName}
  onChange={handleChange}
/>

// Then: Input renders with:
//   - Admin theme colors
//   - Consistent form control styling
//   - Label and error message support
```

#### Scenario: Render FormToggle for feature flags
```tsx
// Given: Feature configuration form
<FormToggle
  label="Enable Feature"
  name="enabled"
  checked={formData.enabled}
  onChange={handleToggle}
/>

// Then: Toggle renders with admin-styled switch control
```

#### Scenario: Render TypeSelector for entity type selection
```tsx
// Given: Entity creation form
<TypeSelector
  label="Entity Type"
  name="type"
  value={formData.type}
  options={['menu', 'button', 'tab']}
  onChange={handleSelect}
/>

// Then: Selector renders with admin dropdown styling
```

#### Scenario: Render IconRenderer for icon preview
```tsx
// Given: Menu configuration with icon
<IconRenderer iconName="dashboard" />

// Then: Component renders Material-UI icon dynamically
//   - Supports all @mui/icons-material icons
//   - Shows placeholder for invalid icons
```

#### Scenario: Render StatusChip for entity status
```tsx
// Given: Entity list with status
<StatusChip status="active" />
<StatusChip status="disabled" />

// Then: Chips render with color-coded status:
//   - active: green chip
//   - disabled: gray chip
//   - Custom colors per status
```

### Requirement: Package Structure and Exports
The feature-admin package SHALL organize components in a clear folder structure with proper barrel exports.

#### Scenario: Import admin components from package root
```typescript
// Given: Application needs admin components
// When: Importing from @feature/admin
import { 
  AdminHeader, 
  SidebarMenuItem,
  ADMIN_COLORS,
  FormInput,
  FormToggle
} from '@feature/admin'

// Then: All components are accessible from single import
```

#### Scenario: Component folder structure
```
packages/feature-admin/src/
├── components/
│   ├── AdminHeader/
│   │   ├── AdminHeader.tsx
│   │   └── index.ts
│   ├── Sidebar/
│   │   ├── SidebarMenuItem.tsx
│   │   └── index.ts
│   ├── system/
│   │   ├── FormInput/
│   │   ├── FormToggle/
│   │   ├── TypeSelector/
│   │   ├── IconRenderer/
│   │   ├── StatusChip/
│   │   ├── formStyles.ts
│   │   ├── theme.ts
│   │   └── index.ts
│   └── index.ts
├── styles/
│   ├── adminTheme.ts
│   └── index.ts
└── index.ts
```

### Requirement: Dependency Management
The feature-admin package SHALL depend on @repo/ui for generic components and @repo/core for utilities.

#### Scenario: Use repo-ui components in admin features
```typescript
// Given: AdminHeader needs generic UI components
// When: Importing from @repo/ui
import { FloatingPanel } from '@repo/ui'

// Then: Generic UI components are accessible
//   - feature-admin can use repo-ui components
//   - Maintains clear dependency hierarchy
```

#### Scenario: Package dependency configuration
```json
// Given: feature-admin/package.json
{
  "dependencies": {
    "@repo/ui": "workspace:*",
    "@repo/core": "workspace:*",
    "@mui/material": "...",
    "@mui/icons-material": "..."
  }
}

// Then: Dependencies are correctly configured
//   - Uses workspace protocol for monorepo packages
//   - Includes required MUI dependencies
```
