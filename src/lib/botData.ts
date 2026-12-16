export const EXPICKO_APK_URL =
  'https://github.com/eror-wgd/ExPicko/releases/download/V2.0.0/ExPickoVPN.apk';

export interface CountryOption {
  value: string;
  flag: string;
  faName: string;
  enName: string;
  isPro: boolean;
  code: string;
  label: string;
}

export interface DnsProviderOption {
  value: string;
  label: string;
  isPro: boolean;
}

export interface WireGuardOptions {
  endpointEnabled?: boolean;
  allowedIpsEnabled?: boolean;
  exPickoEnabled?: boolean;
  secretEnabled?: boolean;
}

export interface WireGuardResult {
  configText: string;
  captionHtml: string;
  fileName: string;
  endpoint: string;
  endpointEnabled: boolean;
  allowedIpsEnabled: boolean;
  exPickoEnabled: boolean;
  secretEnabled: boolean;
  countryCode: string;
  addressV4: string;
  addressV6: string;
  mtu: number;
  port: number;
  ipv6Enabled: boolean;
}

export interface DnsResult {
  country: CountryOption;
  primaryDnsLabel: string;
  primaryDnsIp: string;
  generatedIpv4: string;
  ipv6Alpha?: string;
  ipv6Beta?: string;
  ipv6Enabled: boolean;
}

export function countryCodeFromFlag(flag: string): string {
  const letters: string[] = [];
  for (const ch of flag) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined && cp >= 0x1f1e6 && cp <= 0x1f1ff) {
      letters.push(String.fromCharCode(65 + (cp - 0x1f1e6)));
    }
  }
  if (letters.length === 2) {
    return letters[0].toUpperCase() + letters[1].toLowerCase();
  }
  return 'Xx';
}

