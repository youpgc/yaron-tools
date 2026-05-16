import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Braces, Palette, Wrench, ArrowLeft, Binary, Globe, Clock, Code, Shield, Fingerprint } from 'lucide-react';
import JsonTool from './pages/JsonTool';
import ColorTool from './pages/ColorTool';
import Base64Tool from './pages/Base64Tool';
import UrlTool from './pages/UrlTool';
import TimestampTool from './pages/TimestampTool';
import RegexTool from './pages/RegexTool';
import PasswordTool from './pages/PasswordTool';
import HashTool from './pages/HashTool';

const tools = [
  { id: 'json', name: 'JSON 转换', desc: '格式化、压缩、校验、JSON与XML/YAML/CSV互转', icon: Braces, color: 'from-amber-500 to-orange-600' },
  { id: 'color', name: '颜色转换', desc: 'HEX、RGB、HSL、CMYK 多格式互转', icon: Palette, color: 'from-pink-500 to-rose-600' },
  { id: 'base64', name: 'Base64 编解码', desc: '文本与Base64互转，支持文件编码、URL-safe模式', icon: Binary, color: 'from-cyan-500 to-blue-600' },
  { id: 'url', name: 'URL 编解码', desc: 'URL编码解码、解析URL组成部分', icon: Globe, color: 'from-emerald-500 to-teal-600' },
  { id: 'timestamp', name: '时间戳转换', desc: 'Unix时间戳与日期互转，实时显示当前时间戳', icon: Clock, color: 'from-violet-500 to-purple-600' },
  { id: 'regex', name: '正则表达式', desc: '实时匹配高亮、捕获组显示、常用正则速查', icon: Code, color: 'from-orange-500 to-red-600' },
  { id: 'password', name: '密码生成器', desc: '安全随机密码生成，自定义长度和字符类型', icon: Shield, color: 'from-red-500 to-pink-600' },
  { id: 'hash', name: '哈希计算', desc: 'MD5、SHA-1、SHA-256、SHA-512 文本/文件哈希', icon: Fingerprint, color: 'from-blue-500 to-indigo-600' },
];

function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-transparent to-purple-600/10" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-white/60 mb-8 animate-fade-in">
            <Wrench className="w-3.5 h-3.5" />
            在线开发工具箱
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold mb-6 animate-slide-up">
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Yaron Tools
            </span>
          </h1>
          <p className="text-lg text-white/50 max-w-xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
            精选实用在线工具，无需安装，打开即用。为开发者打造的效率工具集。
          </p>
        </div>
      </div>

      {/* Tool Cards */}
      <div className="max-w-4xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {tools.map((tool, i) => (
            <Link
              key={tool.id}
              to={`/${tool.id}`}
              className="group relative bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl p-7 hover:border-[var(--color-border-hover)] transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/5 animate-slide-up"
              style={{ animationDelay: `${0.15 + i * 0.06}s` }}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-5 shadow-lg`}>
                <tool.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                {tool.name}
              </h3>
              <p className="text-sm text-white/40 leading-relaxed">{tool.desc}</p>
              <div className="absolute top-7 right-7 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-20 pt-8 border-t border-[var(--color-border)] flex items-center justify-between text-sm text-white/30">
          <span>© 2026 Yaron Tools</span>
          <a href="https://github.com/youpgc" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white/60 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}

function ToolLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-[var(--color-surface)]/80 backdrop-blur-xl border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white/60 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">返回</span>
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Yaron Tools</span>
          </Link>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/json" element={<ToolLayout><JsonTool /></ToolLayout>} />
        <Route path="/color" element={<ToolLayout><ColorTool /></ToolLayout>} />
        <Route path="/base64" element={<ToolLayout><Base64Tool /></ToolLayout>} />
        <Route path="/url" element={<ToolLayout><UrlTool /></ToolLayout>} />
        <Route path="/timestamp" element={<ToolLayout><TimestampTool /></ToolLayout>} />
        <Route path="/regex" element={<ToolLayout><RegexTool /></ToolLayout>} />
        <Route path="/password" element={<ToolLayout><PasswordTool /></ToolLayout>} />
        <Route path="/hash" element={<ToolLayout><HashTool /></ToolLayout>} />
      </Routes>
    </HashRouter>
  );
}

export default App;
