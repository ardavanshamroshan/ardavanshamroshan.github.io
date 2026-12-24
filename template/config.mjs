import { cpSync } from 'node:fs'
import { join } from 'node:path'
import { markdown } from './markdown.mjs'
import { persianMarkdown } from './bidi.mjs'
import { project } from './library.mjs'
import themes from './themes.json' with { type: 'json' }

const search = { provider: 'local', options: {
  detailedView: true, disableQueryPersistence: true,
  locales: { fa: { translations: {
    button: { buttonText: 'جستجو', buttonAriaLabel: 'جستجو' },
    modal: {
      displayDetails: 'نمایش جزئیات', resetButtonTitle: 'پاک کردن',
      backButtonTitle: 'بازگشت', noResultsText: 'نتیجه‌ای نبود',
      footer: { selectText: 'انتخاب', navigateText: 'جابه‌جایی', closeText: 'بستن' }
    }
  } } }
} }
const persianLabels = {
  darkModeSwitchLabel: 'ظاهر', lightModeSwitchTitle: 'حالت روشن', darkModeSwitchTitle: 'حالت تاریک',
  sidebarMenuLabel: 'منو', returnToTopLabel: 'بازگشت به بالا', langMenuLabel: 'تغییر زبان',
  lastUpdated: { text: 'آخرین به‌روزرسانی' }, docFooter: { prev: 'قبلی', next: 'بعدی' }
}

export function config(repo, book, standalone = false) {
  const base = '/' + repo + '/'
  const key = project(repo)
  const mark = base + 'library/marks/' + key
  const github = 'https://github.com/ardavanshamroshan/' + repo
  const root = 'https://ardavanshamroshan.github.io' + base
  const locale = ({ title, description, sidebar, nav }, fa = false) => ({
    title, description: description || title + ' documentation',
    lang: fa ? 'fa-IR' : 'en-US', dir: fa ? 'rtl' : 'ltr', label: fa ? 'فارسی' : 'English',
    themeConfig: {
      siteTitle: title, sidebar, nav: nav || [{ text: 'GitHub', link: github }],
      outline: { label: fa ? 'در این صفحه' : 'On this page', level: [2,3] },
      ...(fa ? persianLabels : {})
    }
  })
  return {
    srcDir: standalone ? '.' : 'pages',
    srcExclude: ['public/**','node_modules/**'],
    ...(standalone && key === 'data' ? {outDir: '../docs'} : {}),
    vite: {
      ssr: {noExternal:['developer-library']},
      optimizeDeps: {exclude:['developer-library']},
    },
    buildEnd({srcDir, outDir, pages}) {
      markdown(repo, srcDir, outDir, pages)
      cpSync(join(import.meta.dirname,'../library/marks'), join(outDir,'library/marks'), {recursive:true})
    },
    assetsDir: 'reader-assets', base, title: book.title,
    description: book.description || book.title + ' documentation',
    appearance: 'light', cleanUrls: true, router: { prefetchLinks: false },
    ignoreDeadLinks: repo === 'ai-skills',
    head: [
      ['link', { rel: 'stylesheet', href: '/library/reader.min.css' }],
      ['link', { rel: 'icon', href: mark + '-32.png', sizes: '32x32' }],
      ['link', { rel: 'icon', href: mark + '.svg', type: 'image/svg+xml' }],
      ['link', { rel: 'apple-touch-icon', href: mark + '-180.png' }],
      ['meta', { name: 'theme-color', content: themes[key].accent[0] }],
      ...(book.image ? [
        ['meta', { property: 'og:image', content: root + book.image }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
      ] : [])
    ],
    transformHead({ pageData }) {
      if (pageData.isNotFound) return []
      const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
      const links = [['link', { rel: 'canonical', href: root + path }]]
      if (book.fa) {
        for (const lang of ['en', 'fa']) {
          const href = root + (lang === 'fa' ? 'fa/' : '') + path.replace(/^fa\//, '')
          links.push(['link', { rel: 'alternate', hreflang: lang, href }])
        }
      }
      return links
    },
    locales: { root: locale(book), ...(book.fa ? { fa: locale(book.fa, true) } : {}) },
    themeConfig: {
      logo: '/library/marks/' + key + '.svg', search,
      socialLinks: [{ icon: 'github', link: github }]
    },
    markdown: {
      config: persianMarkdown, lineNumbers: true,
      theme: { light: 'github-light-high-contrast', dark: 'github-dark' }
    }
  }
}
