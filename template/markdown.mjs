import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

// Publish copyable Markdown without frontmatter, navigation markup, or Vue bindings.
export function markdown(repo, pages, output, files) {
  const origin = 'https://ardavanshamroshan.github.io'
  for (const path of files || readdirSync(pages, { recursive:true })) {
    if (!path.endsWith('.md') || path.startsWith('public/')) continue
    const source = readFileSync(join(pages,path),'utf8').replace(/^---\r?\n[\s\S]*?\n---\r?\n/, '')
    if (!source.trim()) continue
    const text = source.split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/m).map((text, i) => i % 2 ? text : text
      .replace(/^(#{1,6} .+?) \{#[^}]+\}$/gm, '$1')
      .replace(/\]\(\/(?!\/)/g, '](' + origin + '/' + repo + '/')
      .replace(/<figure>\s*<img :src="'([^']+)'" [^>]+alt="([^"]*)"[^>]*>\s*<figcaption>([^<]+)<\/figcaption>\s*<\/figure>/g,
        '![$2](' + origin + '$1)\n\n*$3*')
    ).join('')
    const dest = join(output, 'reader-source', path)
    mkdirSync(dirname(dest),{recursive:true})
    writeFileSync(dest, text.trim()+'\n')
  }
}
