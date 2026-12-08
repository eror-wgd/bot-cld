/**
 * Cloudflare Worker — Telegram Bot for WireGuard & DNS Generation
 * Stateless single-message UI · Zero user storage · Auto-configured Webhook
 * Colored Telegram buttons (style: primary | success | danger) & formatted captions
 */

const RAW_COUNTRIES = [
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

const COUNTRIES = RAW_COUNTRIES.map(([value, flag, faName, enName, isPro]) => ({
  value,
  flag,
  faName,
  enName,
  isPro,
  label: isPro ? `${flag} ${faName} · ${enName} ⭐` : `${flag} ${faName} · ${enName}`,
}));

const WG_DNS_OPTIONS = [
  { value: '78.157.32.202', label: 'Shelter · Primary', isPro: false },
  { value: '78.157.32.205', label: 'Shelter · Secondary', isPro: false },
  { value: '8.8.8.8, dns.google, google.com', label: 'Google Pro · Primary', isPro: true },
  { value: '8.8.4.4, dns.google, google.com', label: 'Google Pro · Secondary', isPro: true },
  { value: '1.1.1.1, cloudflare-dns.com, cloudflare.com', label: 'Cloudflare Pro · Primary', isPro: true },
  { value: '1.0.0.1, cloudflare-dns.com, cloudflare.com', label: 'Cloudflare Pro · Secondary', isPro: true },
  { value: '9.9.9.9, dns.quad9.net, quad9.net', label: 'Quad9 Pro · Primary', isPro: true },
  { value: '149.112.112.112, dns.quad9.net, quad9.net', label: 'Quad9 Pro · Secondary', isPro: true },
  { value: '208.67.222.222, doh.opendns.com, opendns.com', label: 'OpenDNS Pro · Primary', isPro: true },
  { value: '208.67.220.220, doh.opendns.com, opendns.com', label: 'OpenDNS Pro · Secondary', isPro: true },
  { value: '94.140.14.14, dns.adguard-dns.com, adguard.com', label: 'AdGuard Pro · Primary', isPro: true },
  { value: '94.140.15.15, dns.adguard-dns.com, adguard.com', label: 'AdGuard Pro · Secondary', isPro: true },
  { value: '78.157.42.100, electrotm.org', label: 'Electro Pro · Primary', isPro: true },
  { value: '78.157.42.101, electrotm.org', label: 'Electro Pro · Secondary', isPro: true },
  { value: '10.202.10.10, radar.local', label: 'Radar Pro · Primary', isPro: true },
  { value: '10.202.10.11, radar.local', label: 'Radar Pro · Secondary', isPro: true },
  { value: '114.114.114.114', label: '114DNS · Primary', isPro: false },
  { value: '114.114.115.115', label: '114DNS · Secondary', isPro: false },
  { value: '223.5.5.5', label: 'AliDNS · Primary', isPro: false },
  { value: '223.6.6.6', label: 'AliDNS · Secondary', isPro: false },
  { value: '101.226.4.6', label: 'DNS Spai · Primary', isPro: false },
  { value: '218.30.118.6', label: 'DNS Spai · Secondary', isPro: false },
  { value: '119.29.29.29', label: 'DNSPod · Primary', isPro: false },
  { value: '119.28.28.28', label: 'DNSPod · Secondary', isPro: false },
  { value: '216.146.35.35', label: 'Dyn · Primary', isPro: false },
  { value: '216.146.36.36', label: 'Dyn · Secondary', isPro: false },
  { value: '156.154.70.1', label: 'Neustar · Primary', isPro: false },
  { value: '156.154.71.1', label: 'Neustar · Secondary', isPro: false },
  { value: '199.85.126.10', label: 'Norton · Primary', isPro: false },
  { value: '199.85.127.10', label: 'Norton · Secondary', isPro: false },
  { value: '8.8.8.8', label: 'Google · Primary', isPro: false },
  { value: '8.8.4.4', label: 'Google · Secondary', isPro: false },
  { value: '1.1.1.1', label: 'Cloudflare · Primary', isPro: false },
  { value: '1.0.0.1', label: 'Cloudflare · Secondary', isPro: false },
  { value: '9.9.9.9', label: 'Quad9 · Primary', isPro: false },
  { value: '149.112.112.112', label: 'Quad9 · Secondary', isPro: false },
  { value: '208.67.222.222', label: 'OpenDNS · Primary', isPro: false },
  { value: '208.67.220.220', label: 'OpenDNS · Secondary', isPro: false },
  { value: '94.140.14.14', label: 'AdGuard · Primary', isPro: false },
  { value: '94.140.15.15', label: 'AdGuard · Secondary', isPro: false },
  { value: '78.157.42.100', label: 'Electro · Primary', isPro: false },
  { value: '78.157.42.101', label: 'Electro · Secondary', isPro: false },
  { value: '10.202.10.10', label: 'Radar · Primary', isPro: false },
  { value: '10.202.10.11', label: 'Radar · Secondary', isPro: false },
  { value: '77.88.8.8', label: 'Yandex · Primary', isPro: false },
  { value: '77.88.8.1', label: 'Yandex · Secondary', isPro: false },
  { value: '84.200.69.80', label: 'DNS.Watch · Primary', isPro: false },
  { value: '84.200.70.40', label: 'DNS.Watch · Secondary', isPro: false },
  { value: '178.22.122.100', label: 'Shecan · Primary', isPro: false },
  { value: '185.51.200.2', label: 'Shecan · Secondary', isPro: false },
  { value: '185.55.226.26', label: 'Begzar · Primary', isPro: false },
  { value: '185.55.225.25', label: 'Begzar · Secondary', isPro: false },
  { value: '209.244.0.3', label: 'Level3 · Primary', isPro: false },
  { value: '209.244.0.4', label: 'Level3 · Secondary', isPro: false },
  { value: '4.2.2.1', label: 'Level3 Classic 1', isPro: false },
  { value: '4.2.2.2', label: 'Level3 Classic 2', isPro: false },
  { value: '4.2.2.3', label: 'Level3 Classic 3', isPro: false },
  { value: '4.2.2.4', label: 'Level3 Classic 4', isPro: false },
  { value: '4.2.2.5', label: 'Level3 Classic 5', isPro: false },
  { value: '4.2.2.6', label: 'Level3 Classic 6', isPro: false },
  { value: '74.82.42.42', label: 'Hurricane · Primary', isPro: false },
  { value: '66.220.18.42', label: 'Hurricane · Secondary', isPro: false },
  { value: '103.86.96.100', label: 'NordDNS · Primary', isPro: false },
  { value: '103.86.99.100', label: 'NordDNS · Secondary', isPro: false },
];

// Only non-Pro DNS entries for the standalone DNS generator
const FREE_DNS_OPTIONS = WG_DNS_OPTIONS.filter((d) => !d.isPro);

const PAGE_SIZE = 10;
const NAME_REGEX = /^[A-Za-z0-9]{1,15}$/;
const TOKEN_REGEX = /^\d{6,15}:[A-Za-z0-9_-]{20,}$/;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function randomInRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateValidBase64Key() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  let s = '';
  for (let i = 0; i < array.length; i++) s += String.fromCharCode(array[i]);
  return btoa(s);
}

