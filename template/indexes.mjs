import { playground } from './playground.mjs'
import { packageHome } from './package.mjs'
import { readFileSync,writeFileSync,mkdirSync,copyFileSync } from 'node:fs'
import { join,dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { persian } from './persian.mjs'
import { home,header,footer,project } from './library.mjs'
const here=dirname(fileURLToPath(import.meta.url))
const read=name=>readFileSync(join(here,name),'utf8')
const data=name=>JSON.parse(read(name+'.json'))
const icons = (key,prefix) => `<link rel="icon" type="image/png" sizes="32x32" href="${prefix}library/marks/${key}-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="${prefix}library/marks/${key}.svg">
<link rel="apple-touch-icon" href="${prefix}library/marks/${key}-180.png">`
const init=`<script>try{if(localStorage.getItem('vitepress-theme-appearance')==='dark')document.documentElement.classList.add('dark')}catch{}</script>`
const head=(prefix,fa=false,sheet="site")=>`<link rel="stylesheet" href="/library/${sheet}.min.css">
<link rel="preload" href="/library/${fa?'persian':'TimelessSans-Medium-B9ojBKWm'}.woff2" as="font" type="font/woff2" crossorigin>
${init}
<script type="module">import {connect} from '/library/controls.js';connect()</script>`
const clean=markup=>markup.replace(/[ \t]+$/gm,'')
function render(path,meta,repo,body,about=''){
  const base=repo?'/'+repo+'/':'/'
  const alternates=['en','fa'].map(lang=>`<link rel="alternate" hreflang="${lang}" href="${base}${lang==='fa'?'fa/':''}">`).join('\n')
  for(const fa of [false,true]){
    const prefix=fa?'../':''
    const dir=fa?join(path,'fa'):path
    const content=fa?persian(body,repo):{...body,heading:repo?'Design lessons':'Developer resources'}
    const info=fa?`<!doctype html><html lang="fa" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${content.title} — Ardavan Shamroshan</title>
<meta name="description" content="${content.description}">
`:meta
    mkdirSync(dir,{recursive:true})
    writeFileSync(join(dir,'index.html'),`${info}${icons(project(repo),prefix)}
${alternates}
${head(prefix,fa)}
</head><body id="top"><div class="journal" dir="${fa?'rtl':'ltr'}">
${header(repo,fa?base:base+'fa/',fa)}
<main id="VPContent">${clean(home({...content,repo,about:fa&&about?read('about-fa.txt'):about}))}</main>
${footer(fa)}
</div></body></html>
`)
  }
}
export function renderHub(output) {
  render(output,read('meta.txt'),'',data('directory'),read('about.txt'))
  playground(output,icons,head)
}

export function renderPatterns(output) {
  render(output,`<!doctype html><html lang="en" dir="ltr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design Patterns · Developer library</title>
<meta name="description" content="Free System Design lessons and five runnable Python examples of SOLID principles.">
`,'designpatterns',data('patterns'))
}

export function packageIndex(repo, docs) {
  if (repo === 'filament-file-explorer') {
    const parts = join(docs,'_library')
    mkdirSync(parts,{ recursive:true })
    const sections = {
      head: head('',false,'filament'), header: header(repo),
      home: home({...data('filament'),repo,heading:'Plugin guides'}), footer: footer()
    }
    for (const [name,value] of Object.entries(sections)) {
      writeFileSync(join(parts,name+'.txt'),clean(value)+'\n')
    }
    copyFileSync(join(here,'adapters/filament_home.py'),join(docs,'_build.py'))
    return
  }
  const overrides = join(docs,'overrides')
  mkdirSync(join(overrides,'partials'), { recursive:true })
  copyFileSync(join(here,'adapters/python-home.html'),join(overrides,'main.html'))
  copyFileSync(join(here,'persian_docs.py'),join(docs,'../persian_docs.py'))
  for (const lang of ['en','fa']) {
    const fa = lang === 'fa'
    const content = header(repo,fa?'../':'fa/',fa) + home({...packageHome(repo,fa),repo}) + footer(fa)
    writeFileSync(join(overrides,'partials/journal-'+lang+'.html'),clean(content)+'\n')
  }
}