const RAW_COUNTRIES: Array<[string, string, string, string, boolean]> = [
  ['5.160|2a00:94c1:abcd', '🇮🇷', 'ایران', 'Iran', true],
  ['80.128|2001:608:1a2b', '🇩🇪', 'آلمان', 'Germany', true],
  ['3.45|2600:1405:7b9c', '🇺🇸', 'آمریکا', 'United States', true],
  ['145.12|2a03:4001:5d6e', '🇳🇱', 'هلند', 'Netherlands', true],
  ['39.50|2400:f001:1234', '🇵🇰', 'پاکستان', 'Pakistan', true],
  ['94.200|2a02:fd41:beef', '🇦🇪', 'امارات', 'UAE', true],
  ['37.224|2a05:3201:cafe', '🇸🇦', 'عربستان', 'Saudi Arabia', true],
  ['37.236|2a02:fc01:1b2c', '🇮🇶', 'عراق', 'Iraq', true],
  ['37.240|2a02:aa20:abcd', '🇧🇭', 'بحرین', 'Bahrain', true],
  ['82.178|2a02:bb30:1234', '🇴🇲', 'عمان', 'Oman', true],
  ['41.32|2a02:ee20:5566', '🇪🇬', 'مصر', 'Egypt', true],
  ['78.100|2a02:cc30:7788', '🇶🇦', 'قطر', 'Qatar', true],
  ['78.160|2a02:ff01:3344', '🇹🇷', 'ترکیه', 'Turkey', true],
  ['151.38|2a02:d481:7788', '🇮🇹', 'ایتالیا', 'Italy', true],
  ['24.48|2607:f8b1:99aa', '🇨🇦', 'کانادا', 'Canada', true],
  ['84.208|2a03:b001:55cc', '🇳🇴', 'نروژ', 'Norway', true],
  ['85.224|2a00:c801:77dd', '🇸🇪', 'سوئد', 'Sweden', true],
  ['3.0|2001:4', '🇺🇸', 'آمریکا', 'United States', false],
  ['5.56|2001:df0', '🇩🇪', 'آلمان', 'Germany', false],
  ['5.48|2a01:e0a', '🇫🇷', 'فرانسه', 'France', false],
  ['1.33|2404:7a80', '🇯🇵', 'ژاپن', 'Japan', false],
  ['1.224|2406:3000', '🇰🇷', 'کره جنوبی', 'South Korea', false],
  ['51.140|2a00:23c7', '🇬🇧', 'بریتانیا', 'United Kingdom', false],
  ['24.114|2607:fea8', '🇨🇦', 'کانادا', 'Canada', false],
  ['1.120|2400:7a80', '🇦🇺', 'استرالیا', 'Australia', false],
  ['49.32|2405:201', '🇮🇳', 'هند', 'India', false],
  ['45.224|2804:14d0', '🇧🇷', 'برزیل', 'Brazil', false],
  ['5.160|2a06:5880', '🇮🇷', 'ایران', 'Iran', false],
  ['102.135|2403:abcd', '🇳🇬', 'نیجریه', 'Nigeria', false],
  ['186.0|2800:800', '🇲🇽', 'مکزیک', 'Mexico', false],
  ['2.16|2a02:a00', '🇮🇹', 'ایتالیا', 'Italy', false],
  ['37.112|2a02:2f0', '🇪🇸', 'اسپانیا', 'Spain', false],
  ['88.228|2a02:ff0', '🇹🇷', 'ترکیه', 'Turkey', false],
  ['41.41|2c0f:fc00', '🇪🇬', 'مصر', 'Egypt', false],
  ['103.4|2400:adc0', '🇵🇰', 'پاکستان', 'Pakistan', false],
  ['89.64|2a02:2788', '🇵🇱', 'لهستان', 'Poland', false],
  ['82.76|2a02:2f8', '🇷🇴', 'رومانی', 'Romania', false],
  ['91.192|2a00:1e8', '🇺🇦', 'اوکراین', 'Ukraine', false],
  ['105.0|2c0f:fe00', '🇿🇦', 'آفریقای جنوبی', 'South Africa', false],
  ['112.198|2406:300', '🇵🇭', 'فیلیپین', 'Philippines', false],
  ['119.42|2405:4800', '🇹🇭', 'تایلند', 'Thailand', false],
  ['171.224|2402:800', '🇻🇳', 'ویتنام', 'Vietnam', false],
  ['36.66|2401:2c00', '🇮🇩', 'اندونزی', 'Indonesia', false],
  ['175.136|2401:3c00', '🇲🇾', 'مالزی', 'Malaysia', false],
  ['91.144|2a03:5c0', '🇷🇺', 'روسیه', 'Russia', false],
  ['5.112|2a03:4400', '🇨🇭', 'سوئیس', 'Switzerland', false],
  ['213.75|2a00:1ca0', '🇳🇱', 'هلند', 'Netherlands', false],
  ['79.136|2a02:168', '🇸🇪', 'سوئد', 'Sweden', false],
  ['84.208|2a00:801', '🇳🇴', 'نروژ', 'Norway', false],
  ['84.248|2a02:2808', '🇫🇮', 'فنلاند', 'Finland', false],
  ['62.197|2a02:168', '🇨🇿', 'چک', 'Czech Republic', false],
  ['92.249|2a02:120', '🇭🇺', 'مجارستان', 'Hungary', false],
  ['95.34|2a02:586', '🇬🇷', 'یونان', 'Greece', false],
  ['91.199|2a02:ed0', '🇮🇱', 'اسرائیل', 'Israel', false],
  ['37.151|2a03:6f0', '🇰🇼', 'کویت', 'Kuwait', false],
  ['185.1|2a02:30', '🇶🇦', 'قطر', 'Qatar', false],
  ['94.200|2a02:5e0', '🇸🇦', 'عربستان', 'Saudi Arabia', false],
  ['185.32|2a03:2880', '🇦🇪', 'امارات', 'UAE', false],
  ['27.116|2400:7c00', '🇸🇬', 'سنگاپور', 'Singapore', false],
  ['188.44|2a0c:980', '🇱🇧', 'لبنان', 'Lebanon', false],
  ['31.9|2a02:ccc', '🇮🇶', 'عراق', 'Iraq', false],
  ['176.192|2a0a:400', '🇸🇾', 'سوریه', 'Syria', false],
  ['212.5|2a02:404', '🇦🇷', 'آرژانتین', 'Argentina', false],
  ['190.83|2801:1f0', '🇨🇴', 'کلمبیا', 'Colombia', false],
  ['179.60|2801:14', '🇨🇱', 'شیلی', 'Chile', false],
  ['95.58|2a09:880', '🇰🇿', 'قزاقستان', 'Kazakhstan', false],
];

