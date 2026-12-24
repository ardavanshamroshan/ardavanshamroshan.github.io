import { playground } from './playground.mjs'
import { bundle, controls } from './bundles.mjs'
// Run from a checkout alongside the course repositories. Nothing is fetched at build time.
import { readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync } from 'node:fs'
import { join,dirname,resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { persian } from './persian.mjs'
import { ancestry, breadcrumb } from './breadcrumbs.mjs'
import { home,header,footer,project } from './library.mjs'
const here=dirname(fileURLToPath(import.meta.url))
const hub=resolve(here,'..')
const sibling=name=>resolve(hub,'..',name)
const read=name=>readFileSync(join(here,name),'utf8')
const data=name=>JSON.parse(read(name+'.json'))
const icons = (key,prefix) => `<link rel="icon" type="image/png" sizes="32x32" href="${prefix}library/marks/${key}-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="${prefix}library/marks/${key}.svg">
<link rel="apple-touch-icon" href="${prefix}library/marks/${key}-180.png">`
const init=`<script>try{if(localStorage.getItem('vitepress-theme-appearance')==='dark')document.documentElement.classList.add('dark')}catch{}</script>`
const head=(prefix='',fa=false)=>`<link rel="stylesheet" href="${prefix}library/site.min.css?v=fa2">
<link rel="preload" href="/library/${fa?'persian':'TimelessSans-Medium-B9ojBKWm'}.woff2" as="font" type="font/woff2" crossorigin>
${init}
<script type="module">import {connect} from '${prefix || './'}library/controls.js?v=fa2';connect()</script>`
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
const common=['library.css','compact.css','persian.css']
controls(join(hub,'library'),read('controls.mjs'))
bundle(join(hub,'library'),common)
render(hub,read('meta.txt'),'',data('directory'),read('about.txt'))
playground(hub,icons,head)
if(process.argv.includes('--hub-only'))process.exit(0)
const copy=(dest,entries=common)=>{
  const dir=join(dest,'library')
  cpSync(join(hub,'library'),dir,{recursive:true})
  if(entries!==common)bundle(dir,entries)
}
const patterns=join(sibling('designpatterns'),'pages')
copy(patterns)
render(patterns,`<!doctype html><html lang="en" dir="ltr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design Patterns · Developer library</title>
<meta name="description" content="Free System Design lessons and five runnable Python examples of SOLID principles.">
`,'designpatterns',data('patterns'))
for(const repo of ['database-engineering-fundumentals','system-design','ai-skills']){
  const root=join(sibling(repo),repo.startsWith('database-')?'docs-site':'docs')
  const theme=join(root,'.vitepress/theme')
  copy(join(root,'public'),['reader-theme.css',...common])
  for(const name of ['Layout.vue','directory.json','persian.mjs','paths.css','breadcrumbs.mjs','library.mjs','controls.mjs','bidi.mjs'])
    copyFileSync(join(here,name),join(theme,name))
}
const plugin='filament-file-explorer'
const docs=join(sibling(plugin),'docs')
copy(docs,['library.css','reader-theme.css'])
const parts=join(docs,'_library')
mkdirSync(parts,{recursive:true})
for(const [name,value] of Object.entries({
  guideTrail:breadcrumb([...ancestry(plugin,false),[data('filament').title,'../'],['Reference','../#reference']],'Overview'),
  guideGroups:JSON.stringify(Object.fromEntries(data('filament').sections.flatMap(section=>
    section.items.map(item=>[item[3].split('#')[1],[section.tab,section.id]])))),
  head:head(),guide:head('../'),header:header(plugin),home:home({...data('filament'),repo:plugin,heading:'Plugin guides'}),footer:footer()
}))writeFileSync(join(parts,name+'.txt'),clean(value)+'\n')
import {packageHome} from './package.mjs'
for(const name of ['pydd','pydump']){
  const root=join(sibling(name),'docs')
  copy(root,['library.css','../stylesheets/library.css','compact.css','persian.css'])
  copyFileSync(join(here,'persian_docs.py'),join(sibling(name),'persian_docs.py'))
  for(const lang of ['en','fa']){
    const fa=lang==='fa'
    const base='/'+name+(fa?'/fa/':'/')
    const parents=[...ancestry(name,fa),[name,base]]
    const groups=packageHome(name,fa).sections.map(({id,tab,items},index)=>{
      const paths=items.map(item=>item[3])
      return `{% ${index?'elif':'if'} path in ${JSON.stringify(paths)} %}\n`+
        breadcrumb([...parents,[tab,base+'#'+id]],'{{ page.title | e }}',fa)
    })
    const fallback=breadcrumb(parents,"{{ page.title | e if page else '404' }}",fa)
    const trails=`{% set path = page.url.removeprefix('fa/') if page else '' %}\n${groups.join('\n')}\n{% else %}\n${fallback}\n{% endif %}\n`
    writeFileSync(join(root,'overrides/partials/trail-'+lang+'.html'),trails)
    const content=header(name,fa?'../':'fa/',fa)+home({...packageHome(name,fa),repo:name})+footer(fa)
    writeFileSync(join(root,'overrides/partials/journal-'+lang+'.html'),clean(content)+'\n')
  }
}
