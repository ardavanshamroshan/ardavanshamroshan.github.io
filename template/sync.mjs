// Manual build only. No commits, pushes, workflow dispatches or changes to sibling checkouts.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { projects } from './library.mjs'

const hub = 'ardavanshamroshan.github.io'
const sites = process.argv.includes('--hub-only') ? [hub] : [hub,...Object.keys(projects)]
for (const site of sites) {
  execFileSync(process.execPath,[join(import.meta.dirname,'build.mjs'),site],{stdio:'inherit'})
}