export const COUNTRIES: CountryOption[] = RAW_COUNTRIES.map(
  ([value, flag, faName, enName, isPro]) => ({
    value,
    flag,
    faName,
    enName,
    isPro,
    code: countryCodeFromFlag(flag),
    label: isPro ? `${flag} ${faName} ⭐` : `${flag} ${faName}`,
  })
);

export const WG_DNS_OPTIONS: DnsProviderOption[] = [
  { value: '78.157.32.202', label: 'Shelter P', isPro: false },
  { value: '78.157.32.205', label: 'Shelter S', isPro: false },
  { value: '8.8.8.8, dns.google, google.com', label: 'Google Pro P', isPro: true },
  { value: '8.8.4.4, dns.google, google.com', label: 'Google Pro S', isPro: true },
  { value: '1.1.1.1, cloudflare-dns.com, cloudflare.com', label: 'Cloudflare Pro P', isPro: true },
  { value: '1.0.0.1, cloudflare-dns.com, cloudflare.com', label: 'Cloudflare Pro S', isPro: true },
  { value: '9.9.9.9, dns.quad9.net, quad9.net', label: 'Quad9 Pro P', isPro: true },
  { value: '149.112.112.112, dns.quad9.net, quad9.net', label: 'Quad9 Pro S', isPro: true },
  { value: '208.67.222.222, doh.opendns.com, opendns.com', label: 'OpenDNS Pro P', isPro: true },
  { value: '208.67.220.220, doh.opendns.com, opendns.com', label: 'OpenDNS Pro S', isPro: true },
  { value: '94.140.14.14, dns.adguard-dns.com, adguard.com', label: 'AdGuard Pro P', isPro: true },
  { value: '94.140.15.15, dns.adguard-dns.com, adguard.com', label: 'AdGuard Pro S', isPro: true },
  { value: '78.157.42.100, electrotm.org', label: 'Electro Pro P', isPro: true },
  { value: '78.157.42.101, electrotm.org', label: 'Electro Pro S', isPro: true },
  { value: '10.202.10.10, radar.local', label: 'Radar Pro P', isPro: true },
  { value: '10.202.10.11, radar.local', label: 'Radar Pro S', isPro: true },
  { value: '114.114.114.114', label: '114DNS P', isPro: false },
  { value: '114.114.115.115', label: '114DNS S', isPro: false },
  { value: '223.5.5.5', label: 'AliDNS P', isPro: false },
  { value: '223.6.6.6', label: 'AliDNS S', isPro: false },
  { value: '101.226.4.6', label: 'DNSSpai P', isPro: false },
  { value: '218.30.118.6', label: 'DNSSpai S', isPro: false },
  { value: '119.29.29.29', label: 'DNSPod P', isPro: false },
  { value: '119.28.28.28', label: 'DNSPod S', isPro: false },
  { value: '216.146.35.35', label: 'Dyn P', isPro: false },
  { value: '216.146.36.36', label: 'Dyn S', isPro: false },
  { value: '156.154.70.1', label: 'Neustar P', isPro: false },
  { value: '156.154.71.1', label: 'Neustar S', isPro: false },
  { value: '199.85.126.10', label: 'Norton P', isPro: false },
  { value: '199.85.127.10', label: 'Norton S', isPro: false },
  { value: '8.8.8.8', label: 'Google P', isPro: false },
  { value: '8.8.4.4', label: 'Google S', isPro: false },
  { value: '1.1.1.1', label: 'Cloudflare P', isPro: false },
  { value: '1.0.0.1', label: 'Cloudflare S', isPro: false },
  { value: '9.9.9.9', label: 'Quad9 P', isPro: false },
  { value: '149.112.112.112', label: 'Quad9 S', isPro: false },
  { value: '208.67.222.222', label: 'OpenDNS P', isPro: false },
  { value: '208.67.220.220', label: 'OpenDNS S', isPro: false },
  { value: '94.140.14.14', label: 'AdGuard P', isPro: false },
  { value: '94.140.15.15', label: 'AdGuard S', isPro: false },
  { value: '78.157.42.100', label: 'Electro P', isPro: false },
  { value: '78.157.42.101', label: 'Electro S', isPro: false },
  { value: '10.202.10.10', label: 'Radar P', isPro: false },
  { value: '10.202.10.11', label: 'Radar S', isPro: false },
  { value: '77.88.8.8', label: 'Yandex P', isPro: false },
  { value: '77.88.8.1', label: 'Yandex S', isPro: false },
  { value: '84.200.69.80', label: 'DNSWatch P', isPro: false },
  { value: '84.200.70.40', label: 'DNSWatch S', isPro: false },
  { value: '178.22.122.100', label: 'Shecan P', isPro: false },
  { value: '185.51.200.2', label: 'Shecan S', isPro: false },
  { value: '185.55.226.26', label: 'Begzar P', isPro: false },
  { value: '185.55.225.25', label: 'Begzar S', isPro: false },
  { value: '209.244.0.3', label: 'Level3 P', isPro: false },
  { value: '209.244.0.4', label: 'Level3 S', isPro: false },
  { value: '4.2.2.1', label: 'Level3 [1]', isPro: false },
  { value: '4.2.2.2', label: 'Level3 [2]', isPro: false },
  { value: '4.2.2.3', label: 'Level3 [3]', isPro: false },
  { value: '4.2.2.4', label: 'Level3 [4]', isPro: false },
  { value: '4.2.2.5', label: 'Level3 [5]', isPro: false },
  { value: '4.2.2.6', label: 'Level3 [6]', isPro: false },
  { value: '74.82.42.42', label: 'Hurricane P', isPro: false },
  { value: '66.220.18.42', label: 'Hurricane S', isPro: false },
  { value: '103.86.96.100', label: 'NordDNS P', isPro: false },
  { value: '103.86.99.100', label: 'NordDNS S', isPro: false },
];

