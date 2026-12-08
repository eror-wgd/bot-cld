import React, { useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  Download,
  FileCode2,
  RotateCcw,
  Send,
  Shield,
} from 'lucide-react';
import {
  DNS_COUNTRIES,
  WG_COUNTRIES,
  WG_DNS_OPTIONS,
  generateDnsCodes,
  generateWireGuardConfig,
  validateConfigName,
  type DnsResult,
  type WireGuardResult,
} from '../lib/botData';

type ScreenState =
  | { kind: 'home' }
  | { kind: 'wg_name'; error?: string }
  | { kind: 'wg_country'; name: string; page: number }
  | { kind: 'wg_dns'; name: string; cIdx: number; dPage: number }
  | { kind: 'wg_confirm'; name: string; cIdx: number; dIdx: number }
  | { kind: 'wg_done'; name: string; cIdx: number; dIdx: number; result: WireGuardResult }
  | { kind: 'dns_country'; page: number }
  | { kind: 'dns_selected'; cIdx: number }
  | { kind: 'dns_done'; cIdx: number; result: DnsResult };

interface TraceLog {
  id: number;
  method: 'sendMessage' | 'editMessageText' | 'deleteMessage' | 'sendDocument';
  callbackData: string;
  detail: string;
}

const PAGE_SIZE = 10;

