# 一个简单的单页面框架

技术使用的是 react18 编写

## 简单的架构页面

```jsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, 
  Box, 
  Layers, 
  Map, 
  ChevronRight, 
  ChevronDown, 
  Search, 
  Play, 
  Code, 
  MessageSquare, 
  Send, 
  MoreHorizontal,
  Plus,
  Monitor,
  Smartphone,
  Tablet,
  X,
  Database,
  Cpu,
  Save
} from 'lucide-react';

// --- 模拟数据结构 ---
const initialTreeData = {
  components: [
    { id: 'c1', name: 'Button', type: 'component', props: { label: 'Click Me', variant: 'primary' } },
    { id: 'c2', name: 'Input', type: 'component', props: { placeholder: 'Type here...', disabled: false } },
    { id: 'c3', name: 'Card', type: 'component', props: { title: 'Card Title', elevation: 2 } },
  ],
  views: [
    { id: 'v1', name: 'LoginView', type: 'view', children: ['c2', 'c1'] },
    { id: 'v2', name: 'DashboardView', type: 'view', children: ['c3', 'c1'] },
  ],
  routes: [
    { id: 'r1', name: '/login', type: 'route', target: 'v1' },
    { id: 'r2', name: '/dashboard', type: 'route', target: 'v2' },
  ]
};

const initialChatHistory = [
  { id: 1, sender: 'agent', text: '你好！我是你的开发助手。需要帮忙构建组件或调整路由吗？' },
];

export default function App() {
  // --- 状态管理 ---
  const [activeItem, setActiveItem] = useState(null); // 当前选中的项
  const [expandedSections, setExpandedSections] = useState({ components: true, views: true, routes: true });
  const [showSettings, setShowSettings] = useState(false);
  const [chatHistory, setChatHistory] = useState(initialChatHistory);
  const [chatInput, setChatInput] = useState('');
  
  // 模拟选中第一个组件
  useEffect(() => {
    setActiveItem(initialTreeData.components[0]);
  }, []);

  // --- 辅助函数 ---
  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const newMessage = { id: Date.now(), sender: 'user', text: chatInput };
    setChatHistory(prev => [...prev, newMessage]);
    setChatInput('');
    
    // 模拟 Agent 回复
    setTimeout(() => {
      setChatHistory(prev => [...prev, { 
        id: Date.now() + 1, 
        sender: 'agent', 
        text: `我已收到关于 "${activeItem ? activeItem.name : '当前项目'}" 的指令：${chatInput}。正在优化代码结构...` 
      }]);
    }, 1000);
  };

  // --- 子组件渲染 ---

  // 1. 顶部导航
  const TopBar = () => (
    <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm z-10">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
          D
        </div>
        <span className="font-semibold text-gray-800 text-lg">DevStudio Pro</span>
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded border border-gray-200">v2.4.0</span>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex bg-gray-100 rounded-md p-1 border border-gray-200">
          <button className="p-1.5 hover:bg-white hover:shadow-sm rounded transition text-gray-600"><Monitor size={16} /></button>
          <button className="p-1.5 hover:bg-white hover:shadow-sm rounded transition text-gray-600"><Tablet size={16} /></button>
          <button className="p-1.5 hover:bg-white hover:shadow-sm rounded transition text-gray-600"><Smartphone size={16} /></button>
        </div>
        <button 
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-3 py-1.5 rounded-md transition"
        >
          <Settings size={18} />
          <span className="text-sm font-medium">配置</span>
        </button>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 shadow-sm transition">
          <Play size={16} /> 运行
        </button>
      </div>
    </div>
  );

  // 2. 左侧侧边栏 (目录树)
  const Sidebar = () => (
    <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col h-full select-none">
      <div className="p-3 border-b border-gray-200 bg-white">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 text-gray-400" size={14} />
          <input 
            type="text" 
            placeholder="搜索资源..." 
            className="w-full pl-8 pr-3 py-1.5 bg-gray-100 border-transparent focus:bg-white focus:border-blue-500 border rounded text-sm outline-none transition"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        
        {/* Components Section */}
        <TreeSection 
          title="UI 组件 (Components)" 
          icon={<Box size={14} className="text-orange-500"/>}
          isOpen={expandedSections.components}
          onToggle={() => toggleSection('components')}
          items={initialTreeData.components}
          typeIcon={<Box size={14} />}
          sectionType="component"
        />

        {/* Views Section */}
        <TreeSection 
          title="视图聚合 (Views)" 
          icon={<Layers size={14} className="text-purple-500"/>}
          isOpen={expandedSections.views}
          onToggle={() => toggleSection('views')}
          items={initialTreeData.views}
          typeIcon={<Layers size={14} />}
          sectionType="view"
        />

        {/* Routes Section */}
        <TreeSection 
          title="页面路由 (Routes)" 
          icon={<Map size={14} className="text-green-500"/>}
          isOpen={expandedSections.routes}
          onToggle={() => toggleSection('routes')}
          items={initialTreeData.routes}
          typeIcon={<Map size={14} />}
          sectionType="route"
        />
      </div>

      <div className="p-3 border-t border-gray-200 bg-white text-xs text-gray-500 flex justify-between">
        <span>Project: MainApp</span>
        <span>Git: master*</span>
      </div>
    </div>
  );

  const TreeSection = ({ title, icon, isOpen, onToggle, items, typeIcon, sectionType }) => (
    <div className="mb-2">
      <button 
        onClick={onToggle}
        className="flex items-center w-full px-2 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-800 uppercase tracking-wider mb-1"
      >
        {isOpen ? <ChevronDown size={12} className="mr-1"/> : <ChevronRight size={12} className="mr-1"/>}
        <span className="flex items-center gap-2">{icon} {title}</span>
      </button>
      
      {isOpen && (
        <div className="pl-2 space-y-0.5">
          {items.map(item => (
            <div 
              key={item.id}
              onClick={() => setActiveItem(item)}
              className={`
                group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-sm transition-all
                ${activeItem?.id === item.id 
                  ? 'bg-blue-50 text-blue-700 font-medium shadow-sm border border-blue-100' 
                  : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900 border border-transparent'}
              `}
            >
              <div className="flex items-center gap-2">
                {typeIcon}
                {item.name}
              </div>
              <MoreHorizontal size={14} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600" />
            </div>
          ))}
          <button className="flex items-center gap-2 px-3 py-1.5 text-xs text-gray-400 hover:text-blue-600 w-full hover:bg-gray-100 rounded mt-1 transition">
            <Plus size={12} /> 新建{sectionType === 'component' ? '组件' : sectionType === 'view' ? '视图' : '路由'}...
          </button>
        </div>
      )}
    </div>
  );

  // 3. 中间主区域 (画布 + 底部调试)
  const CenterArea = () => (
    <div className="flex-1 flex flex-col min-w-0 bg-gray-100">
      {/* 画布区域 */}
      <div className="flex-1 p-6 overflow-auto flex items-center justify-center relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
        {activeItem ? (
          <div className="w-full max-w-3xl bg-white rounded-lg shadow-lg border border-gray-200 min-h-[400px] flex flex-col">
            <div className="h-8 border-b border-gray-100 flex items-center px-4 bg-gray-50 rounded-t-lg">
              <span className="text-xs text-gray-400 font-mono flex-1">{activeItem.type} :: {activeItem.name}</span>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
              </div>
            </div>
            <div className="flex-1 p-8 flex items-center justify-center">
              {/* 视觉模拟展示 */}
              <div className="border-2 border-dashed border-blue-200 bg-blue-50/30 p-8 rounded-lg text-center w-full h-full flex flex-col items-center justify-center text-blue-400">
                <p className="font-medium text-lg text-gray-700 mb-2">{activeItem.name} Preview</p>
                <p className="text-sm text-gray-500 mb-4">
                  {activeItem.type === 'component' ? '原子组件渲染区域' : 
                   activeItem.type === 'view' ? '组合视图容器' : '路由页面跳转逻辑'}
                </p>
                
                {/* 模拟组件内容 */}
                {activeItem.name === 'Button' && (
                  <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 shadow-md transition">
                    {activeItem.props?.label || 'Button'}
                  </button>
                )}
                {activeItem.name === 'Input' && (
                  <input className="px-3 py-2 border rounded w-64 focus:ring-2 focus:ring-blue-500 outline-none" placeholder={activeItem.props?.placeholder} />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-400">
            <Box size={48} className="mx-auto mb-2 opacity-20" />
            <p>请从左侧选择一个项目进行编辑</p>
          </div>
        )}
      </div>

      {/* 底部调试面板 */}
      <div className="h-64 bg-white border-t border-gray-200 flex flex-col shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex border-b border-gray-200">
          <button className="px-4 py-2 text-sm font-medium text-blue-600 border-b-2 border-blue-600 bg-blue-50">属性控制 (Props)</button>
          <button className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50">样式 (Styles)</button>
          <button className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50">事件 (Events)</button>
          <button className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50">源码 (Code)</button>
          <div className="flex-1 bg-gray-50"></div>
          <button className="px-3 text-gray-400 hover:text-gray-600"><X size={14}/></button>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto">
          {activeItem ? (
            <div className="grid grid-cols-2 gap-6">
              {/* 左列：属性编辑器 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  组件参数
                </div>
                {Object.entries(activeItem.props || {}).map(([key, value]) => (
                  <div key={key} className="flex items-center group">
                    <label className="w-24 text-sm text-gray-600 font-medium">{key}</label>
                    <div className="flex-1 flex items-center">
                       <input 
                        type="text" 
                        defaultValue={value.toString()} 
                        className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-700"
                      />
                      <div className="w-4 ml-2 bg-blue-500 h-1.5 w-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" title="已绑定数据"></div>
                    </div>
                  </div>
                ))}
                 <button className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-2">
                   <Plus size={10} /> 添加新属性
                 </button>
              </div>

              {/* 右列：依赖关系/JSON预览 */}
              <div className="bg-gray-50 rounded border border-gray-200 p-3 font-mono text-xs overflow-auto">
                <div className="flex justify-between items-center mb-2 text-gray-400">
                  <span>LIVE DATA MODEL</span>
                  <Code size={12} />
                </div>
                <pre className="text-gray-600">
                  {JSON.stringify(activeItem, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 text-sm">
              无活动组件，请选择组件以查看详情
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // 4. 右侧 AI 聊天窗口
  const ChatPanel = () => {
    const chatEndRef = useRef(null);
    useEffect(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), [chatHistory]);

    return (
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full shadow-lg z-10">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="font-semibold text-gray-700">Dev Copilot</span>
          </div>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal size={16}/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          {chatHistory.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`
                max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm
                ${msg.sender === 'user' 
                  ? 'bg-blue-600 text-white rounded-br-none' 
                  : 'bg-white border border-gray-200 text-gray-700 rounded-bl-none'}
              `}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <div className="p-3 bg-white border-t border-gray-200">
          <div className="relative">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="询问如何修改组件..." 
              className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition"
            />
            <button 
              onClick={handleSendMessage}
              className="absolute right-1.5 top-1.5 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
            >
              <Send size={14} />
            </button>
          </div>
          <div className="text-center mt-2">
            <span className="text-[10px] text-gray-400">AI 可能会生成不准确的信息，请核对代码。</span>
          </div>
        </div>
      </div>
    );
  };

  // 5. 设置模态框 (底层配置)
  const SettingsModal = () => {
    if (!showSettings) return null;
    
    return (
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
        <div className="bg-white w-[600px] h-[500px] rounded-xl shadow-2xl flex flex-col border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-2 text-gray-800">
              <Database size={20} className="text-blue-600" />
              <h2 className="text-lg font-semibold">底层环境配置 (Low-level Config)</h2>
            </div>
            <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-gray-700 transition">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex flex-1 overflow-hidden">
            {/* 侧边菜单 */}
            <div className="w-40 bg-gray-50 border-r border-gray-200 p-2 space-y-1">
              <div className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md text-sm font-medium cursor-pointer">编译器设置</div>
              <div className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md text-sm cursor-pointer">依赖管理</div>
              <div className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md text-sm cursor-pointer">环境变量</div>
              <div className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md text-sm cursor-pointer">插件扩展</div>
            </div>
            
            {/* 内容 */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-6">
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Babel Transpiler Version</label>
                  <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 focus:border-blue-500 outline-none">
                    <option>v7.12.0 (Stable)</option>
                    <option>v8.0.0-beta</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Render Strategy</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 p-3 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer">
                      <input type="radio" name="render" defaultChecked className="text-blue-600" />
                      <div>
                        <div className="text-sm font-medium text-gray-800">Client Side Rendering (CSR)</div>
                        <div className="text-xs text-gray-500">标准 React 渲染模式</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-2 p-3 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer">
                      <input type="radio" name="render" className="text-blue-600" />
                      <div>
                        <div className="text-sm font-medium text-gray-800">Server Side Rendering (SSR)</div>
                        <div className="text-xs text-gray-500">实验性功能，需要 Node.js 环境</div>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Cpu size={14} /> 
                    Memory Limit (Heap)
                  </label>
                  <div className="flex items-center gap-3">
                    <input type="range" className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                    <span className="text-sm text-gray-500 font-mono">4096MB</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
            <button onClick={() => setShowSettings(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded transition">取消</button>
            <button onClick={() => setShowSettings(false)} className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition shadow-sm flex items-center gap-2">
              <Save size={14} />
              保存配置
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-white text-gray-800 font-sans overflow-hidden">
      <TopBar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <CenterArea />
        <ChatPanel />
      </div>
      <SettingsModal />
    </div>
  );
}
```