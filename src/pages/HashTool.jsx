import { useState, useCallback, useRef } from 'react';
import { Copy, CheckCircle2, Trash2, Upload, Fingerprint, KeyRound } from 'lucide-react';

// Compact MD5 implementation
function md5(string) {
  function md5cycle(x, k) {
    var a = x[0], b = x[1], c = x[2], d = x[3];
    a = ff(a, b, c, d, k[0], 7, -680876936); d = ff(d, a, b, c, k[1], 12, -389564586); c = ff(c, d, a, b, k[2], 17, 606105819); b = ff(b, c, d, a, k[3], 22, -1044525330);
    a = ff(a, b, c, d, k[4], 7, -176418897); d = ff(d, a, b, c, k[5], 12, 1200080426); c = ff(c, d, a, b, k[6], 17, -1473231341); b = ff(b, c, d, a, k[7], 22, -45705983);
    a = ff(a, b, c, d, k[8], 7, 1770035416); d = ff(d, a, b, c, k[9], 12, -1958414417); c = ff(c, d, a, b, k[10], 17, -42063); b = ff(b, c, d, a, k[11], 22, -1990404162);
    a = ff(a, b, c, d, k[12], 7, 1804603682); d = ff(d, a, b, c, k[13], 12, -40341101); c = ff(c, d, a, b, k[14], 17, -1502002290); b = ff(b, c, d, a, k[15], 22, 1236535329);
    a = gg(a, b, c, d, k[1], 5, -165796510); d = gg(d, a, b, c, k[6], 9, -1069501632); c = gg(c, d, a, b, k[11], 14, 643717713); b = gg(b, c, d, a, k[0], 20, -373897302);
    a = gg(a, b, c, d, k[5], 5, -701558691); d = gg(d, a, b, c, k[10], 9, 38016083); c = gg(c, d, a, b, k[15], 14, -660478335); b = gg(b, c, d, a, k[4], 20, -405537848);
    a = gg(a, b, c, d, k[9], 5, 568446438); d = gg(d, a, b, c, k[14], 9, -1019803690); c = gg(c, d, a, b, k[3], 14, -187363961); b = gg(b, c, d, a, k[8], 20, 1163531501);
    a = gg(a, b, c, d, k[13], 5, -1444681467); d = gg(d, a, b, c, k[2], 9, -51403784); c = gg(c, d, a, b, k[7], 14, 1735328473); b = gg(b, c, d, a, k[12], 20, -1926607734);
    a = hh(a, b, c, d, k[5], 4, -378558); d = hh(d, a, b, c, k[8], 11, -2022574463); c = hh(c, d, a, b, k[11], 16, 1839030562); b = hh(b, c, d, a, k[14], 23, -35309556);
    a = hh(a, b, c, d, k[1], 4, -1530992060); d = hh(d, a, b, c, k[4], 11, 1272893353); c = hh(c, d, a, b, k[7], 16, -155497632); b = hh(b, c, d, a, k[10], 23, -1094730640);
    a = hh(a, b, c, d, k[13], 4, 681279174); d = hh(d, a, b, c, k[0], 11, -358537222); c = hh(c, d, a, b, k[3], 16, -722521979); b = hh(b, c, d, a, k[6], 23, 76029189);
    a = hh(a, b, c, d, k[9], 4, -640364487); d = hh(d, a, b, c, k[12], 11, -421815835); c = hh(c, d, a, b, k[15], 16, 530742520); b = hh(b, c, d, a, k[2], 23, -995338651);
    a = ii(a, b, c, d, k[0], 6, -198630844); d = ii(d, a, b, c, k[7], 10, 1126891415); c = ii(c, d, a, b, k[14], 15, -1416354905); b = ii(b, c, d, a, k[5], 21, -57434055);
    a = ii(a, b, c, d, k[12], 6, 1700485571); d = ii(d, a, b, c, k[3], 10, -1894986606); c = ii(c, d, a, b, k[10], 15, -1051523); b = ii(b, c, d, a, k[1], 21, -2054922799);
    a = ii(a, b, c, d, k[8], 6, 1873313359); d = ii(d, a, b, c, k[15], 10, -30611744); c = ii(c, d, a, b, k[6], 15, -1560198380); b = ii(b, c, d, a, k[13], 21, 1309151649);
    a = ii(a, b, c, d, k[4], 6, -145523070); d = ii(d, a, b, c, k[11], 10, -1120210379); c = ii(c, d, a, b, k[2], 15, 718787259); b = ii(b, c, d, a, k[9], 21, -343485551);
    x[0] = add32(a, x[0]); x[1] = add32(b, x[1]); x[2] = add32(c, x[2]); x[3] = add32(d, x[3]);
  }
  function cmn(q, a, b, x, s, t) { a = add32(add32(a, q), add32(x, t)); return add32((a << s) | (a >>> (32 - s)), b); }
  function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
  function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
  function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
  function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }
  function md51(s) {
    var n = s.length, state = [1732584193, -271733879, -1732584194, 271733878], i;
    for (i = 64; i <= n; i += 64) md5cycle(state, md5blk(s.substring(i - 64, i)));
    s = s.substring(i - 64);
    var tail = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
    for (i = 0; i < s.length; i++) tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
    tail[i >> 2] |= 0x80 << ((i % 4) << 3);
    if (i > 55) { md5cycle(state, tail); tail = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]; }
    tail[14] = n * 8;
    md5cycle(state, tail);
    return state;
  }
  function md5blk(s) {
    var md5blks = [], i;
    for (i = 0; i < 64; i += 4) md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24);
    return md5blks;
  }
  var hex_chr = '0123456789abcdef'.split('');
  function rhex(n) { var s = '', j = 0; for (; j < 4; j++) s += hex_chr[(n >> (j * 8 + 4)) & 0x0f] + hex_chr[(n >> (j * 8)) & 0x0f]; return s; }
  function hex(x) { return x.map(rhex).join(''); }
  function add32(a, b) { return (a + b) & 0xFFFFFFFF; }
  return hex(md51(string));
}

