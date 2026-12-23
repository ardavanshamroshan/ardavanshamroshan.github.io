const root = document.documentElement
const theme = document.querySelector('#theme')
function updateTheme() {
  const dark = root.classList.contains('dark')
  theme.setAttribute('aria-pressed', String(dark))
  theme.title = dark ? 'Use light theme' : 'Use dark theme'
}
theme.onclick = () => {
  root.classList.toggle('dark')
  updateTheme()
  try { localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light') } catch {}
}
updateTheme()

const buttons = document.querySelectorAll('[data-filter]')
function filter(name) {
  document.querySelectorAll('.collection').forEach(section => {
    section.hidden = name !== 'all' && section.id !== name
  })
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === name)))
}
buttons.forEach(b => b.onclick = () => filter(b.dataset.filter))
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => filter('all')))
window.addEventListener('hashchange', () => {
  filter('all')
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
})

const dialog = document.querySelector('dialog')
const input = dialog.querySelector('input')
const results = dialog.querySelector('.matches')
const entries = [...document.querySelectorAll('.entry')]
function search() {
  const text = input.value.toLowerCase().trim()
  results.replaceChildren()
  entries.filter(a => a.textContent.toLowerCase().includes(text)).forEach(a => {
    const link = document.createElement('a')
    link.href = a.href
    link.textContent = a.querySelector('h3').textContent + ' ↗'
    results.append(link)
  })
  if (!results.childElementCount) results.textContent = 'No results. Try SQL, Python or Laravel.'
}
function openSearch() {
  input.value = ''
  search()
  dialog.showModal()
  input.focus()
}
document.querySelector('#find').onclick = openSearch
input.oninput = search
dialog.querySelector('form').onsubmit = e => {
  if (document.activeElement === input && input.value.trim()) {
    e.preventDefault()
    results.querySelector('a')?.click()
  }
}
dialog.onclick = e => { if (e.target === dialog) dialog.close() }
document.addEventListener('keydown', e => {
  if (!dialog.open && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k'))) {
    e.preventDefault()
    openSearch()
  }
})
input.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault()
    dialog.close()
  }
})
