import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'

// 自定义 Electron API（不使用 @electron-toolkit/preload 避免打包问题）
const electronAPI = {
  ipcRenderer: {
    send(channel: string, ...args: unknown[]) {
      ipcRenderer.send(channel, ...args)
    },
    on(channel: string, listener: (event: IpcRendererEvent, ...args: unknown[]) => void) {
      ipcRenderer.on(channel, listener)
      return () => {
        ipcRenderer.removeListener(channel, listener)
      }
    },
    once(channel: string, listener: (event: IpcRendererEvent, ...args: unknown[]) => void) {
      ipcRenderer.once(channel, listener)
    },
    invoke(channel: string, ...args: unknown[]) {
      return ipcRenderer.invoke(channel, ...args)
    }
  }
}

// Custom APIs for renderer
const api = {
  // Add your custom APIs here
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  const w = window as typeof window & { electron: typeof electronAPI; api: typeof api }
  w.electron = electronAPI
  w.api = api
}
