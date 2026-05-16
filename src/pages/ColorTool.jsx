import { useState, useCallback, useEffect } from 'react';
import { Copy, CheckCircle2, RefreshCw, Palette } from 'lucide-react';

function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  if (hex.length !== 6) return null;
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  return { r, g, b };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('');
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToCmyk(r, g, b) {
  if (r === 0 && g === 0 && b === 0) return { c: 0, m: 0, y: 0, k: 100 };
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const k = 1 - Math.max(rr, gg, bb);
  const c = (1 - rr - k) / (1 - k);
  const m = (1 - gg - k) / (1 - k);
  const y = (1 - bb - k) / (1 - k);
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) };
}

function cmykToRgb(c, m, y, k) {
  c /= 100; m /= 100; y /= 100; k /= 100;
  return {
    r: Math.round(255 * (1 - c) * (1 - k)),
    g: Math.round(255 * (1 - m) * (1 - k)),
    b: Math.round(255 * (1 - y) * (1 - k)),
  };
}

export default function ColorTool() {
  const [hex, setHex] = useState('#6366f1');
  const [rgb, setRgb] = useState({ r: 99, g: 102, b: 241 });
  const [hsl, setHsl] = useState({ h: 239, s: 84, l: 67 });
  const [cmyk, setCmyk] = useState({ c: 59, m: 58, y: 0, k: 5 });
  const [copied, setCopied] = useState('');
  const [history, setHistory] = useState([]);

  const updateFromHex = useCallback((hexVal) => {
    setHex(hexVal);
    const rgbVal = hexToRgb(hexVal);
    if (!rgbVal) return;
    setRgb(rgbVal);
    setHsl(rgbToHsl(rgbVal.r, rgbVal.g, rgbVal.b));
    setCmyk(rgbToCmyk(rgbVal.r, rgbVal.g, rgbVal.b));
  }, []);

  const updateFromRgb = useCallback((r, g, b) => {
    r = Math.max(0, Math.min(255, Number(r) || 0));
    g = Math.max(0, Math.min(255, Number(g) || 0));
    b = Math.max(0, Math.min(255, Number(b) || 0));
    setRgb({ r, g, b });
    setHex(rgbToHex(r, g, b));
    setHsl(rgbToHsl(r, g, b));
    setCmyk(rgbToCmyk(r, g, b));
  }, []);

  const updateFromHsl = useCallback((h, s, l) => {
    h = Math.max(0, Math.min(360, Number(h) || 0));
    s = Math.max(0, Math.min(100, Number(s) || 0));
    l = Math.max(0, Math.min(100, Number(l) || 0));
    setHsl({ h, s, l });
    const rgbVal = hslToRgb(h, s, l);
    setRgb(rgbVal);
    setHex(rgbToHex(rgbVal.r, rgbVal.g, rgbVal.b));
    setCmyk(rgbToCmyk(rgbVal.r, rgbVal.g, rgbVal.b));
  }, []);

  const updateFromCmyk = useCallback((c, m, y, k) => {
    c = Math.max(0, Math.min(100, Number(c) || 0));
    m = Math.max(0, Math.min(100, Number(m) || 0));
    y = Math.max(0, Math.min(100, Number(y) || 0));
    k = Math.max(0, Math.min(100, Number(k) || 0));
    setCmyk({ c, m, y, k });
    const rgbVal = cmykToRgb(c, m, y, k);
    setRgb(rgbVal);
    setHex(rgbToHex(rgbVal.r, rgbVal.g, rgbVal.b));
    setHsl(rgbToHsl(rgbVal.r, rgbVal.g, rgbVal.b));
  }, []);

  const randomColor = useCallback(() => {
    const h = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    updateFromHex(h);
    setHistory(prev => [h, ...prev.filter(c => c !== h)].slice(0, 12));
  }, [updateFromHex]);

  const addToHistory = useCallback(() => {
    setHistory(prev => [hex, ...prev.filter(c => c !== hex)].slice(0, 12));
  }, [hex]);

  const copy = useCallback((text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(''), 1500);
    });
  }, []);

  useEffect(() => { addToHistory(); }, []); // eslint-disable-line

  const textColor = hsl.l > 55 ? '#000' : '#fff';

  // Generate palette shades
  const shades = [];
  for (let i = 10; i <= 90; i += 10) {
    const rgbVal = hslToRgb(hsl.h, hsl.s, i);
    shades.push({ lightness: i, hex: rgbToHex(rgbVal.r, rgbVal.g, rgbVal.b) });
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
      {/* Title */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">颜色转换工具</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">HEX / RGB / HSL / CMYK 多格式实时互转</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Color Preview */}
        <div className="lg:col-span-1">
          <div
            className="rounded-2xl h-48 flex flex-col items-center justify-center gap-3 border border-[var(--color-border)] transition-colors duration-200"
            style={{ backgroundColor: hex }}
          >
            <span className="text-2xl font-bold font-mono" style={{ color: textColor }}>{hex.toUpperCase()}</span>
            <button
              onClick={() => copy(hex, 'hex')}
              className="px-3 py-1 rounded-lg text-xs font-medium transition-colors"
              style={{ backgroundColor: textColor === '#000' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.2)', color: textColor }}
            >
              {copied === 'hex' ? <><CheckCircle2 className="w-3 h-3 inline mr-1" />已复制</> : '复制 HEX'}
            </button>
          </div>

          {/* Palette Shades */}
          <div className="mt-4">
            <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider mb-3">色阶</h3>
            <div className="grid grid-cols-9 gap-1 rounded-xl overflow-hidden">
              {shades.map(s => (
                <button
                  key={s.lightness}
                  onClick={() => updateFromHex(s.hex)}
                  className="aspect-square rounded-sm hover:scale-110 transition-transform cursor-pointer border border-transparent hover:border-white/30"
                  style={{ backgroundColor: s.hex }}
                  title={`${s.hex} (L:${s.lightness})`}
                />
              ))}
            </div>
          </div>

          {/* History */}
          {history.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider">历史记录</h3>
                <button onClick={randomColor} className="p-1 rounded text-white/30 hover:text-white transition-colors" title="随机颜色">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {history.map(c => (
                  <button
                    key={c}
                    onClick={() => updateFromHex(c)}
                    className="w-8 h-8 rounded-lg border border-[var(--color-border)] hover:scale-110 transition-transform cursor-pointer"
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input Fields */}
        <div className="lg:col-span-2 space-y-4">
          {/* HEX */}
          <ColorField label="HEX" value={hex.toUpperCase()} onCopy={() => copy(hex, 'hex')} copied={copied === 'hex'}>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={hex}
                onChange={e => updateFromHex(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
              />
              <input
                type="text"
                value={hex}
                onChange={e => updateFromHex(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-white font-mono text-sm focus:outline-none focus:border-indigo-500/30"
                placeholder="#000000"
              />
            </div>
          </ColorField>

          {/* RGB */}
          <ColorField label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} onCopy={() => copy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')} copied={copied === 'rgb'}>
            <div className="grid grid-cols-3 gap-3">
              <ColorInput label="R" value={rgb.r} onChange={v => updateFromRgb(v, rgb.g, rgb.b)} max={255} color="text-red-400" />
              <ColorInput label="G" value={rgb.g} onChange={v => updateFromRgb(rgb.r, v, rgb.b)} max={255} color="text-green-400" />
              <ColorInput label="B" value={rgb.b} onChange={v => updateFromRgb(rgb.r, rgb.g, v)} max={255} color="text-blue-400" />
            </div>
          </ColorField>

          {/* HSL */}
          <ColorField label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} onCopy={() => copy(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')} copied={copied === 'hsl'}>
            <div className="grid grid-cols-3 gap-3">
              <ColorInput label="H" value={hsl.h} onChange={v => updateFromHsl(v, hsl.s, hsl.l)} max={360} color="text-red-400" />
              <ColorInput label="S" value={hsl.s} onChange={v => updateFromHsl(hsl.h, v, hsl.l)} max={100} color="text-green-400" />
              <ColorInput label="L" value={hsl.l} onChange={v => updateFromHsl(hsl.h, hsl.s, v)} max={100} color="text-blue-400" />
            </div>
          </ColorField>

          {/* CMYK */}
          <ColorField label="CMYK" value={`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`} onCopy={() => copy(`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`, 'cmyk')} copied={copied === 'cmyk'}>
            <div className="grid grid-cols-4 gap-3">
              <ColorInput label="C" value={cmyk.c} onChange={v => updateFromCmyk(v, cmyk.m, cmyk.y, cmyk.k)} max={100} />
              <ColorInput label="M" value={cmyk.m} onChange={v => updateFromCmyk(cmyk.c, v, cmyk.y, cmyk.k)} max={100} />
              <ColorInput label="Y" value={cmyk.y} onChange={v => updateFromCmyk(cmyk.c, cmyk.m, v, cmyk.k)} max={100} />
              <ColorInput label="K" value={cmyk.k} onChange={v => updateFromCmyk(cmyk.c, cmyk.m, cmyk.y, v)} max={100} />
            </div>
          </ColorField>

          {/* CSS Variables */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
            <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider mb-3">CSS 代码</h3>
            <pre className="text-xs font-mono text-white/60 leading-relaxed">
              <span className="text-pink-400">color</span>: <span className="text-amber-300">{hex}</span>;\n
              <span className="text-pink-400">color</span>: <span className="text-amber-300">rgb({rgb.r}, {rgb.g}, {rgb.b})</span>;\n
              <span className="text-pink-400">color</span>: <span className="text-amber-300">hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</span>;
            </pre>
            <button
              onClick={() => copy(`color: ${hex};\ncolor: rgb(${rgb.r}, ${rgb.g}, ${rgb.b});\ncolor: hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%);`, 'css')}
              className="mt-3 px-3 py-1.5 rounded-lg bg-white/5 text-white/40 text-xs hover:text-white hover:bg-white/10 transition-colors"
            >
              {copied === 'css' ? <><CheckCircle2 className="w-3 h-3 inline mr-1" />已复制</> : <><Copy className="w-3 h-3 inline mr-1" />复制 CSS</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorField({ label, value, onCopy, copied, children }) {
  return (
    <div className="p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-medium text-white/30 uppercase tracking-wider">{label}</h3>
        <button onClick={onCopy} className="px-2.5 py-1 rounded-lg bg-white/5 text-white/40 text-xs hover:text-white hover:bg-white/10 transition-colors">
          {copied ? <><CheckCircle2 className="w-3 h-3 inline mr-1 text-green-400" />已复制</> : <><Copy className="w-3 h-3 inline mr-1" />复制</>}
        </button>
      </div>
      <div className="px-3 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] mb-3">
        <span className="text-sm font-mono text-indigo-400">{value}</span>
      </div>
      {children}
    </div>
  );
}

function ColorInput({ label, value, onChange, max, color }) {
  return (
    <div>
      <label className="block text-xs text-white/30 mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={max}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="flex-1 h-1.5 rounded-full appearance-none bg-white/10 accent-indigo-500 cursor-pointer"
        />
        <input
          type="number"
          min={0}
          max={max}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className={`w-16 px-2 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-mono text-center focus:outline-none focus:border-indigo-500/30 ${color || 'text-white'}`}
        />
      </div>
    </div>
  );
}
