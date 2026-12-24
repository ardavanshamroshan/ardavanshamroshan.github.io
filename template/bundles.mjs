import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { transformSync } from 'esbuild'
import { themeCSS } from './themes.mjs'

const source = name => readFileSync(join(import.meta.dirname,'../library',name), 'utf8')
function bundle(entries) {
  const seen = new Set()
  function expand(name) {
    if (seen.has(name)) return ''
    seen.add(name)
    return source(name).replace(/@import url\("\.\/([\w.-]+\.css)"\);/g, (_,file) => expand(file))
  }
  const css = entries.map(expand).join('\n') + '\n' + themeCSS()
  return transformSync(css, { loader: 'css', minify: true, target: 'es2022' }).code
}

export function assets(dir) {
  const common = ['library.css','compact.css','persian.css']
  const controls = readFileSync(join(import.meta.dirname,'controls.mjs'),'utf8')
  writeFileSync(join(dir,'controls.js'), transformSync(controls, { minify:true, target:'es2022' }).code)
  writeFileSync(join(dir,'site.min.css'), bundle(common))
  writeFileSync(join(dir,'reader.min.css'), bundle(['reader-theme.css','exercises.css',...common]))
  writeFileSync(join(dir,'python.min.css'), bundle(['library.css','python-home.css','compact.css','persian.css']))
  writeFileSync(join(dir,'filament.min.css'), bundle(['library.css','reader-theme.css','filament-home.css','compact.css','persian.css']))
}