export const FREE_DNS_OPTIONS: DnsProviderOption[] = WG_DNS_OPTIONS.filter(
  (d) => !d.isPro
);

export const CONFIG_NAME_REGEX = /^[A-Za-z0-9._-]{1,15}$/;

export function validateConfigName(raw: string): {
  valid: boolean;
  reason?: string;
  sanitized: string;
} {
  const sanitized = raw.trim();
  if (!sanitized) {
    return { valid: false, reason: 'نام کانفیگ نمی‌تواند خالی باشد.', sanitized };
  }
  if (/\s/.test(sanitized)) {
    return { valid: false, reason: 'نام کانفیگ نباید شامل فاصله (Space) باشد.', sanitized };
  }
  if (sanitized.length >= 16) {
    return { valid: false, reason: 'طول نام باید کمتر از ۱۶ کاراکتر (حداکثر ۱۵ حرف) باشد.', sanitized };
  }
  if (!CONFIG_NAME_REGEX.test(sanitized) || /^\.+$/.test(sanitized)) {
    return {
      valid: false,
      reason: 'فقط از حروف انگلیسی (a-z, A-Z)، اعداد (0-9) و کاراکترهای - و _ و . استفاده کنید.',
      sanitized,
    };
  }
  return { valid: true, sanitized };
}

export function normalizeDnsExportFileName(raw: string, fallbackBase = 'DNS-Export'): string {
  const cleaned = raw
    .replace(/[/\\\0\r\n]/g, '')
    .trim();
  const base = !cleaned || /^\.+$/.test(cleaned) ? fallbackBase : cleaned;
  return base.toLowerCase().endsWith('.txt') ? base : `${base}.txt`;
}

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateValidBase64Key(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  let s = '';
  for (let i = 0; i < array.length; i++) {
    s += String.fromCharCode(array[i]);
  }
  return btoa(s);
}

export function toBoldItalic(str: string): string {
  return [...str]
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d63c + (c - 65));
      if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d656 + (c - 97));
      return ch;
    })
    .join('');
}

