## ADDED Requirements

### Requirement: 消息通道抽象
系统 SHALL 提供统一的消息通道抽象层（Channel），支持跨窗口事件订阅和发布。

#### Scenario: 创建消息通道
- **WHEN** 调用 `createBrowserChannel({ page: 'manager' })`
- **THEN** 返回 Channel 实例
- **AND** 自动初始化 PostMessage 传输层

#### Scenario: 事件订阅
- **GIVEN** 已创建 Channel 实例
- **WHEN** 调用 `channel.on('event-name', listener)`
- **THEN** listener 被注册到事件列表
- **AND** 后续 emit 该事件时触发 listener

#### Scenario: 事件发布
- **GIVEN** Channel 已注册 listener
- **WHEN** 调用 `channel.emit('event-name', data)`
- **THEN** 消息通过 PostMessage 发送到目标窗口
- **AND** 本地 listener 也被触发

#### Scenario: 单次订阅
- **GIVEN** 已创建 Channel 实例
- **WHEN** 调用 `channel.once('event-name', listener)`
- **THEN** listener 仅在首次事件触发后执行
- **AND** 执行后自动移除

---

### Requirement: PostMessage 传输层
系统 SHALL 实现基于 window.postMessage 的跨窗口通信传输层。

#### Scenario: Manager 向 Preview 发送消息
- **GIVEN** Manager 创建 Channel (page: 'manager')
- **AND** Preview iframe 已加载并创建 Channel (page: 'preview')
- **WHEN** Manager 调用 `channel.emit('test-event', { foo: 'bar' })`
- **THEN** 消息通过 postMessage 发送到 iframe.contentWindow
- **AND** Preview 的 message 事件监听器接收到消息
- **AND** Preview 的 listener 被触发

#### Scenario: Preview 向 Manager 发送消息
- **GIVEN** Preview 创建 Channel (page: 'preview')
- **AND** window.parent 是 Manager 窗口
- **WHEN** Preview 调用 `channel.emit('ready', {})`
- **THEN** 消息通过 postMessage 发送到 window.parent
- **AND** Manager 的 listener 被触发

#### Scenario: 消息序列化
- **GIVEN** 消息包含特殊类型（Date, RegExp, Error）
- **WHEN** 调用 emit 发送消息
- **THEN** 使用 telejson 序列化为 JSON 字符串
- **AND** 接收端反序列化恢复原始类型

#### Scenario: 消息缓冲
- **GIVEN** Channel 创建时目标窗口未就绪
- **WHEN** 调用 emit 发送消息
- **THEN** 消息存入缓冲队列
- **AND** 目标窗口就绪后自动 flush 发送

---

### Requirement: 安全的跨窗口通信
系统 SHALL 验证消息来源，防止跨站脚本攻击。

#### Scenario: 同源消息验证（默认）
- **GIVEN** PostMessageTransport 未配置 allowedOrigins
- **WHEN** 接收到来自不同 origin 的消息
- **THEN** 消息被拒绝
- **AND** 触发警告日志

#### Scenario: 配置允许的 origin
- **GIVEN** PostMessageTransport 配置 `allowedOrigins: ['https://example.com']`
- **WHEN** 接收到来自 `https://example.com` 的消息
- **THEN** 消息被接受并处理

#### Scenario: 开发模式宽松验证
- **GIVEN** 环境变量 NODE_ENV === 'development'
- **WHEN** PostMessageTransport 配置 `allowedOrigins: '*'`
- **THEN** 接受任意 origin 的消息
- **AND** 输出安全警告日志

---

### Requirement: TypeScript 类型安全
系统 SHALL 导出完整的 TypeScript 类型定义，确保编译时类型检查。

#### Scenario: 导出核心类型
- **WHEN** 导入 `ai-dev-tools-message`
- **THEN** 可访问以下类型：
  - `Channel`
  - `ChannelEvent`
  - `ChannelTransport`
  - `Listener`
  - `Config`

#### Scenario: 事件参数类型推断
- **GIVEN** 定义事件类型 `type MyEvent = { foo: string }`
- **WHEN** 调用 `channel.emit<MyEvent>('my-event', { foo: 'bar' })`
- **THEN** TypeScript 验证参数类型正确
- **AND** 传入错误类型时编译报错

---

### Requirement: 多传输层支持
系统 SHALL 支持同时使用多个传输层（PostMessage + WebSocket）。

#### Scenario: 同时使用 PostMessage 和 WebSocket
- **GIVEN** 创建 Channel 时传入多个 transport
  ```typescript
  new Channel({
    transports: [
      new PostMessageTransport({ page: 'preview' }),
      new WebsocketTransport({ url: 'ws://localhost:3000' })
    ]
  })
  ```
- **WHEN** 调用 `channel.emit('event', data)`
- **THEN** 消息通过所有 transport 发送
- **AND** 任一 transport 接收到的消息都会触发 listener

#### Scenario: Transport 故障降级
- **GIVEN** WebSocket transport 连接失败
- **WHEN** Channel 仍有 PostMessage transport 可用
- **THEN** 消息通过 PostMessage 正常发送
- **AND** WebSocket 错误被记录但不中断通信

---

### Requirement: 调试和日志
系统 SHALL 提供详细的调试日志，帮助开发者排查通信问题。

#### Scenario: 消息发送日志
- **GIVEN** 启用调试模式（DEBUG=ai-dev-tools:message）
- **WHEN** 发送消息 `channel.emit('test', data)`
- **THEN** 输出日志：
  ```
  [manager] sent test (1234 bytes)
  ```

#### Scenario: 消息接收日志
- **WHEN** 接收到消息
- **THEN** 输出日志：
  ```
  [preview] received test from http://localhost:3000 (1234 bytes)
  ```

#### Scenario: 错误日志
- **GIVEN** 消息序列化失败（循环引用）
- **WHEN** 调用 emit
- **THEN** 捕获错误并输出：
  ```
  [ERROR] Failed to serialize message: Converting circular structure to JSON
  ```
- **AND** 不抛出异常，避免中断应用
