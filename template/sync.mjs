// Run from a checkout alongside the course repositories. Nothing is fetched at build time.
import { readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync } from 'node:fs'
import { join,dirname,resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { home,header,footer,project } from './library.mjs'
const here=dirname(fileURLToPath(import.meta.url))
const hub=resolve(here,'..')
const sibling=name=>resolve(hub,'..',name)
const read=name=>readFileSync(join(here,name),'utf8')
const data=name=>JSON.parse(read(name+'.json'))
const icons = key => `<link rel="icon" type="image/png" sizes="32x32" href="library/marks/${key}-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="library/marks/${key}.svg">
<link rel="apple-touch-icon" href="library/marks/${key}-180.png">`
const init=`<script>try{if(localStorage.getItem('vitepress-theme-appearance')==='dark')document.documentElement.classList.add('dark')}catch{}</script>`
const head=(prefix='')=>`<link rel="stylesheet" href="${prefix}library/library.css?v=compact">
${init}
<script type="module">import {connect} from '${prefix || './'}library/controls.js?v=compact';connect()</script>`
const clean=markup=>markup.replace(/[ \t]+$/gm,'')
const render=(path,meta,repo,body,about='')=>writeFileSync(join(path,'index.html'),`${meta}${icons(project(repo))}
${head()}
<link rel="stylesheet" href="library/compact.css">
</head><body id="top"><div class="journal">
${header(repo)}
<main id="VPContent">${clean(home({...body,repo,about,heading:repo?'Design lessons':'Developer resources'}))}</main>
${footer()}
</div></body></html>
`)
copyFileSync(join(here,'controls.mjs'),join(hub,'library/controls.js'))
render(hub,read('meta.txt'),'',data('directory'),read('about.txt'))
if(process.argv.includes('--hub-only'))process.exit(0)
const copy=dest=>cpSync(join(hub,'library'),join(dest,'library'),{recursive:true})
const patterns=join(sibling('designpatterns'),'pages')
copy(patterns)
render(patterns,`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design Patterns · Developer library</title>
<meta name="description" content="Free System Design lessons and five runnable Python examples of SOLID principles.">
`,'designpatterns',data('patterns'))
for(const repo of ['database-engineering-fundumentals','system-design','ai-skills']){
  const root=join(sibling(repo),repo.startsWith('database-')?'docs-site':'docs')
  const theme=join(root,'.vitepress/theme')
  copy(join(root,'public'))
  for(const name of ['Layout.vue','paths.css','library.mjs','controls.mjs'])
    copyFileSync(join(here,name),join(theme,name))
}
const plugin='filament-file-explorer'
const docs=join(sibling(plugin),'docs')
copy(docs)
const parts=join(docs,'_library')
mkdirSync(parts,{recursive:true})
for(const [name,value] of Object.entries({
  head:head(),guide:head('../'),header:header(plugin),home:home({...data('filament'),repo:plugin,heading:'Plugin guides'}),footer:footer()
}))writeFileSync(join(parts,name+'.txt'),clean(value)+'\n')
import {packageHome} from './package.mjs'
for(const name of ['pydd','pydump']){
  const root=join(sibling(name),'docs')
  copy(root)
  for(const lang of ['en','fa']){
    const fa=lang==='fa'
    const content=header(name,fa?'../':'fa/',fa)+home({...packageHome(name,fa),repo:name})+footer(fa)
    writeFileSync(join(root,'overrides/partials/journal-'+lang+'.html'),clean(content)+'\n')
  }
}
