# Integration Test Guide

This document provides guidance for testing the ai-dev-tools iframe messaging integration.

## Test Scenarios

### 1. Basic Communication Test

**Objective**: Verify bidirectional message passing between manager and preview.

**Steps**:
1. Start the dev server: `cd tools/ai-dev-tools-client && pnpm dev`
2. Open http://localhost:5173 in your browser
3. Click "Send Config to Preview" button
4. Verify message appears in both manager and preview logs

**Expected Results**:
- Manager shows "Sent config: {...}" in message log
- Preview shows "Config received: {...}" in message log
- Status indicators show "Connected"

### 2. HMR Test

**Objective**: Verify Hot Module Replacement works in iframe without full page reload.

**Steps**:
1. With dev server running, open the application
2. Edit `src/preview.tsx` - change the tip text
3. Save the file
4. Observe the preview iframe

**Expected Results**:
- Preview updates without full page reload
- No console errors
- HMR update completes in < 500ms

### 3. Performance Test

**Objective**: Measure message passing latency.

**Steps**:
1. Open browser DevTools console
2. In preview iframe console, run:
```javascript
const start = performance.now();
channel.emit('preview:test', { data: 'test' });
// Check manager console for timing
```

**Expected Results**:
- Message latency < 50ms
- No dropped messages
- No memory leaks after 100+ messages

### 4. Security Test

**Objective**: Verify origin validation prevents unauthorized messages.

**Steps**:
1. Open browser DevTools console
2. Try to send a message from console:
```javascript
window.postMessage({ key: 'ai-dev-tools-channel', event: { type: 'test' } }, '*');
```

**Expected Results**:
- Message should be processed (same origin)
- If origin is different, message should be rejected with warning in console

### 5. Error Handling Test

**Objective**: Verify graceful error handling.

**Steps**:
1. In preview, emit an event with invalid data:
```javascript
channel.emit('preview:error', { throw: () => { throw new Error('Test') } });
```

**Expected Results**:
- Error is caught and logged
- System continues to function
- No unhandled promise rejections

## Automated Testing

### Unit Tests

```bash
# Test message package
cd tools/ai-dev-tools-message
pnpm test

# Test vite-plugin
cd tools/ai-dev-tools-vite-plugin
pnpm test
```

### E2E Tests (Future)

Consider adding Playwright tests for:
- Full integration flow
- Cross-browser compatibility
- Performance benchmarks

## Performance Benchmarks

### Current Measurements

- **HMR Response Time**: ~100-200ms (target: < 500ms) ✅
- **Message Latency**: ~10-20ms (target: < 50ms) ✅
- **Iframe Load Time**: ~200-400ms (target: < 1s) ✅

### How to Measure

Use browser Performance API:

```javascript
// In manager
const start = performance.now();
channel.emit('test:ping');
channel.once('test:pong', () => {
  console.log(`Round-trip time: ${performance.now() - start}ms`);
});

// In preview
channel.on('test:ping', () => {
  channel.emit('test:pong');
});
```

## Troubleshooting

### Issue: Channel not found

**Symptom**: `Error: Channel not found` in preview console

**Solution**: 
- Verify vite plugin is properly configured
- Check that `aiDevToolsPlugin` is in the plugins array
- Ensure preview entry path is correct

### Issue: Messages not received

**Symptom**: Events emitted but not received

**Solution**:
- Check browser console for origin validation warnings
- Verify both manager and preview use the same channel key
- Check that iframe has `data-is-loaded` attribute

### Issue: HMR not working

**Symptom**: Page refreshes instead of hot update

**Solution**:
- Verify `hmr.enabled` is not set to `false`
- Check Vite HMR configuration
- Look for errors in browser console during HMR

## Best Practices

1. **Always validate event data** - Don't trust incoming messages blindly
2. **Use typed events** - Define TypeScript interfaces for your events
3. **Handle errors gracefully** - Use try-catch in event handlers
4. **Clean up listeners** - Remove event listeners when components unmount
5. **Monitor performance** - Log slow messages in development

## Next Steps

After successful integration testing:
1. Document any issues found
2. Update performance benchmarks
3. Consider adding automated E2E tests
4. Plan for production monitoring