function toBoldItalic(str) {
  return [...String(str)]
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d63c + (c - 65));
      if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d656 + (c - 97));
      return ch;
    })
    .join('');
}

function buildFooterLinksHtml() {
  return `<a href="https://t.me/PickoGaming">ᴄʜᴀɴᴇʟ</a> ∣ <a href="https://t.me/picko_gp">ɢʀᴏᴜᴘ</a> ∣ <a href="https://t.me/addlist/hUtH6Ed5TFpjOGE0">ғᴏʟᴅᴇʀ</a>`;
}

function buildWireGuardCaption(country) {
  return (
    `𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐\n\n` +
    `Server Country『${country.flag} ${toBoldItalic(country.enName)}』\n\n` +
    `${toBoldItalic('WireGuard config')}\n\n` +
    `𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ\n\n` +
    `➢ <a href="https://play.google.com/store/apps/details?id=com.wireguard.android">${toBoldItalic('Download WireGuard.APK')}</a>\n\n` +
    `➢ <a href="https://play.google.com/store/apps/details?id=com.zaneschepke.wireguardautotunnel">${toBoldItalic('Download WG Tunnel.APK')}</a>\n\n` +
    `<blockquote expandable>#WireGuard\n#WG\n#WgTunnel\n#Free</blockquote>\n` +
    buildFooterLinksHtml()
  );
}

function generateWireGuardConfig(name, countryValue, dnsSelected, ipv6Enabled) {
  const [ipv4Prefix, ipv6Prefix] = countryValue.split('|');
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

  const configText =
    `[Interface]\n` +
    `PrivateKey = ${privateKey}\n` +
    `Address = ${addressV4}, ${addressV6}\n` +
    `MTU = ${mtu}\n` +
    `ListenPort = ${port}\n` +
    `${dnsLine1}\n` +
    `${dnsLine2}\n\n` +
    `[Peer]\n` +
    `PublicKey = ${publicKey}\n` +
    `PersistentKeepalive = 25\n` +
    `PreSharedKey = ${preSharedKey}\n` +
    `Endpoint = ${endpoint}:62050\n` +
    `AllowedIPs = ${allowed1}, ${aloowed2}\n`;

  return { configText, endpoint: `${endpoint}:62050`, mtu, port };
}

