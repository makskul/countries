import Aura from '@primevue/themes/aura'

const publicCacheRule = {
  headers: {
    // Кэш на Vercel CDN живёт 1 час (3600 сек), ещё 24 часа может отдаваться устаревшим, пока в фоне обновляется
    'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  app: {
    head: {
      link: [
        // Hero images come from Unsplash: open the connection early to shave time off LCP.
        { rel: 'preconnect', href: 'https://images.unsplash.com', crossorigin: '' },
      ],
      script: [
        {
          // Travelpayouts (Emerald/LinkSwitcher): load on first interaction, or ~4s after page load,
          // so its ~60 requests do not compete with the page itself.
          innerHTML: `(function(){var d=0;function l(){if(d)return;d=1;var s=document.createElement("script");s.async=1;s.src='https://emrld.ltd/NTQ1NzIx.js?t=545721';document.head.appendChild(s);}['scroll','mousemove','pointerdown','touchstart','keydown'].forEach(function(n){addEventListener(n,l,{once:true,passive:true});});addEventListener('load',function(){setTimeout(l,4000);});})();`,
          'data-noptimize': '1',
          'data-cfasync': 'false',
        },
      ],
    },
  },
  devtools: { enabled: true },
  modules: ['@nuxtjs/i18n', '@primevue/nuxt-module', '@nuxtjs/supabase', '@pinia/nuxt', '@nuxtjs/sitemap'],
  i18n: {
    locales: [
      { code: 'uk', name: 'Українська', language: 'uk-UA', file: 'uk/index.ts' },
      { code: 'en', name: 'English',    language: 'en-US', file: 'en/index.ts' },
      { code: 'ru', name: 'Русский',    language: 'ru-RU', file: 'ru/index.ts' },
    ],
    defaultLocale: 'uk',
    restructureDir: 'app',
    langDir: 'locales/',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'nv_locale',
      redirectOn: 'root',
      fallbackLocale: 'uk',
    },
  },
  css: [
    'primeicons/primeicons.css',
    '@fontsource/inter/400.css',
    '@fontsource/inter/500.css',
    '@fontsource/inter/600.css',
    '@fontsource/manrope/700.css',
    '@fontsource/manrope/800.css',
    '~/assets/styles/tokens.css',
    '~/assets/styles/primevue.css',
    '~/assets/styles/global.css',
  ],
  primevue: {
    options: {
      theme: {
        preset: Aura,
        options: { darkModeSelector: false },
        extend: {
          semantic: {
            primary: {
              50:  '#EEEDFE',
              100: '#CECBF6',
              200: '#AFA9EC',
              300: '#9088E5',
              400: '#7F77DD',
              500: '#534AB7',
              600: '#4840A0',
              700: '#3C3489',
              800: '#2E2870',
              900: '#26215C',
            },
            colorScheme: {
              light: {
                rating: {
                  icon: {
                    active: { color: '#EF9F27' },
                    hover:  { color: '#EF9F27' },
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  site: {
    url: 'https://triplandr.com'
  },
  sitemap: {
    // Static pages
    urls: [
      { loc: '/',          changefreq: 'weekly',  priority: 1.0, lastmod: '2026-07-08' },
      { loc: '/countries', changefreq: 'weekly',  priority: 0.9, lastmod: '2026-07-08' },
      { loc: '/compare',   changefreq: 'monthly', priority: 0.7, lastmod: '2026-07-08' },
      { loc: '/about',     changefreq: 'monthly', priority: 0.5, lastmod: '2026-07-08' },
      { loc: '/rules',     changefreq: 'monthly', priority: 0.4, lastmod: '2026-07-08' },
      { loc: '/privacy',   changefreq: 'monthly', priority: 0.4, lastmod: '2026-07-08' },
    ],
    // Dynamic pages from Supabase — fetched at build/runtime
    sources: [
      '/api/sitemap-urls',
    ],
  },
  // Public pages: ISR on Vercel, regenerated at most every 5 min, so most visits skip the
  // Supabase queries. (`swr: 300` was NOT expiring on Vercel: pages stayed cached for hours.)
  // Admin, account and API stay uncached.
  routeRules: {
    '/': publicCacheRule,
    '/en': publicCacheRule,
    '/ru': publicCacheRule,
    '/countries': publicCacheRule,
    '/country/**': publicCacheRule,
    '/en/country/**': publicCacheRule,
    '/ru/country/**': publicCacheRule,
    '/blog': publicCacheRule,
    '/en/blog': publicCacheRule,
    '/ru/blog': publicCacheRule,
    '/blog/**': publicCacheRule,
    '/en/blog/**': publicCacheRule,
    '/ru/blog/**': publicCacheRule,
  },
  supabase: {
    redirect: false,
    redirectOptions: {
      login: '/login',
      callback: '/auth/callback',
      exclude: [
        '/',
        '/countries',
        '/country/**',
        '/compare/**',
        '/review/**',
        '/about/**',
        '/login',
        '/auth/callback',
        '/admin/login',
        '/admin/**',
      ],
    },
  },
  runtimeConfig: {
    telegramBotToken:      process.env.TELEGRAM_BOT_TOKEN      || '',
    telegramAdminChatId:   process.env.TELEGRAM_ADMIN_CHAT_ID  || '',
    supabaseWebhookSecret: process.env.SUPABASE_WEBHOOK_SECRET || '',
    supabaseServiceKey:    process.env.SUPABASE_SERVICE_KEY    || '',
    resendApiKey:          process.env.RESEND_API_KEY          || '',
    resendFromEmail:       process.env.RESEND_FROM_EMAIL       || 'Triplandr <hello@triplandr.com>',
    adminEmail:            process.env.ADMIN_EMAIL             || '',
    reviewClaimSecret:     process.env.REVIEW_CLAIM_SECRET     || '',
    public: {
      supabaseUrl: process.env.SUPABASE_URL || '',
      supabaseKey: process.env.SUPABASE_KEY || '',
      /** Plausible site domain, e.g. triplandr.com — set NUXT_PUBLIC_PLAUSIBLE_DOMAIN */
      plausibleDomain: process.env.NUXT_PUBLIC_PLAUSIBLE_DOMAIN || '',
      /** Optional Sentry DSN — client error capture only when set */
      sentryDsn: process.env.NUXT_PUBLIC_SENTRY_DSN || '',
    }
  }
})
