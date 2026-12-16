import React, { useState } from 'react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileCode2,
  Plus,
  RotateCcw,
  Send,
  Shield,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  COUNTRIES,
  EXPICKO_APK_URL,
  FREE_DNS_OPTIONS,
  WG_DNS_OPTIONS,
  generateDnsCodes,
  generateDnsExportText,
  generateWireGuardConfig,
  normalizeDnsExportFileName,
  toBoldItalic,
  validateConfigName,
  type DnsResult,
  type WireGuardResult,
} from '../lib/botData';

type ScreenState =
  | { kind: 'home' }
  | { kind: 'wg_name'; error?: string }
  | { kind: 'wg_country'; name: string; page: number }
  | {
      kind: 'wg_dns';
      name: string;
      cIdx: number;
      dPage: number;
      v6: 0 | 1;
      ep: 0 | 1;
      ex: 0 | 1;
      sec: 0 | 1;
      al: 0 | 1;
    }
  | {
      kind: 'wg_confirm';
      name: string;
      cIdx: number;
      dIdx: number;
      v6: 0 | 1;
      ep: 0 | 1;
      ex: 0 | 1;
      sec: 0 | 1;
      al: 0 | 1;
    }
  | {
      kind: 'wg_done';
      name: string;
      cIdx: number;
      dIdx: number;
      v6: 0 | 1;
      ep: 0 | 1;
      ex: 0 | 1;
      sec: 0 | 1;
      al: 0 | 1;
      result: WireGuardResult;
    }
  | { kind: 'dns_country'; page: number }
  | { kind: 'dns_provider'; cIdx: number; dPage: number; v6: 0 | 1; sec: 0 | 1 }
  | { kind: 'dns_confirm'; cIdx: number; dIdx: number; v6: 0 | 1; sec: 0 | 1 }
  | { kind: 'dns_done'; cIdx: number; dIdx: number; v6: 0 | 1; sec: 0 | 1; result: DnsResult }
  | { kind: 'dns_filename'; cIdx: number; dIdx: number; v6: 0 | 1; sec: 0 | 1; result: DnsResult }
  | {
      kind: 'dns_file_sent';
      cIdx: number;
      dIdx: number;
      v6: 0 | 1;
      sec: 0 | 1;
      result: DnsResult;
      fileName: string;
      fileText: string;
    }
  | { kind: 'unauthorized'; userId: string };

interface BotAdminSim {
  id: string;
  name: string;
}

interface TraceLog {
  id: number;
  method: 'sendMessage' | 'editMessageText' | 'deleteMessage' | 'sendDocument';
  callbackData: string;
  detail: string;
}

const PAGE_SIZE = 30;

type TgBtnStyle = 'default' | 'primary' | 'success' | 'danger';

function btnStyleClass(style: TgBtnStyle = 'default'): string {
  switch (style) {
    case 'primary':
      return 'bg-sky-600/85 hover:bg-sky-500 text-white border border-sky-400/30';
    case 'success':
      return 'bg-emerald-600/85 hover:bg-emerald-500 text-white border border-emerald-400/30';
    case 'danger':
      return 'bg-rose-600/80 hover:bg-rose-500 text-white border border-rose-400/30';
    default:
      return 'bg-slate-700/85 hover:bg-slate-600/90 text-white border border-slate-600/40';
  }
}

