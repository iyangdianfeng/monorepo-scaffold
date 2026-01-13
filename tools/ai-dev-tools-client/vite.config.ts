import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import { aiDevToolsPlugin } from '@ai-dev-tools/vite-plugin'

export default defineConfig({
  plugins: [
    solid(),
    ...aiDevToolsPlugin({
      previewEntry: '/src/preview.tsx',
      features: {
        hotModuleReload: true
      }
    })
  ]
})
