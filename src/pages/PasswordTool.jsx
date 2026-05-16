import { useState, useCallback, useEffect } from 'react';
import { Copy, CheckCircle2, RefreshCw, Shield, Eye, EyeOff } from 'lucide-react';

const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

const AMBIGUOUS = '0OoIl1';

function generatePassword(length, options) {
  let chars = '';
  if (options.upper) chars += CHARSETS.upper;
  if (options.lower) chars += CHARSETS.lower;
  if (options.numbers) chars += CHARSETS.numbers;
  if (options.symbols) chars += CHARSETS.symbols;
  if (!chars) chars = CHARSETS.lower;
  if (options.excludeAmbiguous) chars = chars.split('').filter(c => !AMBIGUOUS.includes(c)).join('');
  if (!chars) chars = CHARSETS.lower;

  let password = '';
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) {
    password += chars[array[i] % chars.length];
  }
  return password;
}

function getStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (score <= 2) return { label: '弱', color: 'bg-red-500', width: '25%' };
  if (score <= 3) return { label: '中等', color: 'bg-amber-500', width: '50%' };
  if (score <= 5) return { label: '强', color: 'bg-green-500', width: '75%' };
  return { label: '非常强', color: 'bg-emerald-400', width: '100%' };
}

export default function PasswordTool() {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({ upper: true, lower: true, numbers: true, symbols: true, excludeAmbiguous: false });
  const [passwords, setPasswords] = useState([]);
  const [count, setCount] = useState(1);
  const [copied, setCopied] = useState('');
  const [showPasswords, setShowPasswords] = useState(true);

  const generate = useCallback(() => {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(generatePassword(length, options));
    }
    setPasswords(list);
  }, [length, options, count]);

  useEffect(() => { generate(); }, [generate]);

  const copy = useCallback((text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(''), 2000);
    });
  }, []);

  const toggle = useCallback((key) => setOptions(p => ({ ...p, [key]: !p[key] })), []);

  const strength = passwords[0] ? getStrength(passwords[0]) : null;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">密码生成器</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">安全随机密码生成，自定义长度和字符类型</p>
      </div>

      {/* Generated Passwords */}
      <div className="mb-6 space-y-2">
        {passwords.map((pw, i) => {
          const s = getStrength(pw);
          return (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
              <div className="flex-1 min-w-0">
                <div className="font-mono text-lg text-white tracking-wider break-all" style={{ filter: showPasswords ? 'none' : 'blur(5px)' }}>
                  {pw}
                </div>
                {i === 0 && strength && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className={`h-full rounded-full ${s.color} transition-all`} style={{ width: s.width }} />
                    </div>
                    <span className="text-xs text-white/30 w-16">{s.label}</span>
                  </div>
                )}
              </div>
              <button onClick={() => setShowPasswords(!showPasswords)} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white transition-colors">
                {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button onClick={() => copy(pw, String(i))} className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white transition-colors">
                {copied === String(i) ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="p-5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] space-y-5">
        {/* Length */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-white/60">密码长度</span>
            <span className="text-sm font-mono font-bold text-indigo-400">{length}</span>
          </div>
          <input type="range" min={4} max={128} value={length} onChange={e => setLength(Number(e.target.value))} className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-indigo-500 cursor-pointer" />
          <div className="flex justify-between text-xs text-white/20 mt-1"><span>4</span><span>128</span></div>
        </div>

        {/* Character Types */}
        <div>
          <span className="text-sm text-white/60 mb-3 block">字符类型</span>
          <div className="flex flex-wrap gap-2">
            {[
              ['upper', '大写字母 A-Z'],
              ['lower', '小写字母 a-z'],
              ['numbers', '数字 0-9'],
              ['symbols', '符号 !@#$%'],
              ['excludeAmbiguous', '排除易混淆 (0OoIl1)'],
            ].map(([key, label]) => (
              <button key={key} onClick={() => toggle(key)} className={`px-3 py-2 rounded-lg text-sm transition-colors ${options[key] ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/5 text-white/40 border border-white/10 hover:bg-white/10'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Count & Generate */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-white/60">生成数量</span>
          <div className="flex rounded-lg bg-white/5 border border-white/10 overflow-hidden">
            {[1, 5, 10, 20].map(n => (
              <button key={n} onClick={() => setCount(n)} className={`px-3 py-1.5 text-xs transition-colors ${count === n ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/40 hover:text-white'}`}>{n}</button>
            ))}
          </div>
          <div className="flex-1" />
          <button onClick={generate} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium hover:opacity-90 transition-opacity">
            <RefreshCw className="w-4 h-4" />
            重新生成
          </button>
        </div>
      </div>
    </div>
  );
}
