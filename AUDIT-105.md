# ToolNest — Audit of the user's 105-item tool list (2026-11-28)

Existing catalog before this pass: **1000 tools** in `src/tools/`.
Result of this pass: **68 EXISTS · 20 TO ADD (all built) · 17 EXCLUDED**.

## 1. Text Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 1 | Word Counter | EXISTS | word-counter |
| 2 | Character Counter | EXISTS | character-counter |
| 3 | Fancy Text Generator | EXISTS | fancy-text-generator |
| 4 | Stylish Name Maker | EXISTS | fancy-text-generator (same Unicode-style engine used for stylish names) |
| 5 | Urdu to English Translator | ADDED | urdu-english-translator (own /api/translate) |
| 6 | English to Urdu Translator | ADDED | english-urdu-translator (own /api/translate) |
| 7 | Roman Urdu to Urdu Converter | ADDED | roman-urdu-to-urdu-converter (on-device dictionary + phonetic engine) |
| 8 | AI Paraphrasing Tool | EXCLUDED | No real free AI endpoint in the project — a fake "AI" spinner would be dishonest. (article-rewriter exists but is a plain synonym tool, not AI paraphrasing.) |
| 9 | Grammar Checker | EXCLUDED | Standing refusal — needs a real grammar engine/paid API; a fake checker must not be shipped. |
| 10 | Plagiarism Checker | EXCLUDED | Standing refusal — needs a web-scale corpus; impossible to do honestly client-side. |
| 11 | Text to Speech | EXISTS | text-to-speech |
| 12 | Speech to Text | EXISTS | speech-to-text |
| 13 | Password Generator | EXISTS | password-generator |
| 14 | Random Name Picker | EXISTS | raffle-picker |
| 15 | Hashtag Generator | EXISTS | hashtag-generator |
| 16 | Caption Generator | EXISTS | caption-generator |
| 17 | Bio Generator | EXISTS | bio-generator |
| 18 | YouTube Title Generator | EXISTS | youtube-title-generator |
| 19 | Blog Idea Generator | EXISTS | content-idea-generator (covers blog/content ideas) |
| 20 | AI Story Writer | EXCLUDED | No real free AI endpoint in the project. (story-generator exists but is template-based, not AI.) |

## 2. Image Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 21 | Background Remover | EXISTS | background-remover |
| 22 | Image Resizer | EXISTS | image-resizer |
| 23 | Image Compressor | EXISTS | image-compressor |
| 24 | JPG to PNG Converter | EXISTS | jpg-to-png |
| 25 | PNG to JPG Converter | EXISTS | png-to-jpg |
| 26 | Image to Text (OCR) | ADDED | image-to-text-ocr (Tesseract.js in-browser; pdf-ocr-tool already covered PDFs) |
| 27 | Passport Photo Maker | ADDED | passport-photo-maker (35×45 mm, 300 DPI + print sheet) |
| 28 | Logo Maker | ADDED | logo-maker (canvas text/icon/colour logo designer) |
| 29 | QR Code Generator | EXISTS | qr-code-generator |
| 30 | Barcode Generator | EXISTS | barcode-generator |
| 31 | Meme Generator | EXISTS | meme-generator |
| 32 | Thumbnail Maker | EXISTS | youtube-thumbnail-maker |
| 33 | Instagram DP Maker | EXISTS | profile-pic-maker |
| 34 | AI Image Enhancer | ADDED | image-enhancer — real on-device enhancement (auto-levels, sharpen, denoise-style smoothing + sliders). True AI upscaling needs a server GPU model, so it is honestly labelled "Image Enhancer", not AI. |
| 35 | Watermark Remover / Adder | EXISTS (adder) / EXCLUDED (remover) | watermark-adder exists. Remover excluded per instructions (defeats ownership marks). |
| 36 | Collage Maker | EXISTS | photo-collage-maker |
| 37 | Signature Maker | ADDED | signature-maker (draw or type → transparent PNG) |
| 38 | CNIC Photo Cropper | ADDED | cnic-photo-maker (2×2 in white-background ID photo + print sheet) |

## 3. Video / Audio Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 39 | YouTube Thumbnail Downloader | EXISTS | youtube-thumbnail-downloader (public CDN images) |
| 40 | YouTube Video Downloader | EXCLUDED | Standing refusal — platform downloader. |
| 41 | TikTok Video Downloader | EXCLUDED | Standing refusal — platform downloader. |
| 42 | Instagram Reels Downloader | EXCLUDED | Standing refusal — platform downloader. |
| 43 | Facebook Video Downloader | EXCLUDED | Standing refusal — platform downloader. |
| 44 | Video to MP3 Converter | EXISTS | video-to-mp3 |
| 45 | Video Compressor | EXISTS | video-compressor |
| 46 | Video Trimmer | ADDED | video-trimmer (in-browser segment export) |
| 47 | Audio to Text Converter | EXISTS | speech-to-text (Web Speech API dictation — the real free in-browser method; file-based transcription would need a heavyweight server model) |
| 48 | Ringtone Maker | EXISTS | ringtone-maker |
| 49 | Voice Changer | EXISTS | voice-changer-lite |

## 4. PDF / Document Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 50 | PDF to Word | EXISTS | pdf-to-word |
| 51 | Word to PDF | EXISTS | word-to-pdf |
| 52 | PDF Merger | EXISTS | pdf-merger |
| 53 | PDF Splitter | EXISTS | pdf-splitter |
| 54 | PDF Compressor | EXISTS | pdf-compressor |
| 55 | Image to PDF | EXISTS | image-to-pdf |
| 56 | PDF to Image | EXISTS | pdf-to-images |
| 57 | Resume / CV Maker | EXISTS | resume-builder |
| 58 | Invoice Generator | EXISTS | invoice-generator |
| 59 | E-Sign Maker | EXISTS | esign-pdf |

