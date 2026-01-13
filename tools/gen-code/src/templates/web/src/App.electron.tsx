import { createRouter, RouterProvider, createHashHistory } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// 检测是否在 Electron 环境中运行
// 方法1: 检查 userAgent 是否包含 'Electron'
// 方法2: 检查是否存在 window.electron (在 preload 中暴露)
const isElectron = typeof window !== 'undefined' && (
  navigator.userAgent.toLowerCase().includes('electron') ||
  (window as unknown as { electron?: unknown }).electron !== undefined
);

// 根据环境选择路由模式
// Electron: 使用 Hash History (避免 file:// 协议下的路由问题)
// Web: 使用 Browser History (标准模式，更好的 SEO 和 URL)
const hashHistory = isElectron ? createHashHistory() : undefined;

const router = createRouter({
  routeTree,
  history: hashHistory,
  defaultNotFoundComponent: () => {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="text-center">
          <h1 style={{ fontSize: "48px", fontWeight: 700, marginBottom: "16px" }}>
            404
          </h1>
          <p style={{ fontSize: "18px", fontWeight: 500, marginBottom: "24px" }}>
            页面未找到
          </p>
          <a
            href={isElectron ? "#/" : "/"}
            style={{
              fontSize: "14px",
              color: "var(--primary)",
              textDecoration: "underline"
            }}
          >
            返回首页
          </a>
        </div>
      </div>
    );
  },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return <RouterProvider router={router} />;
}



export default App;
