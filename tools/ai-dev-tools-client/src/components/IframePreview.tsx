import { createSignal, onMount, onCleanup } from 'solid-js'
import { createBrowserChannel } from 'ai-dev-tools-message'
import type { Channel } from 'ai-dev-tools-message'

/**
 * IframePreview Component - Manager side
 * Creates an iframe and establishes communication channel
 */
export function IframePreview() {
  const [status, setStatus] = createSignal('Initializing...')
  const [messages, setMessages] = createSignal<string[]>([])
  const [previewReady, setPreviewReady] = createSignal(false)
  let channel: Channel | null = null
  let iframeRef: HTMLIFrameElement | undefined

  onMount(() => {
    // Wait for iframe to load
    const iframe = iframeRef
    if (!iframe) {
      setStatus('Error: Iframe not found')
      return
    }

    iframe.addEventListener('load', () => {
      console.log('[Manager] Iframe loaded, creating channel...')
      
      try {
        // Create manager channel
        channel = createBrowserChannel({ page: 'manager' })
        setStatus('Channel created')
        
        // Listen for preview ready event
        channel.on('preview:ready', (data: any) => {
          console.log('[Manager] Preview ready:', data)
          setPreviewReady(true)
          setStatus('Connected to Preview')
          setMessages(prev => [...prev, `Preview ready: ${JSON.stringify(data)}`])
        })

        // Listen for test messages from preview
        channel.on('preview:test', (data: any) => {
          console.log('[Manager] Test message received:', data)
          setMessages(prev => [...prev, `Test message: ${JSON.stringify(data)}`])
        })

        console.log('[Manager] Channel initialized')
      } catch (error) {
        console.error('[Manager] Channel creation failed:', error)
        setStatus(`Error: ${error}`)
      }
    })
  })

  onCleanup(() => {
    if (channel) {
      console.log('[Manager] Cleaning up channel')
      // Channel cleanup is automatic via WeakMap
    }
  })

  const sendConfig = () => {
    if (channel) {
      const config = {
        theme: 'dark',
        timestamp: new Date().toISOString(),
        features: ['hmr', 'debug']
      }
      channel.emit('preview:config', config)
      setMessages(prev => [...prev, `Sent config: ${JSON.stringify(config)}`])
    }
  }

  const sendUpdate = () => {
    if (channel) {
      const update = {
        action: 'refresh',
        timestamp: new Date().toISOString()
      }
      channel.emit('preview:update', update)
      setMessages(prev => [...prev, `Sent update: ${JSON.stringify(update)}`])
    }
  }

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', height: '100vh', padding: '20px' }}>
      <h1 style={{ 'font-size': '24px', 'margin-bottom': '16px' }}>
        AI Dev Tools - Manager Window
      </h1>

      <div style={{ 
        padding: '12px', 
        background: previewReady() ? '#d4edda' : '#f8d7da',
        border: `1px solid ${previewReady() ? '#c3e6cb' : '#f5c6cb'}`,
        'border-radius': '4px',
        'margin-bottom': '16px'
      }}>
        <strong>Status:</strong> {status()}
      </div>

      <div style={{ 'margin-bottom': '16px' }}>
        <button
          onClick={sendConfig}
          disabled={!previewReady()}
          style={{
            padding: '8px 16px',
            background: previewReady() ? '#28a745' : '#6c757d',
            color: 'white',
            border: 'none',
            'border-radius': '4px',
            cursor: previewReady() ? 'pointer' : 'not-allowed',
            'margin-right': '8px'
          }}
        >
          Send Config to Preview
        </button>
        <button
          onClick={sendUpdate}
          disabled={!previewReady()}
          style={{
            padding: '8px 16px',
            background: previewReady() ? '#007bff' : '#6c757d',
            color: 'white',
            border: 'none',
            'border-radius': '4px',
            cursor: previewReady() ? 'pointer' : 'not-allowed'
          }}
        >
          Send Update to Preview
        </button>
      </div>

      <div style={{ 
        flex: 1, 
        display: 'flex', 
        gap: '16px',
        'min-height': 0
      }}>
        {/* Iframe Preview */}
        <div style={{ 
          flex: 1,
          display: 'flex',
          'flex-direction': 'column',
          border: '2px solid #007bff',
          'border-radius': '4px',
          overflow: 'hidden'
        }}>
          <div style={{ 
            padding: '8px 12px',
            background: '#007bff',
            color: 'white',
            'font-weight': 'bold'
          }}>
            Preview (iframe)
          </div>
          <iframe
            ref={iframeRef}
            id="ai-dev-tools-preview-iframe"
            src="/iframe.html"
            data-is-loaded
            style={{
              flex: 1,
              border: 'none',
              width: '100%',
              background: 'white'
            }}
          />
        </div>

        {/* Message Log */}
        <div style={{ 
          width: '300px',
          display: 'flex',
          'flex-direction': 'column',
          border: '1px solid #dee2e6',
          'border-radius': '4px',
          overflow: 'hidden'
        }}>
          <div style={{ 
            padding: '8px 12px',
            background: '#f8f9fa',
            'font-weight': 'bold',
            'border-bottom': '1px solid #dee2e6'
          }}>
            Message Log
          </div>
          <div style={{ 
            flex: 1,
            padding: '12px',
            'overflow-y': 'auto',
            background: 'white'
          }}>
            {messages().length === 0 ? (
              <div style={{ color: '#6c757d' }}>No messages yet...</div>
            ) : (
              messages().map((msg, idx) => (
                <div 
                  style={{ 
                    'margin-bottom': '8px',
                    'padding-bottom': '8px',
                    'border-bottom': '1px solid #e9ecef',
                    'font-size': '12px'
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
      </div>
    </div>
  )
}
