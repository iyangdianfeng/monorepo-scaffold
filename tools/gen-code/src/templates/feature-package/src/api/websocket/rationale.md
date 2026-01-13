# WebSocket API Rationale

## Why WebSocket?

WebSocket 适用于需要实时双向通信的场景：

- 实时聊天
- 实时通知
- 协作编辑
- 游戏状态同步
- 实时数据流

## How to Implement

### 1. 使用 AsyncAPI 定义规范

参考 AsyncAPI 规范定义 WebSocket 消息格式：

```yaml
# websocket.asyncapi.yaml
asyncapi: 2.6.0
info:
  title: WebSocket API
  version: 1.0.0
channels:
  /notifications:
    subscribe:
      message:
        payload:
          type: object
          properties:
            type:
              type: string
            data:
              type: object
```

### 2. 实现 WebSocket 客户端

```typescript
// websocket-client.ts
export class WebSocketClient {
  private ws: WebSocket | null = null;

  connect(url: string) {
    this.ws = new WebSocket(url);
    
    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };
    
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
  }

  private handleMessage(message: any) {
    // 处理接收到的消息
  }

  send(message: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  disconnect() {
    this.ws?.close();
  }
}
```

## When NOT to Use WebSocket

对于简单的请求-响应场景，使用 HTTP API 更简单：
- 查询数据
- 提交表单
- 上传文件

使用 HTTP 时可以利用浏览器缓存、CDN 等优化。
