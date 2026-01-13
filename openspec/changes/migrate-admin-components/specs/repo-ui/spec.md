# repo-ui Specification Delta

## ADDED Requirements

### Requirement: Floating Panel Component
The repo-ui package SHALL provide a FloatingPanel component that renders a minimizable panel fixed to the bottom-right of the viewport, theme-agnostic and reusable across features.

#### Scenario: Render floating panel in default state
```tsx
// Given: An application layout
// When: Rendering FloatingPanel
<FloatingPanel defaultMinimized={false}>
  <Box>Panel Content</Box>
</FloatingPanel>

// Then: Panel displays:
//   - Fixed to bottom-right with 40px margin
//   - Full height, showing all content
//   - Rounded top corners
//   - Minimize button in header
```

#### Scenario: Minimize and restore panel
```tsx
// Given: FloatingPanel rendered in full view
// When: User clicks minimize button
<IconButton onClick={handleMinimize}>
  <RemoveIcon />
</IconButton>

// Then: Panel animates to minimized state:
//   - Transforms to show only header (40px visible)
//   - Content hidden but not unmounted
//   - Cursor changes to 'pointer' on minimized panel
//   - Click anywhere on panel to restore
```

#### Scenario: Hover effect on minimized panel
```tsx
// Given: FloatingPanel in minimized state
// When: User hovers over minimized panel
// Then: Panel reveals more of header (60px visible)
//   - Smooth transition: translateY(calc(100% - 60px))
//   - Returns to 40px when hover ends
```

#### Scenario: Use theme-agnostic styling
```tsx
// Given: FloatingPanel component
// When: Applying styles
const styles = {
  bgcolor: (theme) => theme.palette.background.paper,  // NOT hardcoded
  border: (theme) => `1px solid ${theme.palette.divider}`,
  color: (theme) => theme.palette.text.primary
}

// Then: Component adapts to any MUI theme:
//   - Light theme: light colors
//   - Dark theme: dark colors
//   - Admin theme: admin colors (via ThemeProvider)
```

### Requirement: Language Menu Component
The repo-ui package SHALL provide a LanguageMenu component for selecting application locale, compatible with i18n libraries.

#### Scenario: Render language menu in menu variant
```tsx
// Given: A dropdown menu for language selection
<LanguageMenu
  variant="menu"
  activeLocale="en"
  onSelect={(lang) => setLocale(lang)}
  onRequestClose={() => setMenuOpen(false)}
/>

// Then: Menu renders:
//   - List of available languages as MenuItem components
//   - Active language visually highlighted
//   - Click on language triggers onSelect callback
//   - Calls onRequestClose after selection
```

#### Scenario: Support multiple locale formats
```tsx
// Given: Language menu with locale array
const locales = ['en', 'zh-CN', 'ja', 'ko']

// When: Rendering with activeLocale='zh-CN'
<LanguageMenu activeLocale="zh-CN" onSelect={handleChange} />

// Then: Chinese language option shows as active
//   - Supports language codes: 'en', 'zh-CN', etc.
//   - Displays human-readable language names
```

### Requirement: User Menu Component
The repo-ui package SHALL provide a UserMenu component for user account actions, supporting profile display and logout.

#### Scenario: Render user menu with profile info
```tsx
// Given: A user menu dropdown
<UserMenu
  variant="menu"
  displayName="Admin User"
  email="admin@tech-core.dev"
  onLogout={() => handleLogout()}
  onRequestClose={() => setMenuOpen(false)}
/>

// Then: Menu displays:
//   - User display name at top
//   - User email below name
//   - Menu items (Profile, Settings, Logout)
//   - Logout item triggers onLogout callback
```

#### Scenario: Handle logout action
```tsx
// Given: UserMenu with logout handler
const handleLogout = async () => {
  await authService.logout()
  navigate('/login')
}

// When: User clicks "Logout" menu item
<MenuItem onClick={handleLogout}>Logout</MenuItem>

// Then: onLogout callback is invoked
//   - Menu closes via onRequestClose
//   - Application handles logout logic
```

### Requirement: Dropdown Primitives
The repo-ui package SHALL provide reusable dropdown primitive components for building custom menus.

