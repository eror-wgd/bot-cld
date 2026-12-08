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
          ۰۱. دیپلوی مستقیم از پنل کلادفلر (بدون نیاز به ترمینال)
        </h3>
        <ol className="space-y-3 text-sm text-slate-600 leading-7 list-decimal list-inside">
          <li>
            وارد داشبورد Cloudflare شوید و از منوی{' '}
            <span className="font-medium text-slate-900">Workers &amp; Pages</span> یک{' '}
            <span className="font-medium text-slate-900">Create Worker</span> جدید بسازید.
          </li>
          <li>
            روی <span className="font-medium text-slate-900">Edit code</span> بزنید و کل محتوای فایل{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              worker.js
            </code>{' '}
            را جایگزین کد پیش‌فرض کنید.
          </li>
          <li>
            دکمه <span className="font-medium text-slate-900">Deploy</span> را بزنید تا آدرس{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800" dir="ltr">
              https://your-worker.workers.dev
            </code>{' '}
            ساخته شود.
          </li>
          <li>
            آدرس ورکر را در مرورگر باز کنید؛ صفحه راه‌اندازی باز می‌شود و توکن ربات تلگرام را از شما می‌خواهد. پس از ثبت توکن، وبهوک خودکار روی آدرس همان ورکر تنظیم و ربات فعال می‌شود.
          </li>
        </ol>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900">
          ۰۲. دیپلوی با Wrangler CLI (اختیاری)
        </h3>
        <p className="text-sm text-slate-600 leading-7">
          فایل{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            wrangler.toml
          </code>{' '}
          به صورت آماده در کنار{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            worker.js
          </code>{' '}
          قرار دارد. کافی است فایل‌ها را در یک پوشه قرار دهید و دستور زیر را اجرا کنید:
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
            چرا این ورکر بدون KV هم کار می‌کند؟
          </div>
          <p>
            هنگام ثبت توکن در صفحه اصلی ورکر، مسیر وبهوک به شکل{' '}
            <code className="font-mono bg-slate-100 px-1 rounded text-slate-800" dir="ltr">
              /wh/&lt;BOT_TOKEN&gt;
            </code>{' '}
            روی خود ورکر ثبت می‌شود. اگر مایل باشید توکن را در KV ذخیره کنید، کافی است یک KV Namespace با نام{' '}
            <code className="font-mono bg-slate-100 px-1 rounded text-slate-800">BOT_KV</code> به ورکر متصل کنید تا به صورت خودکار از مسیر امن{' '}
            <code className="font-mono bg-slate-100 px-1 rounded text-slate-800">/wh</code> به همراه{' '}
            <code className="font-mono bg-slate-100 px-1 rounded text-slate-800">secret_token</code> استفاده شود.
          </p>
        </div>
      </div>
    </div>
  );
};