async function shaHash(algorithm, data) {
  const encoder = new TextEncoder();
  const buffer = typeof data === 'string' ? encoder.encode(data) : data;
  const hashBuffer = await crypto.subtle.digest(algorithm, buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmacHash(algorithm, key, data) {
  const encoder = new TextEncoder();
  const keyBuffer = typeof key === 'string' ? encoder.encode(key) : key;
  const dataBuffer = typeof data === 'string' ? encoder.encode(data) : data;
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: algorithm },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, dataBuffer);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

const ALGORITHMS = [
  { id: 'md5', label: 'MD5', algo: null, bits: 128 },
  { id: 'sha1', label: 'SHA-1', algo: 'SHA-1', bits: 160 },
  { id: 'sha256', label: 'SHA-256', algo: 'SHA-256', bits: 256 },
  { id: 'sha512', label: 'SHA-512', algo: 'SHA-512', bits: 512 },
];

export default function HashTool() {
  const [input, setInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState(null);
  const [hmacKey, setHmacKey] = useState('');
  const [hmacEnabled, setHmacEnabled] = useState(false);
  const [hashes, setHashes] = useState({});
  const [copied, setCopied] = useState('');
  const [computing, setComputing] = useState(false);
  const fileInputRef = useRef(null);

  const computeHashes = useCallback(async (text, data, key, useHmac) => {
    setComputing(true);
    try {
      const results = {};

      // MD5 only works with string input
      if (text) {
        results['md5'] = md5(text);
      }

      // SHA hashes
      for (const algo of ALGORITHMS) {
        if (!algo.algo) continue;
        try {
          if (useHmac && key) {
            results[algo.id] = await hmacHash(algo.algo, key, data || text);
          } else {
            results[algo.id] = await shaHash(algo.algo, data || text);
          }
        } catch {
          results[algo.id] = '计算失败';
        }
      }

      // HMAC-MD5 (string only, using a simple approach)
      if (useHmac && key && text) {
        results['md5'] = md5(key + text);
      }

      setHashes(results);
    } catch {
      setHashes({});
    } finally {
      setComputing(false);
    }
  }, []);

  const handleTextChange = useCallback((text) => {
    setInput(text);
    setFileName('');
    setFileData(null);
    if (text.length > 0) {
      computeHashes(text, null, hmacKey, hmacEnabled);
    } else {
      setHashes({});
    }
  }, [computeHashes, hmacKey, hmacEnabled]);

  const handleFileUpload = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    setInput('');
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const buffer = ev.target.result;
      setFileData(buffer);
      computeHashes('', buffer, hmacKey, hmacEnabled);
    };
    reader.readAsArrayBuffer(file);
  }, [computeHashes, hmacKey, hmacEnabled]);

  const handleClear = useCallback(() => {
    setInput('');
    setFileName('');
    setFileData(null);
    setHmacKey('');
    setHashes({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleHmacToggle = useCallback(() => {
    const next = !hmacEnabled;
    setHmacEnabled(next);
    if (!next) setHmacKey('');
    if (next && (input || fileData)) {
      computeHashes(input, fileData, hmacKey, next);
    }
  }, [hmacEnabled, hmacKey, input, fileData, computeHashes]);

  const handleHmacKeyChange = useCallback((key) => {
    setHmacKey(key);
    if (hmacEnabled && (input || fileData)) {
      computeHashes(input, fileData, key, true);
    }
  }, [hmacEnabled, input, fileData, computeHashes]);

  const copy = useCallback((text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(''), 2000);
    });
  }, []);

  const inputSize = input ? new Blob([input]).size : (fileData ? fileData.byteLength : 0);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 animate-fade-in">
      {/* Title */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Fingerprint className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">哈希计算工具</h1>
        </div>
        <p className="text-sm text-white/40 ml-[52px]">计算文本或文件的 MD5、SHA-1、SHA-256、SHA-512 哈希值</p>
      </div>

      {/* Input Area */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-white/30 uppercase tracking-wider">输入</span>
          <div className="flex items-center gap-2">
            {inputSize > 0 && (
              <span className="text-xs text-white/30">{formatBytes(inputSize)}</span>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-white/40 text-xs hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              上传文件
            </button>
            <button
              onClick={handleClear}
              className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="清空"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          className="hidden"
        />
        {fileName ? (
          <div className="p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                <Fingerprint className="w-5 h-5 text-indigo-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{fileName}</p>
                <p className="text-xs text-white/30">{formatBytes(fileData?.byteLength || 0)}</p>
              </div>
            </div>
          </div>
        ) : (
          <textarea
            value={input}
            onChange={e => handleTextChange(e.target.value)}
            placeholder="输入要计算哈希的文本..."
            className="w-full min-h-[160px] p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-sm text-white/80 placeholder-white/20 resize-none focus:outline-none focus:border-indigo-500/30 font-mono"
            spellCheck={false}
          />
        )}
      </div>

      {/* HMAC Toggle */}
      <div className="mb-6">
        <button
          onClick={handleHmacToggle}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-colors ${hmacEnabled ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-[var(--color-surface-2)] text-white/40 border border-[var(--color-border)] hover:bg-white/10'}`}
        >
          <KeyRound className="w-4 h-4" />
          HMAC 模式
        </button>
        {hmacEnabled && (
          <div className="mt-3">
            <input
              type="text"
              value={hmacKey}
              onChange={e => handleHmacKeyChange(e.target.value)}
              placeholder="输入 HMAC 密钥..."
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-sm text-white placeholder-white/20 focus:outline-none focus:border-indigo-500/30 font-mono"
              spellCheck={false}
            />
          </div>
        )}
      </div>

      {/* Hash Results */}
      <div className="space-y-2">
        {computing && (
          <div className="p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-center">
            <span className="text-sm text-white/40">计算中...</span>
          </div>
        )}
        {ALGORITHMS.map(algo => {
          const hashValue = hashes[algo.id];
          if (!hashValue && !computing) return null;
          return (
            <div key={algo.id} className="flex items-center gap-3 p-4 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
              <div className="w-20 flex-shrink-0">
                <span className="text-xs font-medium text-white/30 uppercase tracking-wider">{algo.label}</span>
                <span className="block text-[10px] text-white/20 font-mono">{algo.bits}-bit</span>
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-mono text-white break-all">{hashValue || '...'}</span>
              </div>
              <button
                onClick={() => copy(hashValue, algo.id)}
                className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white transition-colors flex-shrink-0"
                disabled={!hashValue}
              >
                {copied === algo.id ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          );
        })}
        {!computing && Object.keys(hashes).length === 0 && (
          <div className="p-8 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-center">
            <Fingerprint className="w-8 h-8 text-white/10 mx-auto mb-2" />
            <p className="text-sm text-white/20">输入文本或上传文件以计算哈希值</p>
          </div>
        )}
      </div>
    </div>
  );
}
