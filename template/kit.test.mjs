import test from 'node:test'
import assert from 'node:assert/strict'
import { themeCSS } from './themes.mjs'
import themes from './themes.json' with { type: 'json' }
import { projects } from './library.mjs'
import { config } from './config.mjs'

test('all readers use the same stylesheet, search and outline', () => {
  for (const repo of Object.keys(projects)) {
    const site = config(repo, { title: repo, sidebar: [] })
    assert.deepEqual(site.head.filter(([,a]) => a.rel === 'stylesheet'), [
      ['link', {rel:'stylesheet', href:'/library/reader.min.css'}]
    ])
    assert.equal(site.themeConfig.search.provider, 'local')
    assert.deepEqual(site.locales.root.themeConfig.outline.level, [2,3])
  }
})

test('only palette values can vary per project', () => {
  assert.match(themeCSS(), /data-project=filament/)
  for (const change of [{width:['#000000','#111111']}, {ink:['#123456']}, {ink:['inherit','24px']}]) {
    assert.throws(() => themeCSS({...themes, ai: {...themes.ai,...change}}))
  }
})
