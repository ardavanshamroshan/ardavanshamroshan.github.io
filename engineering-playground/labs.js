const fa = document.documentElement.lang === 'fa'
const t = (en, ir) => fa ? ir : en
const number = n => n.toLocaleString(t('en','fa'))
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const list = $('.lab-view select')
const cards = all('dialog.lab')
const rows = new Map(all('.topics a[data-doc-link]').map(a=>[a.dataset.docLink,a]))
const destinations = new Map(cards.map(c=>[rows.get(c.id).href,c]))
const key = 'engineering-playground:v1'
const state = Object.create(null)

function read(data) {
  if (data?.version !== 1 || typeof data.labs !== 'object' || !data.labs) throw Error()
  const parsed = {}
  for (const {id} of cards) {
    const record = data.labs[id]
    if (!record) continue
    const {saved, done, note} = record
    if (typeof saved !== 'boolean' || typeof done !== 'boolean' || typeof note !== 'string') throw Error()
    parsed[id] = {saved,done,note}
  }
  if (!Object.keys(parsed).length) throw Error()
  return parsed
}
function serialize() { return JSON.stringify({version:1,labs:state},null,2) }
function save() {
  try { localStorage.setItem(key,serialize()) }
  catch { $('.lab-storage').hidden=false }
}
try {
  const raw = localStorage.getItem(key)
  if (raw) Object.assign(state,read(JSON.parse(raw)))
} catch { $('.lab-storage').hidden=false }

// Topic navigation, breadcrumbs and search are owned by the shared directory.
function render() {
  let total = 0, completed = 0
  for (const card of cards) {
    const r = state[card.id]
    const row = rows.get(card.id)
    const match = {all:true, saved:r.saved, done:r.done, todo:!r.done, notes:!!r.note.trim()}
    row.closest('li').hidden = !match[list.value]
    if (match[list.value]) total++
    if (r.done) completed++
    const mark = [r.done && t('Done','انجام شد'), r.saved && t('Saved','ذخیره شد')].filter(Boolean).join(' · ')
    row.classList.toggle('has-progress',!!mark)
    row.querySelector('h3').dataset.progress = mark
    const star = card.querySelector('.lab-star')
    star.setAttribute('aria-pressed',String(r.saved))
    star.textContent = r.saved ? t('Saved','ذخیره شد') : t('Save','ذخیره')
    card.querySelector('input').checked = r.done
  }
  const active = $('.filters [aria-pressed=true]').dataset.filter
  let shown = total
  for (const section of all('.topic-group')) {
    const count = section.querySelectorAll('li:not([hidden])').length
    section.hidden = !count || (active !== 'all' && active !== section.id)
    if (active === section.id) shown = count
    section.querySelector('.item-count').textContent = number(count)
    $('.filters [data-filter="'+section.id+'"] .item-count').textContent = number(count)
  }
  $('.filters [data-filter=all] .item-count').textContent = number(total)
  $('.archive-head .item-count').textContent = number(shown)
  $('.lab-empty').hidden = shown > 0
  $('output').textContent = t(completed+' / '+cards.length+' done',number(completed)+' از '+number(cards.length))
}
function reset() {
  list.value='all'
  $('.filters [data-filter=all]').click()
  render()
}
function openLab(card) {
  if (!card || card.open) return
  card.showModal()
  card.scrollTop=0
}
for (const card of cards) {
  const id = card.id
  state[id] ||= {saved:false,done:false,note:''}
  const box=card.querySelector('textarea')
  box.value=state[id].note
  card.querySelector('.lab-close').onclick=()=>card.close()
  card.onclick=e=>{
    if (e.target!==card) return
    const rect=card.getBoundingClientRect()
    if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) card.close()
  }
  card.querySelector('.lab-star').onclick=()=>{state[id].saved=!state[id].saved; save(); render()}
  card.querySelector('input').onchange=e=>{state[id].done=e.target.checked; save(); render()}
  box.oninput=()=>{state[id].note=box.value; save()}
  box.onchange=render
}
// Ordinary links remain usable in new tabs and when JavaScript is disabled.
document.addEventListener('click',e=>{
  if(e.target.closest('.filters button')) queueMicrotask(render)
  const anchor=e.target.closest('.topics a,.results a')
  if(!anchor || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button!==0) return
  const card=destinations.get(anchor.href)
  if(card){
    e.preventDefault()
    openLab(card)
  }
})
function followLink(){
  render()
  openLab(cards.find(card=>'#'+card.id===location.hash))
}
window.addEventListener('hashchange',followLink)
list.onchange=render
$('.lab-empty button').onclick=reset
$('#backup').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}))
  a.download='playground-'+new Date().toISOString().slice(0,10)+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#restore').onclick=()=>$('#upload').click()
$('#upload').onchange=async e=>{
  const file=e.target.files[0]
  if (!file) return
  e.target.value=''
  try {
    const data=read(JSON.parse(await file.text()))
    if(!confirm(t('Replace matching entries with the saved progress and notes from this file?', 'پیشرفت و یادداشت‌های تمرین‌های مشترک با اطلاعات این فایل جایگزین شوند؟')))return
    Object.assign(state,data)
    cards.forEach(c=>c.querySelector('textarea').value=state[c.id].note)
    save()
    reset()
    $('#notice').textContent=t('Progress imported.','نسخهٔ پشتیبان بازیابی شد.')
  } catch {
    $('#notice').textContent=t('Choose a valid Engineering Playground backup.','فایل پشتیبان معتبر آزمایشگاه را انتخاب کنید.')
  }
}
followLink()

// Tabs in either language share the same catalog and browser storage.
window.addEventListener('storage',event=>{
  if (event.key!==key || !event.newValue) return
  try {
    Object.assign(state,read(JSON.parse(event.newValue)))
    cards.forEach(c=>{
      const note=c.querySelector('textarea')
      if (note.value!==state[c.id].note) note.value=state[c.id].note
    })
    render()
  } catch { $('.lab-storage').hidden=false }
})
