export interface SelectOption {
  value: string;
  label: string;
}

export interface WireGuardResult {
  configText: string;
  fileName: string;
  endpoint: string;
  addressV4: string;
  addressV6: string;
  mtu: number;
  port: number;
  privateKey: string;
  publicKey: string;
  preSharedKey: string;
  dns41: string;
  dns61: string;
  dns62: string;
}

export interface DnsResult {
  countryLabel: string;
  ipv4: string;
  ipv6Alpha: string;
  ipv6Beta: string;
}

export const WG_COUNTRIES: SelectOption[] = [
  { value: '5.160|2a00:94c1:abcd', label: '🇮🇷 ایران [Iran] 『🅿🆁🅾』' },
  { value: '80.128|2001:608:1a2b', label: '🇩🇪 آلمان [Germany] 『🅿🆁🅾』' },
  { value: '3.45|2600:1405:7b9c', label: '🇺🇸 آمریکا [United States] 『🅿🆁🅾』' },
  { value: '145.12|2a03:4001:5d6e', label: '🇳🇱 هلند [Netherlands] 『🅿🆁🅾』' },
  { value: '39.50|2400:f001:1234', label: '🇵🇰 پاکستان [Pakistan] 『🅿🆁🅾』' },
  { value: '94.200|2a02:fd41:beef', label: '🇦🇪 امارات [UAE] 『🅿🆁🅾』' },
  { value: '37.224|2a05:3201:cafe', label: '🇸🇦 عربستان [Saudi Arabia] 『🅿🆁🅾』' },
  { value: '37.236|2a02:fc01:1b2c', label: '🇮🇶 عراق [Iraq] 『🅿🆁🅾』' },
  { value: '37.240|2a02:aa20:abcd', label: '🇧🇭 بحرین [Bahrain] 『🅿🆁🅾』' },
  { value: '82.178|2a02:bb30:1234', label: '🇴🇲 عمان [Oman] 『🅿🆁🅾』' },
  { value: '41.32|2a02:ee20:5566', label: '🇪🇬 مصر [Egypt] 『🅿🆁🅾』' },
  { value: '78.100|2a02:cc30:7788', label: '🇶🇦 قطر [Qatar] 『🅿🆁🅾』' },
  { value: '78.160|2a02:ff01:3344', label: '🇹🇷 ترکیه [Turkey] 『🅿🆁🅾』' },
  { value: '151.38|2a02:d481:7788', label: '🇮🇹 ایتالیا [Italy] 『🅿🆁🅾』' },
  { value: '24.48|2607:f8b1:99aa', label: '🇨🇦 کانادا [Canada] 『🅿🆁🅾』' },
  { value: '84.208|2a03:b001:55cc', label: '🇳🇴 نروژ [Norway] 『🅿🆁🅾』' },
  { value: '85.224|2a00:c801:77dd', label: '🇸🇪 سوئد [Sweden] 『🅿🆁🅾』' },
  { value: '3.0|2001:4', label: '🇺🇸 آمریکا [United States]' },
  { value: '5.56|2001:df0', label: '🇩🇪 آلمان [Germany]' },
  { value: '5.48|2a01:e0a', label: '🇫🇷 فرانسه [France]' },
  { value: '1.33|2404:7a80', label: '🇯🇵 ژاپن [Japan]' },
  { value: '1.224|2406:3000', label: '🇰🇷 کرهجنوبی [South Korea]' },
  { value: '51.140|2a00:23c7', label: '🇬🇧 بریتانیا [United Kingdom]' },
  { value: '24.114|2607:fea8', label: '🇨🇦 کانادا [Canada]' },
  { value: '1.120|2400:7a80', label: '🇦🇺 استرالیا [Australia]' },
  { value: '49.32|2405:201', label: '🇮🇳 هند [India]' },
  { value: '45.224|2804:14d0', label: '🇧🇷 برزیل [Brazil]' },
  { value: '5.160|2a06:5880', label: '🇮🇷 ایران [Iran]' },
  { value: '102.135|2403:abcd', label: '🇳🇬 نیجریه [Nigeria]' },
  { value: '186.0|2800:800', label: '🇲🇽 مکزیک [Mexico]' },
  { value: '2.16|2a02:a00', label: '🇮🇹 ایتالیا [Italy]' },
  { value: '37.112|2a02:2f0', label: '🇪🇸 اسپانیا [Spain]' },
  { value: '88.228|2a02:ff0', label: '🇹🇷 ترکیه [Turkey]' },
  { value: '41.41|2c0f:fc00', label: '🇪🇬 مصر [Egypt]' },
  { value: '103.4|2400:adc0', label: '🇵🇰 پاکستان [Pakistan]' },
  { value: '89.64|2a02:2788', label: '🇵🇱 لهستان [Poland]' },
  { value: '82.76|2a02:2f8', label: '🇷🇴 رومانی [Romania]' },
  { value: '91.192|2a00:1e8', label: '🇺🇦 اوکراین [Ukraine]' },
  { value: '105.0|2c0f:fe00', label: '🇿🇦 آفریقای جنوبی [South Africa]' },
  { value: '112.198|2406:300', label: '🇵🇭 فیلیپین [Philippines]' },
  { value: '119.42|2405:4800', label: '🇹🇭 تایلند [Thailand]' },
  { value: '171.224|2402:800', label: '🇻🇳 ویتنام [Vietnam]' },
  { value: '36.66|2401:2c00', label: '🇮🇩 اندونزی [Indonesia]' },
  { value: '175.136|2401:3c00', label: '🇲🇾 مالزی [Malaysia]' },
  { value: '91.144|2a03:5c0', label: '🇷🇺 روسیه [Russia]' },
  { value: '5.112|2a03:4400', label: '🇨🇭 سوئیس [Switzerland]' },
  { value: '213.75|2a00:1ca0', label: '🇳🇱 هلند [Netherlands]' },
  { value: '79.136|2a02:168', label: '🇸🇪 سوئد [Sweden]' },
  { value: '84.208|2a00:801', label: '🇳🇴 نروژ [Norway]' },
  { value: '84.248|2a02:2808', label: '🇫🇮 فنلاند [Finland]' },
  { value: '62.197|2a02:168', label: '🇨🇿 چک [Czech Republic]' },
  { value: '92.249|2a02:120', label: '🇭🇺 مجارستان [Hungary]' },
  { value: '95.34|2a02:586', label: '🇬🇷 یونان [Greece]' },
  { value: '91.199|2a02:ed0', label: '🇮🇱 اسرائیل [Israel]' },
  { value: '37.151|2a03:6f0', label: '🇰🇼 کویت [Kuwait]' },
  { value: '185.1|2a02:30', label: '🇶🇦 قطر [Qatar]' },
  { value: '94.200|2a02:5e0', label: '🇸🇦 عربستان [Saudi Arabia]' },
  { value: '185.32|2a03:2880', label: '🇦🇪 امارات [UAE]' },
  { value: '27.116|2400:7c00', label: '🇸🇬 سنگاپور [Singapore]' },
  { value: '188.44|2a0c:980', label: '🇱🇧 لبنان [Lebanon]' },
  { value: '31.9|2a02:ccc', label: '🇮🇶 عراق [Iraq]' },
  { value: '176.192|2a0a:400', label: '🇸🇾 سوریه [Syria]' },
  { value: '212.5|2a02:404', label: '🇦🇷 آرژانتین [Argentina]' },
  { value: '190.83|2801:1f0', label: '🇨🇴 کلمبیا [Colombia]' },
  { value: '179.60|2801:14', label: '🇨🇱 شیلی [Chile]' },
  { value: '95.58|2a09:880', label: '🇰🇿 قزاقستان [Kazakhstan]' },
];

