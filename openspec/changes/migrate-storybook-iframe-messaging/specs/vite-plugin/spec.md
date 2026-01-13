## ADDED Requirements

### Requirement: Vite 插件集成
系统 SHALL 提供 Vite 插件，支持在开发环境中预览用户组件。

#### Scenario: 注册插件
- **GIVEN** Vite 配置文件 `vite.config.ts`
- **WHEN** 添加插件配置：
  ```typescript
  import { aiDevToolsPlugin } from 'ai-dev-tools-vite-plugin';
  export default {
    plugins: [
      aiDevToolsPlugin({ previewEntry: './src/preview.ts' })
    ]
  }
  ```
- **THEN** 插件被 Vite 加载
- **AND** 虚拟模块路由被注册

#### Scenario: 启动开发服务器
- **GIVEN** 已配置 aiDevToolsPlugin
- **WHEN** 运行 `vite dev`
- **THEN** iframe.html 可通过 `/iframe.html` 访问
- **AND** 虚拟模块可通过 `virtual:/@ai-dev-tools/preview-app.js` 访问

---

### Requirement: iframe HTML 模板
系统 SHALL 提供 iframe 入口 HTML 模板，支持配置注入和脚本加载。

#### Scenario: 配置注入
- **GIVEN** 插件配置 `{ features: { hmr: true } }`
- **WHEN** 访问 `/iframe.html`
- **THEN** HTML 中包含：
  ```html
  <script>
    window.CONFIG_TYPE = 'DEVELOPMENT';
    window.FEATURES = '{"hmr":true}';
  </script>
  ```

#### Scenario: 预览脚本加载
- **WHEN** iframe 加载完成
- **THEN** 自动加载虚拟模块：
  ```html
  <script type="module" src="virtual:/@ai-dev-tools/preview-app.js"></script>
  ```
- **AND** 脚本初始化 Channel

#### Scenario: 加载错误处理
- **GIVEN** Vite 服务器配置错误（如 allowedHosts 限制）
- **WHEN** iframe 加载虚拟脚本失败
- **THEN** 显示友好错误提示：
  ```
  Failed to load the preview file 'preview-app.js':
  Please check your Vite server configuration...
  ```

---

### Requirement: 虚拟模块生成
系统 SHALL 动态生成虚拟模块，用于初始化预览环境。

#### Scenario: 生成 preview-app.js
- **GIVEN** 插件配置 `{ previewEntry: './src/preview.ts' }`
- **WHEN** Vite 请求虚拟模块 `virtual:/@ai-dev-tools/preview-app.js`
- **THEN** 返回生成的代码：
  ```typescript
  import { createBrowserChannel } from 'ai-dev-tools-message';
  import * as userPreview from './src/preview.ts';
  
  const channel = createBrowserChannel({ page: 'preview' });
  window.__AI_DEV_TOOLS_CHANNEL__ = channel;
  
  // 初始化用户预览入口
  if (typeof userPreview.init === 'function') {
    userPreview.init(channel);
  }
  ```

#### Scenario: 虚拟模块路径解析
- **WHEN** 代码导入 `virtual:/@ai-dev-tools/preview-app.js`
- **THEN** Vite 的 `resolveId` 钩子返回模块 ID
- **AND** `load` 钩子返回生成的代码内容

---

### Requirement: HMR 热更新支持
系统 SHALL 支持预览入口文件的热模块替换，无需刷新页面。

#### Scenario: 预览入口更新
- **GIVEN** 预览入口文件 `./src/preview.ts` 被修改
- **WHEN** Vite 检测到文件变化
- **THEN** 虚拟模块 `preview-app.js` 自动重新生成
- **AND** iframe 通过 `import.meta.hot.accept` 接收更新
- **AND** 无需刷新页面即可看到变化

#### Scenario: HMR 事件通知
- **GIVEN** 启用 HMR
- **WHEN** 模块更新完成
- **THEN** Channel 发送事件：
  ```typescript
  channel.emit('hmr:update', { module: './src/preview.ts' });
  ```
- **AND** Manager 可监听该事件做相应处理

#### Scenario: HMR 失败降级
- **GIVEN** 模块更新过程中发生错误（如语法错误）
- **WHEN** HMR 无法完成
- **THEN** Vite 显示错误覆盖层（error overlay）
- **AND** 不强制刷新页面，等待用户修复

---

### Requirement: 开发/生产模式适配
系统 SHALL 根据环境自动调整行为，优化开发体验和生产性能。

