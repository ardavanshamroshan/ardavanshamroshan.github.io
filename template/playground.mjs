import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { header, footer, home as directory } from './library.mjs'
import { mixedText } from './bidi.mjs'
import labs from './labs.json' with { type:'json' }

const groups=[
  ['Start here','از اینجا شروع کنید'],['Architecture','معماری'],['Linux & OS','لینوکس و سیستم‌عامل'],
  ['Data & queues','داده و صف'],['Go & distributed systems','گو و سیستم‌های توزیع‌شده']
]
const levels=[['Intro','مقدماتی'],['Intermediate','متوسط'],['Advanced','پیشرفته']]
const access={
  open:['Web','وب'], free:['Free','رایگان'], start:['Free to start','شروع رایگان'],
  mixed:['Free & paid','رایگان و پولی'], account:['Account','نیاز به حساب'], email:['Email required','نیاز به ایمیل'], local:['Local setup','نصب محلی']
}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const base='/engineering-playground/'
const ids=new Set()
for(const x of labs) {
  if(!/^[a-z0-9-]+$/.test(x.id)||ids.has(x.id)||!groups[x.group]||!levels[x.level]||!access[x.access]||
    ![x.lesson,x.faLesson,x.task,x.faTask,x.title,x.summary,x.faSummary].every(Boolean)||new URL(x.url).protocol!=='https:'||
    (x.repo&&!x.repo.startsWith('https://github.com/'))) throw Error('Invalid entry '+x.id)
  ids.add(x.id)
}

function bookmarks(){
  return `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Engineering Playground</TITLE>
<H1>Bookmarks</H1>
<DL><p>
<DT><H3>Engineering Playground</H3>
<DL><p>
${groups.map(([name],g)=>`<DT><H3>${esc(name)}</H3>
<DL><p>
${labs.filter(x=>x.group===g).map(x=>`<DT><A HREF="${esc(x.url)}">${esc(x.title)} — ${esc(x.lesson)}</A>`).join('\n')}
</DL><p>`).join('\n')}
</DL><p>
</DL><p>
`
}

