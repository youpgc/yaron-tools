import { useState, useCallback } from 'react';
import { Copy, CheckCircle2, Trash2, Globe, ArrowRight } from 'lucide-react';

export default function UrlTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState('full'); // full | component
  const [parsed, setParsed] = useState(null);

  const encode = useCallback(() => {
    try {
      const result = mode === 'full' ? encodeURI(input) : encodeURIComponent(input);
      setOutput(result);
      setError('');
    } catch (e) {
      setError(e.message); setOutput('');
    }
  }, [input, mode]);

  const decode = useCallback(() => {
    try {
      const result = mode === 'full' ? decodeURI(input) : decodeURIComponent(input);
      setOutput(result);
      setError('');
    } catch (e) {
      setError('解码失败: ' + e.message); setOutput('');
    }
  }, [input, mode]);

  const parseUrl = useCallback(() => {
    try {
      const url = new URL(input);
      const params = {};
      url.searchParams.forEach((v, k) => params[k] = v);
      setParsed({ protocol: url.protocol, host: url.hostname, port: url.port, pathname: url.pathname, search: url.search, hash: url.hash, params });
      setError('');
    } catch (e) {
      setError('URL 解析失败: ' + e.message); setParsed(null);
    }
  }, [input]);

  const handleCopy = useCallback(() => {
    if (output) {
      navigator.clipboard.writeText(output).then(() => {
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      });
    }
  }, [output]);

  const handleClear = useCallback(() => {
    setInput(''); setOutput(''); setError(''); setParsed(null);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">URL 编码/解码</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">URL 编码解码、解析 URL 组成部分</p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button onClick={encode} className="px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-medium hover:bg-indigo-500/20 transition-colors">编码</button>
        <button onClick={decode} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">解码</button>
        <button onClick={parseUrl} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">解析 URL</button>
        <div className="w-px h-5 bg-white/10 mx-1" />
        <div className="flex rounded-lg bg-white/5 border border-white/10 overflow-hidden">
          <button onClick={() => setMode('full')} className={`px-3 py-2 text-xs transition-colors ${mode === 'full' ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/40 hover:text-white'}`}>完整 URL</button>
          <button onClick={() => setMode('component')} className={`px-3 py-2 text-xs transition-colors ${mode === 'component' ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/40 hover:text-white'}`}>组件</button>
        </div>
        <div className="flex-1" />
        <button onClick={handleClear} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>

      {/* Input */}
      <div className="mb-4">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
          <span className="text-xs font-medium text-white/40 uppercase tracking-wider">输入</span>
          <span className="text-xs text-white/30">{input.length} 字符</span>
        </div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="输入 URL 或需要编解码的文本..."
          className="w-full min-h-[120px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl text-sm text-white/80 placeholder-white/20 resize-none focus:outline-none focus:border-indigo-500/30 font-mono"
          spellCheck={false}
        />
      </div>

      {/* Output */}
      <div className="mb-6">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
          <span className="text-xs font-medium text-white/40 uppercase tracking-wider">输出</span>
          {output && (
            <button onClick={handleCopy} className="flex items-center gap-1 px-2 py-1 rounded text-white/40 hover:text-white text-xs transition-colors">
              {copied ? <><CheckCircle2 className="w-3 h-3 text-green-400" />已复制</> : <><Copy className="w-3 h-3" />复制</>}
            </button>
          )}
        </div>
        <div className="min-h-[80px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl">
          {error ? <p className="text-sm text-red-400">{error}</p> :
           output ? <pre className="text-sm text-white/80 whitespace-pre-wrap break-all font-mono">{output}</pre> :
           <p className="text-sm text-white/20">输出结果将显示在这里...</p>}
        </div>
      </div>

      {/* Parsed URL */}
      {parsed && (
        <div className="p-5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] animate-fade-in">
          <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider mb-4">URL 解析结果</h3>
          <div className="space-y-2">
            {[
              ['协议', parsed.protocol],
              ['主机', parsed.host],
              ['端口', parsed.port || '(默认)'],
              ['路径', parsed.pathname],
              ['哈希', parsed.hash || '(无)'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center gap-3 text-sm">
                <span className="text-white/30 w-12 flex-shrink-0">{label}</span>
                <ArrowRight className="w-3 h-3 text-white/20" />
                <span className="font-mono text-indigo-400">{value}</span>
              </div>
            ))}
            {Object.keys(parsed.params).length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/5">
                <span className="text-xs text-white/30 mb-2 block">查询参数</span>
                <div className="space-y-1">
                  {Object.entries(parsed.params).map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2 text-sm">
                      <span className="font-mono text-emerald-400">{k}</span>
                      <span className="text-white/20">=</span>
                      <span className="font-mono text-amber-300">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
