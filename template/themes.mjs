import themes from './themes.json' with { type: 'json' }
import { projects } from './library.mjs'

const tokens = {
  accent: ['link-color'], paper: ['reader-paper'], surface: ['page','reader-surface'],
  rule: ['hairline','reader-rule','reader-line'], ink: ['text-main','reader-ink'],
  muted: ['text-sub','reader-muted'], wash: ['wash'], action: ['action'], onAction: ['on-action']
}

// The only project-level presentation inputs are light/dark color pairs.
// Keep selectors, layout, type, icons and interaction states in the kit.
export function themeCSS(input = themes) {
  const keys = ['library', ...Object.values(projects)]
  if (Object.keys(input).length !== keys.length) throw Error('Unexpected or missing theme')
  return keys.map(key => {
    const theme = input[key]
    if (!theme?.accent) throw Error('Missing accent for ' + key)
    const root = key === 'library' ? ':root' : ':root:has([data-project=' + key + '])'
    const properties = []
    for (const [name, pair] of Object.entries(theme)) {
      if (!Object.hasOwn(tokens,name) || !Array.isArray(pair) || pair.length !== 2 ||
          !pair.every(value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value))) {
        throw Error('Invalid color pair ' + key + '.' + name)
      }
      for (const token of tokens[name]) properties.push('--' + token + ':light-dark(' + pair.join(',') + ')')
    }
    return root + '{' + properties.join(';') + '}\n[data-tone=' + key + ']{--link-color:light-dark(' + theme.accent.join(',') + ')}'
  }).join('\n')
}