function generateDnsCodes(countryValue, primaryDnsIp, ipv6Enabled) {
  const [ipv4Prefix, ipv6Prefix] = countryValue.split('|');
  const hex = () => Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0');
  const octet = () => Math.floor(Math.random() * 254) + 1;
  const generatedIpv4 = `${ipv4Prefix}.${octet()}.${octet()}`;
  const t2 = `${ipv6Prefix}::${hex()}`;
  const ipv6Alpha = `${t2}:${hex()}:c`;
  const ipv6Beta = `${t2}:${hex()}:b`;
  return {
    primaryDnsIp,
    generatedIpv4,
    ipv6Alpha: ipv6Enabled ? ipv6Alpha : null,
    ipv6Beta: ipv6Enabled ? ipv6Beta : null,
  };
}

function buildGridRows(items, page, makeCallbackData, getStyle) {
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const start = safePage * PAGE_SIZE;
  const slice = items.slice(start, start + PAGE_SIZE);
  const rows = [];

  for (let i = 0; i < slice.length; i += 2) {
    const leftIdx = start + i;
    const leftBtn = {
      text: slice[i].label,
      callback_data: makeCallbackData(leftIdx),
    };
    const leftStyle = getStyle ? getStyle(slice[i]) : undefined;
    if (leftStyle) leftBtn.style = leftStyle;

    const row = [leftBtn];

    if (slice[i + 1]) {
      const rightIdx = start + i + 1;
      const rightBtn = {
        text: slice[i + 1].label,
        callback_data: makeCallbackData(rightIdx),
      };
      const rightStyle = getStyle ? getStyle(slice[i + 1]) : undefined;
      if (rightStyle) rightBtn.style = rightStyle;
      row.push(rightBtn);
    }
    rows.push(row);
  }

  return { rows, safePage, totalPages };
}

function buildPaginationRow(safePage, totalPages, makePageCb) {
  const prevPage = safePage > 0 ? safePage - 1 : totalPages - 1;
  const nextPage = safePage < totalPages - 1 ? safePage + 1 : 0;
  return [
    { text: '◀️ قبلی', callback_data: makePageCb(prevPage), style: 'primary' },
    { text: `صفحه ${safePage + 1} از ${totalPages}`, callback_data: 'noop' },
    { text: '▶️ بعدی', callback_data: makePageCb(nextPage), style: 'primary' },
  ];
}

// Transient UI cache (RAM + edge cache) purely for single-message msgId tracking; zero user database
const volatileUiState = new Map();

async function getTransientState(chatId) {
  const keyStr = String(chatId);
  if (volatileUiState.has(keyStr)) {
    return volatileUiState.get(keyStr);
  }
  try {
    const cache = caches.default;
    const key = new Request(`https://bot-ui-cache.local/chat/${keyStr}`);
    const res = await cache.match(key);
    if (!res) return null;
    const data = await res.json();
    volatileUiState.set(keyStr, data);
    return data;
  } catch {
    return null;
  }
}