export function buildWireGuardCaption(country: CountryOption, exPickoEnabled = false): string {
  const secondAppLine = exPickoEnabled
    ? `➢ <a href="${EXPICKO_APK_URL}">${toBoldItalic('Download ExPickoVPN.APK')}</a>\n\n`
    : `➢ <a href="https://play.google.com/store/apps/details?id=com.zaneschepke.wireguardautotunnel">${toBoldItalic('Download WG Tunnel.APK')}</a>\n\n`;

  return (
    `𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐\n\n` +
    `Server Country『${country.flag} ${toBoldItalic(country.enName)}』\n\n` +
    `${toBoldItalic('WireGuard config')}\n\n` +
    `𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ\n\n` +
    `➢ <a href="https://play.google.com/store/apps/details?id=com.wireguard.android">${toBoldItalic('Download WireGuard.APK')}</a>\n\n` +
    secondAppLine +
    `<blockquote expandable>#WireGuard\n#WG\n#WgTunnel\n#Free</blockquote>\n` +
    `<a href="https://t.me/PickoGaming">ᴄʜᴀɴᴇʟ</a> ∣ <a href="https://t.me/picko_gp">ɢʀᴏᴜᴘ</a> ∣ <a href="https://t.me/addlist/hUtH6Ed5TFpjOGE0">ғᴏʟᴅᴇʀ</a>`
  );
}

export function buildDnsExportCaption(country: CountryOption, ipv6Enabled: boolean): string {
  const hashtags = ipv6Enabled ? '#DNS\n#IPV4_IPV6\n#Free' : '#DNS\n#IPV4\n#free';
  return (
    `𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐\n\n` +
    `Server Country『${country.flag} ${toBoldItalic(country.enName)}』\n\n` +
    `𝘿𝙣𝙨 𝘾𝙤𝙙𝙚\n\n` +
    `𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ\n\n` +
    `➢ <a href="${EXPICKO_APK_URL}">${toBoldItalic('Download ExPickoVPN.APK')}</a>\n\n` +
    `<blockquote expandable>${hashtags}</blockquote>\n` +
    `<a href="https://t.me/PickoGaming">ᴄʜᴀɴᴇʟ</a> ∣ <a href="https://t.me/picko_gp">ɢʀᴏᴜᴘ</a> ∣ <a href="https://t.me/addlist/hUtH6Ed5TFpjOGE0">ғᴏʟᴅᴇʀ</a>`
  );
}

