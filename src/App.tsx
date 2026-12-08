import { useState } from 'react';
import { Download } from 'lucide-react';
import workerCode from '../worker.js?raw';
import { TelegramSimulator } from './components/TelegramSimulator';
import { WorkerCodePanel } from './components/WorkerCodePanel';
import { DatasetExplorer } from './components/DatasetExplorer';
import { DeployGuide } from './components/DeployGuide';
import { COUNTRIES, FREE_DNS_OPTIONS, WG_DNS_OPTIONS } from './lib/botData';

type SectionTab = 'simulator' | 'code' | 'datasets' | 'deploy';

export default function App() {
  const [activeTab, setActiveTab] = useState<SectionTab>('simulator');

  const downloadWorker = () => {
    const blob = new Blob([workerCode], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'worker.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — 4 concise single-line nav links — 1 primary CTA */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('simulator');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            style={{ fontFamily: '"Plus Jakarta Sans", "Vazirmatn", sans-serif' }}
          >
            WG &amp; DNS Bot Studio
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'simulator'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              شبیه‌ساز ربات
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'code'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              کد worker.js
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('datasets')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'datasets'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              بانک کشورها و DNS
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('deploy')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'deploy'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              راهنمای دیپلوی
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={downloadWorker}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>دانلود worker.js</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Clean Hero Heading + Unboxed Typographic Metadata */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
              ربات تلگرام تولید کانفیگ WireGuard و DNS برای کلادفلر ورکر
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span>{COUNTRIES.length} کشور</span>
              <span aria-hidden="true">·</span>
              <span>{WG_DNS_OPTIONS.length} دی‌ان‌اس وایرگارد</span>
              <span aria-hidden="true">·</span>
              <span>{FREE_DNS_OPTIONS.length} دی‌ان‌اس بدون Pro</span>
              <span aria-hidden="true">·</span>
              <span>دکمه‌های رنگی تلگرام و کپشن اختصاصی</span>
            </div>
          </div>

          {/* Mobile Tab Bar */}
          <div className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {(
              [
                ['simulator', 'شبیه‌ساز'],
                ['code', 'worker.js'],
                ['datasets', 'کشورها و DNS'],
                ['deploy', 'دیپلوی'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Active View */}
        {activeTab === 'simulator' && <TelegramSimulator />}
        {activeTab === 'code' && <WorkerCodePanel />}
        {activeTab === 'datasets' && <DatasetExplorer />}
        {activeTab === 'deploy' && <DeployGuide />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>آماده برای اجرا روی Cloudflare Workers بدون نیاز به دیتابیس</span>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className="text-sky-700 hover:underline font-medium whitespace-nowrap shrink-0"
          >
            مشاهده و کپی کد worker.js
          </button>
        </div>
      </footer>
    </div>
  );
}
