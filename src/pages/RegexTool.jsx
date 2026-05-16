import { useState, useMemo, useCallback } from 'react';
import { Copy, CheckCircle2, Trash2, Code, Zap } from 'lucide-react';

const commonPatterns = [
  { name: '邮箱', pattern: '[\\w.-]+@[\\w.-]+\\.\\w+' },
  { name: '手机号', pattern: '1[3-9]\\d{9}' },
  { name: 'URL', pattern: 'https?://[\\w\\-._~:/?#\\[\\]@!$&\'()*+,;=%]+' },
  { name: 'IPv4', pattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}' },
  { name: '中文字符', pattern: '[\\u4e00-\\u9fa5]+' },
  { name: '身份证', pattern: '\\d{17}[\\dXx]' },
  { name: '日期', pattern: '\\d{4}[-/]\\d{1,2}[-/]\\d{1,2}' },
  { name: 'HTML标签', pattern: '<[^>]+>' },
];

export default function RegexTool() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false, u: false });
  const [testStr, setTestStr] = useState('');
  const [copied, setCopied] = useState('');

  const flagStr = useMemo(() => Object.entries(flags).filter(([,v]) => v).map(([k]) => k).join(''), [flags]);

  const results = useMemo(() => {
    if (!pattern || !testStr) return { matches: [], error: null };
    try {
      const regex = new RegExp(pattern, flagStr);
      const matches = [];
      let match;
      if (flags.g) {
        while ((match = regex.exec(testStr)) !== null) {
          matches.push({ value: match[0], index: match.index, groups: match.slice(1) });
          if (!match[0]) regex.lastIndex++;
        }
      } else {
        match = regex.exec(testStr);
        if (match) matches.push({ value: match[0], index: match.index, groups: match.slice(1) });
      }
      return { matches, error: null };
    } catch (e) {
      return { matches: [], error: e.message };
    }
  }, [pattern, flagStr, testStr, flags.g]);

  const highlighted = useMemo(() => {
    if (!results.matches.length || results.error) return null;
    let html = '';
    let lastIdx = 0;
    const sorted = [...results.matches].sort((a, b) => a.index - b.index);
    for (const m of sorted) {
      if (m.index < lastIdx) continue;
      html += escapeHtml(testStr.slice(lastIdx, m.index));
      html += `<mark class="bg-indigo-500/30 text-indigo-300 rounded px-0.5">${escapeHtml(m.value)}</mark>`;
      lastIdx = m.index + m.value.length;
    }
    html += escapeHtml(testStr.slice(lastIdx));
    return html;
  }, [results, testStr]);

  const copy = useCallback((text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label); setTimeout(() => setCopied(''), 2000);
    });
  }, []);

  const toggleFlag = useCallback((f) => setFlags(prev => ({ ...prev, [f]: !prev[f] })), []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
            <Code className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">正则表达式测试</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">实时匹配高亮、捕获组显示、常用正则速查</p>
      </div>

      {/* Pattern Input */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-white/30 font-mono text-sm">/</span>
          <input
            type="text"
            value={pattern}
            onChange={e => setPattern(e.target.value)}
            placeholder="输入正则表达式..."
            className="flex-1 px-3 py-2.5 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)] text-white text-sm font-mono focus:outline-none focus:border-indigo-500/30"
            spellCheck={false}
          />
          <span className="text-white/30 font-mono text-sm">/</span>
          <span className="text-indigo-400 font-mono text-sm">{flagStr || '无'}</span>
          <button onClick={() => copy(pattern, 'regex')} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white transition-colors">
            {copied === 'regex' ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        {/* Flags */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/30 mr-1">标志:</span>
          {Object.entries(flags).map(([f, v]) => (
            <button key={f} onClick={() => toggleFlag(f)} className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-colors ${v ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/5 text-white/30 border border-white/10 hover:bg-white/10'}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Common Patterns */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-xs text-white/30">常用:</span>
        {commonPatterns.map(p => (
          <button key={p.name} onClick={() => setPattern(p.pattern)} className="px-2.5 py-1 rounded-lg bg-white/5 text-white/40 text-xs hover:text-white hover:bg-white/10 transition-colors">{p.name}</button>
        ))}
      </div>

      {/* Error */}
      {results.error && (
        <div className="mb-4 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{results.error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Test String */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">测试字符串</span>
            <span className="text-xs text-white/30">{testStr.length} 字符</span>
          </div>
          <textarea
            value={testStr}
            onChange={e => setTestStr(e.target.value)}
            placeholder="输入测试文本..."
            className="flex-1 min-h-[300px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl text-sm text-white/80 placeholder-white/20 resize-none focus:outline-none focus:border-indigo-500/30 font-mono"
            spellCheck={false}
          />
        </div>

        {/* Results */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-t-xl">
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">匹配结果</span>
            <span className="text-xs text-white/30">{results.matches.length} 个匹配</span>
          </div>
          <div className="flex-1 min-h-[300px] p-4 bg-[var(--color-surface-2)] border border-t-0 border-[var(--color-border)] rounded-b-xl overflow-auto">
            {highlighted ? (
              <pre className="text-sm text-white/80 whitespace-pre-wrap break-all font-mono leading-relaxed" dangerouslySetInnerHTML={{ __html: highlighted }} />
            ) : results.matches.length === 0 && pattern ? (
              <p className="text-sm text-white/20">无匹配结果</p>
            ) : (
              <p className="text-sm text-white/20">匹配高亮将显示在这里...</p>
            )}
          </div>
        </div>
      </div>

      {/* Match Details */}
      {results.matches.length > 0 && (
        <div className="mt-4 p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] animate-fade-in">
          <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider mb-3">匹配详情</h3>
          <div className="space-y-2 max-h-48 overflow-auto">
            {results.matches.map((m, i) => (
              <div key={i} className="flex items-start gap-3 text-sm p-2 rounded-lg bg-white/[0.02]">
                <span className="text-white/20 w-6 flex-shrink-0">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-indigo-400 truncate">{m.value}</div>
                  <div className="text-xs text-white/30 mt-0.5">位置: {m.index} - {m.index + m.value.length}</div>
                  {m.groups.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {m.groups.map((g, gi) => g !== undefined && (
                        <span key={gi} className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-xs font-mono">组{gi + 1}: {g}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
