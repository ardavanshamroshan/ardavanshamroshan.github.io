import { build } from 'vitepress'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { projects } from './library.mjs'
import { packages } from './breadcrumbs.mjs'
import { renderHub, renderPatterns, packageIndex } from './indexes.mjs'
import { assets } from './bundles.mjs'

const kit = resolve(import.meta.dirname, '..')
const hub = 'ardavanshamroshan.github.io'
const repo = process.argv[2] || hub
if (repo !== hub && !Object.hasOwn(projects, repo)) throw Error('Unknown site')
const source = resolve(process.argv[3] || (repo === hub ? kit : join(kit,'..',repo)))
const output = join(kit,'dist',repo)
const stage = join(kit,'.build',repo)
const root = join(stage,'reader')
const emit = (file,content) => {
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,content)
}
const copy = (from,to,filter) => cpSync(from,to,{ recursive:true,filter })
const content = name => copy(join(source,name),join(output,name))
const mark = dest => copy(join(kit,'library/marks'),join(dest,'library/marks'))

function directory() {
  for (const name of readdirSync(kit)) {
    if (['assets','engineering-playground','catalog','getting-started','plugins','rules','skills','workflows'].includes(name)
        || /^(?:favicon.*|404.html|apple-touch-icon.png)$/.test(name)) content(name)
  }
  copy(join(kit,'library'), join(output,'library'), file => !/\.(css|js)$/.test(file))
  assets(join(output,'library'))
  renderHub(output)
}

async function preparePackage() {
  const docs = join(stage,'docs')
  const plugin = repo === 'filament-file-explorer'
  mark(docs)
  packageIndex(repo, docs)
  if (plugin) {
    copy(join(source,'docs/images'),join(docs,'images'))
    copy(join(source,'reader/guide'),join(root,'guide'))
  } else {
    for (const name of ['en','fa','assets']) copy(join(source,'docs',name),join(docs,name))
    copy(join(kit,'template/adapters',repo+'.yml'),join(stage,'mkdocs.yml'))
  }
  process.env.BOOK = repo
  const adapter = plugin ? await import('./adapters/filament.mjs') : await import('./adapters/python.mjs')
  adapter.prepare()
  const dest = plugin ? docs : join(stage,'site')
  copy(dest,output, file => !['_build.py','_library','overrides'].includes(basename(file)))
  emit(join(root,'book.ts'),'export default ' + JSON.stringify(adapter.book))
}

function prepareCourse() {
  const dir = join(source,repo.startsWith('database-') ? 'docs-site' : 'docs')
  const pages = join(root,'pages')
  copy(dir,pages, file => !['.vitepress','node_modules','library','scripts','book.ts'].includes(basename(file)))
  copy(join(dir,'book.ts'),join(root,'book.ts'))
  if (repo === 'ai-skills') copy(join(source,'scripts/catalog.json'),join(stage,'scripts/catalog.json'))
  else copy(join(dir,'access'),join(root,'access'))
}

async function reader() {
  mkdirSync(root,{recursive:true})
  process.chdir(root)
  if (packages.includes(repo)) await preparePackage()
  else prepareCourse()
  // Resolve the original source files directly. The staging tree owns only content.
  const config = join(root,'.vitepress/config.mts')
  const theme = join(root,'.vitepress/theme/index.js')
  emit(config, `import { config } from '${relative(dirname(config),join(kit,'template/config.mjs'))}'
import book from '../book.ts'
export default config('${repo}', book)\n`)
  emit(theme, `export { default } from '${relative(dirname(theme),join(kit,'template/index.js'))}'\n`)
  await build('.')
  copy(join(root,'.vitepress/dist'),output)
  mark(output)
}

if (!existsSync(source)) throw Error('Missing source directory ' + source)
for (const dir of [stage,output]) rmSync(dir,{recursive:true,force:true})
mkdirSync(output,{recursive:true})
if (repo === hub) directory()
else if (repo === 'designpatterns') {
  copy(join(source,'pages/404.html'), join(output,'404.html'))
  mark(output)
  renderPatterns(output)
} else await reader()
emit(join(output,'.nojekyll'),'')
console.log('Built',repo)
