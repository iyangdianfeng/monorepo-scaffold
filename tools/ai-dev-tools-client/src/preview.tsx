/* @refresh reload */
import { render } from 'solid-js/web'
import { createSignal, onMount } from 'solid-js'
import './index.css'

/**
 * Preview Component - Runs inside the iframe
 * Communicates with the manager window via the channel
 */
function Preview() {
  const [status, setStatus] = createSignal('Initializing...')
  const [messages, setMessages] = createSignal<string[]>([])
  const [config, setConfig] = createSignal<any>(null)

  onMount(() => {
    // Access the channel created by the plugin
    const channel = (window as any).__AI_DEV_TOOLS_CHANNEL__

    if (!channel) {
      setStatus('Error: Channel not found')
      return
    }

    setStatus('Connected to Manager')

    // Listen for config updates from manager
    channel.on('preview:config', (data: any) => {
      console.log('[Preview] Received config:', data)
      setConfig(data)
      setMessages(prev => [...prev, `Config received: ${JSON.stringify(data)}`])
    })

    // Listen for custom events
    channel.on('preview:update', (data: any) => {
      console.log('[Preview] Update received:', data)
      setMessages(prev => [...prev, `Update: ${JSON.stringify(data)}`])
    })

    // Notify manager that preview is ready
    channel.emit('preview:ready', {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    })

    console.log('[Preview] Initialized and ready')
  })

  const sendTestMessage = () => {
    const channel = (window as any).__AI_DEV_TOOLS_CHANNEL__
    if (channel) {
      channel.emit('preview:test', {
        message: 'Hello from Preview!',
        timestamp: new Date().toISOString()
      })
      setMessages(prev => [...prev, 'Sent test message to manager'])
    }
  }

  return (
    <div style={{ padding: '20px', 'font-family': 'system-ui' }}>
      <h1 style={{ 'font-size': '24px', 'margin-bottom': '16px' }}>
        AI Dev Tools - Preview Window
      </h1>
      
      <div style={{ 
        padding: '12px', 
        background: status() === 'Connected to Manager' ? '#d4edda' : '#f8d7da',
        border: `1px solid ${status() === 'Connected to Manager' ? '#c3e6cb' : '#f5c6cb'}`,
        'border-radius': '4px',
        'margin-bottom': '16px'
      }}>
        <strong>Status:</strong> {status()}
      </div>

      {config() && (
        <div style={{ 
          padding: '12px', 
          background: '#e7f3ff',
          border: '1px solid #b3d9ff',
          'border-radius': '4px',
          'margin-bottom': '16px'
        }}>
          <strong>Current Config:</strong>
          <pre style={{ 'margin-top': '8px', 'font-size': '12px' }}>
            {JSON.stringify(config(), null, 2)}
          </pre>
        </div>
      )}

      <button
        onClick={sendTestMessage}
        style={{
          padding: '8px 16px',
          background: '#007bff',
          color: 'white',
          border: 'none',
          'border-radius': '4px',
          cursor: 'pointer',
          'margin-bottom': '16px'
        }}
      >
        Send Test Message to Manager
      </button>

      <div style={{ 'margin-top': '16px' }}>
        <strong>Message Log:</strong>
        <div style={{ 
          'margin-top': '8px',
          'max-height': '300px',
          'overflow-y': 'auto',
          background: '#f8f9fa',
          padding: '12px',
          'border-radius': '4px',
          border: '1px solid #dee2e6'
        }}>
          {messages().length === 0 ? (
            <div style={{ color: '#6c757d' }}>No messages yet...</div>
          ) : (
            messages().map((msg, idx) => (
              <div 
                style={{ 
                  'margin-bottom': '8px',
                  'padding-bottom': '8px',
                  'border-bottom': '1px solid #dee2e6',
                  'font-size': '13px'
                }}
              >
                <span style={{ color: '#6c757d', 'margin-right': '8px' }}>
                  [{idx + 1}]
                </span>
                {msg}
              </div>
            ))
          )}
        </div>
      </div>

      <div style={{ 
        'margin-top': '16px',
        padding: '12px',
        background: '#fff3cd',
        border: '1px solid #ffeaa7',
        'border-radius': '4px',
        'font-size': '13px'
      }}>
        <strong>💡 Tip:</strong> Edit this file and save to test HMR!
      </div>
    </div>
  )
}

const root = document.getElementById('ai-dev-tools-root') || document.getElementById('root')
if (root) {
  render(() => <Preview />, root)
}
