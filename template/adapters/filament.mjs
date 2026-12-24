import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'

const output = '../docs'
function group(section, text, topics) {
  return {
    text, section, collapsed: false,
    items: topics.map(([slug, text]) => ({ text, link: '/guide/' + slug + '/' }))
  }
}
const groups = [
  group('start', 'Setup', [['installation', 'Installation'], ['configuration', 'Configuration']]),
  group('components', 'Components', [
    ['explorer', 'Explorer'], ['files-table', 'Files table'], ['form-picker', 'Form picker']
  ]),
  group('reference', 'Reference', [
    ['authorization', 'Authorization'], ['helpers', 'Helpers & usage'], ['overview', 'Overview']
  ])
]
export const book = {
  title: 'Filament File Explorer',
  image: 'images/cover.png',
  sidebar: [...groups, {
    text: 'Resources', collapsed: false, items: [
      { text: 'Packagist', link: 'https://packagist.org/packages/ardavan/filament-file-explorer' },
      { text: 'Author', link: 'https://ardavanshamroshan.ir/' }
    ]
  }]
}
export function prepare() {
  execFileSync('python3', ['../docs/_build.py'], { stdio: 'inherit' })
  const slugs = groups.flatMap(group => group.items.map(item => item.link.split('/')[2]))
  for (const slug of slugs) {
    mkdirSync('pages/guide/' + slug, { recursive: true })
    copyFileSync('guide/' + slug + '.md', 'pages/guide/' + slug + '/index.md')
  }
  // Support the original hash router and the older standalone .html URLs.
  const legacy = output + '/guide/'
  mkdirSync(legacy, { recursive: true })
  const redirect = (target, script = '') => `<!doctype html>
<html lang="en"><meta charset="utf-8"><title>File Explorer guide</title>
${script}<meta http-equiv="refresh" content="0;url=./${target}/">
<a href="./${target}/">Open guide</a></html>\n`
  for (const slug of [...slugs, 'explorer-page']) {
    writeFileSync(legacy + slug + '.html', redirect(slug === 'explorer-page' ? 'explorer' : slug))
  }
  writeFileSync(legacy + 'index.html', redirect('overview', `<script>
const slug = location.hash.slice(1)
const target = ${JSON.stringify(slugs)}.includes(slug) ? slug : 'overview'
location.replace('./' + target + '/' + location.search)
</script>`))
}