export function playground(hub,icons,head){
  const dir=join(hub,'engineering-playground')
  mkdirSync(join(dir,'fa'),{recursive:true})
  writeFileSync(join(dir,'bookmarks.html'),bookmarks())
  for(const fa of [false,true]){
    const t=(en,ir)=>fa?ir:en
    const text=s=>fa?mixedText(s,esc):esc(s)
    const title=t('Engineering Playground','آزمایشگاه مهندسی نرم‌افزار')
    const summary=t('Explore 20 interactive labs. Trace a CPU interrupt, balance traffic across servers and see how a retry can overload a service.','در ۲۰ تمرین تعاملی، وقفه‌های پردازنده، توزیع بار بین سرورها و تأثیر تلاش‌های مجدد بر کارایی سرویس را بررسی کنید.')
    const home=t('/','/fa/')
    const detail=x=>{
      const name=esc(x.title), label=t(x.lesson,x.faLesson)
      const image=existsSync(join(dir,'previews',x.id+'.jpg'))
      const demo=x.id==='labex'?'$ sleep 60 &amp;\n[1] 4231\n$ ps -o pid,ppid,state -p $!\n  PID  PPID S\n 4231  4110 S':''
      if(!image && !demo) throw Error('Missing preview for '+x.id)
      return `<dialog class="lab" id="${x.id}" aria-labelledby="name-${x.id}">
  <div class="lab-bar"><h2 id="name-${x.id}"><bdi dir="ltr">${name}</bdi></h2>
    <button class="lab-close" autofocus aria-label="${t('Close','بستن')}">×</button></div>
  ${image?`<img width="1280" height="800" loading="lazy" src="${base}previews/${x.id}.jpg" alt="">`:`<pre dir="ltr">${demo}</pre>`}
  <div class="lab-body">
    <div data-doc-panel="${x.id}">
      <span class="category">${t(...levels[x.level])} · ${t(...access[x.access])}</span>
      <h3>${text(label)}</h3><p>${text(t(x.task,x.faTask))}</p>
      <span hidden>${esc([x.kind,x.lesson,x.faLesson,x.summary,x.faSummary,...groups[x.group]].join(' '))}</span>
    </div>
    <div class="lab-actions">
      <a class="study" target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">${t('Open lab','باز کردن تمرین')}</a>
      ${x.repo?`<a href="${esc(x.repo)}" rel="noopener noreferrer" target="_blank">GitHub</a>`:''}
      <label><input type="checkbox"> ${t('Done','انجام شد')}</label>
      <button class="lab-star" aria-pressed="false">${t('Save','ذخیره')}</button>
    </div>
    <label for="note-${x.id}">${t('Private notes','یادداشت شخصی')}</label>
    <textarea id="note-${x.id}" dir="auto" rows="2" placeholder="${t('What did you observe?','چه چیزی مشاهده کردید؟')}"></textarea>
  </div>
</dialog>`
    }
    const archiveTools=`<div class="lab-view">
      <output></output>
      <select aria-label="${t('Filter by study status','فیلتر وضعیت تمرین')}">
        <option value="all">${t('All labs','همهٔ تمرین‌ها')}</option>
        <option value="saved">${t('Favorites','برگزیده‌ها')}</option>
        <option value="todo">${t('Unfinished','ناتمام')}</option>
        <option value="done">${t('Completed','انجام‌شده')}</option>
        <option value="notes">${t('With notes','دارای یادداشت')}</option>
      </select>
    </div>`
    const about=`<p class="lab-storage" hidden role="alert">${t('Browser storage is unavailable. Export your progress before leaving.','ذخیره‌سازی در مرورگر ممکن نیست. پیش از خروج از پیشرفت خود نسخهٔ پشتیبان بگیرید.')}</p>
<div class="lab-empty" hidden>${t('No matching labs.','تمرینی پیدا نشد.')} <button>${t('Show all labs','نمایش همهٔ تمرین‌ها')}</button></div>
<section class="author lab-end" id="checkout"><div><h2>${t('Final project · Make a checkout safe to retry','پروژهٔ پایانی · جلوگیری از پرداخت تکراری')}</h2>
<p>${text(t('Build a Go checkout with PostgreSQL and RabbitMQ. Make a mock payment service respond late after a successful charge. Send two requests with one idempotency key. Stop the worker after writing the result but before acknowledging the message. Restart it and verify one order, one charge and an empty queue.','با Go و PostgreSQL و RabbitMQ یک سرویس پرداخت بسازید. درگاه آزمایشی را طوری تنظیم کنید که پس از برداشت موفق، دیر پاسخ دهد. دو درخواست با کلید یکتای یکسان بفرستید. پردازشگر را پس از ثبت نتیجه و پیش از تأیید پیام متوقف کنید. پس از راه‌اندازی دوباره باید فقط یک سفارش و یک برداشت ثبت شده باشد و صف خالی باشد.'))}</p></div></section>
<section class="author lab-end"><div><h2>${t('Keep your work','ذخیرهٔ تمرین‌ها')}</h2>
<p>${t('Notes, favorites and progress stay in this browser. Export them before clearing site data or moving to another device. Treat the export as private.','یادداشت‌ها، برگزیده‌ها و پیشرفت شما در همین مرورگر ذخیره می‌شوند. پیش از پاک کردن داده‌های سایت یا تغییر دستگاه، نسخهٔ پشتیبان بگیرید و آن را خصوصی نگه دارید.')}</p>
<div class="links"><button id="backup">${t('Export progress','دریافت نسخهٔ پشتیبان')}</button>
<button id="restore">${t('Import progress','بازیابی پیشرفت')}</button><input id="upload" type="file" accept=".json" hidden>
<a download="Engineering-Playground.html" href="${base}bookmarks.html">${t('Download bookmarks','دریافت نشانک‌ها')} ↓</a></div>
<p role="status" id="notice"></p>
</div></section>
`
    const tabs=t(['Essentials','Architecture','Linux & OS','Data & queues','Go & systems'],
      ['شروع','معماری','لینوکس','داده و صف','گو و هم‌زمانی'])
    const actions=t(['Trace an interrupt','Run a Linux job','Balance traffic','Test a retry storm'],
      ['بررسی وقفه','اجرای فرایند','توزیع بار','آزمایش تلاش مجدد'])
    const sections=groups.map((pair,g)=>({
      id:['essentials','architecture','linux','data','distributed'][g],
      tab:tabs[g], name:t(...pair),
      items:labs.filter(x=>x.group===g).map(x=>[x.title,t(x.summary,x.faSummary),t(x.lesson,x.faLesson),x.url])
    }))
    const content=directory({
      repo:'engineering-playground',fa,title,description:summary,sections,
      parents:[[t('Developer library','کتابخانهٔ توسعه‌دهنده'),home],[t('Guides','راهنماها'),home+'#docs']],
      heading:t('Interactive labs','تمرین‌های تعاملی'),
      cta:[t('Browse labs','مشاهدهٔ تمرین‌ها'),'#topics'],
      quick:labs.filter(x=>x.group===0).map((x,i)=>[x.title,actions[i],x.url]),
      rowKey:url=>labs.find(x=>x.url===url).id,archiveTools,about
    })
    const root=t(base,base+'fa/')
    const page=`<!doctype html>
<html lang="${t('en','fa')}" dir="${t('ltr','rtl')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Ardavan Shamroshan</title>
<meta name="description" content="${summary}">
<link rel="canonical" href="https://ardavanshamroshan.github.io${root}">
<link rel="alternate" hreflang="en" href="${base}">
<link rel="alternate" hreflang="fa" href="${base}fa/">
${icons('library','/')}
${head('/',fa)}
<link rel="stylesheet" href="${base}labs.css?v=2">
<script type="module" src="${base}labs.js?v=2"></script>
</head><body id="top"><div class="journal" dir="${t('ltr','rtl')}">
${header('',t(base+'fa/',base),fa)}
<main id="VPContent">${content}</main>
${labs.map(detail).join('\n')}
${footer(fa)}</div></body></html>
`
    writeFileSync(join(dir,fa?'fa':'','index.html'),page.replace(/[ \t]+$/gm,''))
  }
}