export const TelegramSimulator: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>({ kind: 'home' });
  const [textInput, setTextInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [generatedFile, setGeneratedFile] = useState<WireGuardResult | null>(null);
  const [lastCallback, setLastCallback] = useState('/start');
  const [trace, setTrace] = useState<TraceLog[]>([
    {
      id: 1,
      method: 'sendMessage',
      callbackData: '/start',
      detail: 'ارسال پیام واحد منوی اصلی (msg_id: 104)',
    },
  ]);

  const pushTrace = (
    method: TraceLog['method'],
    callbackData: string,
    detail: string
  ) => {
    setLastCallback(callbackData);
    setTrace((prev) => [
      { id: Date.now() + Math.random(), method, callbackData, detail },
      ...prev.slice(0, 5),
    ]);
  };

  const resetBot = () => {
    setScreen({ kind: 'home' });
    setGeneratedFile(null);
    setTextInput('');
    pushTrace('sendMessage', '/start', 'بازنشانی ربات به منوی اصلی');
  };

  const handleCallback = (cb: string) => {
    if (cb === 'noop') return;

    if (cb === 'm:home') {
      setScreen({ kind: 'home' });
      pushTrace('editMessageText', cb, 'بازگشت به منوی اصلی در همان پیام');
      return;
    }

    if (cb === 'm:wg') {
      setScreen({ kind: 'wg_name' });
      pushTrace('editMessageText', cb, 'درخواست نام کانفیگ (await_wg_name)');
      return;
    }

    if (cb === 'w:rn') {
      const rand = Math.floor(100 + Math.random() * 9899);
      const name = `WgNode${rand}`;
      setScreen({ kind: 'wg_country', name, page: 0 });
      pushTrace('editMessageText', cb, `نام تصادفی ${name} · صفحه ۱ کشورها`);
      return;
    }

    if (cb === 'm:dns') {
      setScreen({ kind: 'dns_country', page: 0 });
      pushTrace('editMessageText', cb, 'نمایش لیست کشورهای DNS (صفحه ۱)');
      return;
    }

    const parts = cb.split(':');
    if (parts[0] === 'w') {
      const action = parts[1];
      if (action === 'c') {
        const name = parts[2];
        const page = Number(parts[3] || 0);
        setScreen({ kind: 'wg_country', name, page });
        pushTrace('editMessageText', cb, `انتخاب کشور وایرگارد (صفحه ${page + 1})`);
        return;
      }
      if (action === 'd') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dPage = Number(parts[4] || 0);
        setScreen({ kind: 'wg_dns', name, cIdx, dPage });
        pushTrace('editMessageText', cb, `انتخاب DNS وایرگارد (صفحه ${dPage + 1})`);
        return;
      }
      if (action === 'r') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        setScreen({ kind: 'wg_confirm', name, cIdx, dIdx });
        pushTrace('editMessageText', cb, 'صفحه تأیید نهایی پیش از ساخت کانفیگ');
        return;
      }
      if (action === 'g') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const country = WG_COUNTRIES[cIdx] || WG_COUNTRIES[0];
        const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];
        const result = generateWireGuardConfig(name, country.value, dns.value);
        setGeneratedFile(result);
        setScreen({ kind: 'wg_done', name, cIdx, dIdx, result });
        pushTrace('sendDocument', cb, `ارسال فایل ${result.fileName} و ویرایش پنل`);
        return;
      }
    }

    if (parts[0] === 'd') {
      const action = parts[1];
      if (action === 'p') {
        const page = Number(parts[2] || 0);
        setScreen({ kind: 'dns_country', page });
        pushTrace('editMessageText', cb, `لیست کشورهای DNS (صفحه ${page + 1})`);
        return;
      }
      if (action === 's') {
        const cIdx = Number(parts[2] || 0);
        setScreen({ kind: 'dns_selected', cIdx });
        pushTrace('editMessageText', cb, `تأیید کشور انتخابی #${cIdx + 1}`);
        return;
      }
      if (action === 'g') {
        const cIdx = Number(parts[2] || 0);
        const country = DNS_COUNTRIES[cIdx] || DNS_COUNTRIES[0];
        const result = generateDnsCodes(country);
        setScreen({ kind: 'dns_done', cIdx, result });
        pushTrace('editMessageText', cb, `تولید ۳ کد DNS قابل کپی برای ${country.label}`);
        return;
      }
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = textInput;
    setTextInput('');
    if (!raw.trim()) return;

    if (raw.trim() === '/start') {
      resetBot();
      return;
    }

    if (screen.kind === 'wg_name') {
      const check = validateConfigName(raw);
      if (!check.valid) {
        setScreen({ kind: 'wg_name', error: check.reason });
        pushTrace(
          'deleteMessage',
          'text_input',
          `حذف پیام نامعتبر کاربر و نمایش خطا در همان پیام`
        );
        return;
      }
      setScreen({ kind: 'wg_country', name: check.sanitized, page: 0 });
      pushTrace(
        'editMessageText',
        `w:c:${check.sanitized}:0`,
        `حذف پیام متنی کاربر و انتقال به مرحله انتخاب کشور`
      );
      return;
    }

    setScreen({ kind: 'home' });
    pushTrace('deleteMessage', 'text_input', 'حذف پیام اضافه کاربر و حفظ تک‌پیام');
  };

  const copyCode = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const downloadConf = (res: WireGuardResult) => {
    const blob = new Blob([res.configText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cbByteLength = new TextEncoder().encode(lastCallback).length;

  const renderInlineButtons = () => {
    if (screen.kind === 'home') {
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCallback('m:wg')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🛡️ وایرگارد (WireGuard)
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:dns')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🌐 دی‌ان‌اس (DNS)
          </button>
        </div>
      );
    }

    if (screen.kind === 'wg_name') {
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCallback('w:rn')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🎲 انتخاب نام تصادفی
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🔙 بازگشت به منوی اصلی
          </button>
        </div>
      );
    }

    if (screen.kind === 'wg_country') {
      const totalPages = Math.ceil(WG_COUNTRIES.length / PAGE_SIZE);
      const start = screen.page * PAGE_SIZE;
      const slice = WG_COUNTRIES.slice(start, start + PAGE_SIZE);
      const prev = screen.page > 0 ? screen.page - 1 : totalPages - 1;
      const next = screen.page < totalPages - 1 ? screen.page + 1 : 0;

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {slice.map((c, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() => handleCallback(`w:d:${screen.name}:${start + idx}:0`)}
                className="truncate rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
                title={c.label}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`w:c:${screen.name}:${prev}`)}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-1.5 text-[11px] text-white transition-colors"
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.page + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() => handleCallback(`w:c:${screen.name}:${next}`)}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-1.5 text-[11px] text-white transition-colors"
            >
              ▶️ بعدی
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback('m:wg')}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
            >
              🔙 بازگشت (تغییر نام)
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'wg_dns') {
      const totalPages = Math.ceil(WG_DNS_OPTIONS.length / PAGE_SIZE);
      const start = screen.dPage * PAGE_SIZE;
      const slice = WG_DNS_OPTIONS.slice(start, start + PAGE_SIZE);
      const prev = screen.dPage > 0 ? screen.dPage - 1 : totalPages - 1;
      const next = screen.dPage < totalPages - 1 ? screen.dPage + 1 : 0;

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {slice.map((d, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() =>
                  handleCallback(`w:r:${screen.name}:${screen.cIdx}:${start + idx}`)
                }
                className="truncate rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
                title={d.label}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${prev}`)
              }
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-1.5 text-[11px] text-white transition-colors"
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.dPage + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${next}`)
              }
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-1.5 text-[11px] text-white transition-colors"
            >
              ▶️ بعدی
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(
                  `w:c:${screen.name}:${Math.floor(screen.cIdx / PAGE_SIZE)}`
                )
              }
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
            >
              🔙 بازگشت (تغییر کشور)
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'wg_confirm') {
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() =>
              handleCallback(`w:g:${screen.name}:${screen.cIdx}:${screen.dIdx}`)
            }
            className="w-full rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-2 text-xs font-semibold text-white transition-colors"
          >
            ⚡ ساخت کانفیگ
          </button>
          <button
            type="button"
            onClick={() =>
              handleCallback(
                `w:d:${screen.name}:${screen.cIdx}:${Math.floor(screen.dIdx / PAGE_SIZE)}`
              )
            }
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🔙 بازگشت (تغییر DNS)
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🏠 منوی اصلی
          </button>
        </div>
      );
    }

    if (screen.kind === 'wg_done') {
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() =>
              handleCallback(`w:g:${screen.name}:${screen.cIdx}:${screen.dIdx}`)
            }
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🔄 ساخت مجدد کانفیگ
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}`)
              }
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
            >
              🔙 بازگشت
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'dns_country') {
      const totalPages = Math.ceil(DNS_COUNTRIES.length / PAGE_SIZE);
      const start = screen.page * PAGE_SIZE;
      const slice = DNS_COUNTRIES.slice(start, start + PAGE_SIZE);
      const prev = screen.page > 0 ? screen.page - 1 : totalPages - 1;
      const next = screen.page < totalPages - 1 ? screen.page + 1 : 0;

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {slice.map((c, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() => handleCallback(`d:s:${start + idx}`)}
                className="truncate rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-2 text-[11px] font-medium text-white transition-colors"
                title={c.label}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:p:${prev}`)}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-1.5 text-[11px] text-white transition-colors"
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.page + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() => handleCallback(`d:p:${next}`)}
              className="rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-2 py-1.5 text-[11px] text-white transition-colors"
            >
              ▶️ بعدی
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🔙 بازگشت به منوی اصلی
          </button>
        </div>
      );
    }

    if (screen.kind === 'dns_selected') {
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCallback(`d:g:${screen.cIdx}`)}
            className="w-full rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-2 text-xs font-semibold text-white transition-colors"
          >
            ⚡ ساخت DNS
          </button>
          <button
            type="button"
            onClick={() =>
              handleCallback(`d:p:${Math.floor(screen.cIdx / PAGE_SIZE)}`)
            }
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🔙 بازگشت به لیست کشورها
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
          >
            🏠 منوی اصلی
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => handleCallback(`d:g:${screen.cIdx}`)}
          className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
        >
          🔄 ساخت کد جدید
        </button>
        <button
          type="button"
          onClick={() => handleCallback(`d:s:${screen.cIdx}`)}
          className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
        >
          🔙 بازگشت
        </button>
        <button
          type="button"
          onClick={() => handleCallback('m:home')}
          className="w-full rounded-lg bg-slate-700/80 hover:bg-slate-600/90 px-3 py-2 text-xs font-medium text-white transition-colors"
        >
          🏠 منوی اصلی
        </button>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Telegram Chat Window */}
      <div className="lg:col-span-7 bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
        {/* Telegram Chat Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800/90 border-b border-slate-700/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-sky-600 flex items-center justify-center text-white shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">WG &amp; DNS Bot</div>
              <div className="text-xs text-slate-400">bot · تک‌پیام بدون دیتابیس</div>
            </div>
          </div>
          <button
            type="button"
            onClick={resetBot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>/start مجدد</span>
          </button>
        </div>

        {/* Chat Viewport */}
        <div className="p-4 sm:p-5 min-h-[470px] flex flex-col justify-end gap-3 bg-slate-950/60">
          {/* Generated .conf file message when produced */}
          {generatedFile && screen.kind === 'wg_done' && (
            <div className="self-start max-w-[92%] rounded-xl bg-slate-800 border border-slate-700 p-3.5 text-slate-100 space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-sky-600/20 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                    <FileCode2 className="w-4 h-4" />
                  </div>
                  <div className="text-left" dir="ltr">
                    <div className="text-xs font-mono font-semibold text-white">
                      {generatedFile.fileName}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {new Blob([generatedFile.configText]).size} bytes · WireGuard
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyCode('conf', generatedFile.configText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-[11px] text-white transition-colors"
                  >
                    {copiedKey === 'conf' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>کپی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadConf(generatedFile)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-[11px] font-medium text-white transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>دانلود</span>
                  </button>
                </div>
              </div>
              <pre
                dir="ltr"
                className="p-2.5 rounded-lg bg-slate-950/90 border border-slate-800 text-[11px] leading-relaxed font-mono text-slate-300 overflow-x-auto max-h-40"
              >
                {generatedFile.configText}
              </pre>
            </div>
          )}

          {/* Single Editable Bot Control Message */}
          <div className="self-start w-full max-w-[95%] sm:max-w-[88%] space-y-1.5">
            <div className="rounded-xl bg-slate-800 border border-slate-700/80 p-4 text-sm text-slate-100 leading-relaxed">
              {screen.kind === 'home' && (
                <div className="space-y-2">
                  <div className="font-semibold text-white">
                    🤖 ربات تولید کانفیگ WireGuard و DNS
                  </div>
                  <p className="text-xs text-slate-300">
                    لطفاً یکی از سرویس‌های زیر را انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'wg_name' && (
                <div className="space-y-2">
                  {screen.error && (
                    <div className="p-2.5 rounded-lg bg-red-950/80 border border-red-800/80 text-xs text-red-200">
                      ❌ {screen.error}
                    </div>
                  )}
                  <div className="font-semibold text-white">
                    🛡️ ساخت کانفیگ وایرگارد — مرحله ۱ از ۳
                  </div>
                  <p className="text-xs text-slate-300 leading-6">
                    لطفاً یک نام برای کانفیگ خود تایپ و ارسال کنید:
                    <br />• کمتر از ۱۶ کاراکتر (۱ تا ۱۵ حرف)
                    <br />• فقط حروف انگلیسی (a-z, A-Z) و اعداد (0-9)
                    <br />• بدون فاصله (Space)
                  </p>
                </div>
              )}

              {screen.kind === 'wg_country' && (
                <div className="space-y-2">
                  <div className="font-semibold text-white">
                    🛡️ ساخت کانفیگ وایرگارد — مرحله ۲ از ۳
                  </div>
                  <div className="text-xs text-slate-300">
                    📝 نام کانفیگ:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.name}
                    </code>
                  </div>
                  <p className="text-xs text-slate-300">
                    لطفاً کشور سرور مورد نظر را انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'wg_dns' && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-white">
                    🛡️ ساخت کانفیگ وایرگارد — مرحله ۳ از ۳
                  </div>
                  <div className="text-xs text-slate-300">
                    📝 نام کانفیگ:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.name}
                    </code>
                  </div>
                  <div className="text-xs text-slate-300">
                    🌍 کشور: <span className="font-semibold text-white">{WG_COUNTRIES[screen.cIdx]?.label}</span>
                  </div>
                  <p className="text-xs text-slate-300 pt-1">
                    لطفاً DNS مورد نظر خود را انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'wg_confirm' && (
                <div className="space-y-2 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🛡️ تأیید و ساخت کانفیگ وایرگارد
                  </div>
                  <div>
                    📝 نام فایل:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.name}.conf
                    </code>
                  </div>
                  <div>
                    🌍 کشور:{' '}
                    <span className="font-semibold text-white">
                      {WG_COUNTRIES[screen.cIdx]?.label}
                    </span>
                  </div>
                  <div>
                    🧭 دی‌ان‌اس:{' '}
                    <span className="font-semibold text-white">
                      {WG_DNS_OPTIONS[screen.dIdx]?.label}
                    </span>
                  </div>
                  <div dir="ltr" className="text-left font-mono text-[11px] text-slate-400">
                    {WG_DNS_OPTIONS[screen.dIdx]?.value}
                  </div>
                </div>
              )}

              {screen.kind === 'wg_done' && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-sm font-semibold text-emerald-400">
                    ✅ فایل کانفیگ ساخته و ارسال شد!
                  </div>
                  <div>
                    📄 فایل:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.result.fileName}
                    </code>
                  </div>
                  <div>
                    🌍 کشور:{' '}
                    <span className="font-semibold text-white">
                      {WG_COUNTRIES[screen.cIdx]?.label}
                    </span>
                  </div>
                  <div>
                    🔗 Endpoint:{' '}
                    <code className="font-mono text-slate-200">{screen.result.endpoint}</code>
                  </div>
                  <div className="text-slate-300 tabular-nums">
                    ⚙️ MTU: <code className="font-mono">{screen.result.mtu}</code> · Port:{' '}
                    <code className="font-mono">{screen.result.port}</code>
                  </div>
                </div>
              )}

              {screen.kind === 'dns_country' && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-white">
                    🌐 تولید کد DNS اختصاصی
                  </div>
                  <p className="text-xs text-slate-300">
                    لطفاً کشور مورد نظر خود را از لیست زیر انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'dns_selected' && (
                <div className="space-y-2 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🌐 تولید کد DNS اختصاصی
                  </div>
                  <div className="text-slate-300">🏳️ کشور انتخاب شده:</div>
                  <div className="font-semibold text-white text-sm">
                    {DNS_COUNTRIES[screen.cIdx]?.label}
                  </div>
                  <p className="text-slate-300">
                    برای تولید آدرس‌های IPv4 و IPv6 روی دکمه «ساخت DNS» بزنید:
                  </p>
                </div>
              )}

              {screen.kind === 'dns_done' && (
                <div className="space-y-2.5 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🌐 کدهای DNS تولید شده
                  </div>
                  <div>
                    🏳️ <span className="text-slate-400">کشور:</span>{' '}
                    <span className="font-semibold text-white">
                      {screen.result.countryLabel}
                    </span>
                  </div>
                  <div className="border-t border-slate-700 pt-2 space-y-2">
                    {[
                      { id: 'v4', title: 'IPv4 Tunnel Address', val: screen.result.ipv4 },
                      { id: 'v6a', title: 'IPv6 Segment Alpha', val: screen.result.ipv6Alpha },
                      { id: 'v6b', title: 'IPv6 Segment Beta', val: screen.result.ipv6Beta },
                    ].map((row) => (
                      <div key={row.id} className="space-y-1">
                        <div className="text-[11px] text-slate-400">🔹 {row.title}</div>
                        <button
                          type="button"
                          onClick={() => copyCode(row.id, row.val)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-700 text-left font-mono text-sky-300 transition-colors"
                          dir="ltr"
                        >
                          <span className="truncate">{row.val}</span>
                          <span className="text-[10px] text-slate-400 shrink-0 flex items-center gap-1">
                            {copiedKey === row.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">کپی شد</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>کپی</span>
                              </>
                            )}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    👆 برای کپی جداگانه هر کد، در تلگرام روی آن ضربه بزنید.
                  </p>
                </div>
              )}

              <div className="mt-2 pt-1 flex items-center justify-end text-[10px] text-slate-500">
                <span>edited · msg_id: 104</span>
              </div>
            </div>

            {renderInlineButtons()}
          </div>
        </div>

        {/* Telegram Input Bar */}
        <form
          onSubmit={handleSendText}
          className="flex items-center gap-2 px-3 py-2.5 bg-slate-800/90 border-t border-slate-700/70"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              screen.kind === 'wg_name'
                ? 'نام کانفیگ (مثلاً MyNode01 — زیر ۱۶ حرف، بدون فاصله)...'
                : 'پیام یا /start را بنویسید...'
            }
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            aria-label="ارسال پیام"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors shrink-0"
          >
            {screen.kind === 'wg_name' ? (
              <ArrowUp className="w-4 h-4" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>

      {/* State & Worker Protocol Inspector */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              وضعیت لحظه‌ای Stateless در ورکر
            </h3>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {cbByteLength} / 64 bytes
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">آخرین Callback Data</span>
              <code
                dir="ltr"
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono"
              >
                {lastCallback}
              </code>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">حالت کش موقت (RAM / Cache)</span>
              <code
                dir="ltr"
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono"
              >
                {screen.kind === 'wg_name' ? 'await_wg_name' : 'idle'}
              </code>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">نیاز به دیتابیس کاربران</span>
              <span className="font-medium text-slate-900">ندارد (صفر رکورد)</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-xs font-medium text-slate-700">
              تغییرات اخیر پیام تلگرام
            </div>
            <div className="space-y-1.5">
              {trace.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs"
                >
                  <span className="text-slate-700 leading-5">{item.detail}</span>
                  <code
                    dir="ltr"
                    className="text-[11px] font-mono text-sky-700 shrink-0"
                  >
                    {item.method}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-900">
            چطور بدون دیتابیس همه چیز در یک پیام انجام می‌شود؟
          </h3>
          <p className="text-xs text-slate-600 leading-6">
            نام کانفیگ، شماره صفحه و ایندکس کشور و دی‌ان‌اس همگی در رشته{' '}
            <code className="font-mono text-slate-800 bg-slate-100 px-1 rounded">
              callback_data
            </code>{' '}
            دکمه‌های شیشه‌ای کدگذاری می‌شوند و ورکر در هر مرحله به جای ارسال پیام جدید، از{' '}
            <code className="font-mono text-slate-800 bg-slate-100 px-1 rounded">
              editMessageText
            </code>{' '}
            استفاده می‌کند. هنگام تایپ نام کانفیگ نیز پیام کاربر با{' '}
            <code className="font-mono text-slate-800 bg-slate-100 px-1 rounded">
              deleteMessage
            </code>{' '}
            حذف شده و همان پیام ربات ویرایش می‌شود.
          </p>
        </div>
      </div>
    </div>
  );
};
