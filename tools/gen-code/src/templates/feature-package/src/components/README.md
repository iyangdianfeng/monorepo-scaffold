# 组件规范

## 目录结构要求

⚠️ **所有组件必须包一层目录，不允许组件文件直接放在第一层！**

### ✅ 正确示例

```
src/components/
├── button/
│   ├── button.tsx
│   ├── button.stories.tsx
│   ├── button.test.tsx
│   └── index.ts
└── dialog/
    ├── dialog.tsx
    ├── dialog.stories.tsx
    └── index.ts
```

### ❌ 错误示例

```
src/components/
├── button.tsx          # ❌ 不允许
└── dialog.tsx          # ❌ 不允许
```

## 命名规范

- 文件名：`kebab-case`（例如：`user-avatar.tsx`）
- 组件名：`PascalCase`（例如：`UserAvatar`）
- 目录名：`kebab-case`（例如：`user-avatar/`）

## 导出规范

每个组件目录必须包含 `index.ts` 统一导出：

```typescript
// src/components/button/index.ts
export { Button } from './button';
export type { ButtonProps } from './button';
```

## Stories 规范

每个组件应提供至少一个 Storybook story：

```typescript
// src/components/button/button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './button';

const meta: Meta<typeof Button> = {
  component: Button,
  title: 'Components/Button',
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    children: 'Click me',
  },
};
```

## 测试规范（可选）

测试文件放在组件目录下，命名为 `{component}.test.tsx`。