export const DNS_COUNTRIES: SelectOption[] = [
  { value: '5.160|2a00:94c1:abcd', label: '🇮🇷 ایران [Iran] 『🅿🆁🅾』' },
  { value: '80.128|2001:608:1a2b', label: '🇩🇪 آلمان [Germany] 『🅿🆁🅾』' },
  { value: '3.45|2600:1405:7b9c', label: '🇺🇸 آمریکا [United States] 『🅿🆁🅾』' },
  { value: '145.12|2a03:4001:5d6e', label: '🇳🇱 هلند [Netherlands] 『🅿🆁🅾』' },
  { value: '39.50|2400:f001:1234', label: '🇵🇰 پاکستان [Pakistan] 『🅿🆁🅾』' },
  { value: '94.200|2a02:fd41:beef', label: '🇦🇪 امارات [UAE] 『🅿🆁🅾』' },
  { value: '37.224|2a05:3201:cafe', label: '🇸🇦 عربستان [Saudi Arabia] 『🅿🆁🅾』' },
  { value: '37.236|2a02:fc01:1b2c', label: '🇮🇶 عراق [Iraq] 『🅿🆁🅾』' },
  { value: '37.240|2a02:aa20:abcd', label: '🇧🇭 بحرین [Bahrain] 『🅿🆁🅾』' },
  { value: '82.178|2a02:bb30:1234', label: '🇴🇲 عمان [Oman] 『🅿🆁🅾』' },
  { value: '41.32|2a02:ee20:5566', label: '🇪🇬 مصر [Egypt] 『🅿🆁🅾』' },
  { value: '78.100|2a02:cc30:7788', label: '🇶🇦 قطر [Qatar] 『🅿🆁🅾』' },
  { value: '78.160|2a02:ff01:3344', label: '🇹🇷 ترکیه [Turkey] 『🅿🆁🅾』' },
  { value: '151.38|2a02:d481:7788', label: '🇮🇹 ایتالیا [Italy] 『🅿🆁🅾』' },
  { value: '24.48|2607:f8b1:99aa', label: '🇨🇦 کانادا [Canada] 『🅿🆁🅾』' },
  { value: '84.208|2a03:b001:55cc', label: '🇳🇴 نروژ [Norway]' },
  { value: '85.224|2a00:c801:77dd', label: '🇸🇪 سوئد [Sweden] 『🅿🆁🅾』' },
  { value: '3.0|2001:4', label: '🇺🇸 آمریکا (رایگان) [United States (Free)]' },
  { value: '5.56|2001:df0', label: '🇩🇪 آلمان (رایگان) [Germany (Free)]' },
  { value: '5.48|2a01:e0a', label: '🇫🇷 فرانسه [France]' },
  { value: '1.33|2404:7a80', label: '🇯🇵 ژاپن [Japan]' },
  { value: '1.224|2406:3000', label: '🇰🇷 کره جنوبی [South Korea]' },
  { value: '51.140|2a00:23c7', label: '🇬🇧 بریتانیا [United Kingdom]' },
  { value: '24.114|2607:fea8', label: '🇨🇦 کانادا (رایگان) [Canada (Free)]' },
  { value: '1.120|2400:7a80', label: '🇦🇺 استرالیا [Australia]' },
  { value: '49.32|2405:201', label: '🇮🇳 هند [India]' },
  { value: '45.224|2804:14d0', label: '🇧🇷 برزیل [Brazil]' },
  { value: '5.160|2a06:5880', label: '🇮🇷 ایران (رایگان) [Iran (Free)]' },
  { value: '102.135|2403:abcd', label: '🇳🇬 نیجریه [Nigeria]' },
  { value: '186.0|2800:800', label: '🇲🇽 مکزیک [Mexico]' },
  { value: '2.16|2a02:a00', label: '🇮🇹 ایتالیا (رایگان) [Italy (Free)]' },
  { value: '37.112|2a02:2f0', label: '🇪🇸 اسپانیا [Spain]' },
  { value: '88.228|2a02:ff0', label: '🇹🇷 ترکیه (رایگان) [Turkey (Free)]' },
  { value: '41.41|2c0f:fc00', label: '🇪🇬 مصر (رایگان) [Egypt (Free)]' },
  { value: '103.4|2400:adc0', label: '🇵🇰 پاکستان (رایگان) [Pakistan (Free)]' },
  { value: '89.64|2a02:2788', label: '🇵🇱 لهستان [Poland]' },
  { value: '82.76|2a02:2f8', label: '🇷🇴 رومانی [Romania]' },
  { value: '91.192|2a00:1e8', label: '🇺🇦 اوکراین [Ukraine]' },
  { value: '105.0|2c0f:fe00', label: '🇿🇦 آفریقای جنوبی [South Africa]' },
  { value: '112.198|2406:300', label: '🇵🇭 فیلیپین [Philippines]' },
  { value: '119.42|2405:4800', label: '🇹🇭 تایلند [Thailand]' },
  { value: '171.224|2402:800', label: '🇻🇳 ویتنام [Vietnam]' },
  { value: '36.66|2401:2c00', label: '🇮🇩 اندونزی [Indonesia]' },
  { value: '175.136|2401:3c00', label: '🇲🇾 مالزی [Malaysia]' },
  { value: '91.144|2a03:5c0', label: '🇷🇺 روسیه [Russia]' },
  { value: '5.112|2a03:4400', label: '🇨🇭 سوئیس [Switzerland]' },
  { value: '213.75|2a00:1ca0', label: '🇳🇱 هلند (رایگان) [Netherlands (Free)]' },
  { value: '79.136|2a02:168', label: '🇸🇪 سوئد (رایگان) [Sweden (Free)]' },
  { value: '84.208|2a00:801', label: '🇳🇴 نروژ (رایگان) [Norway (Free)]' },
  { value: '84.248|2a02:2808', label: '🇫🇮 فنلاند [Finland]' },
  { value: '62.197|2a02:168', label: '🇨🇿 جمهوری چک [Czech Republic]' },
  { value: '92.249|2a02:120', label: '🇭🇺 مجارستان [Hungary]' },
  { value: '95.34|2a02:586', label: '🇬🇷 یونان [Greece]' },
  { value: '91.199|2a02:ed0', label: '🇮🇱 اسرائیل [Israel]' },
  { value: '37.151|2a03:6f0', label: '🇰🇼 کویت [Kuwait]' },
  { value: '185.1|2a02:30', label: '🇶🇦 قطر (رایگان) [Qatar (Free)]' },
  { value: '94.200|2a02:5e0', label: '🇸🇦 عربستان (رایگان) [Saudi Arabia (Free)]' },
  { value: '185.32|2a03:2880', label: '🇦🇪 امارات (رایگان) [UAE (Free)]' },
  { value: '27.116|2400:7c00', label: '🇸🇬 سنگاپور [Singapore]' },
  { value: '188.44|2a0c:980', label: '🇱🇧 لبنان [Lebanon]' },
  { value: '31.9|2a02:ccc', label: '🇮🇶 عراق (رایگان) [Iraq (Free)]' },
  { value: '176.192|2a0a:400', label: '🇸🇾 سوریه [Syria]' },
  { value: '212.5|2a02:404', label: '🇦🇷 آرژانتین [Argentina]' },
  { value: '190.83|2801:1f0', label: '🇨🇴 کلمبیا [Colombia]' },
  { value: '179.60|2801:14', label: '🇨🇱 شیلی [Chile]' },
  { value: '95.58|2a09:880', label: '🇰🇿 قزاقستان [Kazakhstan]' },
];