export const TelegramSimulator: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>({ kind: 'home' });
  const [textInput, setTextInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [generatedFile, setGeneratedFile] = useState<WireGuardResult | null>(null);
  const [quoteExpanded, setQuoteExpanded] = useState(true);
  const [lastCallback, setLastCallback] = useState('/start');
  const [admins, setAdmins] = useState<BotAdminSim[]>([
    { id: '8398949013', name: 'ادمین اصلی' },
  ]);
  const [activeUserId, setActiveUserId] = useState('8398949013');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [trace, setTrace] = useState<TraceLog[]>([
    {
      id: 1,
      method: 'sendMessage',
      callbackData: '/start',
      detail: 'ارسال پیام واحد منوی اصلی (msg_id: 104)',
    },
  ]);

  const isAuthorizedUser =
    admins.length > 0 && admins.some((a) => a.id === activeUserId);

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
    setGeneratedFile(null);
    setTextInput('');
    if (!isAuthorizedUser) {
      setScreen({ kind: 'unauthorized', userId: activeUserId });
      pushTrace('sendMessage', '/start', `مسدودسازی کاربر غیرمجاز (${activeUserId})`);
      return;
    }
    setScreen({ kind: 'home' });
    pushTrace('sendMessage', '/start', 'بازنشانی ربات به منوی اصلی');
  };

  const handleCallback = (cb: string) => {
    if (cb === 'noop') return;
    if (!isAuthorizedUser) {
      setScreen({ kind: 'unauthorized', userId: activeUserId });
      pushTrace('sendMessage', cb, `کاربر ${activeUserId} در لیست ادمین‌ها نیست`);
      return;
    }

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

    const parseWgFlags = (raw?: string) => {
      const s = raw || '11001';
      return {
        v6: (s[0] === '0' ? 0 : 1) as 0 | 1,
        ep: (s[1] === '0' ? 0 : 1) as 0 | 1,
        ex: (s[2] === '1' ? 1 : 0) as 0 | 1,
        sec: (s[3] === '1' ? 1 : 0) as 0 | 1,
        al: (s[4] === '0' ? 0 : 1) as 0 | 1,
      };
    };

    const parseDnsFlags = (raw?: string) => {
      const s = raw || '10';
      return {
        v6: (s[0] === '0' ? 0 : 1) as 0 | 1,
        sec: (s[1] === '1' ? 1 : 0) as 0 | 1,
      };
    };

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
        const flags = parseWgFlags(parts[5]);
        setScreen({ kind: 'wg_dns', name, cIdx, dPage, ...flags });
        pushTrace(
          'editMessageText',
          cb,
          `انتخاب DNS (IPv6=${flags.v6}, EP=${flags.ep}, AllowedIPs=${flags.al}, ExPicko=${flags.ex})`
        );
        return;
      }
      if (action === 'r') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const flags = parseWgFlags(parts[5]);
        setScreen({ kind: 'wg_confirm', name, cIdx, dIdx, ...flags });
        pushTrace('editMessageText', cb, 'صفحه تأیید نهایی پیش از ساخت کانفیگ');
        return;
      }
      if (action === 'g') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const flags = parseWgFlags(parts[5]);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];
        const result = generateWireGuardConfig(name, country, dns.value, flags.v6 === 1, {
          endpointEnabled: flags.ep === 1,
          allowedIpsEnabled: flags.al === 1,
          exPickoEnabled: flags.ex === 1,
          secretEnabled: flags.sec === 1,
        });
        setGeneratedFile(result);
        setScreen({ kind: 'wg_done', name, cIdx, dIdx, ...flags, result });
        pushTrace('sendDocument', cb, `ارسال فایل ${result.fileName} با کپشن کامل`);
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
      if (action === 'd') {
        const cIdx = Number(parts[2] || 0);
        const dPage = Number(parts[3] || 0);
        const flags = parseDnsFlags(parts[4]);
        setScreen({ kind: 'dns_provider', cIdx, dPage, ...flags });
        pushTrace(
          'editMessageText',
          cb,
          `انتخاب سرویس DNS بدون Pro (IPv6=${flags.v6}, Secret=${flags.sec})`
        );
        return;
      }
      if (action === 'r') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flags = parseDnsFlags(parts[4]);
        setScreen({ kind: 'dns_confirm', cIdx, dIdx, ...flags });
        pushTrace('editMessageText', cb, 'تأیید نهایی کشور، DNS پرایمری، IPv6 و Secret');
        return;
      }
      if (action === 'g') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flags = parseDnsFlags(parts[4]);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
        const result = generateDnsCodes(country, dns, flags.v6 === 1);
        setScreen({ kind: 'dns_done', cIdx, dIdx, ...flags, result });
        pushTrace('editMessageText', cb, `تولید کد DNS با کپشن کامل (IPv6=${flags.v6})`);
        return;
      }
      if (action === 's' || action === 'b') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flags = parseDnsFlags(parts[4]);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
        const existingResult =
          (screen.kind === 'dns_done' ||
            screen.kind === 'dns_filename' ||
            screen.kind === 'dns_file_sent') &&
          screen.cIdx === cIdx &&
          screen.dIdx === dIdx
            ? screen.result
            : generateDnsCodes(country, dns, flags.v6 === 1);
        setScreen({ kind: 'dns_done', cIdx, dIdx, ...flags, result: existingResult });
        pushTrace('editMessageText', cb, action === 's' ? 'تغییر وضعیت #Secret' : 'بازگشت به کد DNS');
        return;
      }
      if (action === 'f' || action === 'fs') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flags = parseDnsFlags(parts[4]);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
        const existingResult =
          (screen.kind === 'dns_done' ||
            screen.kind === 'dns_filename' ||
            screen.kind === 'dns_file_sent') &&
          screen.cIdx === cIdx &&
          screen.dIdx === dIdx
            ? screen.result
            : generateDnsCodes(country, dns, flags.v6 === 1);
        setScreen({ kind: 'dns_filename', cIdx, dIdx, ...flags, result: existingResult });
        pushTrace('editMessageText', cb, 'درخواست نام دلخواه برای خروجی .txt');
        return;
      }
      if (action === 'fn') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flags = parseDnsFlags(parts[4]);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
        const existingResult =
          (screen.kind === 'dns_done' ||
            screen.kind === 'dns_filename' ||
            screen.kind === 'dns_file_sent') &&
          screen.cIdx === cIdx &&
          screen.dIdx === dIdx
            ? screen.result
            : generateDnsCodes(country, dns, flags.v6 === 1);
        const fileName = `${country.code}-DNS-${Math.floor(100 + Math.random() * 9899)}.txt`;
        const fileText = generateDnsExportText(existingResult, flags.sec === 1);
        setScreen({
          kind: 'dns_file_sent',
          cIdx,
          dIdx,
          ...flags,
          result: existingResult,
          fileName,
          fileText,
        });
        pushTrace('sendDocument', cb, `ارسال فایل ${fileName} با کپشن ExPickoVPN`);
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

    if (!isAuthorizedUser) {
      setScreen({ kind: 'unauthorized', userId: activeUserId });
      pushTrace('sendMessage', 'unauthorized', `رد درخواست از کاربر ${activeUserId}`);
      return;
    }

    if (screen.kind === 'wg_name') {
      const check = validateConfigName(raw);
      if (!check.valid) {
        setScreen({ kind: 'wg_name', error: check.reason });
        pushTrace(
          'deleteMessage',
          'text_input',
          'حذف پیام نامعتبر کاربر و نمایش خطا در همان پیام'
        );
        return;
      }
      setScreen({ kind: 'wg_country', name: check.sanitized, page: 0 });
      pushTrace(
        'editMessageText',
        `w:c:${check.sanitized}:0`,
        'حذف پیام متنی کاربر و انتقال به مرحله انتخاب کشور'
      );
      return;
    }

    if (screen.kind === 'dns_filename') {
      const fileName = normalizeDnsExportFileName(raw, `${screen.result.country.code}-DNS`);
      const fileText = generateDnsExportText(screen.result, screen.sec === 1);
      setScreen({
        kind: 'dns_file_sent',
        cIdx: screen.cIdx,
        dIdx: screen.dIdx,
        v6: screen.v6,
        sec: screen.sec,
        result: screen.result,
        fileName,
        fileText,
      });
      pushTrace('sendDocument', 'dns_txt_export', `ارسال فایل ${fileName} با کپشن ExPickoVPN`);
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

  const downloadTextFile = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addSimAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const id = newAdminId.trim();
    const name = newAdminName.trim() || 'ادمین جدید';
    if (!/^\d{4,20}$/.test(id)) return;
    setAdmins((prev) => {
      const exists = prev.find((a) => a.id === id);
      if (exists) return prev.map((a) => (a.id === id ? { id, name } : a));
      return [...prev, { id, name }];
    });
    setActiveUserId(id);
    setNewAdminId('');
    setNewAdminName('');
    setScreen({ kind: 'home' });
  };

  const removeSimAdmin = (id: string) => {
    setAdmins((prev) => prev.filter((a) => a.id !== id));
  };

  const cbByteLength = new TextEncoder().encode(lastCallback).length;

  const renderInlineButtons = () => {
    if (screen.kind === 'unauthorized') {
      return null;
    }

    if (screen.kind === 'home') {
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCallback('m:wg')}
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass('primary')}`}
          >
            🛡️ ساخت کانفیگ وایرگارد (WireGuard)
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:dns')}
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass('success')}`}
          >
            🌐 تولید دی‌ان‌اس اختصاصی (DNS)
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
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass('primary')}`}
          >
            🎲 انتخاب نام تصادفی خودکار
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass('danger')}`}
          >
            🔙 بازگشت به منوی اصلی
          </button>
        </div>
      );
    }

    if (screen.kind === 'wg_country') {
      const totalPages = Math.ceil(COUNTRIES.length / PAGE_SIZE);
      const start = screen.page * PAGE_SIZE;
      const slice = COUNTRIES.slice(start, start + PAGE_SIZE);
      const prev = screen.page > 0 ? screen.page - 1 : totalPages - 1;
      const next = screen.page < totalPages - 1 ? screen.page + 1 : 0;

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-3 gap-1">
            {slice.map((c, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() => handleCallback(`w:d:${screen.name}:${start + idx}:0:11001`)}
                className={`truncate rounded-lg px-1.5 py-2 text-[10px] font-medium transition-colors ${btnStyleClass(c.isPro ? 'primary' : 'default')}`}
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
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.page + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() => handleCallback(`w:c:${screen.name}:${next}`)}
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ▶️ بعدی
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback('m:wg')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 تغییر نام
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    const fmtWg = (v6: 0 | 1, ep: 0 | 1, ex: 0 | 1, sec: 0 | 1, al: 0 | 1) =>
      `${v6}${ep}${ex}${sec}${al}`;
    const fmtDns = (v6: 0 | 1, sec: 0 | 1) => `${v6}${sec}`;

    if (screen.kind === 'wg_dns') {
      const totalPages = Math.ceil(WG_DNS_OPTIONS.length / PAGE_SIZE);
      const start = screen.dPage * PAGE_SIZE;
      const slice = WG_DNS_OPTIONS.slice(start, start + PAGE_SIZE);
      const prev = screen.dPage > 0 ? screen.dPage - 1 : totalPages - 1;
      const next = screen.dPage < totalPages - 1 ? screen.dPage + 1 : 0;
      const fCur = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec, screen.al);
      const fV6 = fmtWg(screen.v6 ? 0 : 1, screen.ep, screen.ex, screen.sec, screen.al);
      const fEp = fmtWg(screen.v6, screen.ep ? 0 : 1, screen.ex, screen.sec, screen.al);
      const fAl = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec, screen.al ? 0 : 1);
      const fEx = fmtWg(screen.v6, screen.ep, screen.ex ? 0 : 1, screen.sec, screen.al);
      const fSec = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec ? 0 : 1, screen.al);

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${screen.dPage}:${fV6}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.v6 === 1 ? 'success' : 'danger'
              )}`}
            >
              {screen.v6 === 1 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش'}
            </button>
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${screen.dPage}:${fEp}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.ep === 1 ? 'success' : 'danger'
              )}`}
            >
              {screen.ep === 1 ? '🟢 Endpoint: فعال' : '🔴 Endpoint: غیرفعال'}
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCallback(`w:d:${screen.name}:${screen.cIdx}:${screen.dPage}:${fAl}`)
            }
            className={`w-full rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
              screen.al === 1 ? 'success' : 'danger'
            )}`}
          >
            {screen.al === 1 ? '🟢 AllowedIPs: فعال' : '🔴 AllowedIPs: غیرفعال'}
          </button>
          <div className={`grid gap-1.5 ${screen.ex === 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${screen.dPage}:${fEx}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.ex === 1 ? 'primary' : 'default'
              )}`}
            >
              {screen.ex === 1 ? '🟢 هدر ExPicko (#Countery/#secret): فعال' : '⚪ هدر ExPicko: خاموش'}
            </button>
            {screen.ex === 1 && (
              <button
                type="button"
                onClick={() =>
                  handleCallback(`w:d:${screen.name}:${screen.cIdx}:${screen.dPage}:${fSec}`)
                }
                className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                  screen.sec === 1 ? 'success' : 'danger'
                )}`}
              >
                {screen.sec === 1 ? '🔑 #secret: ON' : '🔑 #secret: OFF'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {slice.map((d, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() =>
                  handleCallback(`w:r:${screen.name}:${screen.cIdx}:${start + idx}:${fCur}`)
                }
                className={`truncate rounded-lg px-1.5 py-2 text-[10px] font-medium transition-colors ${btnStyleClass(
                  d.isPro ? 'primary' : 'default'
                )}`}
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
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${prev}:${fCur}`)
              }
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.dPage + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:d:${screen.name}:${screen.cIdx}:${next}:${fCur}`)
              }
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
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
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 تغییر کشور
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'wg_confirm') {
      const fCur = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec, screen.al);
      const fV6 = fmtWg(screen.v6 ? 0 : 1, screen.ep, screen.ex, screen.sec, screen.al);
      const fEp = fmtWg(screen.v6, screen.ep ? 0 : 1, screen.ex, screen.sec, screen.al);
      const fAl = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec, screen.al ? 0 : 1);
      const fEx = fmtWg(screen.v6, screen.ep, screen.ex ? 0 : 1, screen.sec, screen.al);
      const fSec = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec ? 0 : 1, screen.al);

      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() =>
              handleCallback(`w:g:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fCur}`)
            }
            className={`w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${btnStyleClass('success')}`}
          >
            ⚡ ساخت و ارسال کانفیگ
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fV6}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.v6 === 1 ? 'success' : 'danger'
              )}`}
            >
              {screen.v6 === 1 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش'}
            </button>
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fEp}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.ep === 1 ? 'success' : 'danger'
              )}`}
            >
              {screen.ep === 1 ? '🟢 Endpoint: فعال' : '🔴 Endpoint: غیرفعال'}
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fAl}`)
            }
            className={`w-full rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
              screen.al === 1 ? 'success' : 'danger'
            )}`}
          >
            {screen.al === 1 ? '🟢 AllowedIPs: فعال' : '🔴 AllowedIPs: غیرفعال'}
          </button>
          <div className={`grid gap-1.5 ${screen.ex === 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fEx}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.ex === 1 ? 'primary' : 'default'
              )}`}
            >
              {screen.ex === 1 ? '🟢 هدر ExPicko (#Countery/#secret): فعال' : '⚪ هدر ExPicko: خاموش'}
            </button>
            {screen.ex === 1 && (
              <button
                type="button"
                onClick={() =>
                  handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fSec}`)
                }
                className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                  screen.sec === 1 ? 'success' : 'danger'
                )}`}
              >
                {screen.sec === 1 ? '🔑 #secret: ON' : '🔑 #secret: OFF'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(
                  `w:d:${screen.name}:${screen.cIdx}:${Math.floor(
                    screen.dIdx / PAGE_SIZE
                  )}:${fCur}`
                )
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 تغییر DNS
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'wg_done') {
      const fCur = fmtWg(screen.v6, screen.ep, screen.ex, screen.sec, screen.al);
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() =>
              handleCallback(`w:g:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fCur}`)
            }
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass('primary')}`}
          >
            🔄 ساخت مجدد کانفیگ
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(`w:r:${screen.name}:${screen.cIdx}:${screen.dIdx}:${fCur}`)
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 بازگشت
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'dns_country') {
      const totalPages = Math.ceil(COUNTRIES.length / PAGE_SIZE);
      const start = screen.page * PAGE_SIZE;
      const slice = COUNTRIES.slice(start, start + PAGE_SIZE);
      const prev = screen.page > 0 ? screen.page - 1 : totalPages - 1;
      const next = screen.page < totalPages - 1 ? screen.page + 1 : 0;

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-3 gap-1">
            {slice.map((c, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() => handleCallback(`d:d:${start + idx}:0:10`)}
                className={`truncate rounded-lg px-1.5 py-2 text-[10px] font-medium transition-colors ${btnStyleClass(
                  c.isPro ? 'primary' : 'default'
                )}`}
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
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.page + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() => handleCallback(`d:p:${next}`)}
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ▶️ بعدی
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass('danger')}`}
          >
            🔙 بازگشت به منوی اصلی
          </button>
        </div>
      );
    }

    if (screen.kind === 'dns_provider') {
      const totalPages = Math.ceil(FREE_DNS_OPTIONS.length / PAGE_SIZE);
      const start = screen.dPage * PAGE_SIZE;
      const slice = FREE_DNS_OPTIONS.slice(start, start + PAGE_SIZE);
      const prev = screen.dPage > 0 ? screen.dPage - 1 : totalPages - 1;
      const next = screen.dPage < totalPages - 1 ? screen.dPage + 1 : 0;
      const fCur = fmtDns(screen.v6, screen.sec);
      const fV6 = fmtDns(screen.v6 ? 0 : 1, screen.sec);
      const fSec = fmtDns(screen.v6, screen.sec ? 0 : 1);

      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:d:${screen.cIdx}:${screen.dPage}:${fV6}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.v6 === 1 ? 'success' : 'danger'
              )}`}
            >
              {screen.v6 === 1 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش'}
            </button>
            <button
              type="button"
              onClick={() => handleCallback(`d:d:${screen.cIdx}:${screen.dPage}:${fSec}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.sec === 1 ? 'primary' : 'default'
              )}`}
            >
              {screen.sec === 1 ? '🔑 #Secret: ON' : '🔑 #Secret: OFF'}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {slice.map((d, idx) => (
              <button
                key={start + idx}
                type="button"
                onClick={() => handleCallback(`d:r:${screen.cIdx}:${start + idx}:${fCur}`)}
                className={`truncate rounded-lg px-1.5 py-2 text-[10px] font-medium transition-colors ${btnStyleClass('default')}`}
                title={d.label}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:d:${screen.cIdx}:${prev}:${fCur}`)}
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ◀️ قبلی
            </button>
            <div className="flex items-center justify-center rounded-lg bg-slate-800/80 px-2 py-1.5 text-[11px] text-slate-300 tabular-nums">
              صفحه {screen.dPage + 1} از {totalPages}
            </div>
            <button
              type="button"
              onClick={() => handleCallback(`d:d:${screen.cIdx}:${next}:${fCur}`)}
              className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${btnStyleClass('primary')}`}
            >
              ▶️ بعدی
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:p:${Math.floor(screen.cIdx / PAGE_SIZE)}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 تغییر کشور
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'dns_confirm') {
      const fCur = fmtDns(screen.v6, screen.sec);
      const fV6 = fmtDns(screen.v6 ? 0 : 1, screen.sec);
      const fSec = fmtDns(screen.v6, screen.sec ? 0 : 1);
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCallback(`d:g:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
            className={`w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${btnStyleClass('success')}`}
          >
            ⚡ ساخت DNS
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:r:${screen.cIdx}:${screen.dIdx}:${fV6}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.v6 === 1 ? 'success' : 'danger'
              )}`}
            >
              {screen.v6 === 1 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش'}
            </button>
            <button
              type="button"
              onClick={() => handleCallback(`d:r:${screen.cIdx}:${screen.dIdx}:${fSec}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
                screen.sec === 1 ? 'primary' : 'default'
              )}`}
            >
              {screen.sec === 1 ? '🔑 #Secret: ON' : '🔑 #Secret: OFF'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleCallback(
                  `d:d:${screen.cIdx}:${Math.floor(screen.dIdx / PAGE_SIZE)}:${fCur}`
                )
              }
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 تغییر DNS
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'dns_filename') {
      const fCur = fmtDns(screen.v6, screen.sec);
      const fSec = fmtDns(screen.v6, screen.sec ? 0 : 1);
      return (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCallback(`d:fs:${screen.cIdx}:${screen.dIdx}:${fSec}`)}
            className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${btnStyleClass(
              screen.sec === 1 ? 'primary' : 'default'
            )}`}
          >
            {screen.sec === 1 ? '🔑 تغییر #Secret (فعلی: ON)' : '🔑 تغییر #Secret (فعلی: OFF)'}
          </button>
          <button
            type="button"
            onClick={() => handleCallback(`d:fn:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
            className={`w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${btnStyleClass('success')}`}
          >
            🎲 نام تصادفی و ارسال فایل (.txt)
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:b:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 بازگشت به کد DNS
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    if (screen.kind === 'dns_file_sent') {
      const fCur = fmtDns(screen.v6, screen.sec);
      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:f:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('success')}`}
            >
              📄 خروجی با نام دیگر (.txt)
            </button>
            <button
              type="button"
              onClick={() => handleCallback(`d:g:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('primary')}`}
            >
              🔄 ساخت کد جدید
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleCallback(`d:b:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🔙 بازگشت به کد DNS
            </button>
            <button
              type="button"
              onClick={() => handleCallback('m:home')}
              className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
            >
              🏠 منوی اصلی
            </button>
          </div>
        </div>
      );
    }

    const fCur = fmtDns(screen.v6, screen.sec);
    const fV6 = fmtDns(screen.v6 ? 0 : 1, screen.sec);
    const fSec = fmtDns(screen.v6, screen.sec ? 0 : 1);
    return (
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleCallback(`d:g:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
            className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('primary')}`}
          >
            🔄 ساخت کد جدید
          </button>
          <button
            type="button"
            onClick={() => handleCallback(`d:g:${screen.cIdx}:${screen.dIdx}:${fV6}`)}
            className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
              screen.v6 === 1 ? 'danger' : 'success'
            )}`}
          >
            {screen.v6 === 1 ? '🔴 خاموش کردن IPv6' : '🟢 روشن کردن IPv6'}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleCallback(`d:f:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
            className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('success')}`}
          >
            📄 خروجی فایل (.txt)
          </button>
          <button
            type="button"
            onClick={() => handleCallback(`d:s:${screen.cIdx}:${screen.dIdx}:${fSec}`)}
            className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass(
              screen.sec === 1 ? 'primary' : 'default'
            )}`}
          >
            {screen.sec === 1 ? '🔑 #Secret: ON' : '🔑 #Secret: OFF'}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleCallback(`d:r:${screen.cIdx}:${screen.dIdx}:${fCur}`)}
            className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
          >
            🔙 بازگشت
          </button>
          <button
            type="button"
            onClick={() => handleCallback('m:home')}
            className={`rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${btnStyleClass('danger')}`}
          >
            🏠 منوی اصلی
          </button>
        </div>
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
              <div className="text-sm font-semibold text-white">PICKO PING SERVICE</div>
              <div className="text-xs text-slate-400">bot · دکمه‌های رنگی · تک‌پیام</div>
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
        <div className="p-4 sm:p-5 min-h-[500px] flex flex-col justify-end gap-3 bg-slate-950/70">
          {/* Generated WireGuard Document Message with Exact Caption */}
          {generatedFile && screen.kind === 'wg_done' && (
            <div
              dir="ltr"
              className="self-start w-full max-w-[95%] sm:max-w-[88%] rounded-xl bg-indigo-600/90 border border-indigo-400/30 p-4 text-white space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-white text-indigo-700 flex items-center justify-center shrink-0">
                    <FileCode2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{generatedFile.fileName}</div>
                    <div className="text-[11px] text-indigo-100/80 font-mono">
                      {new Blob([generatedFile.configText]).size} B CONF
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyCode('conf', generatedFile.configText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-[11px] text-white transition-colors"
                  >
                    {copiedKey === 'conf' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy .conf</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile(generatedFile.fileName, generatedFile.configText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white text-indigo-900 hover:bg-indigo-50 text-[11px] font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* Exact Screenshot 1 Caption Preview */}
              <div className="text-xs leading-6 space-y-2.5 text-left">
                <div className="text-sm">𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐</div>
                <div>
                  Server Country『{COUNTRIES[screen.cIdx]?.flag}{' '}
                  {toBoldItalic(COUNTRIES[screen.cIdx]?.enName || '')}』
                </div>
                <div>{toBoldItalic('WireGuard config')}</div>
                <div>𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ</div>
                <div className="space-y-1">
                  <div>
                    ➢{' '}
                    <a
                      href="https://play.google.com/store/apps/details?id=com.wireguard.android"
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      {toBoldItalic('Download WireGuard.APK')}
                    </a>
                  </div>
                  <div>
                    ➢{' '}
                    {generatedFile.exPickoEnabled ? (
                      <a
                        href={EXPICKO_APK_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        {toBoldItalic('Download ExPickoVPN.APK')}
                      </a>
                    ) : (
                      <a
                        href="https://play.google.com/store/apps/details?id=com.zaneschepke.wireguardautotunnel"
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        {toBoldItalic('Download WG Tunnel.APK')}
                      </a>
                    )}
                  </div>
                </div>

                {/* Expandable Quote Block */}
                <button
                  type="button"
                  onClick={() => setQuoteExpanded((v) => !v)}
                  className="w-full text-left rounded-lg bg-white/15 border-l-2 border-white/70 px-3 py-2 space-y-0.5 text-[11px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="underline">#WireGuard</span>
                    {quoteExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5 opacity-80" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                    )}
                  </div>
                  {quoteExpanded && (
                    <div className="space-y-0.5 underline">
                      <div>#WG</div>
                      <div>#WgTunnel</div>
                      <div>#Free</div>
                    </div>
                  )}
                </button>

                <div className="text-[11px]">
                  <a
                    href="https://t.me/PickoGaming"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    ᴄʜᴀɴᴇʟ
                  </a>{' '}
                  ∣{' '}
                  <a
                    href="https://t.me/picko_gp"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    ɢʀᴏᴜᴘ
                  </a>{' '}
                  ∣{' '}
                  <a
                    href="https://t.me/addlist/hUtH6Ed5TFpjOGE0"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    ғᴏʟᴅᴇʀ
                  </a>
                </div>
              </div>

              <pre className="p-2.5 rounded-lg bg-slate-950/75 border border-white/15 text-[11px] leading-relaxed font-mono text-slate-200 overflow-x-auto max-h-44">
                {generatedFile.configText}
              </pre>
            </div>
          )}

          {/* Generated DNS .txt Document Message with ExPickoVPN Caption */}
          {screen.kind === 'dns_file_sent' && (
            <div
              dir="ltr"
              className="self-start w-full max-w-[95%] sm:max-w-[88%] rounded-xl bg-sky-700/90 border border-sky-400/30 p-4 text-white space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-white text-sky-700 flex items-center justify-center shrink-0">
                    <FileCode2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{screen.fileName}</div>
                    <div className="text-[11px] text-sky-100/80 font-mono">
                      {new Blob([screen.fileText]).size} B TXT
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyCode('dnstxt', screen.fileText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-[11px] text-white transition-colors"
                  >
                    {copiedKey === 'dnstxt' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy .txt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile(screen.fileName, screen.fileText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white text-sky-900 hover:bg-sky-50 text-[11px] font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              <div className="text-xs leading-6 space-y-2.5 text-left">
                <div className="text-sm">𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐</div>
                <div>
                  Server Country『{screen.result.country.flag}{' '}
                  {toBoldItalic(screen.result.country.enName)}』
                </div>
                <div>𝘿𝙣𝙨 𝘾𝙤𝙙𝙚</div>
                <div>𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ</div>
                <div>
                  ➢{' '}
                  <a
                    href={EXPICKO_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {toBoldItalic('Download ExPickoVPN.APK')}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteExpanded((v) => !v)}
                  className="w-full text-left rounded-lg bg-white/15 border-l-2 border-white/70 px-3 py-2 space-y-0.5 text-[11px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="underline">#DNS</span>
                    {quoteExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5 opacity-80" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                    )}
                  </div>
                  {quoteExpanded && (
                    <div className="space-y-0.5 underline">
                      <div>{screen.result.ipv6Enabled ? '#IPV4_IPV6' : '#IPV4'}</div>
                      <div>{screen.result.ipv6Enabled ? '#Free' : '#free'}</div>
                    </div>
                  )}
                </button>
                <div className="text-[11px]">
                  <a
                    href="https://t.me/PickoGaming"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    ᴄʜᴀɴᴇʟ
                  </a>{' '}
                  ∣{' '}
                  <a
                    href="https://t.me/picko_gp"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    ɢʀᴏᴜᴘ
                  </a>{' '}
                  ∣{' '}
                  <a
                    href="https://t.me/addlist/hUtH6Ed5TFpjOGE0"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    ғᴏʟᴅᴇʀ
                  </a>
                </div>
              </div>

              <pre className="p-2.5 rounded-lg bg-slate-950/75 border border-white/15 text-[11px] leading-relaxed font-mono text-slate-200 overflow-x-auto max-h-36">
                {screen.fileText}
              </pre>
            </div>
          )}

          {/* Single Editable Bot Control Message */}
          <div className="self-start w-full max-w-[95%] sm:max-w-[88%] space-y-1.5">
            <div
              className={`rounded-xl p-4 text-sm text-slate-100 leading-relaxed border ${
                screen.kind === 'dns_done'
                  ? 'bg-sky-700/85 border-sky-400/30'
                  : 'bg-slate-800 border-slate-700/80'
              }`}
            >
              {screen.kind === 'unauthorized' && (
                <div className="space-y-2">
                  <div className="font-bold text-rose-400">⛔ دسترسی غیرمجاز</div>
                  <p className="text-xs text-slate-300 leading-6">
                    آیدی عددی شما در لیست ادمین‌های ربات ثبت نشده است.
                  </p>
                  <div className="text-xs text-slate-300">
                    آیدی شما:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.userId}
                    </code>
                  </div>
                </div>
              )}

              {screen.kind === 'home' && (
                <div className="space-y-2">
                  <div className="font-bold text-white">⚡ PICKO PING SERVICE</div>
                  <p className="text-xs text-slate-300 leading-6">
                    🤖 به ربات ساخت کانفیگ <b>WireGuard</b> و <b>DNS</b> خوش آمدید.
                    <br />
                    برای شروع یکی از بخش‌های زیر را انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'wg_name' && (
                <div className="space-y-2">
                  {screen.error && (
                    <div className="p-2.5 rounded-lg bg-rose-950/85 border border-rose-700/80 text-xs text-rose-200">
                      ❌ {screen.error}
                    </div>
                  )}
                  <div className="font-semibold text-white">
                    🛡️ ساخت کانفیگ وایرگارد — مرحله ۱ از ۳
                  </div>
                  <p className="text-xs text-slate-300 leading-6">
                    📝 لطفاً یک نام دلخواه برای فایل کانفیگ ارسال کنید:
                    <br />• کمتر از ۱۶ کاراکتر (۱ تا ۱۵ حرف)
                    <br />• فقط حروف انگلیسی (a-z, A-Z)، اعداد (0-9) و کاراکترهای <code className="font-mono">-</code> و <code className="font-mono">_</code> و <code className="font-mono">.</code>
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
                      {screen.name}.conf
                    </code>
                  </div>
                  <p className="text-xs text-slate-300">
                    🌍 کشور سرور مورد نظر خود را انتخاب کنید (کشورهای آبی‌رنگ سرور ویژه هستند):
                  </p>
                </div>
              )}

              {screen.kind === 'wg_dns' && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🛡️ ساخت کانفیگ وایرگارد — مرحله ۳ از ۳
                  </div>
                  <div className="text-slate-300">
                    📝 نام فایل:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.name}.conf
                    </code>
                  </div>
                  <div className="text-slate-300">
                    🌍 کشور:{' '}
                    <span className="font-semibold text-white">
                      {COUNTRIES[screen.cIdx]?.flag} {COUNTRIES[screen.cIdx]?.faName} ·{' '}
                      {COUNTRIES[screen.cIdx]?.enName}
                    </span>{' '}
                    (<code className="font-mono">{COUNTRIES[screen.cIdx]?.code}</code>)
                  </div>
                  <div className="text-slate-300">
                    📡 IPv6:{' '}
                    <span className="font-semibold text-white">
                      {screen.v6 === 1
                        ? '🟢 روشن (نسل ۴ + نسل ۶)'
                        : '🔴 خاموش (بدون DNS نسل ۶)'}
                    </span>
                  </div>
                  <div className="text-slate-300">
                    🔗 Endpoint:{' '}
                    <span className="font-semibold text-white">
                      {screen.ep === 1 ? '🟢 فعال' : '🔴 غیرفعال (حذف خط Endpoint)'}
                    </span>
                  </div>
                  <div className="text-slate-300">
                    🌐 AllowedIPs:{' '}
                    <span className="font-semibold text-white">
                      {screen.al === 1 ? '🟢 فعال' : '🔴 غیرفعال (حذف خط AllowedIPs)'}
                    </span>
                  </div>
                  <div className="text-slate-300">
                    🛡️ هدر ExPickoVPN:{' '}
                    <span className="font-semibold text-white">
                      {screen.ex === 1
                        ? `🟢 فعال (#Countery: ${COUNTRIES[screen.cIdx]?.code} · #secret: ${screen.sec === 1 ? 'ON' : 'OFF'} + حذف خط دوم DNS + لینک ExPickoVPN)`
                        : '🔴 خاموش (ساختار استاندارد)'}
                    </span>
                  </div>
                  <p className="text-slate-300 pt-1">
                    🧭 دی‌ان‌اس مورد نظر خود را انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'wg_confirm' && (
                <div className="space-y-2 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🛡️ تأیید نهایی کانفیگ وایرگارد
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
                      {COUNTRIES[screen.cIdx]?.flag} {COUNTRIES[screen.cIdx]?.faName} ·{' '}
                      {COUNTRIES[screen.cIdx]?.enName}
                    </span>{' '}
                    (<code className="font-mono">{COUNTRIES[screen.cIdx]?.code}</code>)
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
                  <div>
                    📡 IPv6:{' '}
                    <span className="font-semibold text-white">
                      {screen.v6 === 1 ? '🟢 فعال' : '🔴 غیرفعال (بدون DNS نسل ۶)'}
                    </span>
                  </div>
                  <div>
                    🔗 Endpoint:{' '}
                    <span className="font-semibold text-white">
                      {screen.ep === 1 ? '🟢 فعال' : '🔴 غیرفعال (بدون خط Endpoint)'}
                    </span>
                  </div>
                  <div>
                    🌐 AllowedIPs:{' '}
                    <span className="font-semibold text-white">
                      {screen.al === 1 ? '🟢 فعال' : '🔴 غیرفعال (بدون خط AllowedIPs)'}
                    </span>
                  </div>
                  <div>
                    🛡️ هدر ExPickoVPN:{' '}
                    <span className="font-semibold text-white">
                      {screen.ex === 1
                        ? `🟢 فعال (#Countery: ${COUNTRIES[screen.cIdx]?.code} · #secret: ${screen.sec === 1 ? 'ON' : 'OFF'})`
                        : '🔴 خاموش'}
                    </span>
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
                    📡 IPv6:{' '}
                    <span className="font-semibold text-white">
                      {screen.v6 === 1 ? '🟢 روشن' : '🔴 خاموش (بدون DNS نسل ۶)'}
                    </span>{' '}
                    · 🌐 AllowedIPs:{' '}
                    <span className="font-semibold text-white">
                      {screen.al === 1 ? '🟢 فعال' : '🔴 غیرفعال'}
                    </span>
                  </div>
                  <div>
                    🛡️ هدر ExPickoVPN:{' '}
                    <span className="font-semibold text-white">
                      {screen.ex === 1
                        ? `🟢 فعال (#Countery: ${screen.result.countryCode} · #secret: ${screen.sec === 1 ? 'ON' : 'OFF'})`
                        : '🔴 خاموش'}
                    </span>
                  </div>
                  <div className="text-slate-300 tabular-nums">
                    🔗 Endpoint:{' '}
                    {screen.ep === 1 ? (
                      <code className="font-mono">{screen.result.endpoint}</code>
                    ) : (
                      <span className="text-rose-300 font-medium">غیرفعال</span>
                    )}{' '}
                    · MTU: <code className="font-mono">{screen.result.mtu}</code> · Port:{' '}
                    <code className="font-mono">{screen.result.port}</code>
                  </div>
                </div>
              )}

              {screen.kind === 'dns_country' && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-white">
                    🌐 تولید کد DNS — مرحله ۱ از ۲
                  </div>
                  <p className="text-xs text-slate-300">
                    🌍 لطفاً کشور مورد نظر خود را انتخاب کنید:
                  </p>
                </div>
              )}

              {screen.kind === 'dns_provider' && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🌐 تولید کد DNS — مرحله ۲ از ۲
                  </div>
                  <div className="text-slate-300">
                    🌍 کشور:{' '}
                    <span className="font-semibold text-white">
                      {COUNTRIES[screen.cIdx]?.flag} {COUNTRIES[screen.cIdx]?.faName} ·{' '}
                      {COUNTRIES[screen.cIdx]?.enName}
                    </span>{' '}
                    (<code className="font-mono">{COUNTRIES[screen.cIdx]?.code}</code>)
                  </div>
                  <div className="text-slate-300">
                    📡 وضعیت IPv6:{' '}
                    <span className="font-semibold text-white">
                      {screen.v6 === 1 ? '🟢 روشن (IPv4 + IPv6)' : '🔴 خاموش (فقط IPv4)'}
                    </span>{' '}
                    · 🔑 #Secret:{' '}
                    <span className="font-semibold text-white">
                      {screen.sec === 1 ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <p className="text-slate-300 pt-1">
                    🧭 سرویس DNS پرایمری را انتخاب کنید (فقط گزینه‌های بدون Pro):
                  </p>
                </div>
              )}

              {screen.kind === 'dns_confirm' && (
                <div className="space-y-2 text-xs">
                  <div className="text-sm font-semibold text-white">
                    🌐 تأیید و ساخت کد DNS
                  </div>
                  <div>
                    🌍 کشور:{' '}
                    <span className="font-semibold text-white">
                      {COUNTRIES[screen.cIdx]?.flag} {COUNTRIES[screen.cIdx]?.faName} ·{' '}
                      {COUNTRIES[screen.cIdx]?.enName}
                    </span>{' '}
                    (<code className="font-mono">{COUNTRIES[screen.cIdx]?.code}</code>)
                  </div>
                  <div>
                    🧭 DNS پرایمری:{' '}
                    <span className="font-semibold text-white">
                      {FREE_DNS_OPTIONS[screen.dIdx]?.label}
                    </span>{' '}
                    (<code className="font-mono">{FREE_DNS_OPTIONS[screen.dIdx]?.value}</code>)
                  </div>
                  <div>
                    📡 وضعیت IPv6:{' '}
                    <span className="font-semibold text-white">
                      {screen.v6 === 1 ? '🟢 روشن (IPv4 + IPv6)' : '🔴 خاموش (فقط IPv4)'}
                    </span>{' '}
                    · 🔑 #Secret:{' '}
                    <span className="font-semibold text-white">
                      {screen.sec === 1 ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </div>
              )}

              {screen.kind === 'dns_filename' && (
                <div className="space-y-2 text-xs">
                  <div className="text-sm font-semibold text-white">
                    📄 خروجی فایل متنی DNS برای ExPickoVPN
                  </div>
                  <div className="text-slate-300">
                    🌍 کشور: <b>{screen.result.country.flag} {screen.result.country.enName}</b> (
                    <code className="font-mono">#Countery:{screen.result.country.code}</code>) · 🔑{' '}
                    #Secret: <b>{screen.sec === 1 ? 'ON' : 'OFF'}</b>
                  </div>
                  <pre
                    dir="ltr"
                    className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-sky-200 font-mono text-left overflow-x-auto"
                  >
                    {generateDnsExportText(screen.result, screen.sec === 1).trim()}
                  </pre>
                  <p className="text-slate-300 leading-6">
                    ✍️ نام دلخواه فایل خروجی را پایین بنویسید (بدون محدودیت کاراکتر؛ پسوند{' '}
                    <code className="font-mono">.txt</code> خودکار اضافه می‌شود):
                  </p>
                </div>
              )}

              {screen.kind === 'dns_file_sent' && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-sm font-semibold text-emerald-400">
                    ✅ فایل متنی DNS ساخته و ارسال شد!
                  </div>
                  <div>
                    📄 نام فایل:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-sky-300 font-mono">
                      {screen.fileName}
                    </code>
                  </div>
                  <div className="text-slate-300">
                    🔑 #Secret: <b>{screen.sec === 1 ? 'ON' : 'OFF'}</b> · 📡 IPv6:{' '}
                    <b>{screen.v6 === 1 ? '🟢 روشن' : '🔴 خاموش'}</b>
                  </div>
                </div>
              )}

              {screen.kind === 'dns_done' && (
                <div dir="ltr" className="space-y-2.5 text-xs text-left text-white">
                  <div className="text-sm">𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐</div>
                  <div>
                    Server Country『{screen.result.country.flag}{' '}
                    {toBoldItalic(screen.result.country.enName)}』
                  </div>
                  <div>𝘿𝙣𝙨 𝘾𝙤𝙙𝙚</div>
                  <div>𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ</div>

                  {/* Exact Inline Replacement matching template: 𝐼℘ꪜ-⁴   <code>IP</code> */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs whitespace-pre">𝐼℘ꪜ-⁴   </span>
                      <button
                        type="button"
                        onClick={() => copyCode('p4', screen.result.primaryDnsIp)}
                        title="Tap to copy Primary IPv4"
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950/65 hover:bg-slate-950/90 border border-white/20 font-mono text-sky-200 transition-colors"
                      >
                        <span>{screen.result.primaryDnsIp}</span>
                        {copiedKey === 'p4' && (
                          <span className="text-[10px] text-emerald-300">✓</span>
                        )}
                      </button>
                    </div>

                    <div className="text-xs tracking-wide opacity-90">〰〰</div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs whitespace-pre">𝐼℘ꪜ-⁴   </span>
                      <button
                        type="button"
                        onClick={() => copyCode('g4', screen.result.generatedIpv4)}
                        title="Tap to copy Secondary IPv4"
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950/65 hover:bg-slate-950/90 border border-white/20 font-mono text-sky-200 transition-colors"
                      >
                        <span>{screen.result.generatedIpv4}</span>
                        {copiedKey === 'g4' && (
                          <span className="text-[10px] text-emerald-300">✓</span>
                        )}
                      </button>
                    </div>

                    {screen.result.ipv6Enabled && screen.result.ipv6Alpha && screen.result.ipv6Beta && (
                      <>
                        <div className="text-xs tracking-wide opacity-90">
                          〰➰〰〰➰〰〰➰〰〰➰
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs whitespace-pre">𝐼℘ꪜ-⁶   </span>
                          <button
                            type="button"
                            onClick={() => copyCode('v6a', screen.result.ipv6Alpha!)}
                            title="Tap to copy IPv6 #1"
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950/65 hover:bg-slate-950/90 border border-white/20 font-mono text-sky-200 transition-colors max-w-full"
                          >
                            <span className="truncate">{screen.result.ipv6Alpha}</span>
                            {copiedKey === 'v6a' && (
                              <span className="text-[10px] text-emerald-300 shrink-0">✓</span>
                            )}
                          </button>
                        </div>

                        <div className="text-xs tracking-wide opacity-90">〰〰</div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs whitespace-pre">𝐼℘ꪜ-⁶   </span>
                          <button
                            type="button"
                            onClick={() => copyCode('v6b', screen.result.ipv6Beta!)}
                            title="Tap to copy IPv6 #2"
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950/65 hover:bg-slate-950/90 border border-white/20 font-mono text-sky-200 transition-colors max-w-full"
                          >
                            <span className="truncate">{screen.result.ipv6Beta}</span>
                            {copiedKey === 'v6b' && (
                              <span className="text-[10px] text-emerald-300 shrink-0">✓</span>
                            )}
                          </button>
                        </div>
                      </>
                    )}

                    <div> (𝙏𝙖𝙥 𝙩𝙤 𝙘𝙤𝙥𝙮)</div>
                  </div>

                  {/* Expandable Hashtags Quote */}
                  <button
                    type="button"
                    onClick={() => setQuoteExpanded((v) => !v)}
                    className="w-full text-left rounded-lg bg-white/15 border-l-2 border-white/70 px-3 py-2 space-y-0.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="underline">#DNS</span>
                      {quoteExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 opacity-80" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                      )}
                    </div>
                    {quoteExpanded && (
                      <div className="space-y-0.5 underline">
                        <div>{screen.result.ipv6Enabled ? '#IPV4_IPV6' : '#IPV4'}</div>
                        <div>{screen.result.ipv6Enabled ? '#Free' : '#free'}</div>
                      </div>
                    )}
                  </button>

                  <div className="text-[11px]">
                    <a
                      href="https://t.me/PickoGaming"
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      ᴄʜᴀɴᴇʟ
                    </a>{' '}
                    ∣{' '}
                    <a
                      href="https://t.me/picko_gp"
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      ɢʀᴏᴜᴘ
                    </a>{' '}
                    ∣{' '}
                    <a
                      href="https://t.me/addlist/hUtH6Ed5TFpjOGE0"
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      ғᴏʟᴅᴇʀ
                    </a>
                  </div>
                </div>
              )}

              <div className="mt-2 pt-1 flex items-center justify-end text-[10px] text-white/60">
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
                ? 'نام کانفیگ (مثلاً QA-27.20_1 — زیر ۱۶ حرف، بدون فاصله)...'
                : screen.kind === 'dns_filename'
                ? 'نام دلخواه فایل خروجی DNS (بدون محدودیت کاراکتر، مثال: Iran-DNS)...'
                : 'پیام یا /start را بنویسید...'
            }
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            aria-label="ارسال پیام"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors shrink-0"
          >
            {screen.kind === 'wg_name' || screen.kind === 'dns_filename' ? (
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
              <span className="text-slate-500">دی‌ان‌اس‌های بخش DNS (بدون Pro)</span>
              <span className="font-medium text-slate-900 tabular-nums">
                {FREE_DNS_OPTIONS.length} سرویس فعال
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">رنگ‌بندی دکمه‌ها در تلگرام</span>
              <span className="font-medium text-slate-900 font-mono" dir="ltr">
                primary · success · danger
              </span>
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

        {/* Admin Whitelist Access Simulator */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-sky-600" />
              <span>تست دسترسی ادمین‌های ربات</span>
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {admins.length} ادمین مجاز
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
            <span className="text-slate-600">کاربر فعال در شبیه‌ساز:</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const firstId = admins[0]?.id || '8398949013';
                  setActiveUserId(firstId);
                  setScreen({ kind: 'home' });
                }}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                  isAuthorizedUser
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                ادمین مجاز
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveUserId('999000111');
                  setScreen({ kind: 'unauthorized', userId: '999000111' });
                }}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                  !isAuthorizedUser
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                کاربر غیرمجاز
              </button>
            </div>
          </div>

          <form onSubmit={addSimAdmin} className="grid grid-cols-12 gap-2">
            <input
              type="text"
              value={newAdminName}
              onChange={(e) => setNewAdminName(e.target.value)}
              placeholder="نام دلخواه"
              className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-sky-500"
            />
            <input
              type="text"
              dir="ltr"
              value={newAdminId}
              onChange={(e) => setNewAdminId(e.target.value)}
              placeholder="آیدی عددی"
              className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              aria-label="افزودن ادمین"
              className="col-span-2 inline-flex items-center justify-center rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-1.5 max-h-28 overflow-y-auto">
            {admins.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-slate-800 truncate">{a.name}</span>
                  <code dir="ltr" className="text-[11px] font-mono text-slate-500">
                    {a.id}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => removeSimAdmin(a.id)}
                  aria-label="حذف ادمین"
                  className="text-slate-400 hover:text-rose-600 transition-colors p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-900">
            تغییرات اعمال‌شده در ساختار وایرگارد و DNS
          </h3>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-6">
            <li>• جدول انتخاب کشورها و DNS به صورت ۱۰ ردیف × ۳ ستون (۳۰ گزینه در هر صفحه)</li>
            <li>• جایگزینی مستقیم آی‌پی تولیدی به جای <code className="font-mono text-slate-800">dns</code> با خط جداکننده <code className="font-mono text-slate-800">〰〰</code> در کپشن DNS</li>
            <li>• پنل ورکر رمزدار (پیش‌فرض <code className="font-mono text-slate-800">admin</code>) با امکان تغییر رمز و مدیریت نامحدود ادمین‌های ربات</li>
            <li>• فیلتر سرویس‌های بدون Pro در بخش DNS و کلید خاموش/روشن IPv6 در هر دو بخش</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
