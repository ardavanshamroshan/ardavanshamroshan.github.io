<script setup>
import { readerTrail, packages } from './breadcrumbs.mjs'
import DefaultTheme from 'vitepress/theme-without-fonts'
import { useData, withBase } from 'vitepress'
import { computed, onMounted, onUnmounted, ref, watch, nextTick } from 'vue'
import { navigation, header, footer, course, project } from './library.mjs'
import { connect, syncHeading } from './controls.mjs'

const { Layout } = DefaultTheme
const { lang, page, frontmatter, isDark, site, theme } = useData()
const fa = computed(() => lang.value.startsWith('fa'))
const isHome = computed(() => frontmatter.value.layout === 'home')
const base = withBase('/')
const repo = base.split('/').filter(Boolean).pop()
const isPackage = packages.includes(repo)
const patternLesson = computed(() => repo==='system-design' && /^(?:fa\/)?design\/(?:design-patterns\.md|principles\.md|gof\/)/.test(page.value.relativePath))
const courseUrl = computed(() => patternLesson.value ? (fa.value?'/designpatterns/fa/':'/designpatterns/') : withBase(fa.value ? '/fa/' : '/'))
const trail = computed(() => readerTrail(repo, withBase(fa.value ? '/fa/' : '/'),
  theme.value.siteTitle || site.value.title, page.value, fa.value, theme.value.sidebar, patternLesson.value))
const indexLabel = computed(() => isPackage
  ? (fa.value ? 'فهرست مستندات' : 'Package index')
  : (fa.value ? 'فهرست درس‌ها' : 'Course index'))
const trackLabel = computed(() => isPackage
  ? (fa.value ? 'بسته‌ها' : 'Packages')
  : (fa.value ? 'دوره‌ها' : 'Courses'))
const alternate = computed(() => {
  if (page.value.isNotFound || !site.value.locales?.fa) return ''
  const path = page.value.relativePath.replace(/^fa\//,'').replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  return withBase((fa.value ? '/' : '/fa/') + path)
})
// Reader tabs always land inside a lesson. Patterns shares the Systems build.
const activeTrack = computed(() => patternLesson.value ? 'patterns' : project(repo))
const tracks = isPackage ? [
  ['filament','File Explorer','File Explorer','/filament-file-explorer/guide/explorer/'],
  ['pydd','pydd','pydd','/pydd/getting-started/'],
  ['pydump','pydump','pydump','/pydump/getting-started/']
] : [
  ['data', 'Data', 'داده', '/database-engineering-fundumentals/fundamentals/'],
  ['systems', 'Systems', 'سیستم', '/system-design/labs/notification'],
  ['patterns', 'Patterns', 'الگوها', '/system-design/design/design-patterns'],
  ['ai', 'AI Skills', 'هوش مصنوعی', '/ai-skills/getting-started']
]
function lesson(path) {
  return fa.value ? path.replace(/^\/(system-design|ai-skills|pydd|pydump)\//,'/$1/fa/') : path
}
function refreshIcon() {
  const links=document.querySelectorAll('head link[rel="icon"],head link[rel="apple-touch-icon"]')
  for(const link of links) {
    const next=link.href.replace(/\/marks\/[a-z]+(?=-|\.)/, '/marks/'+activeTrack.value)
    if(next!==link.href)link.href=next
  }
}
const mobileTarget=ref(null)
let disconnect,media
function positionTabs(){
  mobileTarget.value=media?.matches && !isHome.value ? document.querySelector('.VPLocalNav .container') : null
}
onMounted(() => {
  refreshIcon()
  media=window.matchMedia('(max-width:959px)')
  media.addEventListener('change',positionTabs)
  positionTabs()
  disconnect = connect({
    switchTheme: () => { isDark.value = !isDark.value },
    searchDocs: () => document.querySelector('.VPNavBarSearch button')?.click()
  })
})
watch(()=>page.value.relativePath,()=>nextTick(()=>{positionTabs();refreshIcon();syncHeading()}))
onUnmounted(() => {disconnect?.();media?.removeEventListener('change',positionTabs)})
function closeSidebar(event) {
  if (event.target.closest('.VPSidebar.open a[href]')) document.querySelector('.VPBackdrop')?.click()
}
function choose(event){
  const next=event.target.value
  if(next)location.assign(next)
}
const copied=ref('')
async function copyMarkdown(){
  try{
    const source = await fetch(withBase('/reader-source/' + page.value.relativePath))
    if (!source.ok) throw Error(source.statusText)
    await navigator.clipboard.writeText(await source.text())
    copied.value=fa.value?'کپی شد':'Copied'
  }catch{copied.value=fa.value?'کپی نشد':'Copy unavailable'}
  setTimeout(()=>{copied.value=''},1800)
}
</script>

<template>
  <Layout :data-project="activeTrack" :class="{ 'journal-page':isHome, 'pattern-reader':patternLesson }" @click.capture="closeSidebar">
    <template #home-hero-before>
      <div class="journal" :dir="fa?'rtl':'ltr'">
        <div v-html="header(repo,alternate,fa)" />
        <div v-html="course(frontmatter,base,fa)" />
        <div v-html="footer(fa)" />
      </div>
    </template>
    <template #nav-bar-content-before>
      <nav class="VPNavBarMenu library-links" :aria-label="fa?'کتابخانهٔ توسعه‌دهنده':'Developer library'" v-html="navigation(fa,repo)" />
    </template>
    <template #nav-bar-content-after>
      <a class="reader-study-link" :href="courseUrl" target="_self">{{ indexLabel }}</a>
    </template>
    <template #doc-before>
      <div class="lang-tabs">
        <Teleport :disabled="!mobileTarget" :to="mobileTarget || 'body'">
          <nav class="reader-doc-controls" :aria-label="trackLabel">
            <a v-for="[key,en,ir,path] in tracks" :key="key" class="reader-track" :data-tone="key"
               :aria-current="activeTrack===key?'page':undefined" target="_self" :href="lesson(path)">{{ fa?ir:en }}</a>
            <label v-if="alternate" class="reader-edition-select">
              <select :aria-label="fa?'تغییر زبان':'Language'" @change="choose"><option value="">{{ fa?'فارسی':'English' }}</option><option :value="alternate">{{ fa?'English':'فارسی' }}</option></select>
            </label>
          </nav>
        </Teleport>
      </div>
      <div v-html="trail" />
    </template>
    <template #not-found>
      <main class="missing-page"><div v-html="trail" /><h1>404</h1>
        <a :href="courseUrl">{{ indexLabel }}</a>
      </main>
    </template>
    <template #aside-outline-before>
      <button class="reader-markdown" @click="copyMarkdown">{{ copied || (fa?'کپی مارک‌داون':'Copy as markdown') }}</button>
    </template>
  </Layout>
</template>