#### Scenario: Use dropdown primitives for custom menu
```tsx
// Given: Custom dropdown menu implementation
import { DropdownMenuItem, DropdownDivider } from '@repo/ui'

// When: Building menu structure
<Menu>
  <DropdownMenuItem icon={<Icon />} onClick={handleAction}>
    Action 1
  </DropdownMenuItem>
  <DropdownDivider />
  <DropdownMenuItem onClick={handleAction2}>
    Action 2
  </DropdownMenuItem>
</Menu>

// Then: Menu renders with:
//   - Consistent styling across all items
//   - Optional icon support
//   - Visual dividers between sections
```

### Requirement: Storybook Integration
The repo-ui package SHALL provide Storybook stories for all components to serve as documentation and visual testing.

#### Scenario: FloatingPanel stories
```tsx
// Given: FloatingPanel.stories.tsx
export const Default: Story = {
  args: {
    defaultMinimized: false
  }
}

export const Minimized: Story = {
  args: {
    defaultMinimized: true
  }
}

// When: Running Storybook
// Then: Stories render:
//   - Default variant showing full panel
//   - Minimized variant showing collapsed panel
//   - Interactive controls for props
```

#### Scenario: LanguageMenu stories
```tsx
// Given: LanguageMenu.stories.tsx
export const MenuVariant: Story = {
  args: {
    variant: 'menu',
    activeLocale: 'en'
  }
}

// When: Running Storybook
// Then: Story renders language menu
//   - Shows all supported locales
//   - Active locale highlighted
//   - Interactive selection
```

#### Scenario: UserMenu stories
```tsx
// Given: UserMenu.stories.tsx
export const Default: Story = {
  args: {
    variant: 'menu',
    displayName: 'John Doe',
    email: 'john@example.com'
  }
}

// When: Running Storybook
// Then: Story renders user menu
//   - Shows user profile info
//   - Lists menu actions
//   - Logs action to Storybook actions panel
```

### Requirement: Component Folder Structure
The repo-ui package SHALL organize components with co-located stories, tests, and exports.

#### Scenario: Component folder structure
```
packages/repo-ui/src/components/
├── FloatingPanel/
│   ├── FloatingPanel.tsx
│   ├── FloatingPanel.stories.tsx
│   └── index.ts
├── LanguageMenu/
│   ├── LanguageMenu.tsx
│   ├── LanguageMenu.stories.tsx
│   └── index.ts
├── UserMenu/
│   ├── UserMenu.tsx
│   ├── UserMenu.stories.tsx
│   └── index.ts
├── dropdownPrimitives/
│   ├── dropdownPrimitives.tsx
│   └── index.ts
└── index.ts (barrel export)
```

### Requirement: Package Exports
The repo-ui package SHALL export all components from package root for clean imports.

#### Scenario: Import UI components from package root
```typescript
// Given: Application needs UI components
// When: Importing from @repo/ui
import { 
  FloatingPanel,
  LanguageMenu,
  UserMenu,
  DropdownMenuItem
} from '@repo/ui'

// Then: All components are accessible from single import
//   - No need to import from nested paths
//   - Tree-shakeable exports
```

### Requirement: Theme Independence
The repo-ui package SHALL NOT depend on feature-specific themes, maintaining compatibility with any MUI theme.

#### Scenario: Component works with any theme
```tsx
// Given: Application with custom theme
const customTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' }
  }
})

// When: Using repo-ui component
<ThemeProvider theme={customTheme}>
  <FloatingPanel>Content</FloatingPanel>
</ThemeProvider>

// Then: Component adapts to custom theme
//   - Uses theme.palette.background.paper
//   - Uses theme.palette.divider
//   - Uses theme.palette.text.primary
//   - No hardcoded admin-specific colors
```

### Requirement: MUI Dependency Management
The repo-ui package SHALL use @mui/material and @emotion for styling, matching peer dependencies.

#### Scenario: Package dependencies configuration
```json
// Given: repo-ui/package.json
{
  "dependencies": {
    "@mui/material": "catalog:mui",
    "@mui/icons-material": "catalog:mui",
    "@emotion/react": "catalog:mui",
    "@emotion/styled": "catalog:mui",
    "@repo/core": "workspace:*"
  },
  "peerDependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}

// Then: Dependencies are correctly configured
//   - MUI packages use catalog references
//   - React as peer dependency (not direct dependency)
//   - No feature package dependencies
```