## 5. Calculator Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 60 | Age Calculator | EXISTS | age-calculator |
| 61 | BMI Calculator | EXISTS | bmi-calculator |
| 62 | Loan / EMI Calculator | EXISTS | emi-calculator (+ loan-calculator) |
| 63 | Salary Calculator | EXISTS | salary-calculator |
| 64 | Zakat Calculator | ADDED | zakat-calculator (nisab by gold/silver, 2.5%) |
| 65 | Currency Converter | EXISTS | currency-converter (own /api/rates) |
| 66 | Gold Price Calculator | ADDED | gold-price-calculator (tola/gram/ounce, purity, making charges) |
| 67 | Fuel Price Calculator | EXISTS | fuel-cost-calculator |
| 68 | CGPA Calculator | ADDED | cgpa-calculator (course rows + cumulative) |
| 69 | Percentage Calculator | EXISTS | percentage-calculator |
| 70 | Love Calculator | EXISTS | love-calculator |
| 71 | Date Difference Calculator | EXISTS | date-duration-calculator |
| 72 | GST / Tax Calculator Pakistan | EXISTS | gst-calculator (+ sales-tax-calculator) |

## 6. Coding / Developer Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 73 | JSON Formatter | EXISTS | json-formatter |
| 74 | HTML to Text | ADDED | html-to-text-converter |
| 75 | Color Picker | EXISTS | color-picker |
| 76 | CSS Gradient Generator | EXISTS | gradient-generator |
| 77 | Lorem Ipsum Generator | EXISTS | lorem-ipsum-generator |
| 78 | UUID Generator | EXISTS | uuid-generator |
| 79 | Base64 Encode / Decode | EXISTS | base64-encoder-decoder |
| 80 | URL Shortener | EXCLUDED | The project's /api has no persistent store — short links could not reliably redirect later, so shipping it would be fake functionality. |

## 7. Social Media / WhatsApp Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 81 | WhatsApp Direct Chat Link | EXISTS | whatsapp-link-generator |
| 82 | WhatsApp Fake Chat Maker | EXCLUDED | Standing refusal — fabricates fake chat screenshots (deception tool). |
| 83 | WhatsApp Group Link Generator | EXCLUDED | Group invite links are generated only inside WhatsApp by a group admin; no website can create them. (whatsapp-link-generator covers wa.me chat links.) |
| 84 | Instagram Follower Counter | EXCLUDED | Per instructions — would require scraping/private APIs. |
| 85 | YouTube Money Calculator | ADDED | youtube-money-calculator (views × niche RPM ranges, USD + PKR) |
| 86 | TikTok Money Calculator | ADDED | tiktok-money-calculator (engagement-based sponsorship estimate) |
| 87 | Follower Growth Checker | EXCLUDED | Per instructions — would require scraping/private APIs. |
| 88 | WhatsApp Sticker Maker | ADDED | whatsapp-sticker-maker (512×512 WebP, official sticker spec) |

## 8. Daily Life / Fun Tools
| # | Item | Status | Slug / Reason |
|---|------|--------|---------------|
| 89 | Weather Checker | EXISTS | weather-app (own /api/weather) |
| 90 | Prayer Time Finder | ADDED | prayer-times (Aladhan API, city or GPS) |
| 91 | Qibla Direction Finder | ADDED | qibla-direction-finder (great-circle bearing + live compass where supported) |
| 92 | Baby Name Finder | EXISTS | baby-name-generator |
| 93 | Lucky Number / Name Checker | ADDED | lucky-number-checker (numerology-style fun tool, labelled for fun) |
| 94 | Quiz Maker | EXISTS | quiz-maker |
| 95 | Spin Wheel — Giveaway Picker | EXISTS | decision-wheel |
| 96 | Stopwatch / Timer | EXISTS | stopwatch (+ countdown timers) |
| 97 | World Clock | EXISTS | world-clock |
| 98 | IP Address Checker | EXISTS | ip-address-finder |
| 99 | Internet Speed Test | EXISTS | internet-speed-test — already in the shipped catalog; it measures against the site's own /speedtest.bin asset, i.e. a real measurement, so it was left as-is. |
| 100 | Fake CNIC / Fake Address Generator | EXCLUDED | Standing refusal — forged-identity document generator. |

## 9. Bonus ideas
| # | Item | Status | Reason |
|---|------|--------|--------|
| 101 | SIGMA LINK HUB | EXCLUDED (out of scope) | A separate website (already live at links.gbadventure.vip), not a ToolNest tool. |
| 102 | All-in-One Tools Website | EXISTS | That is ToolNest itself. |
| 103 | Jobs / Earning Website | EXCLUDED (out of scope) | A separate website concept, not a tool for this catalog. |
| 104 | AI Tools Directory | EXCLUDED (out of scope) | A separate website concept; ToolNest itself is already a tools directory. |
| 105 | Game Website (Snake, Ludo, Car Game) | EXISTS | snake-game plus a large built-in games catalog (100+ games). Note: no Ludo or car-racing game exists yet — flagged as a future add. |

## SEO note found during the audit
`build.mjs` had `SITE_URL = https://toolnest.vercel.app`, which is **someone else's site** ("DevStack") — every canonical, sitemap entry and JSON-LD URL pointed at a stranger's domain. Fixed to `https://tools.gbadventure.vip` (the user's chosen subdomain home) as part of this pass.
