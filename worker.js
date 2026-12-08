/**
 * Cloudflare Worker — Telegram Bot for WireGuard & DNS Generation
 * Stateless single-message UI · Zero user storage · Auto-configured Webhook
 */

const WG_COUNTRIES = [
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

const DNS_COUNTRIES = [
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

const WG_DNS_OPTIONS = [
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

function generateWireGuardConfig(name, countryValue, dnsSelected) {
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

  return { configText, endpoint: `${endpoint}:62050`, mtu, port };
}

function generateDnsCodes(countryValue) {
  const [ipv4Prefix, ipv6Prefix] = countryValue.split('|');
  const hex = () => Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0');
  const octet = () => Math.floor(Math.random() * 254) + 1;
  const ipv4 = `${ipv4Prefix}.${octet()}.${octet()}`;
  const t2 = `${ipv6Prefix}::${hex()}`;
  const ipv6Alpha = `${t2}:${hex()}:c`;
  const ipv6Beta = `${t2}:${hex()}:b`;
  return { ipv4, ipv6Alpha, ipv6Beta };
}

function buildGridRows(items, page, callbackPrefix) {
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const start = safePage * PAGE_SIZE;
  const slice = items.slice(start, start + PAGE_SIZE);
  const rows = [];

  for (let i = 0; i < slice.length; i += 2) {
    const row = [
      { text: slice[i].label, callback_data: `${callbackPrefix}:${start + i}` },
    ];
    if (slice[i + 1]) {
      row.push({
        text: slice[i + 1].label,
        callback_data: `${callbackPrefix}:${start + i + 1}`,
      });
    }
    rows.push(row);
  }

  return { rows, safePage, totalPages };
}

function buildPaginationRow(safePage, totalPages, pageCbPrefix) {
  const prevPage = safePage > 0 ? safePage - 1 : totalPages - 1;
  const nextPage = safePage < totalPages - 1 ? safePage + 1 : 0;
  return [
    { text: '◀️ قبلی', callback_data: `${pageCbPrefix}:${prevPage}` },
    { text: `صفحه ${safePage + 1} از ${totalPages}`, callback_data: 'noop' },
    { text: '▶️ بعدی', callback_data: `${pageCbPrefix}:${nextPage}` },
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
    reply_markup: { inline_keyboard: inlineKeyboard },
  });
  return sent.ok ? sent.result.message_id : msgId;
}

function getMainMenuView() {
  return {
    text:
      '🤖 <b>ربات تولید کانفیگ WireGuard و DNS</b>\n\n' +
      'لطفاً یکی از سرویس‌های زیر را انتخاب کنید:',
    keyboard: [
      [{ text: '🛡️ وایرگارد (WireGuard)', callback_data: 'm:wg' }],
      [{ text: '🌐 دی‌ان‌اس (DNS)', callback_data: 'm:dns' }],
    ],
  };
}

function getWgNamePromptView(errorText = '') {
  const prefix = errorText
    ? `❌ <b>${escapeHtml(errorText)}</b>\n\n`
    : '';
  return {
    text:
      `${prefix}🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۱ از ۳</b>\n\n` +
      'لطفاً یک نام برای کانفیگ خود ارسال کنید:\n' +
      '• کمتر از ۱۶ کاراکتر (۱ تا ۱۵ حرف)\n' +
      '• فقط حروف انگلیسی کوچک و بزرگ (a-z, A-Z) و اعداد (0-9)\n' +
      '• بدون فاصله (Space)',
    keyboard: [
      [{ text: '🎲 انتخاب نام تصادفی', callback_data: 'w:rn' }],
      [{ text: '🔙 بازگشت به منوی اصلی', callback_data: 'm:home' }],
    ],
  };
}

function getWgCountryView(name, page) {
  const { rows, safePage, totalPages } = buildGridRows(WG_COUNTRIES, page, `w:d:${name}`);
  // Note: buildGridRows produces `${callbackPrefix}:${idx}`, so let's map to `w:d:${name}:${idx}:0`
  const mappedRows = rows.map((row) =>
    row.map((btn) => ({ text: btn.text, callback_data: `${btn.callback_data}:0` }))
  );
  mappedRows.push(buildPaginationRow(safePage, totalPages, `w:c:${name}`));
  mappedRows.push([
    { text: '🔙 بازگشت (تغییر نام)', callback_data: 'm:wg' },
    { text: '🏠 منوی اصلی', callback_data: 'm:home' },
  ]);

  return {
    text:
      `🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۲ از ۳</b>\n\n` +
      `📝 نام کانفیگ: <code>${escapeHtml(name)}</code>\n` +
      `لطفاً کشور سرور مورد نظر را انتخاب کنید:`,
    keyboard: mappedRows,
  };
}

function getWgDnsView(name, cIdx, dPage) {
  const country = WG_COUNTRIES[cIdx] || WG_COUNTRIES[0];
  const { rows, safePage, totalPages } = buildGridRows(
    WG_DNS_OPTIONS,
    dPage,
    `w:r:${name}:${cIdx}`
  );
  rows.push(buildPaginationRow(safePage, totalPages, `w:d:${name}:${cIdx}`));
  rows.push([
    { text: '🔙 بازگشت (تغییر کشور)', callback_data: `w:c:${name}:${Math.floor(cIdx / PAGE_SIZE)}` },
    { text: '🏠 منوی اصلی', callback_data: 'm:home' },
  ]);

  return {
    text:
      `🛡️ <b>ساخت کانفیگ وایرگارد — مرحله ۳ از ۳</b>\n\n` +
      `📝 نام کانفیگ: <code>${escapeHtml(name)}</code>\n` +
      `🌍 کشور: <b>${escapeHtml(country.label)}</b>\n\n` +
      `لطفاً DNS مورد نظر خود را انتخاب کنید:`,
    keyboard: rows,
  };
}

function getWgConfirmView(name, cIdx, dIdx) {
  const country = WG_COUNTRIES[cIdx] || WG_COUNTRIES[0];
  const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];
  return {
    text:
      `🛡️ <b>تأیید و ساخت کانفیگ وایرگارد</b>\n\n` +
      `📝 نام فایل: <code>${escapeHtml(name)}.conf</code>\n` +
      `🌍 کشور: <b>${escapeHtml(country.label)}</b>\n` +
      `🧭 دی‌ان‌اس: <b>${escapeHtml(dns.label)}</b>\n` +
      `<code>${escapeHtml(dns.value)}</code>\n\n` +
      `برای ساخت و دریافت فایل کانفیگ روی دکمه زیر بزنید:`,
    keyboard: [
      [{ text: '⚡ ساخت کانفیگ', callback_data: `w:g:${name}:${cIdx}:${dIdx}` }],
      [{ text: '🔙 بازگشت (تغییر DNS)', callback_data: `w:d:${name}:${cIdx}:${Math.floor(dIdx / PAGE_SIZE)}` }],
      [{ text: '🏠 منوی اصلی', callback_data: 'm:home' }],
    ],
  };
}

function getDnsCountryListView(page) {
  const { rows, safePage, totalPages } = buildGridRows(DNS_COUNTRIES, page, 'd:s');
  rows.push(buildPaginationRow(safePage, totalPages, 'd:p'));
  rows.push([{ text: '🔙 بازگشت به منوی اصلی', callback_data: 'm:home' }]);

  return {
    text:
      `🌐 <b>تولید کد DNS اختصاصی</b>\n\n` +
      `لطفاً کشور مورد نظر خود را از لیست زیر انتخاب کنید:`,
    keyboard: rows,
  };
}

function getDnsSelectedView(cIdx) {
  const country = DNS_COUNTRIES[cIdx] || DNS_COUNTRIES[0];
  return {
    text:
      `🌐 <b>تولید کد DNS اختصاصی</b>\n\n` +
      `🏳️ کشور انتخاب شده:\n<b>${escapeHtml(country.label)}</b>\n\n` +
      `برای تولید آدرس‌های IPv4 و IPv6 روی دکمه «ساخت DNS» بزنید:`,
    keyboard: [
      [{ text: '⚡ ساخت DNS', callback_data: `d:g:${cIdx}` }],
      [{ text: '🔙 بازگشت به لیست کشورها', callback_data: `d:p:${Math.floor(cIdx / PAGE_SIZE)}` }],
      [{ text: '🏠 منوی اصلی', callback_data: 'm:home' }],
    ],
  };
}

function getDnsGeneratedView(cIdx) {
  const country = DNS_COUNTRIES[cIdx] || DNS_COUNTRIES[0];
  const { ipv4, ipv6Alpha, ipv6Beta } = generateDnsCodes(country.value);

  return {
    text:
      `🌐 <b>کدهای DNS تولید شده</b>\n\n` +
      `🏳️ <b>کشور:</b> ${escapeHtml(country.label)}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `🔹 <b>IPv4 Tunnel Address</b>\n` +
      `<code>${ipv4}</code>\n\n` +
      `🔹 <b>IPv6 Segment Alpha</b>\n` +
      `<code>${ipv6Alpha}</code>\n\n` +
      `🔹 <b>IPv6 Segment Beta</b>\n` +
      `<code>${ipv6Beta}</code>\n` +
      `━━━━━━━━━━━━━━━\n` +
      `👆 <i>برای کپی جداگانه هر کد، روی آن ضربه بزنید.</i>`,
    keyboard: [
      [{ text: '🔄 ساخت کد جدید', callback_data: `d:g:${cIdx}` }],
      [{ text: '🔙 بازگشت', callback_data: `d:s:${cIdx}` }],
      [{ text: '🏠 منوی اصلی', callback_data: 'm:home' }],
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
        const view = getWgDnsView(name, cIdx, dPage);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'r') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const view = getWgConfirmView(name, cIdx, dIdx);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'g') {
        const name = parts[2];
        const cIdx = Number(parts[3] || 0);
        const dIdx = Number(parts[4] || 0);
        const country = WG_COUNTRIES[cIdx] || WG_COUNTRIES[0];
        const dns = WG_DNS_OPTIONS[dIdx] || WG_DNS_OPTIONS[0];

        const { configText, endpoint, mtu, port } = generateWireGuardConfig(
          name,
          country.value,
          dns.value
        );

        await tgSendDocument(
          token,
          chatId,
          `${name}.conf`,
          configText,
          `📄 <b>کانفیگ وایرگارد:</b> <code>${escapeHtml(name)}.conf</code>\n` +
            `🌍 کشور: ${escapeHtml(country.label)}\n` +
            `🧭 DNS: ${escapeHtml(dns.label)}`
        );

        await renderSingleMessage(
          token,
          chatId,
          msgId,
          `✅ <b>فایل کانفیگ ساخته و ارسال شد!</b>\n\n` +
            `📄 فایل: <code>${escapeHtml(name)}.conf</code>\n` +
            `🌍 کشور: <b>${escapeHtml(country.label)}</b>\n` +
            `🧭 دی‌ان‌اس: <b>${escapeHtml(dns.label)}</b>\n` +
            `🔗 Endpoint: <code>${endpoint}</code>\n` +
            `⚙️ MTU: <code>${mtu}</code> · Port: <code>${port}</code>`,
          [
            [{ text: '🔄 ساخت مجدد کانفیگ', callback_data: `w:g:${name}:${cIdx}:${dIdx}` }],
            [
              { text: '🔙 بازگشت', callback_data: `w:r:${name}:${cIdx}:${dIdx}` },
              { text: '🏠 منوی اصلی', callback_data: 'm:home' },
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
      if (action === 's') {
        const cIdx = Number(parts[2] || 0);
        const view = getDnsSelectedView(cIdx);
        await renderSingleMessage(token, chatId, msgId, view.text, view.keyboard);
        return;
      }
      if (action === 'g') {
        const cIdx = Number(parts[2] || 0);
        const view = getDnsGeneratedView(cIdx);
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
    // Delete the user's text message to preserve the clean single-message interface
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

    // Fallback if user sends text outside name prompt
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
