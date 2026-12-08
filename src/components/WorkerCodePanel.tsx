import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import workerCode from '../../worker.js?raw';
import wranglerCode from '../../wrangler.toml?raw';

export const WorkerCodePanel: React.FC = () => {
  const [activeFile, setActiveFile] = useState<'worker' | 'wrangler'>('worker');
  const [copied, setCopied] = useState(false);

  const code = activeFile === 'worker' ? workerCode : wranglerCode;
  const filename = activeFile === 'worker' ? 'worker.js' : 'wrangler.toml';
  const lineCount = code.split('\n').length;
  const byteSize = new Blob([code]).size;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownload = (target: 'worker' | 'wrangler') => {
    const content = target === 'worker' ? workerCode : wranglerCode;
    const name = target === 'worker' ? 'worker.js' : 'wrangler.toml';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveFile('worker')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeFile === 'worker'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                worker.js
              </button>
              <button
                type="button"
                onClick={() => setActiveFile('wrangler')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeFile === 'wrangler'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                wrangler.toml
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
              <span>{lineCount} lines</span>
              <span aria-hidden="true">·</span>
              <span>{(byteSize / 1024).toFixed(1)} KB</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>کپی کد</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDownload(activeFile)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>دانلود {filename}</span>
            </button>
          </div>
        </div>

        <pre
          dir="ltr"
          className="p-5 bg-slate-950 text-slate-200 text-xs leading-relaxed font-mono overflow-x-auto max-h-[540px]"
        >
          <code>{code}</code>
        </pre>
      </div>

      {/* Preview of the Setup UI served at GET / */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            <h3 className="text-base font-semibold text-slate-900">
              پنل مدیریت رمزدار و آمار لحظه‌ای داخل worker.js
            </h3>
            <p className="text-sm text-slate-600 leading-7">
              با باز کردن آدرس ورکر در مرورگر، ابتدا صفحه ورود با رمز عبور (پیش‌فرض{' '}
              <code className="font-mono text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
                admin
              </code>
              ) نمایش داده می‌شود. پس از ورود به پنل ورکر امکانات زیر در دسترس است:
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 leading-6">
              <li>
                ۱. مشاهده آمار لحظه‌ای (تعداد ادمین‌ها، کانفیگ‌های وایرگارد و DNS ساخته‌شده و وضعیت وبهوک) با دکمه <strong>بروزرسانی آمار</strong>.
              </li>
              <li>
                ۲. ثبت توکن ربات تلگرام، اعتبارسنجی با{' '}
                <code className="font-mono text-slate-800">getMe</code> و تنظیم خودکار وبهوک روی دامنه ورکر.
              </li>
              <li>
                ۳. افزودن و حذف نامحدود ادمین‌های ربات با پشتیبانی فوری از{' '}
                <code className="font-mono text-slate-800">BOT_DB</code> (D1) و{' '}
                <code className="font-mono text-slate-800">BOT_KV</code>، به‌همراه تغییر رمز پنل.
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 bg-slate-900 rounded-xl border border-slate-800 p-5 text-slate-100 space-y-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>پیش‌نمایش پنل GET / ورکر</span>
              <span className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold">
                🔄 بروزرسانی آمار
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-slate-400">ورود و تغییر رمز</div>
                <div className="font-mono text-sky-300" dir="ltr">
                  default: admin
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-slate-400">وبهوک و آمار زنده</div>
                <div className="font-mono text-emerald-400" dir="ltr">
                  /api/stats + /wh
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs text-slate-300">افزودن ادمین مجاز ربات (نامحدود)</div>
              <div className="grid grid-cols-12 gap-1.5">
                <div className="col-span-5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-400">
                  نام دلخواه (مثلاً علی)
                </div>
                <div
                  dir="ltr"
                  className="col-span-5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-mono text-slate-400"
                >
                  8398949013
                </div>
                <div className="col-span-2 py-1.5 rounded-lg bg-emerald-600 text-center text-[11px] font-semibold text-white">
                  افزودن
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              <span>ذخیره همزمان در D1 (BOT_DB) یا KV (BOT_KV)</span>
              <span className="inline-flex items-center gap-1 text-sky-400">
                <span>Protected Panel</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
