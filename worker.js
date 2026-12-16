/**
 * Cloudflare Worker — Telegram Bot for WireGuard & DNS Generation
 * - Password-protected Worker Panel (default password: "admin", changeable in panel)
 * - Bot Admin Whitelist (Name + Numeric Telegram ID, unlimited admins)
 * - 10 rows x 3 columns (30 items/page) with Telegram colored buttons
 * - Stateless single-message Telegram UI (no user database needed)
 * - Persistent config stored in Cloudflare KV binding: BOT_KV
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

const EXPICKO_APK_URL =
  'https://github.com/eror-wgd/ExPicko/releases/download/V2.0.0/ExPickoVPN.apk';

function countryCodeFromFlag(flag) {
  const letters = [];
  for (const ch of String(flag || '')) {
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

const COUNTRIES = RAW_COUNTRIES.map(([value, flag, faName, enName, isPro]) => ({
  value,
  flag,
  faName,
  enName,
  isPro,
  code: countryCodeFromFlag(flag),
  label: isPro ? `${flag} ${faName} ⭐` : `${flag} ${faName}`,
}));

const WG_DNS_OPTIONS = [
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

const FREE_DNS_OPTIONS = WG_DNS_OPTIONS.filter((d) => !d.isPro);

// 10 rows x 3 columns = 30 items per page
const COLS = 3;
const ROWS_PER_PAGE = 10;
const PAGE_SIZE = COLS * ROWS_PER_PAGE;

const NAME_REGEX = /^[A-Za-z0-9._-]{1,15}$/;
const TOKEN_REGEX = /^\d{6,15}:[A-Za-z0-9_-]{20,}$/;
const NUMERIC_ID_REGEX = /^\d{4,20}$/;
const KV_CONFIG_KEY = 'PANEL_CONFIG_V1';

// Volatile RAM fallback when neither BOT_DB nor BOT_KV is bound
let volatilePanelConfig = null;
let d1SchemaReady = false;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeDigits(str) {
  return String(str || '')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .trim();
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

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function signSessionToken(secret, expMs) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const payload = String(expMs);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${payload}.${sigHex}`;
}

async function verifySessionToken(secret, token) {
  if (!token || !token.includes('.')) return false;
  const [expStr, sigHex] = token.split('.');
  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || Date.now() > expMs) return false;
  const expected = await signSessionToken(secret, expMs);
  return expected === `${expStr}.${sigHex}`;
}

function getCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return '';
}

function noCacheJson(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...extraHeaders,
    },
  });
}

function getStorageMode(env) {
  if (env && env.BOT_DB) return 'd1';
  if (env && env.BOT_KV) return 'kv';
  return 'ram';
}

async function ensureD1Schema(db) {
  if (d1SchemaReady) return;
  await db
    .prepare('CREATE TABLE IF NOT EXISTS bot_config (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
    .run();
  await db
    .prepare('CREATE TABLE IF NOT EXISTS bot_admins (id TEXT PRIMARY KEY, name TEXT NOT NULL, added_at TEXT NOT NULL)')
    .run();
  d1SchemaReady = true;
}

async function buildDefaultConfig(env) {
  const defaultPass = (env && env.PANEL_PASSWORD) || 'admin';
  const cfg = {
    passwordHash: await sha256Hex(defaultPass),
    sessionSecret: crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, ''),
    botToken: (env && env.BOT_TOKEN) || '',
    botUsername: '',
    webhookSecret: crypto.randomUUID().replace(/-/g, ''),
    webhookUrl: '',
    admins: [],
  };
  if (env && env.ADMIN_IDS) {
    for (const id of String(env.ADMIN_IDS).split(',')) {
      const cleanId = normalizeDigits(id);
      if (NUMERIC_ID_REGEX.test(cleanId)) {
        cfg.admins.push({ id: cleanId, name: 'Env Admin', addedAt: new Date().toISOString() });
      }
    }
  }
  return cfg;
}

async function loadPanelConfig(env) {
  const mode = getStorageMode(env);

  if (mode === 'd1') {
    await ensureD1Schema(env.BOT_DB);
    const cfgRow = await env.BOT_DB.prepare('SELECT value FROM bot_config WHERE key = ?')
      .bind('main')
      .first();
    const adminRows = await env.BOT_DB.prepare(
      'SELECT id, name, added_at AS addedAt FROM bot_admins ORDER BY added_at ASC'
    ).all();

    if (cfgRow && cfgRow.value) {
      const parsed = JSON.parse(cfgRow.value);
      parsed.admins = Array.isArray(adminRows?.results) ? adminRows.results : [];
      return parsed;
    }

    const fresh = await buildDefaultConfig(env);
    await savePanelConfig(env, fresh);
    for (const a of fresh.admins) {
      await env.BOT_DB.prepare(
        'INSERT OR REPLACE INTO bot_admins (id, name, added_at) VALUES (?, ?, ?)'
      )
        .bind(a.id, a.name, a.addedAt)
        .run();
    }
    return fresh;
  }

  let cfg = null;
  if (mode === 'kv') {
    try {
      const raw = await env.BOT_KV.get(KV_CONFIG_KEY);
      if (raw) cfg = JSON.parse(raw);
    } catch {
      cfg = null;
    }
  } else if (volatilePanelConfig) {
    cfg = volatilePanelConfig;
  }

  if (!cfg) {
    cfg = await buildDefaultConfig(env);
    await savePanelConfig(env, cfg);
  }
  if (!Array.isArray(cfg.admins)) cfg.admins = [];
  return cfg;
}

async function savePanelConfig(env, cfg) {
  const mode = getStorageMode(env);
  volatilePanelConfig = cfg;

  if (mode === 'd1') {
    await ensureD1Schema(env.BOT_DB);
    const copy = {
      passwordHash: cfg.passwordHash,
      sessionSecret: cfg.sessionSecret,
      botToken: cfg.botToken || '',
      botUsername: cfg.botUsername || '',
      webhookSecret: cfg.webhookSecret || '',
      webhookUrl: cfg.webhookUrl || '',
    };
    await env.BOT_DB.prepare('INSERT OR REPLACE INTO bot_config (key, value) VALUES (?, ?)')
      .bind('main', JSON.stringify(copy))
      .run();
    return;
  }

  if (mode === 'kv') {
    await env.BOT_KV.put(KV_CONFIG_KEY, JSON.stringify(cfg));
  }
}

async function addAdminRecord(env, cfg, name, id) {
  const now = new Date().toISOString();
  const mode = getStorageMode(env);
  if (mode === 'd1') {
    await ensureD1Schema(env.BOT_DB);
    await env.BOT_DB.prepare(
      'INSERT OR REPLACE INTO bot_admins (id, name, added_at) VALUES (?, ?, ?)'
    )
      .bind(id, name, now)
      .run();
    const fresh = await loadPanelConfig(env);
    return fresh.admins;
  }

  cfg.admins.push({ id, name, addedAt: now });
  await savePanelConfig(env, cfg);
  return cfg.admins;
}

async function removeAdminRecord(env, cfg, id) {
  const mode = getStorageMode(env);
  if (mode === 'd1') {
    await ensureD1Schema(env.BOT_DB);
    await env.BOT_DB.prepare('DELETE FROM bot_admins WHERE id = ?').bind(id).run();
    const fresh = await loadPanelConfig(env);
    return fresh.admins;
  }

  cfg.admins = cfg.admins.filter((a) => String(a.id) !== id);
  await savePanelConfig(env, cfg);
  return cfg.admins;
}

function isAuthorizedTelegramUser(userId, cfg, env) {
  const uid = normalizeDigits(userId);
  if (!uid) return false;
  if (Array.isArray(cfg?.admins) && cfg.admins.some((a) => normalizeDigits(a.id) === uid)) {
    return true;
  }
  if (env && env.ADMIN_IDS) {
    const envIds = String(env.ADMIN_IDS)
      .split(',')
      .map((s) => normalizeDigits(s))
      .filter(Boolean);
    if (envIds.includes(uid)) return true;
  }
  return false;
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

function parseWgFlags(raw) {
  const s = String(raw || '11001');
  return {
    v6: s[0] === '0' ? 0 : 1,
    ep: s[1] === '0' ? 0 : 1,
    ex: s[2] === '1' ? 1 : 0,
    sec: s[3] === '1' ? 1 : 0,
    al: s[4] === '0' ? 0 : 1,
  };
}

function formatWgFlags(f) {
  return `${f.v6 ? 1 : 0}${f.ep ? 1 : 0}${f.ex ? 1 : 0}${f.sec ? 1 : 0}${f.al === 0 ? 0 : 1}`;
}

function parseDnsFlags(raw) {
  const s = String(raw || '10');
  return {
    v6: s[0] === '0' ? 0 : 1,
    sec: s[1] === '1' ? 1 : 0,
  };
}

function formatDnsFlags(f) {
  return `${f.v6 ? 1 : 0}${f.sec ? 1 : 0}`;
}

function normalizeDnsExportFileName(raw, fallbackBase = 'DNS-Export') {
  const cleaned = String(raw || '')
    .replace(/[/\\\0\r\n]/g, '')
    .trim();
  const base = !cleaned || /^\.+$/.test(cleaned) ? fallbackBase : cleaned;
  return base.toLowerCase().endsWith('.txt') ? base : `${base}.txt`;
}

function buildWireGuardCaption(country, exPickoEnabled = false) {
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
    buildFooterLinksHtml()
  );
}

function buildDnsExportCaption(country, ipv6Enabled) {
  const hashtags = ipv6Enabled ? '#DNS\n#IPV4_IPV6\n#Free' : '#DNS\n#IPV4\n#free';
  return (
    `𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐\n\n` +
    `Server Country『${country.flag} ${toBoldItalic(country.enName)}』\n\n` +
    `𝘿𝙣𝙨 𝘾𝙤𝙙𝙚\n\n` +
    `𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ\n\n` +
    `➢ <a href="${EXPICKO_APK_URL}">${toBoldItalic('Download ExPickoVPN.APK')}</a>\n\n` +
    `<blockquote expandable>${hashtags}</blockquote>\n` +
    buildFooterLinksHtml()
  );
}

function generateWireGuardConfig(name, country, dnsSelected, ipv6Enabled, options = {}) {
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
    ipv6Enabled,
  };
}

function generateDnsTxtContent(country, codes, secretEnabled) {
  const lines = [
    `#Countery:${country.code}`,
    `#Secret:${secretEnabled ? 'ON' : 'OFF'}`,
    `Primary: ${codes.primaryDnsIp}`,
    `Secondary: ${codes.generatedIpv4}`,
  ];
  if (codes.ipv6Enabled && codes.ipv6Alpha && codes.ipv6Beta) {
    lines.push(`PrimaryIPV6: ${codes.ipv6Alpha}`);
    lines.push(`SecondaryIPV6: ${codes.ipv6Beta}`);
  }
  return `${lines.join('\n')}\n`;
}

function buildGridRows(items, page, makeCallbackData, getStyle) {
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const start = safePage * PAGE_SIZE;
  const slice = items.slice(start, start + PAGE_SIZE);
  const rows = [];

  for (let i = 0; i < slice.length; i += COLS) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const item = slice[i + c];
      if (!item) break;
      const itemIdx = start + i + c;
      const btn = {
        text: item.label,
        callback_data: makeCallbackData(itemIdx),
      };
      const st = getStyle ? getStyle(item) : undefined;
      if (st) btn.style = st;
      row.push(btn);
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
      '• فقط حروف انگلیسی (a-z, A-Z)، اعداد (0-9) و کاراکترهای <code>-</code> و <code>_</code> و <code>.</code>\n' +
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
    (idx) => `w:d:${name}:${idx}:0:11001`,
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
      `🌍 کشور سرور مورد نظر را انتخاب کنید (۱۰ ردیف × ۳ ستون):`,
    keyboard: rows,
  };
}

function buildWgToggleRows(prefix, flags) {
  const toggleV6 = formatWgFlags({ ...flags, v6: flags.v6 ? 0 : 1 });
  const toggleEp = formatWgFlags({ ...flags, ep: flags.ep ? 0 : 1 });
  const toggleAl = formatWgFlags({ ...flags, al: flags.al ? 0 : 1 });
  const toggleEx = formatWgFlags({ ...flags, ex: flags.ex ? 0 : 1 });
  const toggleSec = formatWgFlags({ ...flags, sec: flags.sec ? 0 : 1 });

  const row1 = [
    {
      text: flags.v6 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش',
      callback_data: `${prefix}:${toggleV6}`,
      style: flags.v6 ? 'success' : 'danger',
    },
    {
      text: flags.ep ? '🟢 Endpoint: فعال' : '🔴 Endpoint: غیرفعال',
      callback_data: `${prefix}:${toggleEp}`,
      style: flags.ep ? 'success' : 'danger',
    },
  ];

  const row2 = [
    {
      text: flags.al ? '🟢 AllowedIPs: فعال' : '🔴 AllowedIPs: غیرفعال',
      callback_data: `${prefix}:${toggleAl}`,
      style: flags.al ? 'success' : 'danger',
    },
  ];

  const row3 = [
    {
      text: flags.ex ? '🟢 هدر ExPicko (#Countery/#secret): فعال' : '⚪ هدر ExPicko: خاموش',
      callback_data: `${prefix}:${toggleEx}`,
      style: flags.ex ? 'primary' : undefined,
    },
  ];

  if (flags.ex) {
    row3.push({
      text: flags.sec ? '🔑 #secret: ON' : '🔑 #secret: OFF',
      callback_data: `${prefix}:${toggleSec}`,
      style: flags.sec ? 'success' : 'danger',
    });
  }

  return [row1, row2, row3];
}

function getWgDnsView(name, cIdx, dPage, flagsStr) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const flags = parseWgFlags(flagsStr);
  const fCode = formatWgFlags(flags);
  const { rows, safePage, totalPages } = buildGridRows(
    WG_DNS_OPTIONS,
    dPage,
    (dIdx) => `w:r:${name}:${cIdx}:${dIdx}:${fCode}`,
    (item) => (item.isPro ? 'primary' : undefined)
  );

  const toggleRows = buildWgToggleRows(`w:d:${name}:${cIdx}:${safePage}`, flags);
  rows.unshift(...toggleRows);
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `w:d:${name}:${cIdx}:${p}:${fCode}`));
  rows.push([
    {
      text: '🔙 تغییر کشور',
      callback_data: `w:c:${name}:${Math.floor(cIdx / PAGE_SIZE)}`,
      style: 'danger',
    },
    { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
  ]);

  const exSummary = flags.ex
    ? `🟢 فعال (<code>#Countery: ${country.code}</code> · <code>#secret: ${flags.sec ? 'ON' : 'OFF'}</code> + حذف خط دوم DNS + لینک ExPickoVPN)`
    : '🔴 خاموش (ساختار استاندارد WG Tunnel)';

  return {
    text:
      `🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۳ از ۳</b>\n\n` +
      `📝 نام فایل: <code>${escapeHtml(name)}.conf</code>\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b> (<code>${country.code}</code>)\n` +
      `📡 IPv6: <b>${flags.v6 ? '🟢 روشن (نسل ۴ + نسل ۶)' : '🔴 خاموش (بدون DNS نسل ۶)'}</b>\n` +
      `🔗 Endpoint: <b>${flags.ep ? '🟢 فعال' : '🔴 غیرفعال (حذف خط Endpoint)'}</b>\n` +
      `🌐 AllowedIPs: <b>${flags.al ? '🟢 فعال' : '🔴 غیرفعال (حذف خط AllowedIPs)'}</b>\n` +
      `🛡️ هدر ExPickoVPN: ${exSummary}\n\n` +
      `🧭 دی‌ان‌اس مورد نظر خود را انتخاب کنید:`,
    keyboard: rows,
  };
}

function getWgConfirmView(name, cIdx, dIdx, flagsStr) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];
  const flags = parseWgFlags(flagsStr);
  const fCode = formatWgFlags(flags);
  const toggleRows = buildWgToggleRows(`w:r:${name}:${cIdx}:${dIdx}`, flags);

  const exSummary = flags.ex
    ? `🟢 فعال (<code>#Countery: ${country.code}</code> · <code>#secret: ${flags.sec ? 'ON' : 'OFF'}</code> + حذف خط دوم DNS + جایگزینی ExPickoVPN)`
    : '🔴 خاموش (حالت استاندارد)';

  return {
    text:
      `🛡️ <b>تأیید نهایی کانفیگ وایرگارد</b>\n\n` +
      `📝 نام فایل: <code>${escapeHtml(name)}.conf</code>\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b> (<code>${country.code}</code>)\n` +
      `🧭 دی‌ان‌اس: <b>${escapeHtml(dns.label)}</b>\n` +
      `<code>${escapeHtml(dns.value)}</code>\n` +
      `📡 IPv6: <b>${flags.v6 ? '🟢 فعال' : '🔴 غیرفعال (بدون DNS نسل ۶)'}</b>\n` +
      `🔗 Endpoint: <b>${flags.ep ? '🟢 فعال' : '🔴 غیرفعال (بدون Endpoint)'}</b>\n` +
      `🌐 AllowedIPs: <b>${flags.al ? '🟢 فعال' : '🔴 غیرفعال (بدون AllowedIPs)'}</b>\n` +
      `🛡️ هدر ExPickoVPN: ${exSummary}`,
    keyboard: [
      [
        {
          text: '⚡ ساخت و ارسال کانفیگ',
          callback_data: `w:g:${name}:${cIdx}:${dIdx}:${fCode}`,
          style: 'success',
        },
      ],
      ...toggleRows,
      [
        {
          text: '🔙 تغییر DNS',
          callback_data: `w:d:${name}:${cIdx}:${Math.floor(dIdx / PAGE_SIZE)}:${fCode}`,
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
    (cIdx) => `d:d:${cIdx}:0:10`,
    (item) => (item.isPro ? 'primary' : undefined)
  );
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `d:p:${p}`));
  rows.push([{ text: '🔙 بازگشت به منوی اصلی', callback_data: 'm:home', style: 'danger' }]);

  return {
    text:
      `🌐 <b>تولید کد DNS — مرحله ۱ از ۲</b>\n\n` +
      `🌍 لطفاً کشور مورد نظر خود را انتخاب کنید (۱۰ ردیف × ۳ ستون):`,
    keyboard: rows,
  };
}

function getDnsProviderView(cIdx, dPage, flagsStr) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const flags = parseDnsFlags(flagsStr);
  const fCode = formatDnsFlags(flags);
  const { rows, safePage, totalPages } = buildGridRows(
    FREE_DNS_OPTIONS,
    dPage,
    (dIdx) => `d:r:${cIdx}:${dIdx}:${fCode}`
  );

  const toggleV6 = formatDnsFlags({ ...flags, v6: flags.v6 ? 0 : 1 });
  const toggleSec = formatDnsFlags({ ...flags, sec: flags.sec ? 0 : 1 });

  rows.unshift([
    {
      text: flags.v6 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش',
      callback_data: `d:d:${cIdx}:${safePage}:${toggleV6}`,
      style: flags.v6 ? 'success' : 'danger',
    },
    {
      text: flags.sec ? '🔑 #Secret: ON' : '🔑 #Secret: OFF',
      callback_data: `d:d:${cIdx}:${safePage}:${toggleSec}`,
      style: flags.sec ? 'primary' : undefined,
    },
  ]);
  rows.push(buildPaginationRow(safePage, totalPages, (p) => `d:d:${cIdx}:${p}:${fCode}`));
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
      `🌍 کشور انتخاب‌شده: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b> (<code>${country.code}</code>)\n` +
      `📡 وضعیت IPv6: <b>${flags.v6 ? '🟢 روشن (IPv4 + IPv6)' : '🔴 خاموش (فقط IPv4)'}</b>\n` +
      `🔑 #Secret خروجی فایل: <b>${flags.sec ? 'ON' : 'OFF'}</b>\n\n` +
      `🧭 سرویس DNS پرایمری را انتخاب کنید (نسخه‌های بدون Pro):`,
    keyboard: rows,
  };
}

function getDnsConfirmView(cIdx, dIdx, flagsStr) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
  const flags = parseDnsFlags(flagsStr);
  const fCode = formatDnsFlags(flags);
  const toggleV6 = formatDnsFlags({ ...flags, v6: flags.v6 ? 0 : 1 });
  const toggleSec = formatDnsFlags({ ...flags, sec: flags.sec ? 0 : 1 });

  return {
    text:
      `🌐 <b>تأیید و ساخت کد DNS</b>\n\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.faName)} · ${escapeHtml(country.enName)}</b> (<code>${country.code}</code>)\n` +
      `🧭 DNS پرایمری: <b>${escapeHtml(dns.label)}</b> (<code>${escapeHtml(dns.value)}</code>)\n` +
      `📡 وضعیت IPv6: <b>${flags.v6 ? '🟢 روشن (IPv4 + IPv6)' : '🔴 خاموش (فقط IPv4)'}</b>\n` +
      `🔑 وضعیت #Secret: <b>${flags.sec ? 'ON' : 'OFF'}</b>\n\n` +
      `برای تولید کدهای آماده کپی روی دکمه زیر بزنید:`,
    keyboard: [
      [{ text: '⚡ ساخت DNS', callback_data: `d:g:${cIdx}:${dIdx}:${fCode}`, style: 'success' }],
      [
        {
          text: flags.v6 ? '🟢 IPv6: روشن' : '🔴 IPv6: خاموش',
          callback_data: `d:r:${cIdx}:${dIdx}:${toggleV6}`,
          style: flags.v6 ? 'success' : 'danger',
        },
        {
          text: flags.sec ? '🔑 #Secret: ON' : '🔑 #Secret: OFF',
          callback_data: `d:r:${cIdx}:${dIdx}:${toggleSec}`,
          style: flags.sec ? 'primary' : undefined,
        },
      ],
      [
        {
          text: '🔙 تغییر DNS',
          callback_data: `d:d:${cIdx}:${Math.floor(dIdx / PAGE_SIZE)}:${fCode}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

function getDnsGeneratedView(cIdx, dIdx, flagsStr, existingCodes = null) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
  const flags = parseDnsFlags(flagsStr);
  const fCode = formatDnsFlags(flags);
  const ipv6Enabled = flags.v6 === 1;

  const dnsCodes =
    existingCodes && existingCodes.ipv6Enabled === ipv6Enabled
      ? existingCodes
      : generateDnsCodes(country.value, dns.value, ipv6Enabled);

  const { primaryDnsIp, generatedIpv4, ipv6Alpha, ipv6Beta } = dnsCodes;

  const ipv6Block = ipv6Enabled
    ? `〰➰〰〰➰〰〰➰〰〰➰\n` +
      `𝐼℘ꪜ-⁶   <code>${ipv6Alpha}</code>\n` +
      `〰〰\n` +
      `𝐼℘ꪜ-⁶   <code>${ipv6Beta}</code>\n`
    : '';

  const hashtags = ipv6Enabled ? '#DNS\n#IPV4_IPV6\n#Free' : '#DNS\n#IPV4\n#free';

  const text =
    `𝗣𝗜𝗖𝗞𝗢 𝗣𝗜𝗡𝗚 𝗦𝗘𝗥𝗩𝗜𝗖𝗘 ࿐࿐\n\n` +
    `Server Country『${country.flag} ${toBoldItalic(country.enName)}』\n\n` +
    `𝘿𝙣𝙨 𝘾𝙤𝙙𝙚\n\n` +
    `𝖯𝗂𝗇𝗀 𝗋𝖺𝗇𝗀𝖾 ２０ᵐˢ &amp;８０ᵐˢ\n\n` +
    `𝐼℘ꪜ-⁴   <code>${escapeHtml(primaryDnsIp)}</code>\n` +
    `〰〰\n` +
    `𝐼℘ꪜ-⁴   <code>${generatedIpv4}</code>\n` +
    ipv6Block +
    ` (𝙏𝙖𝙥 𝙩𝙤 𝙘𝙤𝙥𝙮)\n` +
    `<blockquote expandable>${hashtags}</blockquote>\n` +
    buildFooterLinksHtml();

  const toggleV6 = formatDnsFlags({ ...flags, v6: ipv6Enabled ? 0 : 1 });
  const toggleSec = formatDnsFlags({ ...flags, sec: flags.sec ? 0 : 1 });

  return {
    text,
    dnsCodes,
    keyboard: [
      [
        {
          text: '🔄 ساخت کد جدید',
          callback_data: `d:g:${cIdx}:${dIdx}:${fCode}`,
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
          text: '📄 خروجی فایل (.txt)',
          callback_data: `d:f:${cIdx}:${dIdx}:${fCode}`,
          style: 'success',
        },
        {
          text: flags.sec ? '🔑 #Secret: ON' : '🔑 #Secret: OFF',
          callback_data: `d:s:${cIdx}:${dIdx}:${toggleSec}`,
          style: flags.sec ? 'primary' : undefined,
        },
      ],
      [
        {
          text: '🔙 بازگشت',
          callback_data: `d:r:${cIdx}:${dIdx}:${fCode}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

function getDnsFilenamePromptView(cIdx, dIdx, flagsStr, dnsCodes) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const flags = parseDnsFlags(flagsStr);
  const fCode = formatDnsFlags(flags);
  const toggleSec = formatDnsFlags({ ...flags, sec: flags.sec ? 0 : 1 });
  const previewTxt = generateDnsTxtContent(country, dnsCodes, flags.sec === 1).trim();

  return {
    text:
      `📄 <b>خروجی فایل متنی DNS برای ExPickoVPN</b>\n\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.enName)}</b> (<code>#Countery:${country.code}</code>)\n` +
      `🔑 #Secret: <b>${flags.sec ? 'ON' : 'OFF'}</b>\n` +
      `📡 IPv6: <b>${flags.v6 ? '🟢 روشن' : '🔴 خاموش'}</b>\n\n` +
      `📋 پیش‌نمایش محتوای فایل:\n` +
      `<pre>${escapeHtml(previewTxt)}</pre>\n\n` +
      `✍️ لطفاً <b>نام دلخواه</b> فایل خروجی را ارسال کنید:\n` +
      `<blockquote>• بدون هیچ محدودیتی در کاراکتر یا طول نام\n` +
      `• پسوند <code>.txt</code> در صورت نبودن به صورت خودکار اضافه می‌شود</blockquote>`,
    keyboard: [
      [
        {
          text: flags.sec ? '🔑 تغییر #Secret (فعلی: ON)' : '🔑 تغییر #Secret (فعلی: OFF)',
          callback_data: `d:fs:${cIdx}:${dIdx}:${toggleSec}`,
          style: flags.sec ? 'primary' : undefined,
        },
      ],
      [
        {
          text: '🎲 نام تصادفی و ارسال فایل (.txt)',
          callback_data: `d:fn:${cIdx}:${dIdx}:${fCode}`,
          style: 'success',
        },
      ],
      [
        {
          text: '🔙 بازگشت به کد DNS',
          callback_data: `d:b:${cIdx}:${dIdx}:${fCode}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

function getDnsFileSentView(cIdx, dIdx, flagsStr, fileName) {
  const country = COUNTRIES[cIdx] || COUNTRIES[0];
  const flags = parseDnsFlags(flagsStr);
  const fCode = formatDnsFlags(flags);

  return {
    text:
      `✅ <b>فایل متنی DNS ساخته و ارسال شد!</b>\n\n` +
      `📄 نام فایل: <code>${escapeHtml(fileName)}</code>\n` +
      `🌍 کشور: <b>${country.flag} ${escapeHtml(country.enName)}</b> (<code>${country.code}</code>)\n` +
      `🔑 #Secret: <b>${flags.sec ? 'ON' : 'OFF'}</b> · 📡 IPv6: <b>${flags.v6 ? '🟢 روشن' : '🔴 خاموش'}</b>`,
    keyboard: [
      [
        {
          text: '📄 خروجی با نام دیگر (.txt)',
          callback_data: `d:f:${cIdx}:${dIdx}:${fCode}`,
          style: 'success',
        },
        {
          text: '🔄 ساخت کد جدید',
          callback_data: `d:g:${cIdx}:${dIdx}:${fCode}`,
          style: 'primary',
        },
      ],
      [
        {
          text: '🔙 بازگشت به کد DNS',
          callback_data: `d:b:${cIdx}:${dIdx}:${fCode}`,
          style: 'danger',
        },
        { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
      ],
    ],
  };
}

async function handleTelegramUpdate(token, update, cfg, env) {
  const fromId = String(update.callback_query?.from?.id || update.message?.from?.id || '');

  // Enforce Admin Whitelist
  if (!isAuthorizedTelegramUser(fromId, cfg, env)) {
    if (update.callback_query) {
      await tgApi(token, 'answerCallbackQuery', {
        callback_query_id: update.callback_query.id,
        text: '⛔ شما مجوز دسترسی به این ربات را ندارید.',
        show_alert: true,
      });
    } else if (update.message?.chat?.id) {
      await tgApi(token, 'sendMessage', {
        chat_id: update.message.chat.id,
        parse_mode: 'HTML',
        text:
          `⛔ <b>دسترسی غیرمجاز</b>\n\n` +
          `این ربات اختصاصی است و شما در لیست ادمین‌های مجاز ثبت نشده‌اید.\n` +
          `آیدی عددی شما برای ثبت در پنل ورکر:\n<code>${escapeHtml(fromId)}</code>`,
      });
    }
    return;
  }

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
        const flagsStr = parts[5] || '11001';
        const view = getWgDnsView(name, cIdx, dPage, flagsStr);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'r') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const flagsStr = parts[5] || '11001';
        const view = getWgConfirmView(name, cIdx, dIdx, flagsStr);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'g') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const flagsStr = parts[5] || '11001';
        const flags = parseWgFlags(flagsStr);
        const fCode = formatWgFlags(flags);
        const ipv6Enabled = flags.v6 === 1;
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];

        const { configText, endpoint, mtu, port } = generateWireGuardConfig(
          name,
          country,
          dns.value,
          ipv6Enabled,
          {
            endpointEnabled: flags.ep === 1,
            allowedIpsEnabled: flags.al === 1,
            exPickoEnabled: flags.ex === 1,
            secretEnabled: flags.sec === 1,
          }
        );

        await tgSendDocument(
          token,
          chatId,
          `${name}.conf`,
          configText,
          buildWireGuardCaption(country, flags.ex === 1)
        );

        const epSummary = flags.ep ? `<code>${endpoint}</code>` : '<b>غیرفعال</b>';
        const alSummary = flags.al ? '<b>🟢 فعال</b>' : '<b>🔴 غیرفعال</b>';
        const exSummary = flags.ex
          ? `🟢 فعال (<code>#Countery: ${country.code}</code> · <code>#secret: ${flags.sec ? 'ON' : 'OFF'}</code>)`
          : '🔴 خاموش';

        await renderSingleMessage(
          token,
          chatId,
          msgId,
          `✅ <b>فایل کانفیگ ساخته و ارسال شد!</b>\n\n` +
            `📄 فایل: <code>${escapeHtml(name)}.conf</code>\n` +
            `🌍 کشور: <b>${country.flag} ${escapeHtml(country.enName)}</b> (<code>${country.code}</code>)\n` +
            `🧭 دی‌ان‌اس: <b>${escapeHtml(dns.label)}</b>\n` +
            `📡 IPv6: <b>${ipv6Enabled ? '🟢 روشن' : '🔴 خاموش'}</b> · 🌐 AllowedIPs: ${alSummary}\n` +
            `🛡️ هدر ExPickoVPN: ${exSummary}\n` +
            `🔗 Endpoint: ${epSummary} · MTU: <code>${mtu}</code> · Port: <code>${port}</code>`,
          [
            [
              {
                text: '🔄 ساخت مجدد کانفیگ',
                callback_data: `w:g:${name}:${cIdx}:${dIdx}:${fCode}`,
                style: 'primary',
              },
            ],
            [
              {
                text: '🔙 بازگشت',
                callback_data: `w:r:${name}:${cIdx}:${dIdx}:${fCode}`,
                style: 'danger',
              },
              { text: '🏠 منوی اصلی', callback_data: 'm:home', style: 'danger' },
            ],
          ]
        );
        return;
      }
    }

    if (parts[0] === 'd') {
      const action = parts[1];
      if (action === 'p') {
        const page = Number(parts[2] || 0);
        await setTransientState(chatId, { mode: 'idle', msgId });
        const view = getDnsCountryListView(page);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'd') {
        const cIdx = Number(parts[2] || 0);
        const dPage = Number(parts[3] || 0);
        const flagsStr = parts[4] || '10';
        await setTransientState(chatId, { mode: 'idle', msgId });
        const view = getDnsProviderView(cIdx, dPage, flagsStr);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'r') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flagsStr = parts[4] || '10';
        await setTransientState(chatId, { mode: 'idle', msgId });
        const view = getDnsConfirmView(cIdx, dIdx, flagsStr);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'g') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flagsStr = parts[4] || '10';
        const view = getDnsGeneratedView(cIdx, dIdx, flagsStr, null);
        await setTransientState(chatId, {
          mode: 'dns_done',
          msgId,
          dnsState: { cIdx, dIdx, flagsStr, dnsCodes: view.dnsCodes },
        });
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 's' || action === 'b') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flagsStr = parts[4] || '10';
        const curState = await getTransientState(chatId);
        const cachedCodes =
          curState?.dnsState?.cIdx === cIdx && curState?.dnsState?.dIdx === dIdx
            ? curState.dnsState.dnsCodes
            : null;
        const view = getDnsGeneratedView(cIdx, dIdx, flagsStr, cachedCodes);
        await setTransientState(chatId, {
          mode: 'dns_done',
          msgId,
          dnsState: { cIdx, dIdx, flagsStr, dnsCodes: view.dnsCodes },
        });
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'f' || action === 'fs') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flagsStr = parts[4] || '10';
        const flags = parseDnsFlags(flagsStr);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
        const curState = await getTransientState(chatId);
        const cachedCodes =
          curState?.dnsState?.cIdx === cIdx &&
          curState?.dnsState?.dIdx === dIdx &&
          curState?.dnsState?.dnsCodes?.ipv6Enabled === (flags.v6 === 1)
            ? curState.dnsState.dnsCodes
            : generateDnsCodes(country.value, dns.value, flags.v6 === 1);

        await setTransientState(chatId, {
          mode: 'await_dns_filename',
          msgId,
          dnsState: { cIdx, dIdx, flagsStr, dnsCodes: cachedCodes },
        });
        const view = getDnsFilenamePromptView(cIdx, dIdx, flagsStr, cachedCodes);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'fn') {
        const cIdx = Number(parts[2] || 0);
        const dIdx = Number(parts[3] || 0);
        const flagsStr = parts[4] || '10';
        const flags = parseDnsFlags(flagsStr);
        const country = COUNTRIES[cIdx] || COUNTRIES[0];
        const dns = FREE_DNS_OPTIONS[dIdx] || FREE_DNS_OPTIONS[0];
        const curState = await getTransientState(chatId);
        const dnsCodes =
          curState?.dnsState?.cIdx === cIdx &&
          curState?.dnsState?.dIdx === dIdx &&
          curState?.dnsState?.dnsCodes?.ipv6Enabled === (flags.v6 === 1)
            ? curState.dnsState.dnsCodes
            : generateDnsCodes(country.value, dns.value, flags.v6 === 1);

        const randFileName = `${country.code}-DNS-${randomInRange(100, 9999)}.txt`;
        const txtContent = generateDnsTxtContent(country, dnsCodes, flags.sec === 1);
        const caption = buildDnsExportCaption(country, flags.v6 === 1);

        await tgSendDocument(token, chatId, randFileName, txtContent, caption);
        await setTransientState(chatId, {
          mode: 'dns_done',
          msgId,
          dnsState: { cIdx, dIdx, flagsStr, dnsCodes },
        });
        const view = getDnsFileSentView(cIdx, dIdx, flagsStr, randFileName);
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
    await tgApi(token, 'deleteMessage', { chat_id: chatId, message_id: msg.message_id });

    if (state?.mode === 'await_dns_filename' && state.dnsState) {
      const { cIdx, dIdx, flagsStr, dnsCodes } = state.dnsState;
      const flags = parseDnsFlags(flagsStr);
      const country = COUNTRIES[cIdx] || COUNTRIES[0];
      const fileName = normalizeDnsExportFileName(text, `${country.code}-DNS-${randomInRange(100, 999)}`);
      const txtContent = generateDnsTxtContent(country, dnsCodes, flags.sec === 1);
      const caption = buildDnsExportCaption(country, flags.v6 === 1);

      await tgSendDocument(token, chatId, fileName, txtContent, caption);
      const view = getDnsFileSentView(cIdx, dIdx, flagsStr, fileName);
      const nextMsgId = await renderSingleMessage(
        token,
        chatId,
        state?.msgId || null,
        view.text,
        view.keyboard
      );
      await setTransientState(chatId, {
        mode: 'dns_done',
        msgId: nextMsgId,
        dnsState: { cIdx, dIdx, flagsStr, dnsCodes },
      });
      return;
    }

    const isAwaitingName = state?.mode === 'await_wg_name';
    const isColdIsolateValidName =
      !state &&
      Boolean(text) &&
      !text.startsWith('/') &&
      NAME_REGEX.test(text) &&
      !/^\.+$/.test(text);

    if (isAwaitingName || isColdIsolateValidName) {
      if (!NAME_REGEX.test(text) || /^\.+$/.test(text)) {
        let errorReason =
          'نام باید زیر ۱۶ حرف و فقط شامل حروف انگلیسی، اعداد و کاراکترهای - و _ و . بدون فاصله باشد.';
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

function renderLoginPage() {
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ورود به پنل مدیریت ورکر</title>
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
      max-width: 420px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 28px;
    }
    h1 { margin: 0 0 8px; font-size: 19px; }
    p { margin: 0 0 20px; font-size: 13px; line-height: 1.7; color: #94a3b8; }
    label { display: block; font-size: 13px; margin-bottom: 8px; color: #cbd5e1; }
    input {
      width: 100%;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #f8fafc;
      font-size: 14px;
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
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #0369a1; }
    .err {
      margin-top: 14px;
      padding: 10px 12px;
      border-radius: 8px;
      background: #7f1d1d;
      border: 1px solid #dc2626;
      color: #fee2e2;
      font-size: 13px;
      display: none;
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>ورود به پنل مدیریت ربات</h1>
    <p>رمز عبور پنل ورکر را وارد کنید (رمز پیش‌فرض: <code>admin</code>).</p>
    <form id="login-form">
      <label for="pwd">رمز عبور پنل</label>
      <input id="pwd" type="password" placeholder="admin" required autofocus />
      <button id="login-btn" type="submit">ورود به پنل</button>
    </form>
    <div id="err" class="err"></div>
  </main>
  <script>
    const form = document.getElementById('login-form');
    const err = document.getElementById('err');
    const btn = document.getElementById('login-btn');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      btn.disabled = true;
      err.style.display = 'none';
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: document.getElementById('pwd').value }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          err.style.display = 'block';
          err.textContent = data.error || 'رمز عبور نادرست است.';
        } else {
          location.reload();
        }
      } catch (ex) {
        err.style.display = 'block';
        err.textContent = 'خطا: ' + ex.message;
      } finally {
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>`;
}

function renderAdminDashboard(origin, storageMode, cfg) {
  const adminsHtml =
    cfg.admins.length === 0
      ? '<tr><td colspan="3" style="text-align:center;color:#94a3b8;padding:16px;">هنوز هیچ ادمینی ثبت نشده است (هیچ کاربری به ربات دسترسی ندارد).</td></tr>'
      : cfg.admins
          .map(
            (a) => `<tr>
              <td>${escapeHtml(a.name)}</td>
              <td style="font-family:monospace;direction:ltr;text-align:left;">${escapeHtml(a.id)}</td>
              <td style="text-align:left;"><button type="button" class="btn-del" data-id="${escapeHtml(a.id)}">حذف</button></td>
            </tr>`
          )
          .join('');

  const storageLabel =
    storageMode === 'd1'
      ? 'D1 Database (همگام‌سازی فوری و دائمی)'
      : storageMode === 'kv'
      ? 'KV Storage (دائمی · همگام‌سازی تا ۶۰ ثانیه)'
      : 'RAM موقت (دیتابیس متصل نیست!)';

  let storageNotice = '';
  if (storageMode === 'ram') {
    storageNotice = `<div class="err-box">
      <strong>خطای حیاتی — هیچ دیتابیسی به ورکر متصل نیست!</strong><br />
      به دلیل نبود <code>BOT_DB</code> (D1) یا <code>BOT_KV</code> (KV)، لیست ادمین‌ها فقط در حافظه موقت سرور مرورگر شما ذخیره می‌شود و سرور تلگرام آن را نمی‌بیند (به همین دلیل کاربر اضافه‌شده کار نمی‌کند یا کاربر حذف‌شده همچنان دسترسی دارد).<br />
      لطفاً در پنل کلادفلر وارد <strong>Settings → Bindings</strong> شوید و یک دیتابیس <strong>D1</strong> با نام <code>BOT_DB</code> (پیشنهادی برای اعمال آنی) یا <strong>KV</strong> با نام <code>BOT_KV</code> به این ورکر متصل کنید.
    </div>`;
  } else if (storageMode === 'kv') {
    storageNotice = `<div class="warn">
      <strong>نکته مهم کلادفلر KV:</strong> ذخیره‌سازی روی <code>BOT_KV</code> فعال است. تغییر یا حذف ادمین در KV کلادفلر ممکن است تا <strong>۶۰ ثانیه</strong> طول بکشد تا به سرورهای تلگرام برسد. برای اعمال <strong>فوری و بدون تأخیر (۰ ثانیه)</strong>، یک دیتابیس رایگان <strong>D1</strong> بسازید و با نام <code>BOT_DB</code> متصل کنید.
    </div>`;
  }

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>پنل مدیریت ورکر — PICKO PING SERVICE</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: Tahoma, system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      padding: 24px 16px;
    }
    .container { max-width: 900px; margin: 0 auto; display: grid; gap: 18px; }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 20px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 14px;
    }
    .topbar h1 { margin: 0; font-size: 17px; }
    .topbar-actions { display: flex; align-items: center; gap: 8px; }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 14px;
      padding: 22px;
    }
    .card h2 { margin: 0 0 8px; font-size: 16px; }
    .card p { margin: 0 0 14px; font-size: 13px; color: #94a3b8; line-height: 1.7; }
    .warn {
      padding: 12px 14px;
      border-radius: 10px;
      background: #451a03;
      border: 1px solid #d97706;
      color: #fef3c7;
      font-size: 12px;
      line-height: 1.8;
    }
    .err-box {
      padding: 14px 16px;
      border-radius: 10px;
      background: #450a0a;
      border: 1px solid #ef4444;
      color: #fecaca;
      font-size: 12px;
      line-height: 1.9;
    }
    .sync-meta {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 9px;
      background: #0f172a;
      border: 1px solid #334155;
      font-size: 12px;
      color: #cbd5e1;
      line-height: 1.7;
    }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; }
    input {
      width: 100%;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #f8fafc;
      font-size: 13px;
    }
    input.ltr { direction: ltr; text-align: left; font-family: monospace; }
    button {
      padding: 10px 16px;
      border: 0;
      border-radius: 9px;
      background: #0284c7;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #0369a1; }
    button:disabled { opacity: 0.6; cursor: wait; }
    button.green { background: #059669; }
    button.green:hover { background: #047857; }
    button.slate { background: #334155; font-size: 12px; padding: 8px 14px; }
    button.slate:hover { background: #475569; }
    button.btn-del { background: #dc2626; padding: 6px 12px; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #334155; text-align: right; }
    th { color: #94a3b8; font-size: 12px; font-weight: normal; }
    .msg {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 9px;
      font-size: 12px;
      line-height: 1.7;
      display: none;
    }
    .msg.ok { display: block; background: #064e3b; border: 1px solid #059669; color: #d1fae5; }
    .msg.err { display: block; background: #7f1d1d; border: 1px solid #dc2626; color: #fee2e2; }
    a { color: #38bdf8; }
  </style>
</head>
<body>
  <div class="container">
    <header class="topbar">
      <div>
        <h1>پنل مدیریت ربات تلگرام (PICKO PING SERVICE)</h1>
        <div style="font-size:12px;color:#94a3b8;margin-top:4px;">
          <span dir="ltr">${escapeHtml(origin)}</span> · <span id="storage-badge">${escapeHtml(storageLabel)}</span>
        </div>
      </div>
      <div class="topbar-actions">
        <button id="top-refresh-btn" type="button" class="green" style="font-size:12px;padding:8px 14px;">🔄 بروزرسانی پنل</button>
        <button id="logout-btn" type="button" class="slate">خروج</button>
      </div>
    </header>

    ${storageNotice}

    <!-- 1. Bot Token & Webhook -->
    <section class="card">
      <h2>۱. اتصال توکن ربات تلگرام و تنظیم وبهوک</h2>
      <p id="bot-status-line">
        ${
          cfg.botUsername
            ? `ربات فعلی متصل: <a href="https://t.me/${escapeHtml(cfg.botUsername)}" target="_blank">@${escapeHtml(cfg.botUsername)}</a>`
            : 'توکن ربات را از @BotFather دریافت و ثبت کنید تا وبهوک خودکار روی آدرس همین ورکر فعال شود.'
        }
      </p>
      <div id="sync-meta" class="sync-meta" style="margin-bottom:14px;">
        وضعیت اتصال وبهوک: ${cfg.botUsername ? '@' + escapeHtml(cfg.botUsername) : 'ثبت‌نشده'}
      </div>
      <form id="token-form">
        <label for="bot-token">توکن جدید ربات (Bot Token)</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <input id="bot-token" class="ltr" style="flex:1;min-width:220px;" type="text" placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz" required />
          <button id="token-btn" type="submit">ثبت توکن و فعال‌سازی</button>
        </div>
      </form>
      <div id="token-msg" class="msg"></div>
    </section>

    <!-- 2. Bot Admin Whitelist -->
    <section class="card">
      <h2 id="admins-heading">۲. مدیریت ادمین‌های مجاز ربات (${cfg.admins.length} نفر)</h2>
      <p>
        فقط کاربرانی که نام و آیدی عددی تلگرام آن‌ها در این لیست ثبت شده باشند اجازه استفاده از ربات را دارند.
        هیچ آمار مصرفی در پنل ذخیره نمی‌شود و فقط توکن و لیست ادمین‌ها نگهداری می‌شوند.
      </p>
      <form id="admin-form">
        <div class="grid2">
          <div>
            <label for="admin-name">اسم دلخواه فرد</label>
            <input id="admin-name" type="text" placeholder="مثلاً علی رضایی" required />
          </div>
          <div>
            <label for="admin-id">آیدی عددی تلگرام فرد</label>
            <input id="admin-id" class="ltr" type="text" placeholder="123456789" required />
          </div>
        </div>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <button id="add-admin-btn" type="submit" class="green">➕ افزودن ادمین به ربات</button>
          <button id="sync-after-admin-btn" type="button" class="slate">🔄 بروزرسانی لیست ادمین‌ها</button>
        </div>
      </form>
      <div id="admin-msg" class="msg"></div>

      <table>
        <thead>
          <tr>
            <th>اسم دلخواه</th>
            <th>آیدی عددی تلگرام</th>
            <th style="text-align:left;">عملیات</th>
          </tr>
        </thead>
        <tbody id="admins-tbody">
          ${adminsHtml}
        </tbody>
      </table>
    </section>

    <!-- 3. Change Panel Password -->
    <section class="card">
      <h2>۳. تغییر رمز ورود پنل ورکر</h2>
      <p>رمز پیش‌فرض <code>admin</code> است. برای امنیت بیشتر آن را تغییر دهید.</p>
      <form id="pwd-form">
        <div class="grid2">
          <div>
            <label for="cur-pwd">رمز فعلی</label>
            <input id="cur-pwd" class="ltr" type="password" required />
          </div>
          <div>
            <label for="new-pwd">رمز جدید (حداقل ۴ کاراکتر)</label>
            <input id="new-pwd" class="ltr" type="password" minlength="4" required />
          </div>
        </div>
        <div style="margin-top:12px;">
          <button type="submit">ذخیره رمز جدید</button>
        </div>
      </form>
      <div id="pwd-msg" class="msg"></div>
    </section>
  </div>

  <script>
    function esc(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function showMsg(el, ok, html) {
      el.className = 'msg ' + (ok ? 'ok' : 'err');
      el.innerHTML = html;
    }

    function renderAdminsTable(admins) {
      const tbody = document.getElementById('admins-tbody');
      const heading = document.getElementById('admins-heading');
      heading.textContent = '۲. مدیریت ادمین‌های مجاز ربات (' + admins.length + ' نفر)';

      if (!admins.length) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:#94a3b8;padding:16px;">هنوز هیچ ادمینی ثبت نشده است (هیچ کاربری به ربات دسترسی ندارد).</td></tr>';
        return;
      }

      tbody.innerHTML = admins
        .map(
          (a) =>
            '<tr>' +
            '<td>' + esc(a.name) + '</td>' +
            '<td style="font-family:monospace;direction:ltr;text-align:left;">' + esc(a.id) + '</td>' +
            '<td style="text-align:left;"><button type="button" class="btn-del" data-id="' + esc(a.id) + '">حذف</button></td>' +
            '</tr>'
        )
        .join('');
    }

    async function refreshPanelStatus(silent) {
      const btns = [
        document.getElementById('top-refresh-btn'),
        document.getElementById('sync-after-admin-btn'),
      ];
      btns.forEach((b) => { if (b) b.disabled = true; });
      try {
        const res = await fetch('/api/status?t=' + Date.now(), { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          if (!silent) {
            document.getElementById('sync-meta').textContent = data.error || 'خطا در بروزرسانی وضعیت پنل';
          }
          return;
        }
        renderAdminsTable(data.admins || []);

        const wh = data.webhookInfo;
        let whText = 'وبهوک ثبت نشده';
        if (wh && wh.url) {
          whText = 'وبهوک فعال: <code dir="ltr">' + esc(wh.url) + '</code> (صف پیام: ' + (wh.pending_update_count || 0) + ')';
          if (wh.last_error_message) {
            whText += ' · خطای تلگرام: <span style="color:#fca5a5">' + esc(wh.last_error_message) + '</span>';
          }
        } else if (data.botUsername) {
          whText = 'ربات @' + esc(data.botUsername) + ' متصل است ولی وبهوک در تلگرام فعال نیست';
        }
        const nowStr = new Date().toLocaleTimeString('fa-IR');
        document.getElementById('sync-meta').innerHTML =
          whText + ' · آخرین بروزرسانی: <strong>' + esc(nowStr) + '</strong>';

        if (data.botUsername) {
          document.getElementById('bot-status-line').innerHTML =
            'ربات فعلی متصل: <a href="https://t.me/' + esc(data.botUsername) + '" target="_blank">@' + esc(data.botUsername) + '</a>';
        }
      } catch (err) {
        if (!silent) {
          document.getElementById('sync-meta').textContent = 'خطا در ارتباط با ورکر: ' + err.message;
        }
      } finally {
        btns.forEach((b) => { if (b) b.disabled = false; });
      }
    }

    document.getElementById('top-refresh-btn').addEventListener('click', () => refreshPanelStatus(false));
    document.getElementById('sync-after-admin-btn').addEventListener('click', () => refreshPanelStatus(false));

    document.getElementById('logout-btn').addEventListener('click', async () => {
      await fetch('/api/logout', { method: 'POST' });
      location.reload();
    });

    document.getElementById('token-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const el = document.getElementById('token-msg');
      const btn = document.getElementById('token-btn');
      btn.disabled = true;
      try {
        const token = document.getElementById('bot-token').value.trim();
        const res = await fetch('/api/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          showMsg(el, true, 'ربات @' + esc(data.username) + ' متصل شد. آدرس وبهوک: <code>' + esc(data.webhookUrl) + '</code>');
          await refreshPanelStatus(true);
        } else {
          showMsg(el, false, esc(data.error || 'خطا در ثبت توکن'));
        }
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('admin-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const el = document.getElementById('admin-msg');
      const btn = document.getElementById('add-admin-btn');
      btn.disabled = true;
      try {
        const name = document.getElementById('admin-name').value.trim();
        const id = document.getElementById('admin-id').value.trim();
        const res = await fetch('/api/admins/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, id }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          renderAdminsTable(data.admins || []);
          document.getElementById('admin-name').value = '';
          document.getElementById('admin-id').value = '';
          showMsg(
            el,
            true,
            data.storageMode === 'kv'
              ? 'ادمین با موفقیت ثبت شد. (در حالت KV ممکن است اعمال در تلگرام تا ۶۰ ثانیه زمان ببرد؛ برای اعمال فوری از دیتابیس D1 با نام BOT_DB استفاده کنید.)'
              : data.storageMode === 'ram'
              ? 'ادمین فقط در RAM موقت ثبت شد! برای دسترسی واقعی در تلگرام حتماً BOT_DB یا BOT_KV را متصل کنید.'
              : 'ادمین با موفقیت ثبت شد و بلافاصله در ربات فعال است.'
          );
          await refreshPanelStatus(true);
        } else {
          showMsg(el, false, esc(data.error || 'خطا در افزودن ادمین'));
        }
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('admins-tbody').addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-del');
      if (!btn) return;
      btn.disabled = true;
      const el = document.getElementById('admin-msg');
      try {
        const id = btn.getAttribute('data-id');
        const res = await fetch('/api/admins/remove', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          renderAdminsTable(data.admins || []);
          showMsg(
            el,
            true,
            data.storageMode === 'kv'
              ? 'ادمین حذف شد. (در حالت KV حذف کش در سرور تلگرام ممکن است تا ۶۰ ثانیه زمان ببرد؛ برای حذف فوری از BOT_DB استفاده کنید.)'
              : 'ادمین با موفقیت حذف شد.'
          );
          await refreshPanelStatus(true);
        } else {
          showMsg(el, false, esc(data.error || 'خطا در حذف ادمین'));
        }
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('pwd-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const el = document.getElementById('pwd-msg');
      const currentPassword = document.getElementById('cur-pwd').value;
      const newPassword = document.getElementById('new-pwd').value;
      const res = await fetch('/api/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        showMsg(el, true, 'رمز عبور پنل با موفقیت تغییر یافت.');
        document.getElementById('cur-pwd').value = '';
        document.getElementById('new-pwd').value = '';
      } else {
        showMsg(el, false, esc(data.error || 'خطا در تغییر رمز عبور'));
      }
    });

    refreshPanelStatus(true);
  </script>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const isHttps = url.protocol === 'https:';
    const storageMode = getStorageMode(env);
    const hasPersistentStore = storageMode !== 'ram';
    const cfg = await loadPanelConfig(env);

    // Public: Login endpoint
    if (request.method === 'POST' && path === '/api/login') {
      try {
        const body = await request.json();
        const passHash = await sha256Hex(body.password || '');
        if (passHash !== cfg.passwordHash) {
          return noCacheJson({ ok: false, error: 'رمز عبور نادرست است.' }, 401);
        }
        const expMs = Date.now() + 7 * 24 * 60 * 60 * 1000;
        const sessionVal = await signSessionToken(cfg.sessionSecret, expMs);
        const cookie = `panel_session=${encodeURIComponent(sessionVal)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${isHttps ? '; Secure' : ''}`;
        return noCacheJson({ ok: true }, 200, { 'Set-Cookie': cookie });
      } catch {
        return noCacheJson({ ok: false, error: 'درخواست نامعتبر' }, 400);
      }
    }

    if (request.method === 'POST' && path === '/api/logout') {
      const cookie = `panel_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isHttps ? '; Secure' : ''}`;
      return noCacheJson({ ok: true }, 200, { 'Set-Cookie': cookie });
    }

    // Telegram Webhook handler
    if (request.method === 'POST' && (path === '/wh' || path.startsWith('/wh/'))) {
      try {
        let token = '';
        if (path.startsWith('/wh/')) {
          token = decodeURIComponent(path.slice('/wh/'.length));
        } else {
          const gotSecret = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
          if (cfg.webhookSecret && gotSecret && gotSecret !== cfg.webhookSecret) {
            return new Response('Forbidden', { status: 403 });
          }
          token = cfg.botToken || (env && env.BOT_TOKEN) || '';
        }

        if (!TOKEN_REGEX.test(token)) {
          return new Response('Bot token not configured', { status: 400 });
        }

        const update = await request.json();
        await handleTelegramUpdate(token, update, cfg, env);
        return new Response('OK', { status: 200 });
      } catch {
        return new Response('OK', { status: 200 });
      }
    }

    // Check panel session for browser UI & admin API routes
    const sessionCookie = getCookie(request, 'panel_session');
    const isAuthenticated = await verifySessionToken(cfg.sessionSecret, sessionCookie);

    if (request.method === 'GET' && (path === '/' || path === '/setup')) {
      const html = isAuthenticated
        ? renderAdminDashboard(url.origin, storageMode, cfg)
        : renderLoginPage();
      return new Response(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      });
    }

    if (path.startsWith('/api/')) {
      if (!isAuthenticated) {
        return noCacheJson({ ok: false, error: 'نیاز به ورود به پنل است.' }, 401);
      }

      if (request.method === 'GET' && path === '/api/status') {
        const freshCfg = await loadPanelConfig(env);
        let webhookInfo = null;
        if (freshCfg.botToken && TOKEN_REGEX.test(freshCfg.botToken)) {
          try {
            const wh = await tgApi(freshCfg.botToken, 'getWebhookInfo', {});
            if (wh && wh.ok) webhookInfo = wh.result;
          } catch {
            webhookInfo = null;
          }
        }
        return noCacheJson({
          ok: true,
          storageMode,
          admins: freshCfg.admins,
          botUsername: freshCfg.botUsername || '',
          webhookUrl: freshCfg.webhookUrl || '',
          webhookInfo,
          refreshedAt: new Date().toISOString(),
        });
      }

      if (request.method === 'POST' && path === '/api/setup') {
        try {
          const body = await request.json();
          const token = normalizeDigits(body.token || '');
          if (!TOKEN_REGEX.test(token)) {
            return noCacheJson({ ok: false, error: 'فرمت توکن تلگرام نامعتبر است.' }, 400);
          }

          const me = await tgApi(token, 'getMe', {});
          if (!me.ok) {
            return noCacheJson(
              { ok: false, error: `توکن توسط تلگرام تأیید نشد: ${me.description || 'Invalid token'}` },
              400
            );
          }

          const webhookUrl = hasPersistentStore ? `${url.origin}/wh` : `${url.origin}/wh/${token}`;
          const webhookPayload = {
            url: webhookUrl,
            allowed_updates: ['message', 'callback_query'],
            drop_pending_updates: true,
          };
          if (hasPersistentStore) {
            webhookPayload.secret_token = cfg.webhookSecret;
          }

          const whRes = await tgApi(token, 'setWebhook', webhookPayload);
          if (!whRes.ok) {
            return noCacheJson(
              { ok: false, error: `خطا در تنظیم وبهوک: ${whRes.description || 'setWebhook failed'}` },
              400
            );
          }

          await tgApi(token, 'setMyCommands', {
            commands: [{ command: 'start', description: 'شروع و باز کردن منوی ربات' }],
          });

          cfg.botToken = token;
          cfg.botUsername = me.result.username || '';
          cfg.webhookUrl = webhookUrl;
          await savePanelConfig(env, cfg);

          return noCacheJson({
            ok: true,
            username: cfg.botUsername,
            webhookUrl,
          });
        } catch (err) {
          return noCacheJson(
            { ok: false, error: err instanceof Error ? err.message : 'خطای سرور' },
            500
          );
        }
      }

      if (request.method === 'POST' && path === '/api/admins/add') {
        try {
          const body = await request.json();
          const name = String(body.name || '').trim();
          const id = normalizeDigits(body.id || '');
          if (!name) {
            return noCacheJson({ ok: false, error: 'نام دلخواه فرد را وارد کنید.' }, 400);
          }
          if (!NUMERIC_ID_REGEX.test(id)) {
            return noCacheJson(
              { ok: false, error: 'آیدی عددی تلگرام باید فقط شامل اعداد (۴ تا ۲۰ رقم) باشد.' },
              400
            );
          }
          if (cfg.admins.some((a) => normalizeDigits(a.id) === id)) {
            return noCacheJson({ ok: false, error: 'این آیدی عددی قبلاً در لیست ثبت شده است.' }, 400);
          }
          const admins = await addAdminRecord(env, cfg, name, id);
          return noCacheJson({ ok: true, admins, storageMode });
        } catch {
          return noCacheJson({ ok: false, error: 'درخواست نامعتبر' }, 400);
        }
      }

      if (request.method === 'POST' && path === '/api/admins/remove') {
        try {
          const body = await request.json();
          const id = normalizeDigits(body.id || '');
          const admins = await removeAdminRecord(env, cfg, id);
          return noCacheJson({ ok: true, admins, storageMode });
        } catch {
          return noCacheJson({ ok: false, error: 'درخواست نامعتبر' }, 400);
        }
      }

      if (request.method === 'POST' && path === '/api/password') {
        try {
          const body = await request.json();
          const curHash = await sha256Hex(body.currentPassword || '');
          if (curHash !== cfg.passwordHash) {
            return noCacheJson({ ok: false, error: 'رمز فعلی نادرست است.' }, 400);
          }
          const newPwd = String(body.newPassword || '');
          if (newPwd.length < 4) {
            return noCacheJson({ ok: false, error: 'رمز جدید باید حداقل ۴ کاراکتر باشد.' }, 400);
          }
          cfg.passwordHash = await sha256Hex(newPwd);
          await savePanelConfig(env, cfg);
          return noCacheJson({ ok: true });
        } catch {
          return noCacheJson({ ok: false, error: 'درخواست نامعتبر' }, 400);
        }
      }
    }

    return new Response('Not Found', { status: 404 });
  },
};
