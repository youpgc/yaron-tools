import { useState, useEffect, useCallback } from 'react';
import { Copy, CheckCircle2, Clock, Calendar, RefreshCw } from 'lucide-react';

function formatRelative(ts) {
  const diff = Date.now() - ts;
  const abs = Math.abs(diff);
  if (abs < 60000) return '刚刚';
  if (abs < 3600000) return Math.floor(abs / 60000) + ' 分钟' + (diff > 0 ? '前' : '后');
  if (abs < 86400000) return Math.floor(abs / 3600000) + ' 小时' + (diff > 0 ? '前' : '后');
  if (abs < 2592000000) return Math.floor(abs / 86400000) + ' 天' + (diff > 0 ? '前' : '后');
  return new Date(ts).toLocaleDateString('zh-CN');
}

export default function TimestampTool() {
  const [now, setNow] = useState(Date.now());
  const [tsInput, setTsInput] = useState('');
  const [tsResult, setTsResult] = useState(null);
  const [dateInput, setDateInput] = useState('');
  const [dateResult, setDateResult] = useState(null);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const convertTs = useCallback(() => {
    if (!tsInput) return;
    let ts = Number(tsInput);
    if (isNaN(ts)) { setTsResult(null); return; }
    if (ts > 1e12) ts = ts; // ms
    else ts = ts * 1000; // seconds
    const d = new Date(ts);
    setTsResult({
      iso: d.toISOString(),
      local: d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }),
      utc: d.toUTCString(),
      relative: formatRelative(ts),
      date: d.toLocaleDateString('zh-CN'),
      time: d.toLocaleTimeString('zh-CN'),
    });
  }, [tsInput]);

  const convertDate = useCallback(() => {
    if (!dateInput) return;
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) { setDateResult(null); return; }
    setDateResult({
      seconds: Math.floor(d.getTime() / 1000),
      milliseconds: d.getTime(),
    });
  }, [dateInput]);

  const copy = useCallback((text, label) => {
    navigator.clipboard.writeText(String(text)).then(() => {
      setCopied(label); setTimeout(() => setCopied(''), 2000);
    });
  }, []);

  const quickTs = useCallback((type) => {
    const d = new Date();
    if (type === 'today') { d.setHours(0,0,0,0); }
    else if (type === 'tomorrow') { d.setDate(d.getDate()+1); d.setHours(0,0,0,0); }
    else if (type === 'week') { const day = d.getDay() || 7; d.setDate(d.getDate() - day + 1); d.setHours(0,0,0,0); }
    else if (type === 'month') { d.setDate(1); d.setHours(0,0,0,0); }
    setTsInput(String(Math.floor(d.getTime() / 1000)));
    convertTs();
  }, [convertTs]);

  const sec = Math.floor(now / 1000);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">时间戳转换</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">Unix 时间戳与日期互转，实时显示当前时间戳</p>
      </div>

      {/* Current Timestamp */}
      <div className="p-5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-green-400 animate-spin" style={{ animationDuration: '3s' }} />
            <span className="text-xs font-medium text-white/30 uppercase tracking-wider">当前时间戳</span>
          </div>
          <span className="text-xs text-white/20">{new Date(now).toLocaleString('zh-CN')}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="text-xs text-white/30 mb-1">秒 (10位)</div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-mono font-bold text-white">{sec}</span>
              <button onClick={() => copy(sec, 'sec')} className="p-1 rounded text-white/30 hover:text-white transition-colors">
                {copied === 'sec' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
          <div className="flex-1">
            <div className="text-xs text-white/30 mb-1">毫秒 (13位)</div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-mono font-bold text-white">{now}</span>
              <button onClick={() => copy(now, 'ms')} className="p-1 rounded text-white/30 hover:text-white transition-colors">
                {copied === 'ms' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timestamp to Date */}
        <div className="p-5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
          <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" /> 时间戳 → 日期
          </h3>
          <div className="flex gap-2 mb-3">
            <input type="text" value={tsInput} onChange={e => setTsInput(e.target.value)} placeholder="输入时间戳..." className="flex-1 px-3 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-white text-sm font-mono focus:outline-none focus:border-indigo-500/30" />
            <button onClick={convertTs} className="px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-medium hover:bg-indigo-500/20 transition-colors">转换</button>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {[['当前', 'now'], ['今天0点', 'today'], ['明天0点', 'tomorrow'], ['本周一', 'week'], ['本月1号', 'month']].map(([label, type]) => (
              <button key={type} onClick={() => quickTs(type)} className="px-2.5 py-1 rounded-lg bg-white/5 text-white/40 text-xs hover:text-white hover:bg-white/10 transition-colors">{label}</button>
            ))}
          </div>
          {tsResult && (
            <div className="space-y-2 animate-fade-in">
              {[
                ['本地时间', tsResult.local],
                ['ISO 8601', tsResult.iso],
                ['UTC', tsResult.utc],
                ['相对时间', tsResult.relative],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start gap-2 text-sm">
                  <span className="text-white/30 w-16 flex-shrink-0">{label}</span>
                  <span className="font-mono text-indigo-400 text-xs break-all">{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Date to Timestamp */}
        <div className="p-5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
          <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" /> 日期 → 时间戳
          </h3>
          <div className="flex gap-2 mb-4">
            <input type="datetime-local" value={dateInput} onChange={e => setDateInput(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-white text-sm focus:outline-none focus:border-indigo-500/30" />
            <button onClick={convertDate} className="px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-medium hover:bg-indigo-500/20 transition-colors">转换</button>
          </div>
          {dateResult && (
            <div className="space-y-3 animate-fade-in">
              <div>
                <div className="text-xs text-white/30 mb-1">秒 (10位)</div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-mono font-bold text-white">{dateResult.seconds}</span>
                  <button onClick={() => copy(dateResult.seconds, 'ds')} className="p-1 rounded text-white/30 hover:text-white transition-colors">
                    {copied === 'ds' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div>
                <div className="text-xs text-white/30 mb-1">毫秒 (13位)</div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-mono font-bold text-white">{dateResult.milliseconds}</span>
                  <button onClick={() => copy(dateResult.milliseconds, 'dm')} className="p-1 rounded text-white/30 hover:text-white transition-colors">
                    {copied === 'dm' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
