import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { breadcrumb } from './breadcrumbs.mjs'
import { header, footer } from './library.mjs'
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
    ![x.lesson,x.faLesson,x.task,x.faTask,x.title].every(Boolean)||new URL(x.url).protocol!=='https:'||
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
    const num=i=>i.toLocaleString(t('en','fa'))
    const title=t('Engineering Playground','آزمایشگاه مهندسی نرم‌افزار')
    const summary=t('Trace a request, overload a queue or debug a server. Pick an exercise and compare your prediction with the result.','مسیر یک درخواست را دنبال کنید، بار صف را افزایش دهید یا مشکل یک سرور را پیدا کنید. نتیجهٔ آزمایش را با پیش‌بینی خود مقایسه کنید.')
    const home=t('/','/fa/')
    const card=x=>{
      const name=esc(x.title), label=t(x.lesson,x.faLesson)
      const image=existsSync(join(dir,'previews',x.id+'.jpg'))
      const demo=x.id==='labex'?'$ sleep 60 &amp;\n[1] 4231\n$ ps -o pid,ppid,state -p $!\n  PID  PPID S\n 4231  4110 S':''
      if(!image && !demo) throw Error('Missing preview for '+x.id)
      return `<article id="${x.id}" data-cat="${x.group}" data-keywords="${esc([x.kind,x.lesson,x.faLesson,x.title,...groups[x.group]].join(' '))}">
  <a class="lab-shot" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="${name}">
  ${image?`<img width="1280" height="800" loading="${x.group?'lazy':'eager'}" src="${base}previews/${x.id}.jpg" alt="">`:`<pre dir="ltr" aria-hidden="true">${demo}</pre>`}</a>
  <div class="lab-copy">
    <div class="lab-meta"><span>${t(...levels[x.level])} · ${t(...access[x.access])}</span>
      <button class="lab-star" aria-label="${t('Save','ذخیرهٔ')} ${name}" aria-pressed="false" title="${t('Save to favorites','افزودن به برگزیده‌ها')}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z"/></svg></button>
    </div>
    <h3><a data-doc-link="${x.id}" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">${name}</bdi> <span aria-hidden="true">${t('↗','↖')}</span></a></h3>
    <div data-doc-panel="${x.id}"><h4>${text(label)}</h4><p>${text(t(x.task,x.faTask))}</p></div>
    <div class="lab-actions">
      <label><input type="checkbox" aria-label="${t('Completed','انجام شد')} ${name}"> ${t('Done','انجام شد')}</label>
      <button class="lab-note" aria-expanded="false" aria-controls="note-${x.id}">${t('Notes','یادداشت')}</button>
      ${x.repo?`<a href="${esc(x.repo)}" rel="noopener noreferrer" target="_blank">GitHub</a>`:''}
    </div>
    <textarea id="note-${x.id}" hidden dir="auto" rows="4" aria-label="${t('Notes for','یادداشت برای')} ${name}" placeholder="${t('What did you observe?','چه چیزی مشاهده کردید؟')}"></textarea>
  </div>
</article>`
    }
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
<link rel="stylesheet" href="${base}labs.css">
<script type="module" src="${base}labs.js"></script>
</head><body id="top"><div class="journal" dir="${t('ltr','rtl')}">
${header('',t(base+'fa/',base),fa)}
<main class="wrap frame labs" id="VPContent">
${breadcrumb([[t('Developer library','کتابخانهٔ توسعه‌دهنده'),home],[t('Guides','راهنماها'),home+'#docs']],title,fa)}
<div class="lab-heading">
 <div><h1>${title}<span>.</span></h1><p>${summary}</p></div>
 <div class="lab-progress"><output></output><progress max="${labs.length}" value="0" aria-label="${t('Progress','پیشرفت')}"></progress></div>
</div>
<div class="lab-tools" id="topics">
 <input dir="auto" type="search" id="lab-query" placeholder="${t('Search labs or topics','جست‌وجوی تمرین یا موضوع')}" aria-label="${t('Search labs or topics','جست‌وجوی تمرین یا موضوع')}">
 <nav aria-label="${t('Topics','موضوع‌ها')}">${[[t('All','همه')],...groups].map((pair,i)=>`<button data-tab="${i-1}" aria-pressed="${!i}">${i?t(...pair):pair[0]}</button>`).join('')}</nav>
 <select aria-label="${t('Study list','فهرست تمرین‌ها')}"><option value="all">${t('All labs','همهٔ تمرین‌ها')}</option><option value="saved">${t('Favorites','برگزیده‌ها')}</option><option value="todo">${t('Unfinished','ناتمام')}</option><option value="done">${t('Completed','انجام‌شده')}</option><option value="notes">${t('With notes','دارای یادداشت')}</option></select>
</div>
<p class="lab-storage" hidden role="alert">${t('Browser storage is unavailable. Export your progress before leaving.','ذخیره‌سازی در مرورگر ممکن نیست. پیش از خروج از پیشرفت خود نسخهٔ پشتیبان بگیرید.')}</p>
<div class="lab-empty" hidden>${t('No matching labs.','تمرینی پیدا نشد.')} <button>${t('Clear filters','حذف فیلترها')}</button></div>
${groups.map((pair,g)=>`<section class="lab-section"><h2>${t(...pair)} <small></small></h2>
<div class="lab-grid">${labs.filter(x=>x.group===g).map(card).join('\n')}</div></section>`).join('\n')}
<section class="lab-project" id="checkout"><h2>${t('Project · Make a checkout safe to retry','پروژهٔ پایانی · جلوگیری از پرداخت تکراری')}</h2>
<p>${text(t('Build a Go checkout with PostgreSQL and RabbitMQ. Make a mock payment service respond late after a successful charge. Send two requests with one idempotency key. Stop the worker after writing the result but before acknowledging the message. Restart it and verify one order, one charge and an empty queue.','با Go و PostgreSQL و RabbitMQ یک سرویس پرداخت بسازید. درگاه آزمایشی را طوری تنظیم کنید که پس از برداشت موفق، دیر پاسخ دهد. دو درخواست با کلید یکتای یکسان بفرستید. پردازشگر را پس از ثبت نتیجه و پیش از تأیید پیام متوقف کنید. پس از راه‌اندازی دوباره باید فقط یک سفارش و یک برداشت ثبت شده باشد و صف خالی باشد.'))}</p></section>
<section class="lab-files"><h2>${t('Keep your work','ذخیرهٔ تمرین‌ها')}</h2>
<p>${t('Notes, favorites and progress stay in this browser. Export them before clearing site data or moving to another device. Treat the export as private.','یادداشت‌ها، برگزیده‌ها و پیشرفت شما در همین مرورگر ذخیره می‌شوند. پیش از پاک کردن داده‌های سایت یا تغییر دستگاه، نسخهٔ پشتیبان بگیرید و آن را خصوصی نگه دارید.')}</p>
<div><button id="backup">${t('Export progress','دریافت نسخهٔ پشتیبان')}</button>
<button id="restore">${t('Import progress','بازیابی پیشرفت')}</button><input id="upload" type="file" accept=".json" hidden>
<a download="Engineering-Playground.html" href="${base}bookmarks.html">${t('Download bookmarks','دریافت نشانک‌ها')} ↓</a></div>
<p role="status" id="notice"></p>
</section>
</main>${footer(fa)}</div></body></html>
`
    writeFileSync(join(dir,fa?'fa':'','index.html'),page.replace(/[ \t]+$/gm,''))
  }
}
