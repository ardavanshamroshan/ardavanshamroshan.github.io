import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'

// Use the existing VitePress toolchain when available. A standalone checkout
// can still flatten the imports with Node alone.
const require = createRequire(import.meta.url)
let esbuild
try {
  esbuild = require(require.resolve('esbuild', { paths: [import.meta.dirname, join(import.meta.dirname, '../../system-design')] }))
} catch (e) {
  if (e.code !== 'MODULE_NOT_FOUND') throw e
}
const compact = (code, loader) => esbuild
  ? esbuild.transformSync(code, { loader, minify:true, target:'es2022' }).code
  : code

export function bundle(dir, entries) {
  const seen = new Set()
  function expand(name) {
    if (seen.has(name)) return ''
    seen.add(name)
    return readFileSync(join(dir,name),'utf8')
      .replace(/@import url\("\.\/([\w.-]+\.css)"\);/g,(_,file)=>expand(file))
  }
  writeFileSync(join(dir,'site.min.css'),compact(entries.map(expand).join('\n'),'css'))
}

export function controls(dir, source) {
  writeFileSync(join(dir,'controls.js'),compact(source,'js'))
}
