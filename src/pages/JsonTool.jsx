import { useState, useCallback } from 'react';
import { Copy, Check, Trash2, Upload, Download, Braces, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function JsonTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [indent, setIndent] = useState(2);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState(null);

  const formatJson = useCallback(() => {
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, indent);
      setOutput(formatted);
      setError('');
      const lines = formatted.split('\n').length;
      const chars = formatted.length;
      const bytes = new Blob([formatted]).size;
      setStats({ lines, chars, bytes, keys: Object.keys(parsed).length, type: Array.isArray(parsed) ? 'Array' : typeof parsed });
    } catch (e) {
      setError(e.message);
      setOutput('');
      setStats(null);
    }
  }, [input, indent]);

  const compressJson = useCallback(() => {
    try {
      const parsed = JSON.parse(input);
      const compressed = JSON.stringify(parsed);
      setOutput(compressed);
      setError('');
      setStats({ lines: 1, chars: compressed.length, bytes: new Blob([compressed]).size, keys: Object.keys(parsed).length, type: Array.isArray(parsed) ? 'Array' : typeof parsed });
    } catch (e) {
      setError(e.message);
      setOutput('');
      setStats(null);
    }
  }, [input]);

  const jsonToXml = useCallback(() => {
    try {
      const parsed = JSON.parse(input);
      const xml = jsonToXmlString(parsed, 'root', 0);
      setOutput('<?xml version="1.0" encoding="UTF-8"?>\n' + xml);
      setError('');
      setStats(null);
    } catch (e) {
      setError(e.message);
      setOutput('');
      setStats(null);
    }
  }, [input]);

  const jsonToYaml = useCallback(() => {
    try {
      const parsed = JSON.parse(input);
      const yaml = jsonToYamlString(parsed, 0);
      setOutput(yaml.trim());
      setError('');
      setStats(null);
    } catch (e) {
      setError(e.message);
      setOutput('');
      setStats(null);
    }
  }, [input]);

  const jsonToCsv = useCallback(() => {
    try {
      const parsed = JSON.parse(input);
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('CSV 转换需要 JSON 数组格式');
      const headers = Object.keys(parsed[0]);
      const rows = parsed.map(obj => headers.map(h => {
        const val = obj[h];
        if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val ?? '';
      }).join(','));
      const csv = [headers.join(','), ...rows].join('\n');
      setOutput(csv);
      setError('');
      setStats({ lines: rows.length + 1, cols: headers.length });
    } catch (e) {
      setError(e.message);
      setOutput('');
      setStats(null);
    }
  }, [input]);

  const handleCopy = useCallback(() => {
    if (output) {
      navigator.clipboard.writeText(output).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }, [output]);

  const handleClear = useCallback(() => {
    setInput('');
    setOutput('');
    setError('');
    setStats(null);
  }, []);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInput(text);
    } catch {}
  }, []);

  const handleDownload = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'output.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [output]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      {/* Title */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <Braces className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">JSON 转换工具</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">格式化、压缩、校验 JSON，支持转换为 XML / YAML / CSV</p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button onClick={formatJson} className="px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-medium hover:bg-indigo-500/20 transition-colors">
          格式化
        </button>
        <button onClick={compressJson} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">
          压缩
        </button>
        <div className="w-px h-5 bg-white/10 mx-1" />
        <button onClick={jsonToXml} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">
          转 XML
        </button>
        <button onClick={jsonToYaml} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">
          转 YAML
        </button>
        <button onClick={jsonToCsv} className="px-4 py-2 rounded-lg bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">
          转 CSV
        </button>
        <div className="w-px h-5 bg-white/10 mx-1" />
        <select
          value={indent}
          onChange={e => setIndent(Number(e.target.value))}
          className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 text-sm"
        >
          <option value={2}>缩进: 2空格</option>
          <option value={4}>缩进: 4空格</option>
          <option value={1}>缩进: Tab</option>
        </select>
        <div className="flex-1" />
        <button onClick={handlePaste} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-colors" title="粘贴">
          <Upload className="w-4 h-4" />
        </button>
        <button onClick={handleClear} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="清空">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Input */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">输入</span>
            <span className="text-xs text-white/30">{input.length} 字符</span>
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='粘贴 JSON 数据...\n\n例如:\n{"name": "Yaron", "tools": ["JSON", "Color"]}'
            className="flex-1 min-h-[400px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl text-sm text-white/80 placeholder-white/20 resize-none focus:outline-none focus:border-indigo-500/30"
            spellCheck={false}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">输出</span>
            <div className="flex items-center gap-2">
              {output && (
                <>
                  <button onClick={handleCopy} className="p-1 rounded text-white/40 hover:text-white transition-colors" title="复制">
                    {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={handleDownload} className="p-1 rounded text-white/40 hover:text-white transition-colors" title="下载">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              {output && <span className="text-xs text-white/30">{output.length} 字符</span>}
            </div>
          </div>
          <div className="flex-1 min-h-[400px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl overflow-auto">
            {error ? (
              <div className="flex items-start gap-3 text-red-400">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm mb-1">JSON 解析错误</p>
                  <p className="text-xs text-red-400/70 font-mono">{error}</p>
                </div>
              </div>
            ) : output ? (
              <pre className="text-sm text-white/80 whitespace-pre-wrap break-all font-mono">{output}</pre>
            ) : (
              <p className="text-sm text-white/20">输出结果将显示在这里...</p>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mt-4 flex flex-wrap gap-3 animate-fade-in">
          {stats.type && <StatBadge label="类型" value={stats.type} />}
          {stats.keys !== undefined && <StatBadge label="键数" value={stats.keys} />}
          <StatBadge label="行数" value={stats.lines} />
          <StatBadge label="字符" value={stats.chars} />
          {stats.bytes !== undefined && <StatBadge label="大小" value={formatBytes(stats.bytes)} />}
          {stats.cols !== undefined && <StatBadge label="列数" value={stats.cols} />}
        </div>
      )}
    </div>
  );
}

function StatBadge({ label, value }) {
  return (
    <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center gap-2">
      <span className="text-xs text-white/30">{label}</span>
      <span className="text-xs font-mono font-medium text-indigo-400">{value}</span>
    </div>
  );
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  return (bytes / 1024).toFixed(1) + ' KB';
}

function jsonToXmlString(obj, tag, depth) {
  const indent = '  '.repeat(depth);
  if (obj === null || obj === undefined) return `${indent}<${tag}/>\n`;
  if (typeof obj !== 'object') return `${indent}<${tag}>${escapeXml(String(obj))}</${tag}>\n`;
  if (Array.isArray(obj)) {
    return obj.map(item => jsonToXmlString(item, 'item', depth)).join('');
  }
  const entries = Object.entries(obj);
  return entries.map(([key, val]) => jsonToXmlString(val, key, depth + 1)).join('');
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function jsonToYamlString(obj, depth) {
  const indent = '  '.repeat(depth);
  if (obj === null || obj === undefined) return `${indent}null\n`;
  if (typeof obj !== 'object') {
    if (typeof obj === 'string') return `${indent}"${obj}"\n`;
    return `${indent}${obj}\n`;
  }
  if (Array.isArray(obj)) {
    if (obj.length === 0) return `${indent}[]\n`;
    return obj.map(item => {
      if (typeof item === 'object' && item !== null) {
        const inner = jsonToYamlString(item, depth + 1).trim();
        return `${indent}- ${inner.split('\n').slice(0, -1).join('\n  ' + indent)}\n`;
      }
      return `${indent}- ${typeof item === 'string' ? `"${item}"` : item}\n`;
    }).join('');
  }
  const entries = Object.entries(obj);
  if (entries.length === 0) return `${indent}{}\n`;
  return entries.map(([key, val]) => {
    if (typeof val === 'object' && val !== null) {
      const inner = jsonToYamlString(val, depth + 1).trimEnd();
      return `${indent}${key}:\n${inner}\n`;
    }
    if (typeof val === 'string') return `${indent}${key}: "${val}"\n`;
    return `${indent}${key}: ${val}\n`;
  }).join('');
}