export const WG_DNS_OPTIONS: SelectOption[] = [
  { value: '78.157.32.202', label: '𝑺𝒉𝒆𝒍𝒕𝒆𝒓 ᴘʀɪᴍᴀʀʏ' },
  { value: '78.157.32.205', label: '𝑺𝒉𝒆𝒍𝒕𝒆𝒓 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '8.8.8.8, dns.google, google.com', label: '𝑮𝒐𝒐𝒈𝒍𝒆 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '8.8.4.4, dns.google, google.com', label: '𝑮𝒐𝒐𝒈𝒍𝒆 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '1.1.1.1, cloudflare-dns.com, cloudflare.com', label: '𝑪𝒍𝒐𝒖𝒅𝒇𝒍𝒂𝒓𝒆 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '1.0.0.1, cloudflare-dns.com, cloudflare.com', label: '𝑪𝒍𝒐𝒖𝒅𝒇𝒍𝒂𝒓𝒆 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '9.9.9.9, dns.quad9.net, quad9.net', label: '𝑸𝒖𝒂𝒅9 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '149.112.112.112, dns.quad9.net, quad9.net', label: '𝑸𝒖𝒂𝒅9 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '208.67.222.222, doh.opendns.com, opendns.com', label: '𝑶𝒑𝒆𝒏 𝑫𝒏𝒔 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '208.67.220.220, doh.opendns.com, opendns.com', label: '𝑶𝒑𝒆𝒏 𝑫𝒏𝒔 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '94.140.14.14, dns.adguard-dns.com, adguard.com', label: '𝑨𝒅 𝑮𝒖𝒂𝒓𝒅 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '94.140.15.15, dns.adguard-dns.com, adguard.com', label: '𝑨𝒅 𝑮𝒖𝒂𝒓𝒅 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '78.157.42.100, electrotm.org', label: '𝑬𝒍𝒆𝒄𝒕𝒓𝒐 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '78.157.42.101, electrotm.org', label: '𝑬𝒍𝒆𝒄𝒕𝒓𝒐 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '10.202.10.10, radar.local', label: '𝑹𝒂𝒅𝒂𝒓 ᵖʳᵒ ᴘʀɪᴍᴀʀʏ' },
  { value: '10.202.10.11, radar.local', label: '𝑹𝒂𝒅𝒂𝒓 ᵖʳᵒ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '114.114.114.114', label: '114𝑫𝒏𝒔 ᴘʀɪᴍᴀʀʏ' },
  { value: '114.114.115.115', label: '114𝑫𝒏𝒔 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '223.5.5.5', label: '𝑨𝒍𝒊 𝑫𝒏𝒔 ᴘʀɪᴍᴀʀʏ' },
  { value: '223.6.6.6', label: '𝑨𝒍𝒊 𝑫𝒏𝒔 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '101.226.4.6', label: '𝑫𝒏𝒔 𝑺𝒑𝒂𝒊 ᴘʀɪᴍᴀʀʏ' },
  { value: '218.30.118.6', label: '𝑫𝒏𝒔 𝑺𝒑𝒂𝒊 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '119.29.29.29', label: '𝑫𝒏𝒔𝑷𝒐𝒅 𝒑𝒖𝒃𝒍𝒊𝒄𝑫𝒏𝒔+ ᴘʀɪᴍᴀʀʏ' },
  { value: '119.28.28.28', label: '𝑫𝒏𝒔𝑷𝒐𝒅 𝒑𝒖𝒃𝒍𝒊𝒄𝑫𝒏𝒔+ sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '216.146.35.35', label: '𝑫𝒚𝒏 ᴘʀɪᴍᴀʀʏ' },
  { value: '216.146.36.36', label: '𝑫𝒚𝒏 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '156.154.70.1', label: '𝑵𝒆𝒖𝒔𝒕𝒂𝒓 ᴘʀɪᴍᴀʀʏ' },
  { value: '156.154.71.1', label: '𝑵𝒆𝒖𝒔𝒕𝒂𝒓 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '199.85.126.10', label: '𝑵𝒐𝒓𝒕𝒐𝒏 ᴘʀɪᴍᴀʀʏ' },
  { value: '199.85.127.10', label: '𝑵𝒐𝒓𝒕𝒐𝒏 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '8.8.8.8', label: '𝑮𝒐𝒐𝒈𝒍𝒆 ᴘʀɪᴍᴀʀʏ' },
  { value: '8.8.4.4', label: '𝑮𝒐𝒐𝒈𝒍𝒆 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '1.1.1.1', label: '𝑪𝒍𝒐𝒖𝒅𝒇𝒍𝒂𝒓𝒆 ᴘʀɪᴍᴀʀʏ' },
  { value: '1.0.0.1', label: '𝑪𝒍𝒐𝒖𝒅𝒇𝒍𝒂𝒓𝒆 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '9.9.9.9', label: '𝑸𝒖𝒂𝒅9 ᴘʀɪᴍᴀʀʏ' },
  { value: '149.112.112.112', label: '𝑸𝒖𝒂𝒅9 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '208.67.222.222', label: '𝑶𝒑𝒆𝒏 𝑫𝒏𝒔 ᴘʀɪᴍᴀʀʏ' },
  { value: '208.67.220.220', label: '𝑶𝒑𝒆𝒏 𝑫𝒏𝒔 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '94.140.14.14', label: '𝑨𝒅 𝑮𝒖𝒂𝒓𝒅 ᴘʀɪᴍᴀʀʏ' },
  { value: '94.140.15.15', label: '𝑨𝒅 𝑮𝒖𝒂𝒓𝒅 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '78.157.42.100', label: '𝑬𝒍𝒆𝒄𝒕𝒓𝒐 ᴘʀɪᴍᴀʀʏ' },
  { value: '78.157.42.101', label: '𝑬𝒍𝒆𝒄𝒕𝒓𝒐 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '10.202.10.10', label: '𝑹𝒂𝒅𝒂𝒓 ᴘʀɪᴍᴀʀʏ' },
  { value: '10.202.10.11', label: '𝑹𝒂𝒅𝒂𝒓 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '77.88.8.8', label: '𝒀𝒂𝒏𝒅𝒆𝒙 ᴘʀɪᴍᴀʀʏ' },
  { value: '77.88.8.1', label: '𝒀𝒂𝒏𝒅𝒆𝒙 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '84.200.69.80', label: '𝑫𝒏𝒔 𝑾𝒂𝒕𝒄𝒉 ᴘʀɪᴍᴀʀʏ' },
  { value: '84.200.70.40', label: '𝑫𝒏𝒔 𝑾𝒂𝒕𝒄𝒉 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '178.22.122.100', label: '𝑺𝒉𝒆𝒄𝒂𝒏 ᴘʀɪᴍᴀʀʏ' },
  { value: '185.51.200.2', label: '𝑺𝒉𝒆𝒄𝒂𝒏 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '185.55.226.26', label: '𝑩𝒆𝒈𝒛𝒂𝒓 ᴘʀɪᴍᴀʀʏ' },
  { value: '185.55.225.25', label: '𝑩𝒆𝒈𝒛𝒂𝒓 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '209.244.0.3', label: '𝑳𝒆𝒗𝒆𝒍3 ᴘʀɪᴍᴀʀʏ' },
  { value: '209.244.0.4', label: '𝑳𝒆𝒗𝒆𝒍3 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '4.2.2.1', label: '𝑳𝒆𝒗𝒆𝒍3 ᴄʟᴀsɪᴄ『1』' },
  { value: '4.2.2.2', label: '𝑳𝒆𝒗𝒆𝒍3 ᴄʟᴀsɪᴄ『2』' },
  { value: '4.2.2.3', label: '𝑳𝒆𝒗𝒆𝒍3 ᴄʟᴀsɪᴄ『3』' },
  { value: '4.2.2.4', label: '𝑳𝒆𝒗𝒆𝒍3 ᴄʟᴀsɪᴄ『4』' },
  { value: '4.2.2.5', label: '𝑳𝒆𝒗𝒆𝒍3 ᴄʟᴀsɪᴄ『5』' },
  { value: '4.2.2.6', label: '𝑳𝒆𝒗𝒆𝒍3 ᴄʟᴀsɪᴄ『6』' },
  { value: '74.82.42.42', label: '𝑯𝒖𝒓𝒓𝒊𝒄𝒂𝒏𝒆 𝑬𝒍𝒆𝒄𝒕𝒓𝒊𝒄 ᴘʀɪᴍᴀʀʏ' },
  { value: '66.220.18.42', label: '𝑯𝒖𝒓𝒓𝒊𝒄𝒂𝒏𝒆 𝑬𝒍𝒆𝒄𝒕𝒓𝒊𝒄 sᴇᴄᴏɴᴅᴀʀʏ' },
  { value: '103.86.96.100', label: '𝑵𝒐𝒓𝒅 𝑫𝒏𝒔 ᴘʀɪᴍᴀʀʏ' },
  { value: '103.86.99.100', label: '𝑵𝒐𝒓𝒅 𝑫𝒏𝒔 sᴇᴄᴏɴᴅᴀʀʏ' },
];

export const CONFIG_NAME_REGEX = /^[A-Za-z0-9]{1,15}$/;

export function validateConfigName(raw: string): { valid: boolean; reason?: string; sanitized: string } {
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
  if (!CONFIG_NAME_REGEX.test(sanitized)) {
    return { valid: false, reason: 'فقط از حروف انگلیسی (a-z, A-Z) و اعداد انگلیسی (0-9) استفاده کنید.', sanitized };
  }
  return { valid: true, sanitized };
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

export function generateWireGuardConfig(
  name: string,
  countryValue: string,
  dnsSelected: string
): WireGuardResult {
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

  const configText =
    `[Interface]\n` +
    `PrivateKey = ${privateKey}\n` +
    `Address = ${addressV4}, ${addressV6}\n` +
    `MTU = ${mtu}\n` +
    `ListenPort = ${port}\n` +
    `DNS = ${dnsSelected}, ${dns41}, ${dns61}, ${dns62}\n` +
    `DNS = ${seekV4}, ${seekV6}\n\n` +
    `[Peer]\n` +
    `PublicKey = ${publicKey}\n` +
    `PersistentKeepalive = 25\n` +
    `PreSharedKey = ${preSharedKey}\n` +
    `Endpoint = ${endpoint}:62050\n` +
    `AllowedIPs = ${allowed1}, ${aloowed2}\n`;

  return {
    configText,
    fileName: `${name}.conf`,
    endpoint: `${endpoint}:62050`,
    addressV4,
    addressV6,
    mtu,
    port,
    privateKey,
    publicKey,
    preSharedKey,
    dns41,
    dns61,
    dns62,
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

export function generateDnsCodes(country: SelectOption): DnsResult {
  const [ipv4Prefix, ipv6Prefix] = country.value.split('|');
  const ipv4 = `${ipv4Prefix}.${randomOctet()}.${randomOctet()}`;
  const t2 = `${ipv6Prefix}::${hex4()}`;
  const ipv6Alpha = `${t2}:${hex4()}:c`;
  const ipv6Beta = `${t2}:${hex4()}:b`;
  return {
    countryLabel: country.label,
    ipv4,
    ipv6Alpha,
    ipv6Beta,
  };
}
