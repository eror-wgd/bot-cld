import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, Zap } from 'lucide-react';
import {
  COUNTRIES,
  FREE_DNS_OPTIONS,
  WG_DNS_OPTIONS,
  generateDnsCodes,
  type DnsResult,
} from '../lib/botData';

export const DatasetExplorer: React.FC = () => {
  const [tab, setTab] = useState<'countries' | 'wg_dns' | 'free_dns'>('countries');
  const [query, setQuery] = useState('');
  const [quickSample, setQuickSample] = useState<DnsResult | null>(null);
  const [sampleIpv6, setSampleIpv6] = useState(true);
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.enName.toLowerCase().includes(q) ||
        c.faName.toLowerCase().includes(q) ||
        c.value.toLowerCase().includes(q)
    );
  }, [query]);

  const dnsSource = tab === 'free_dns' ? FREE_DNS_OPTIONS : WG_DNS_OPTIONS;

  const filteredDns = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return dnsSource;
    return dnsSource.filter(
      (d) => d.label.toLowerCase().includes(q) || d.value.toLowerCase().includes(q)
    );
  }, [query, dnsSource]);

  const handleCopy = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedIp(val);
      setTimeout(() => setCopiedIp(null), 1500);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setTab('countries')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'countries'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              کشورها ({COUNTRIES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('wg_dns')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'wg_dns'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              DNS وایرگارد ({WG_DNS_OPTIONS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('free_dns')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'free_dns'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              DNS بخش دی‌ان‌اس بدون Pro ({FREE_DNS_OPTIONS.length})
            </button>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setSampleIpv6((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                sampleIpv6
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {sampleIpv6 ? 'تست سریع: IPv6 روشن' : 'تست سریع: IPv6 خاموش'}
            </button>
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو نام کشور، سرویس یا IP..."
                className="w-full pr-9 pl-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>
        </div>

        {/* Live DNS sample bar */}
        {quickSample && (
          <div className="px-5 py-3.5 bg-sky-50/70 border-b border-sky-200/80 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-800">
              <span className="font-semibold">
                {quickSample.country.flag} {quickSample.country.enName}
              </span>{' '}
              · <span className="text-slate-500">Primary: {quickSample.primaryDnsLabel}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2" dir="ltr">
              {[
                quickSample.primaryDnsIp,
                quickSample.generatedIpv4,
                ...(quickSample.ipv6Alpha ? [quickSample.ipv6Alpha] : []),
                ...(quickSample.ipv6Beta ? [quickSample.ipv6Beta] : []),
              ].map((ip, idx) => (
                <button
                  key={`${ip}-${idx}`}
                  type="button"
                  onClick={() => handleCopy(ip)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-sky-200 hover:border-sky-400 text-xs font-mono text-slate-800 transition-colors"
                >
                  <span>{ip}</span>
                  {copiedIp === ip ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3 text-slate-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dense Table */}
        {tab === 'countries' ? (
          filteredCountries.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              کشوری با عبارت «{query}» پیدا نشد.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[480px]">
              <table className="w-full text-right border-collapse">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4 font-medium w-14">#</th>
                    <th className="py-2.5 px-4 font-medium">نام کشور</th>
                    <th className="py-2.5 px-4 font-medium">پیشوند IPv4</th>
                    <th className="py-2.5 px-4 font-medium">پیشوند IPv6</th>
                    <th className="py-2.5 px-4 font-medium text-left">تست سریع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredCountries.map((country, idx) => {
                    const [v4, v6] = country.value.split('|');
                    return (
                      <tr
                        key={`${country.label}-${idx}`}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-2.5 px-4 text-slate-400 font-mono tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-900">
                          {country.label}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-700" dir="ltr">
                          {v4}.x.x
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-700" dir="ltr">
                          {v6}::
                        </td>
                        <td className="py-2.5 px-4 text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setQuickSample(
                                generateDnsCodes(country, FREE_DNS_OPTIONS[0], sampleIpv6)
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-[11px] font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Zap className="w-3 h-3 text-sky-600" />
                            <span>تولید DNS</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : filteredDns.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            سرور DNS با عبارت «{query}» پیدا نشد.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[480px]">
            <table className="w-full text-right border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium w-14">#</th>
                  <th className="py-2.5 px-4 font-medium">نام سرویس DNS</th>
                  <th className="py-2.5 px-4 font-medium">نوع</th>
                  <th className="py-2.5 px-4 font-medium text-left">مقدار IP / آدرس</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDns.map((dns, idx) => (
                  <tr
                    key={`${dns.label}-${idx}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2.5 px-4 text-slate-400 font-mono tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">
                      {dns.label}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {dns.isPro ? 'Pro (ویژه وایرگارد)' : 'Standard (مشترک)'}
                    </td>
                    <td
                      className="py-2.5 px-4 font-mono text-slate-700 text-left"
                      dir="ltr"
                    >
                      {dns.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
