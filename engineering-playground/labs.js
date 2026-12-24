const fa = document.documentElement.lang === 'fa'
const t = (en, ir) => fa ? ir : en
const number = n => n.toLocaleString(t('en','fa'))
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const normalize = s => s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک')
  .replace(/[ًٌٍَُِّْٔ]/g,'').replace(/[\s\u200c]+/g,' ').trim()
const query = $('#lab-query'), list = $('.lab-tools select')
const tabs = all('[data-tab]'), cards = all('.lab-grid article')
const key = 'engineering-playground:v1'
let group = '-1'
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

const index = new Map()
function render() {
  const words = normalize(query.value).split(' ')
  let done = 0
  for (const card of cards) {
    const r = state[card.id]
    const match = {all:true, saved:r.saved, done:r.done, todo:!r.done, notes:!!r.note.trim()}
    card.hidden = (group !== '-1' && card.dataset.cat !== group)
      || !match[list.value] || !words.every(w=>index.get(card).includes(w))
    card.querySelector('.lab-star').setAttribute('aria-pressed',String(r.saved))
    card.querySelector('input').checked = r.done
    card.querySelector('.lab-note').classList.toggle('filled',!!r.note.trim())
    if (r.done) done++
  }
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.tab)))
  for (const section of all('.lab-section')) {
    const count = section.querySelectorAll('article:not([hidden])').length
    section.hidden = !count
    section.querySelector('small').textContent = number(count)
  }
  $('.lab-empty').hidden = cards.some(c=>!c.hidden)
  $('progress').value = done
  $('output').textContent = t(done+' of '+cards.length+' completed',number(done)+' تمرین از '+number(cards.length)+' تمرین انجام شده است')
}
function reset() {
  group='-1'
  query.value=''
  list.value='all'
  render()
}
for (const card of cards) {
  const id = card.id
  state[id] ||= {saved:false,done:false,note:''}
  index.set(card,normalize(card.dataset.keywords+' '+card.querySelector('[data-doc-panel]').textContent))
  const star = card.querySelector('.lab-star'), note = card.querySelector('.lab-note')
  const box = card.querySelector('textarea')
  box.value = state[id].note
  star.onclick = ()=>{state[id].saved=!state[id].saved; save(); render()}
  card.querySelector('input').onchange = e=>{state[id].done=e.target.checked; save(); render()}
  note.onclick = ()=>{
    box.hidden=!box.hidden
    note.setAttribute('aria-expanded',String(!box.hidden))
    if (!box.hidden) box.focus()
  }
  box.oninput = ()=>{
    state[id].note=box.value
    note.classList.toggle('filled',!!box.value.trim())
    save()
  }
  box.onchange = render
}
tabs.forEach(b=>b.onclick=()=>{group=b.dataset.tab; render()})
query.oninput=list.onchange=render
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
render()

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