#### Scenario: 开发模式特性
- **GIVEN** CONFIG_TYPE === 'DEVELOPMENT'
- **THEN** 启用详细日志输出
- **AND** 启用 HMR
- **AND** 虚拟文件使用 `/@id/__x00__` 路径前缀

#### Scenario: 生产模式特性
- **GIVEN** CONFIG_TYPE === 'PRODUCTION'
- **THEN** 禁用调试日志
- **AND** 虚拟文件打包为物理文件
- **AND** 强制启用 origin 验证

---

### Requirement: 自定义 HTML 注入
系统 SHALL 支持在 iframe HTML 的 head 和 body 中注入自定义内容。

#### Scenario: 注入 head HTML
- **GIVEN** 插件配置：
  ```typescript
  {
    headHtml: '<link rel="stylesheet" href="/custom.css">'
  }
  ```
- **WHEN** 访问 `/iframe.html`
- **THEN** HTML head 中包含自定义内容

#### Scenario: 注入 body HTML
- **GIVEN** 插件配置：
  ```typescript
  {
    bodyHtml: '<div id="custom-root"></div>'
  }
  ```
- **WHEN** iframe 加载
- **THEN** body 中包含自定义 div

---

### Requirement: 错误边界和异常处理
系统 SHALL 捕获 iframe 内的运行时错误，并通过 Channel 通知 Manager。

#### Scenario: 全局错误捕获
- **GIVEN** iframe 内代码抛出未捕获异常
- **WHEN** 错误发生
- **THEN** `window.onerror` 监听器捕获错误
- **AND** Channel 发送事件：
  ```typescript
  channel.emit('preview:error', {
    message: error.message,
    stack: error.stack,
    source: 'preview'
  });
  ```

#### Scenario: Manager 接收错误
- **GIVEN** Manager 监听错误事件
- **WHEN** 接收到 `preview:error` 事件
- **THEN** 在 UI 中显示错误提示
- **AND** 记录错误日志

#### Scenario: Promise rejection 处理
- **GIVEN** iframe 内有未处理的 Promise rejection
- **WHEN** rejection 发生
- **THEN** `window.onunhandledrejection` 捕获
- **AND** 通过 Channel 发送错误事件

---

### Requirement: TypeScript 插件类型
系统 SHALL 导出 Vite 插件配置的 TypeScript 类型定义。

#### Scenario: 插件选项类型推断
- **GIVEN** 编写 Vite 配置文件
- **WHEN** 使用 `aiDevToolsPlugin({ ... })`
- **THEN** TypeScript 自动补全可用选项：
  - `previewEntry: string` (必需)
  - `features?: Record<string, any>`
  - `headHtml?: string`
  - `bodyHtml?: string`

#### Scenario: 类型错误检测
- **GIVEN** 配置中缺少必需的 `previewEntry`
- **WHEN** TypeScript 编译
- **THEN** 报错：
  ```
  Property 'previewEntry' is missing in type ...
  ```

---

### Requirement: iframe 身份标识
系统 SHALL 为 iframe 添加标识属性，便于 PostMessageTransport 识别目标窗口。

#### Scenario: iframe 属性设置
- **GIVEN** Manager 渲染 iframe
- **WHEN** iframe 创建完成
- **THEN** iframe 具有以下属性：
  ```html
  <iframe
    id="ai-dev-tools-preview-iframe"
    data-is-loaded
  />
  ```

#### Scenario: PostMessage 目标查找
- **GIVEN** PostMessageTransport (page: 'manager')
- **WHEN** 调用 `getFrames()`
- **THEN** 查询 `#ai-dev-tools-preview-iframe`
- **AND** 返回 `iframe.contentWindow`

---

### Requirement: 构建和打包
系统 SHALL 正确打包 Vite 插件，确保 iframe.html 等资源可访问。

#### Scenario: 打包静态资源
- **GIVEN** 执行 `pnpm build`
- **WHEN** 构建完成
- **THEN** `dist/` 目录包含：
  - `index.js` (插件代码)
  - `index.d.ts` (类型声明)
  - `input/iframe.html` (静态模板)

#### Scenario: 资源路径解析
- **GIVEN** 插件在生产环境运行
- **WHEN** 读取 iframe.html 模板
- **THEN** 使用相对路径 `../input/iframe.html`
- **AND** 文件正确加载

#### Scenario: package.json exports
- **WHEN** 导入 `ai-dev-tools-vite-plugin`
- **THEN** package.json exports 正确映射：
  ```json
  {
    "exports": {
      ".": {
        "types": "./dist/index.d.ts",
        "default": "./dist/index.js"
      },
      "./input/iframe.html": "./input/iframe.html"
    }
  }
  ```