async function setTransientState(chatId, data) {
  const keyStr = String(chatId);
  if (volatileUiState.size > 500) {
    const firstKey = volatileUiState.keys().next().value;
    if (firstKey !== undefined) volatileUiState.delete(firstKey);
  }
  volatileUiState.set(keyStr, data);
  try {
    const cache = caches.default;
    const key = new Request(`https://bot-ui-cache.local/chat/${keyStr}`);
    await cache.put(
      key,
      new Response(JSON.stringify(data), {
        headers: { 'Cache-Control': 'max-age=900', 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // Ignore cache write issues on *.workers.dev
  }
}

async function tgApi(token, method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

async function tgSendDocument(token, chatId, filename, content, caption) {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('document', new Blob([content], { type: 'text/plain;charset=utf-8' }), filename);
  if (caption) {
    form.append('caption', caption);
    form.append('parse_mode', 'HTML');
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
    method: 'POST',
    body: form,
  });
  return await res.json();
}

async function renderSingleMessage(token, chatId, msgId, text, inlineKeyboard) {
  if (msgId) {
    const edited = await tgApi(token, 'editMessageText', {
      chat_id: chatId,
      message_id: msgId,
      text,
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      disable_web_page_preview: true,
      reply_markup: { inline_keyboard: inlineKeyboard },
    });
    if (edited.ok || (edited.description && edited.description.includes('message is not modified'))) {
      return msgId;
    }
  }

  const sent = await tgApi(token, 'sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: inlineKeyboard },
  });
  return sent.ok ? sent.result.message_id : msgId;
}

function getMainMenuView() {
  return {
    text:
      '<b>⚡ PICKO PING SERVICE</b>\n\n' +
      '🤖 به ربات ساخت کانفیگ <b>WireGuard</b> و <b>DNS</b> خوش آمدید.\n' +
      'برای شروع یکی از بخش‌های زیر را انتخاب کنید:',
    keyboard: [
      [{ text: '🛡️ ساخت کانفیگ وایرگارد (WireGuard)', callback_data: 'm:wg', style: 'primary' }],
      [{ text: '🌐 تولید دی‌ان‌اس اختصاصی (DNS)', callback_data: 'm:dns', style: 'success' }],
    ],
  };
}

function getWgNamePromptView(errorText = '') {
  const prefix = errorText ? `❌ <b>${escapeHtml(errorText)}</b>\n\n` : '';
  return {
    text:
      `${prefix}🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۱ از ۳</b>\n\n` +
      '📝 لطفاً یک نام دلخواه برای فایل کانفیگ ارسال کنید:\n' +
      '<blockquote>• کمتر از ۱۶ کاراکتر (۱ تا ۱۵ حرف)\n' +
      '• فقط حروف انگلیسی کوچک و بزرگ (a-z, A-Z) و اعداد (0-9)\n' +
      '• بدون فاصله (Space)</blockquote>',
    keyboard: [
      [{ text: '🎲 انتخاب نام تصادفی خودکار', callback_data: 'w:rn', style: 'primary' }],
      [{ text: '🔙 بازگشت به منوی اصلی', callback_data: 'm:home', style: 'danger' }],
    ],
  };
}

function getWgCountryView(name, page) {
  const { rows, safePage, totalPages } = buildGridRows(
    COUNTRIES,
    page,
    (idx) => `w:d:${name}:${idx}:0:1`,
    (item) => (item.isPro ? 'primary' : undefined)
  );
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `w:c:${name}:${p}`));
  rows.push([
    { text: '🔙 تغییر نام', callback_data: 'm:wg', style: 'danger' },
    { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
  ]);

  return {
    text:
      `🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۲ از ۳</b>\n\n` +
      `📝 نام کانفیگ: <code>${escapeHtml(name)}.conf</code>\n` +
      `🌍 کشور سرور مورد نظر خود را از لیست زیر انتخاب کنید:\n` +
      `<i>(کشورهای آبی‌رنگ دارای علامت ⭐ سرورهای ویژه هستند)</i>`,
    keyboard: rows,
  };
}

function getWgDnsView(name, cIdx, dPage, v6) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const { rows, safePage, totalPages } = buildGridRows(
    WG_DNS_OPTIONS,
    dPage,
    (dIdx) => `w:r:${name}:${cIdx}:${dIdx}:${v6}`,
    (item) => (item.isPro ? 'primary' : undefined)
  );

  const v6ToggleBtn =
    v6 === 1
      ? {
          text: '🟢 IPv6: روشن (کلیک برای خاموش کردن)',
          callback_data: `w:d:${name}:${cIdx}:${safePage}:0`,
          style: 'success',
        }
      : {
          text: '🔴 IPv6: خاموش (کلیک برای روشن کردن)',
          callback_data: `w:d:${name}:${cIdx}:${safePage}:1`,
          style: 'danger',
        };

  rows.unshift([v6ToggleBtn]);
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `w:d:${name}:${cIdx}:${p}:${v6}`));
  rows.push([
    {
      text: '🔙 تغییر کشور',
      callback_data: `w:c:${name}:${Math.floor(cIdx / PAGE_SIZE)}`,
      style: 'danger',
    },
    { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
  ]);

  return {
    text:
      `🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۳ از ۳</b>\n\n` +
      `📝 نام فایل: <code>${escapeHtml(name)}.conf</code>\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b>\n` +
      `📡 وضعیت IPv6: <b>${v6 === 1 ? '🟢 روشن (نسل ۴ + نسل ۶)' : '🔴 خاموش (بدون DNS نسل ۶)'}</b>\n\n` +
      `🧭 دی‌ان‌اس مورد نظر خود را انتخاب کنید:`,
    keyboard: rows,
  };
}