export function generateWireGuardConfig(
  name: string,
  country: CountryOption,
  dnsSelected: string,
  ipv6Enabled: boolean,
  options: WireGuardOptions = {}
): WireGuardResult {
  const endpointEnabled = options.endpointEnabled ?? true;
  const allowedIpsEnabled = options.allowedIpsEnabled ?? true;
  const exPickoEnabled = options.exPickoEnabled ?? false;
  const secretEnabled = options.secretEnabled ?? false;

  const [ipv4Prefix, ipv6Prefix] = country.value.split('|');
  const part1 = Math.floor(Math.random() * 255);
  const part2 = Math.floor(Math.random() * 255);
  const part3 = Math.floor(Math.random() * 255);
  const part4 = Math.floor(Math.random() * 255);
  const part5 = Math.floor(Math.random() * 255);
  const part6 = Math.floor(Math.random() * 255);
  const part11 = Math.floor(Math.random() * 255);
  const end1 = Math.floor(Math.random() * 255);
  const end2 = Math.floor(Math.random() * 255);
  const part7 = randomInRange(1000, 9999).toString(16);
  const part8 = randomInRange(1000, 9999).toString(16);
  const part9 = randomInRange(1000, 9999).toString(16);
  const part10 = randomInRange(1000, 9999).toString(16);
  const partad1 = randomInRange(1000, 9999).toString(16);
  const partad2 = randomInRange(1000, 9999).toString(16);
  const partad3 = randomInRange(1000, 9999).toString(16);
  const partad4 = randomInRange(1000, 9999).toString(16);
  const partad5 = randomInRange(1000, 9999).toString(16);
  const partad6 = randomInRange(1000, 9999).toString(16);
  const partad7 = randomInRange(1000, 9999).toString(16);

  const T1 = `${partad1}:${partad2}:${partad3}:${partad4}:${partad5}:${partad6}:${partad7}`;
  const T2 = `${ipv6Prefix}::${part7}:${part8}`;
  const dns61 = `${T2}:${randomInRange(1000, 9999).toString(16)}:e40a`;
  const dns62 = `${T2}:${randomInRange(1000, 9999).toString(16)}:e40a`;
  const addressV4 = `${ipv4Prefix}.${part1}.${part2}/27`;
  const addressV6 = `84e0:${T1}/128`;
  const dns41 = `${ipv4Prefix}.${part3}.${part4}`;
  const endpoint = `${end1}.${end2}.${part5}.${part6}`;
  const allowed1 = `${ipv4Prefix}.0.0/16`;
  const aloowed2 = `${ipv6Prefix}::/64`;
  const mtu = randomInRange(1420, 1440);
  const port = randomInRange(2087, 2088);
  const privateKey = generateValidBase64Key();
  const publicKey = generateValidBase64Key();
  const preSharedKey = generateValidBase64Key();
  const seekV4 = `aQewq.ipvPicko-${part1}-${part2}-${part3}-${part4}-${part5}-${part6}.QcPk`;
  const seekV6 = `pk.Qweg-${part11}-${part7}-${part8}-${part9}-${part10}.cqwQd.Picko`;

  const dnsLine1 = ipv6Enabled
    ? `DNS = ${dnsSelected}, ${dns41}, ${dns61}, ${dns62}`
    : `DNS = ${dnsSelected}, ${dns41}`;

  const dnsLine2 = ipv6Enabled
    ? `DNS = ${seekV4}, ${seekV6}`
    : `DNS = ${seekV4}`;

  const interfaceHeaderLines = exPickoEnabled
    ? `#Countery: ${country.code}\n#secret: ${secretEnabled ? 'ON' : 'OFF'}\n`
    : '';

  const dnsBlock = exPickoEnabled ? `${dnsLine1}\n` : `${dnsLine1}\n${dnsLine2}\n`;
  const endpointLine = endpointEnabled ? `Endpoint = ${endpoint}:62050\n` : '';
  const allowedIpsLine = allowedIpsEnabled ? `AllowedIPs = ${allowed1}, ${aloowed2}\n` : '';

  const configText =
    `[Interface]\n` +
    interfaceHeaderLines +
    `PrivateKey = ${privateKey}\n` +
    `Address = ${addressV4}, ${addressV6}\n` +
    `MTU = ${mtu}\n` +
    `ListenPort = ${port}\n` +
    `${dnsBlock}\n` +
    `[Peer]\n` +
    `PublicKey = ${publicKey}\n` +
    `PersistentKeepalive = 25\n` +
    `PreSharedKey = ${preSharedKey}\n` +
    endpointLine +
    allowedIpsLine;

  return {
    configText,
    captionHtml: buildWireGuardCaption(country, exPickoEnabled),
    fileName: `${name}.conf`,
    endpoint: `${endpoint}:62050`,
    endpointEnabled,
    allowedIpsEnabled,
    exPickoEnabled,
    secretEnabled,
    countryCode: country.code,
    addressV4,
    addressV6,
    mtu,
    port,
    ipv6Enabled,
  };
}

function hex4(): string {
  return Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, '0');
}

function randomOctet(): number {
  return Math.floor(Math.random() * 254) + 1;
}

export function generateDnsCodes(
  country: CountryOption,
  primaryDns: DnsProviderOption,
  ipv6Enabled: boolean
): DnsResult {
  const [ipv4Prefix, ipv6Prefix] = country.value.split('|');
  const generatedIpv4 = `${ipv4Prefix}.${randomOctet()}.${randomOctet()}`;
  const t2 = `${ipv6Prefix}::${hex4()}`;
  const ipv6Alpha = `${t2}:${hex4()}:c`;
  const ipv6Beta = `${t2}:${hex4()}:b`;

  return {
    country,
    primaryDnsLabel: primaryDns.label,
    primaryDnsIp: primaryDns.value,
    generatedIpv4,
    ipv6Alpha: ipv6Enabled ? ipv6Alpha : undefined,
    ipv6Beta: ipv6Enabled ? ipv6Beta : undefined,
    ipv6Enabled,
  };
}

export function generateDnsExportText(result: DnsResult, secretEnabled: boolean): string {
  const lines = [
    `#Countery:${result.country.code}`,
    `#Secret:${secretEnabled ? 'ON' : 'OFF'}`,
    `Primary: ${result.primaryDnsIp}`,
    `Secondary: ${result.generatedIpv4}`,
  ];
  if (result.ipv6Enabled && result.ipv6Alpha && result.ipv6Beta) {
    lines.push(`PrimaryIPV6: ${result.ipv6Alpha}`);
    lines.push(`SecondaryIPV6: ${result.ipv6Beta}`);
  }
  return `${lines.join('\n')}\n`;
}
