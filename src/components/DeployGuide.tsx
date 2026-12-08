import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export const DeployGuide: React.FC = () => {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const cliCommand = 'npx wrangler deploy';

  const copyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1500);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900">
          ۰۱. دیپلوی در کلادفلر و اتصال دیتابیس برای اعمال فوری ادمین‌ها
        </h3>
        <ol className="space-y-3 text-sm text-slate-600 leading-7 list-decimal list-inside">
          <li>
            وارد داشبورد Cloudflare شوید و از منوی{' '}
            <span className="font-medium text-slate-900">Workers &amp; Pages</span> کد{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              worker.js
            </code>{' '}
            را دیپلوی کنید (یا مستقیم به مخزن گیت‌هاب متصل کنید).
          </li>
          <li>
            <strong>بسیار مهم (برای اعمال آنی افزودن و حذف کاربر):</strong> از بخش{' '}
            <span className="font-medium text-slate-900">Storage &amp; Databases &gt; D1 SQL Database</span> یک دیتابیس رایگان بسازید و در تنظیمات ورکر (
            <span className="font-medium text-slate-900">Settings &gt; Bindings</span>) آن را با نام دقیق{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              BOT_DB
            </code>{' '}
            متصل کنید. (جدول‌ها خودکار ساخته می‌شوند؛ اگر فقط{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              BOT_KV
            </code>{' '}
            وصل شود، تغییرات KV تا ۶۰ ثانیه در لبه‌های کلادفلر کش می‌ماند.)
          </li>
          <li>
            آدرس ورکر (
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800" dir="ltr">
              https://your-worker.workers.dev
            </code>
            ) را باز کنید و با رمز پیش‌فرض{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              admin
            </code>{' '}
            وارد پنل شوید (در اولین فرصت رمز را از داخل پنل تغییر دهید).
          </li>
          <li>
            توکن ربات و لیست ادمین‌ها را ثبت کنید و در هر زمان با دکمه{' '}
            <strong>«🔄 بروزرسانی پنل»</strong> وضعیت وبهوک تلگرام و لیست ادمین‌ها را بررسی کنید (هیچ آمار ساخت کانفیگ یا DNS ثبت نمی‌شود).
          </li>
        </ol>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900">
          ۰۲. دیپلوی مستقیم از ریپوزیتوری گیت‌هاب یا Wrangler CLI
        </h3>
        <p className="text-sm text-slate-600 leading-7">
          فایل‌های{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            worker.js
          </code>{' '}
          و{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            wrangler.toml
          </code>{' '}
          در ریشه مخزن{' '}
          <a
            href="https://github.com/eror-wgd/bot-cld"
            target="_blank"
            rel="noreferrer"
            className="text-sky-700 hover:underline font-mono text-xs"
            dir="ltr"
          >
            eror-wgd/bot-cld
          </a>{' '}
          قرار دارند. هنگام اتصال ریپوزیتوری در Cloudflare Workers نیازی به دستور Build برای ورکر نیست و وبهوک به صورت خودکار روی دامنه ورکر تنظیم می‌شود:
        </p>

        <div
          dir="ltr"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs"
        >
          <span>{cliCommand}</span>
          <button
            type="button"
            onClick={copyCli}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            {copiedCmd ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600 leading-6">
          <div className="font-medium text-slate-900">
            نحوه یافتن آیدی عددی کاربران برای لیست ادمین‌ها
          </div>
          <p>
            اگر فردی هنوز در پنل ورکر اضافه نشده باشد و ربات را{' '}
            <code className="font-mono bg-slate-100 px-1 rounded text-slate-800" dir="ltr">
              /start
            </code>{' '}
            کند، ربات پیام دسترسی غیرمجاز را به همراه آیدی عددی همان کاربر نمایش می‌دهد تا بتوانید به راحتی آن را در پنل ورکر ثبت کنید. کاربرانی که اضافه شوند بدون نیاز به ذخیره در دیتابیس جداگانه، به امکانات ربات دسترسی خواهند داشت.
          </p>
        </div>
      </div>
    </div>
  );
};
