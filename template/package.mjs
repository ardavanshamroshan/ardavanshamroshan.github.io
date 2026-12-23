// Paths are relative to each localized MkDocs homepage.
export function packageHome(name,fa) {
  const web=name==='pydd'
  const t=(en,ir)=>fa?ir:en
  const topics=[
    ['Installation','نصب','Install the package in your Python environment.','بسته را در محیط پایتون نصب کنید.','installation/'],
    ['First example','اولین مثال','Inspect a value and see where execution stops.','مقدار را بررسی کنید و ببینید اجرای برنامه کجا متوقف می‌شود.','getting-started/'],
    ['Features','امکانات','Compare the output for different Python objects.','نمایش انواع داده در پایتون را مقایسه کنید.','features/'],
    ['Live demo','نمایش زنده','Explore a sample dump and its nested values.','مقادیر تودرتو را در خروجی نمونه ببینید.','demo/'],
    ['API reference','مرجع API','Look up the available functions and options.','توابع و تنظیمات را ببینید.','api/'],
    ['Upgrade guide','راهنمای ارتقا','Update an existing project.','یک پروژهٔ موجود را به‌روز کنید.','upgrade/'],
    ['Changelog','تغییرات','See what changed between releases.','تغییرات نسخه‌ها را ببینید.','changelog/']
  ]
  if(web)for(const framework of ['FastAPI','Flask','Django'])topics.push([framework,framework,'Inspect a request in '+framework+'.','بررسی درخواست در '+framework,'frameworks/'+framework.toLowerCase()+'/'])
  const group=(id,en,ir,range)=>{
    const tab=t(en,ir)
    return {id,tab,items:range.map(i=>{const [a,b,c,d,url]=topics[i];return [t(a,b),t(c,d),tab,url]})}
  }
  const sections=[group('start','Setup','راه‌اندازی',[0,1]),group('examples','Examples','نمونه‌ها',[2,3])]
  if(web)sections.push(group('frameworks-list','Frameworks','فریم‌ورک‌ها',[7,8,9]))
  sections.push(group('reference','Reference','مرجع',[4,5,6]))
  return {fa,title:name,heading:t('Python guides','راهنماهای پایتون'),
    description:web?t('Inspect Python objects in the browser during a FastAPI, Flask or Django request, or in your terminal.','اشیای پایتون را هنگام درخواست FastAPI، Flask یا Django در مرورگر یا ترمینال بررسی کنید.'):t('Inspect Python objects in your terminal. Print nested values or stop a script at the line you want to debug.','اشیای پایتون و مقادیر تودرتو را در ترمینال ببینید یا برنامه را در خط مورد نظر متوقف کنید.'),
    cta:[t('Get started','شروع کنید'),'installation/'],
    quick:[[t('Setup','نصب'),t('Install ','نصب ')+name,'installation/'],['Python',t('Try a first dump','اولین نمونه'),'getting-started/'],[t('Examples','نمونه‌ها'),t('Preview the output','مشاهدهٔ خروجی'),'#overview'],['API',t('Find a function','جستجوی تابع'),'api/']],sections}
}
