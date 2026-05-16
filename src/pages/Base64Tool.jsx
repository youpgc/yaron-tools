import { useState, useCallback, useRef } from 'react';
import { Copy, CheckCircle2, Trash2, Upload, FileText, Binary } from 'lucide-react';

export default function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [urlSafe, setUrlSafe] = useState(false);
  const fileRef = useRef(null);

  const encode = useCallback(() => {
    try {
      let result = btoa(unescape(encodeURIComponent(input)));
      if (urlSafe) result = result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      setOutput(result);
      setError('');
    } catch (e) {
      setError('编码失败: ' + e.message);
      setOutput('');
    }
  }, [input, urlSafe]);

  const decode = useCallback(() => {
    try {
      let data = input;
      if (urlSafe) data = data.replace(/-/g, '+').replace(/_/g, '/');
      while (data.length % 4) data += '=';
      const result = decodeURIComponent(escape(atob(data)));
      setOutput(result);
      setError('');
    } catch (e) {
      setError('解码失败: 输入不是有效的 Base64 字符串');
      setOutput('');
    }
  }, [input, urlSafe]);

  const handleFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result.split(',')[1];
      setInput(base64);
      setOutput(base64);
      setError('');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleCopy = useCallback(() => {
    if (output) {
      navigator.clipboard.writeText(output).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }, [output]);

  const handleClear = useCallback(() => {
    setInput(''); setOutput(''); setError('');
  }, []);

  const isBase64 = /^[A-Za-z0-9+/=\-_]+$/.test(input.trim()) && input.trim().length > 4;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Binary className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Base64 编码/解码</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">文本与 Base64 互转，支持文件编码、URL-safe 模式</p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button onClick={encode} className="px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-medium hover:bg-indigo-500/20 transition-colors">编码</button>
        <button onClick={decode} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">解码</button>
        <div className="w-px h-5 bg-white/10 mx-1" />
        <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-white/60 text-sm cursor-pointer hover:bg-white/10 transition-colors">
          <input type="checkbox" checked={urlSafe} onChange={e => setUrlSafe(e.target.checked)} className="accent-indigo-500" />
          URL-safe
        </label>
        {isBase64 && <span className="px-2 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs">检测到 Base64 格式</span>}
        <div className="flex-1" />
        <button onClick={() => fileRef.current?.click()} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-colors" title="上传文件">
          <Upload className="w-4 h-4" />
        </button>
        <input ref={fileRef} type="file" className="hidden" onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
        <button onClick={handleClear} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="清空">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">输入</span>
            <span className="text-xs text-white/30">{input.length} 字符</span>
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            placeholder="输入文本或拖拽文件到此处..."
            className="flex-1 min-h-[350px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl text-sm text-white/80 placeholder-white/20 resize-none focus:outline-none focus:border-indigo-500/30 font-mono"
            spellCheck={false}
          />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">输出</span>
            <div className="flex items-center gap-2">
              {output && (
                <button onClick={handleCopy} className="p-1 rounded text-white/40 hover:text-white transition-colors" title="复制">
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
              {output && <span className="text-xs text-white/30">{output.length} 字符</span>}
            </div>
          </div>
          <div className="flex-1 min-h-[350px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl overflow-auto">
            {error ? (
              <p className="text-sm text-red-400">{error}</p>
            ) : output ? (
              <pre className="text-sm text-white/80 whitespace-pre-wrap break-all font-mono">{output}</pre>
            ) : (
              <p className="text-sm text-white/20">输出结果将显示在这里...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