function getWgConfirmView(name, cIdx, dIdx, v6) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];
  const toggleV6 = v6 === 1 ? 0 : 1;

  return {
    text:
      `🛡️ <b>تأیید نهایی کانفیگ وایرگارد</b>\n\n` +
      `📝 نام فایل: <code>${escapeHtml(name)}.conf</code>\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b>\n` +
      `🧭 دی‌ان‌اس: <b>${escapeHtml(dns.label)}</b>\n` +
      `<code>${escapeHtml(dns.value)}</code>\n` +
      `📡 IPv6: <b>${v6 === 1 ? '🟢 فعال' : '🔴 غیرفعال (بدون DNS نسل ۶)'}</b>`,
    keyboard: [
      [
        {
          text: '⚡ ساخت و ارسال کانفیگ',
          callback_data: `w:g:${name}:${cIdx}:${dIdx}:${v6}`,
          style: 'success',
        },
      ],
      [
        {
          text: v6 === 1 ? '🟢 IPv6: روشن (تغییر)' : '🔴 IPv6: خاموش (تغییر)',
          callback_data: `w:r:${name}:${cIdx}:${dIdx}:${toggleV6}`,
          style: v6 === 1 ? 'success' : 'danger',
        },
      ],
      [
        {
          text: '🔙 تغییر DNS',
          callback_data: `w:d:${name}:${cIdx}:${Math.floor(dIdx / PAGE_SIZE)}:${v6}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

function getDnsCountryListView(page) {
  const { rows, safePage, totalPages } = buildGridRows(
    COUNTRIES,
    page,
    (cIdx) => `d:d:${cIdx}:0:1`,
    (item) => (item.isPro ? 'primary' : undefined)
  );
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `d:p:${p}`));
  rows.push([{ text: '🔙 بازگشت به منوی اصلی', callback_data: 'm:home', style: 'danger' }]);

  return {
    text:
      `🌐 <b>تولید کد DNS — مرحله ۱ از ۲</b>\n\n` +
      `🌍 لطفاً کشور مورد نظر خود را انتخاب کنید:\n` +
      `<i>(کشورهای آبی‌رنگ دارای علامت ⭐ سرورهای ویژه هستند)</i>`,
    keyboard: rows,
  };
}

function getDnsProviderView(cIdx, dPage, v6) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const { rows, safePage, totalPages } = buildGridRows(
    FREE_DNS_OPTIONS,
    dPage,
    (dIdx) => `d:r:${cIdx}:${dIdx}:${v6}`
  );

  const v6ToggleBtn =
    v6 === 1
      ? {
          text: '🟢 IPv6: روشن (نسل ۴ + نسل ۶)',
          callback_data: `d:d:${cIdx}:${safePage}:0`,
          style: 'success',
        }
      : {
          text: '🔴 IPv6: خاموش (فقط نسل ۴)',
          callback_data: `d:d:${cIdx}:${safePage}:1`,
          style: 'danger',
        };

  rows.unshift([v6ToggleBtn]);
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `d:d:${cIdx}:${p}:${v6}`));
  rows.push([
    {
      text: '🔙 تغییر کشور',
      callback_data: `d:p:${Math.floor(cIdx / PAGE_SIZE)}`,
      style: 'danger',
    },
    { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
  ]);

  return {
    text:
      `🌐 <b>تولید کد DNS — مرحله ۲ از ۲</b>\n\n` +
      `🌍 کشور انتخاب‌شده: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b>\n` +
      `📡 وضعیت IPv6: <b>${v6 === 1 ? '🟢 روشن' : '🔴 خاموش (فقط IPv4)'}</b>\n\n` +
      `🧭 سرویس DNS پرایمری را انتخاب کنید (نسخه‌های بدون Pro):`,
    keyboard: rows,
  };
}

function getDnsConfirmView(cIdx, dIdx, v6) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
  const toggleV6 = v6 === 1 ? 0 : 1;

  return {
    text:
      `🌐 <b>تأیید و ساخت کد DNS</b>\n\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b>\n` +
      `🧭 DNS پرایمری: <b>${escapeHtml(dns.label)}</b> (<code>${escapeHtml(dns.value)}</code>)\n` +
      `📡 وضعیت IPv6: <b>${v6 === 1 ? '🟢 روشن (IPv4 + IPv6)' : '🔴 خاموش (فقط IPv4)'}</b>\n\n` +
      `برای تولید کدهای آماده کپی روی دکمه زیر بزنید:`,
    keyboard: [
      [{ text: '⚡ ساخت DNS', callback_data: `d:g:${cIdx}:${dIdx}:${v6}`, style: 'success' }],
      [
        {
          text: v6 === 1 ? '🟢 IPv6: روشن (تغییر)' : '🔴 IPv6: خاموش (تغییر)',
          callback_data: `d:r:${cIdx}:${dIdx}:${toggleV6}`,
          style: v6 === 1 ? 'success' : 'danger',
        },
      ],
      [
        {
          text: '🔙 تغییر DNS',
          callback_data: `d:d:${cIdx}:${Math.floor(dIdx / PAGE_SIZE)}:${v6}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

function getDnsGeneratedView(cIdx, dIdx, v6) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
  const ipv6Enabled = v6 === 1;
  const { primaryDnsIp, generatedIpv4, ipv6Alpha, ipv6Beta } = generateDnsCodes(
    country.value,
    dns.value,
    ipv6Enabled
  );

  const ipv6Block = ipv6Enabled
    ? `〰➰〰〰➰〰〰➰〰〰➰\n` +
      `𝐼℘ꪜ-⁶   dns\n` +
      `<code>${ipv6Alpha}</code>\n` +
      `𝐼℘ꪜ-⁶   dns\n` +
      `<code>${ipv6Beta}</code>\n`
    : '';

  const hashtags = ipv6Enabled ? '#DNS\n#IPV4_IPV6\n#Free' : '#DNS\n#IPV4\n#free';

  const text =
    `𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐\n\n` +
    `Server Country『${country.flag} ${toBoldItalic(country.enName)}』\n\n` +
    `𝘿𝙣𝙨 𝘾𝙤𝙙𝙚\n\n` +
    `𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ\n\n` +
    `𝐼℘ꪜ-⁴   dns\n` +
    `<code>${escapeHtml(primaryDnsIp)}</code>\n` +
    `𝐼℘ꪜ-⁴   dns\n` +
    `<code>${generatedIpv4}</code>\n` +
    ipv6Block +
    ` (𝙏𝙖𝙥 𝙩𝙤 𝙘𝙤𝙥𝙮)\n` +
    `<blockquote expandable>${hashtags}</blockquote>\n` +
    buildFooterLinksHtml();

  const toggleV6 = ipv6Enabled ? 0 : 1;

  return {
    text,
    keyboard: [
      [
        {
          text: '🔄 ساخت کد جدید',
          callback_data: `d:g:${cIdx}:${dIdx}:${v6}`,
          style: 'primary',
        },
        {
          text: ipv6Enabled ? '🔴 خاموش کردن IPv6' : '🟢 روشن کردن IPv6',
          callback_data: `d:g:${cIdx}:${dIdx}:${toggleV6}`,
          style: ipv6Enabled ? 'danger' : 'success',
        },
      ],
      [
        {
          text: '🔙 بازگشت',
          callback_data: `d:r:${cIdx}:${dIdx}:${v6}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

async function handleTelegramUpdate(token, update) {
  if (update.callback_query) {
    const cb = update.callback_query;
    const chatId = cb.message?.chat?.id;
    const msgId = cb.message?.message_id;
    const data = cb.data || '';

    await tgApi(token, 'answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId || !msgId || data === 'noop') return;

    if (data === 'm:home') {
      await setTransientState(chatId, { mode: 'idle', msgId });
      const view = getMainMenuView();
      await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
      return;
    }

    if (data === 'm:wg') {
      await setTransientState(chatId, { mode: 'await_wg_name', msgId });
      const view = getWgNamePromptView();
      await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
      return;
    }

    if (data === 'w:rn') {
      const randNum = randomInRange(100, 9999);
      const name = `WgNode${randNum}`;
      await setTransientState(chatId, { mode: 'idle', msgId });
      const view = getWgCountryView(name, 0);
      await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
      return;
    }

    if (data === 'm:dns') {
      await setTransientState(chatId, { mode: 'idle', msgId });
      const view = getDnsCountryListView(0);
      await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
      return;
    }

    const parts = data.split(':');

    // WireGuard callbacks
    if (parts[0] === 'w') {
      const action = parts[1];
      if (action === 'c') {
        const name = parts[2];
        const page = Number(parts[3] || 0);
        await setTransientState(chatId, { mode: 'idle', msgId });
        const view = getWgCountryView(name, page);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'd') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dPage = Number(parts[4] || 0);
        const v6 = Number(parts[5] ?? 1);
        const view = getWgDnsView(name, cIdx, dPage, v6);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'r') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const v6 = Number(parts[5] ?? 1);
        const view = getWgConfirmView(name, cIdx, dIdx, v6);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'g') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const v6 = Number(parts[5] ?? 1);
        const ipv6Enabled = v6 === 1;
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];

        const { configText, endpoint, mtu, port } = generateWireGuardConfig(
          name,
          country.value,
          dns.value,
          ipv6Enabled
        );

        await tgSendDocument(
          token,
          chatId,
          `${name}.conf`,
          configText,
          buildWireGuardCaption(country)
        );

        await renderSingleMessage(
          token,
          chatId,
          msgId,
          `✅ <b>فایل کانفیگ ساخته و ارسال شد!</b>\n\n` +
            `📄 فایل: <code>${escapeHtml(name)}.conf</code>\n` +
            `🌍 کشور: <b>${country.flag} ${escapeHtml(country.enName)}</b>\n` +
            `🧭 دی‌ان‌اس: <b>${escapeHtml(dns.label)}</b>\n` +
            `📡 IPv6: <b>${ipv6Enabled ? '🟢 روشن' : '🔴 خاموش'}</b>\n` +
            `🔗 Endpoint: <code>${endpoint}</code> · MTU: <code>${mtu}</code> · Port: <code>${port}</code>`,
          [
            [
              {
                text: '🔄 ساخت مجدد کانفیگ',
                callback_data: `w:g:${name}:${cIdx}:${dIdx}:${v6}`,
                style: 'primary',
              },
            ],
            [
              {
                text: '🔙 بازگشت',
                callback_data: `w:r:${name}:${cIdx}:${dIdx}:${v6}`,
                style: 'danger',
              },
              { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
            ],
          ]
        );
        return;
      }
    }

    // DNS callbacks
    if (parts[0] === 'd') {
      const action = parts[1];
      if (action === 'p') {
        const page = Number(parts[2] || 0);
        const view = getDnsCountryListView(page);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'd') {
        const cIdx = Number(parts[2] || 0);
        const dPage = Number(parts[3] || 0);
        const v6 = Number(parts[4] ?? 1);
        const view = getDnsProviderView(cIdx, dPage, v6);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'r') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const v6 = Number(parts[4] ?? 1);
        const view = getDnsConfirmView(cIdx, dIdx, v6);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'g') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const v6 = Number(parts[4] ?? 1);
        const view = getDnsGeneratedView(cIdx, dIdx, v6);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
    }
    return;
  }

  if (update.message) {
    const msg = update.message;
    const chatId = msg.chat.id;
    const text = (msg.text || '').trim();

    if (text === '/start' || text.startsWith('/start ')) {
      const view = getMainMenuView();
      const newMsgId = await renderSingleMessage(token, chatId, null, view.text, view.keyboard);
      await setTransientState(chatId, { mode: 'idle', msgId: newMsgId });
      return;
    }

    const state = await getTransientState(chatId);
    // Delete user's text message to preserve the single-message interface
    await tgApi(token, 'deleteMessage', { chat_id: chatId, message_id: msg.message_id });

    const isAwaitingName = state?.mode === 'await_wg_name';
    const isColdIsolateValidName = !state && Boolean(text) && !text.startsWith('/') && NAME_REGEX.test(text);

    if (isAwaitingName || isColdIsolateValidName) {
      if (!NAME_REGEX.test(text)) {
        let errorReason = 'نام باید زیر ۱۶ حرف و فقط شامل حروف انگلیسی و اعداد بدون فاصله باشد.';
        if (/\s/.test(text)) {
          errorReason = 'نام کانفیگ نباید دارای فاصله (Space) باشد.';
        } else if (text.length >= 16) {
          errorReason = 'نام کانفیگ باید کمتر از ۱۶ کاراکتر (حداکثر ۱۵ حرف) باشد.';
        }
        const view = getWgNamePromptView(errorReason);
        const nextMsgId = await renderSingleMessage(
          token,
          chatId,
          state?.msgId || null,
          view.text,
          view.keyboard
        );
        await setTransientState(chatId, { mode: 'await_wg_name', msgId: nextMsgId });
        return;
      }

      const view = getWgCountryView(text, 0);
      const nextMsgId = await renderSingleMessage(
        token,
        chatId,
        state?.msgId || null,
        view.text,
        view.keyboard
      );
      await setTransientState(chatId, { mode: 'idle', msgId: nextMsgId });
      return;
    }

    const view = getMainMenuView();
    const nextMsgId = await renderSingleMessage(
      token,
      chatId,
      state?.msgId || null,
      view.text,
      view.keyboard
    );
    await setTransientState(chatId, { mode: 'idle', msgId: nextMsgId });
  }
}

function renderSetupPage(origin, hasKvBinding, hasEnvToken) {
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>راه‌اندازی ربات تلگرام WireGuard و DNS</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: Tahoma, system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      width: 100%;
      max-width: 520px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 28px;
    }
    h1 { margin: 0 0 8px; font-size: 20px; color: #f8fafc; }
    p { margin: 0 0 20px; font-size: 14px; line-height: 1.7; color: #94a3b8; }
    label { display: block; font-size: 13px; margin-bottom: 8px; color: #cbd5e1; }
    input {
      width: 100%;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #f8fafc;
      font-family: monospace;
      font-size: 13px;
      direction: ltr;
      text-align: left;
    }
    input:focus { outline: 2px solid #0ea5e9; border-color: #0ea5e9; }
    button {
      width: 100%;
      margin-top: 14px;
      padding: 12px 18px;
      border: 0;
      border-radius: 10px;
      background: #0284c7;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #0369a1; }
    button:disabled { opacity: 0.6; cursor: wait; }
    .meta {
      margin-top: 16px;
      padding: 12px;
      border-radius: 10px;
      background: #0f172a;
      border: 1px solid #334155;
      font-size: 12px;
      color: #94a3b8;
      direction: ltr;
      text-align: left;
      word-break: break-all;
    }
    .result {
      margin-top: 16px;
      padding: 14px;
      border-radius: 10px;
      font-size: 13px;
      line-height: 1.7;
      display: none;
    }
    .result.ok { display: block; background: #064e3b; border: 1px solid #059669; color: #d1fae5; }
    .result.err { display: block; background: #7f1d1d; border: 1px solid #dc2626; color: #fee2e2; }
    a { color: #38bdf8; }
  </style>
</head>
<body>
  <main class="card">
    <h1>راه‌اندازی ربات تلگرام WireGuard و DNS</h1>
    <p>
      توکن ربات تلگرام خود را (از @BotFather) وارد کنید تا وبهوک به صورت خودکار روی آدرس همین کلادفلر ورکر تنظیم شود.
    </p>
    <form id="setup-form">
      <label for="token">توکن ربات تلگرام (Bot Token)</label>
      <input
        id="token"
        type="text"
        placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
        autocomplete="off"
        required
      />
      <button id="submit-btn" type="submit">ثبت توکن و فعال‌سازی ربات</button>
    </form>
    ${
      hasEnvToken
        ? '<button id="env-btn" type="button" style="background:#334155;margin-top:10px;">فعال‌سازی با توکن متغیر محیطی (BOT_TOKEN)</button>'
        : ''
    }
    <div class="meta">
      Worker Origin: ${escapeHtml(origin)}<br />
      Storage Mode: ${hasKvBinding ? 'Cloudflare KV Bound' : 'Zero-DB Stateless Webhook Path'}
    </div>
    <div id="result" class="result"></div>
  </main>
  <script>
    const form = document.getElementById('setup-form');
    const btn = document.getElementById('submit-btn');
    const envBtn = document.getElementById('env-btn');
    const result = document.getElementById('result');

    async function submitSetup(payload) {
      btn.disabled = true;
      if (envBtn) envBtn.disabled = true;
      result.className = 'result';
      result.textContent = '';
      try {
        const res = await fetch('/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          result.className = 'result err';
          result.textContent = data.error || 'خطا در ثبت توکن';
        } else {
          result.className = 'result ok';
          result.innerHTML =
            'ربات با موفقیت متصل شد!<br>' +
            'ربات: <a href="https://t.me/' + data.username + '" target="_blank">@' + data.username + '</a><br>' +
            'آدرس وبهوک: <code>' + data.webhookUrl + '</code>';
        }
      } catch (e) {
        result.className = 'result err';
        result.textContent = 'خطای ارتباط با ورکر: ' + e.message;
      } finally {
        btn.disabled = false;
        if (envBtn) envBtn.disabled = false;
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const token = document.getElementById('token').value.trim();
      submitSetup({ token });
    });

    if (envBtn) {
      envBtn.addEventListener('click', () => submitSetup({ useEnv: true }));
    }
  </script>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 1. Setup UI when opening the Worker URL in a browser
    if (request.method === 'GET' && (path === '/' || path === '/setup')) {
      const html = renderSetupPage(
        url.origin,
        Boolean(env && env.BOT_KV),
        Boolean(env && env.BOT_TOKEN)
      );
      return new Response(html, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // 2. Register Bot Token & set Telegram Webhook to this Worker's URL
    if (request.method === 'POST' && path === '/setup') {
      try {
        const body = await request.json();
        let token = (body.token || '').trim();
        if (body.useEnv && env && env.BOT_TOKEN) {
          token = env.BOT_TOKEN.trim();
        }
        if (!TOKEN_REGEX.test(token)) {
          return Response.json(
            { ok: false, error: 'فرمت توکن تلگرام نامعتبر است.' },
            { status: 400 }
          );
        }

        const me = await tgApi(token, 'getMe', {});
        if (!me.ok) {
          return Response.json(
            { ok: false, error: `توکن توسط تلگرام تأیید نشد: ${me.description || 'Invalid token'}` },
            { status: 400 }
          );
        }

        let webhookUrl = `${url.origin}/wh/${token}`;
        const webhookPayload = {
          url: webhookUrl,
          allowed_updates: ['message', 'callback_query'],
          drop_pending_updates: true,
        };

        if (env && env.BOT_KV) {
          const secret = crypto.randomUUID().replace(/-/g, '');
          await env.BOT_KV.put('BOT_TOKEN', token);
          await env.BOT_KV.put('WEBHOOK_SECRET', secret);
          webhookUrl = `${url.origin}/wh`;
          webhookPayload.url = webhookUrl;
          webhookPayload.secret_token = secret;
        }

        const whRes = await tgApi(token, 'setWebhook', webhookPayload);
        if (!whRes.ok) {
          return Response.json(
            { ok: false, error: `خطا در تنظیم وبهوک: ${whRes.description || 'setWebhook failed'}` },
            { status: 400 }
          );
        }

        await tgApi(token, 'setMyCommands', {
          commands: [{ command: 'start', description: 'شروع و باز کردن منوی ربات' }],
        });

        return Response.json({
          ok: true,
          username: me.result.username,
          firstName: me.result.first_name,
          webhookUrl,
        });
      } catch (err) {
        return Response.json(
          { ok: false, error: err instanceof Error ? err.message : 'خطای سرور' },
          { status: 500 }
        );
      }
    }

    // 3. Telegram Webhook handler (Zero-DB path `/wh/<token>` or KV-backed `/wh`)
    if (request.method === 'POST' && (path === '/wh' || path.startsWith('/wh/'))) {
      try {
        let token = '';
        if (path.startsWith('/wh/')) {
          token = decodeURIComponent(path.slice('/wh/'.length));
        } else if (env && env.BOT_KV) {
          const expectedSecret = await env.BOT_KV.get('WEBHOOK_SECRET');
          const gotSecret = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
          if (expectedSecret && gotSecret !== expectedSecret) {
            return new Response('Forbidden', { status: 403 });
          }
          token = (await env.BOT_KV.get('BOT_TOKEN')) || '';
        } else if (env && env.BOT_TOKEN) {
          token = env.BOT_TOKEN;
        }

        if (!TOKEN_REGEX.test(token)) {
          return new Response('Bot token not configured', { status: 400 });
        }

        const update = await request.json();
        await handleTelegramUpdate(token, update);
        return new Response('OK', { status: 200 });
      } catch {
        return new Response('OK', { status: 200 });
      }
    }

    return new Response('Not Found', { status: 404 });
  },
};
