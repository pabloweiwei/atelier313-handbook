'use strict';
const $=s=>document.querySelector(s);
const store={get(k,f){try{return JSON.parse(localStorage.getItem('313-'+k))??f}catch{return f}},set(k,v){try{localStorage.setItem('313-'+k,JSON.stringify(v));return true}catch{return false}}};
const taskBatches=[
['12月17–31日｜清点与合规',['向物业、区市场监管部门确认住宅经营资格与食品要求','清点布料、口金、线纱、配件及两台缝纫机','测量空间、电源、储物及楼梯通道','长沙两日调研：体验2家、宠物消费场景2处、访谈10位客户','书面讨论出资、工时、分工、利润及退出']],
['1月1–20日｜打样与供应链',['确认缺料和采购样单上限','广州优先且只安排一次异地考察；先约课程、确认档口、核算往返车票；义乌等先线上寄样','打样2款人宠同款及1款原创包袋','建立30–50张编号样布卡及可补货目录','拟定成品、半定制、指导自习价格和退款规则','宠物绝育服：咨询兽医，确认首款适用场景并完成基础版样衣','设计1–2款品牌专属布料或配色，询价并申请小批量试样','把样布按主题、色系、材质、独有设计定制布料建立交叉标签和样卡陈列','完成钩针和编织入门课样品，记录时长、针线和教学工时','完成大肠发圈的基础、加宽和拼色样品，并做一只口金包进阶样品；补充布艺入门课','试装课程通用款材料包（非品牌原创），并从原创成品中筛选可做原创材料包的项目']],
['1月21–31日｜线上运营',['拍摄两只柴犬及同款商品，实测舒适度','发布2种布料主题、3款商品组合及预约问卷','建立微信客户咨询与选材报价流程','确认首批10个真实付费订单或预订','首批冬日/节日主题成品通过线上销售或预订试水；绝育服仅在验证合格后上架','核对专属布料试样的品质、成本、起订量及补货条款','整理全品类私人定制清单、需求表与分项报价流程']],
['2月｜试单与体验',['春节前安排限量预订及合规交付','完成2场真实付费体验并记录反馈','根据机位利用率决定是否购入1–2台二手机','准备妇女节主题、课程规则及限额预约','完成缝纫、布艺、钩针及编织课程的教学样品、流程与试课反馈']],
['3月8日前后｜验收试营业',['确认经营资格、安全与物业条件','举办“为自己，也为它”预约开放日（合规后）','复盘销量、课程盈利、材料耗用与每人工时','决定扩大、维持或暂停；保留现金储备','评估自习室试运营的付费机时与占用工位，决定是否单列收费业务']]
];
let done=store.get('tasks',{});let all=0;
const batchCounts=[];
taskBatches.forEach(([title,tasks],i)=>{
  const block=document.createElement('details');block.className='task-batch';block.open=i===0;
  const summary=document.createElement('summary');
  const caption=document.createElement('span');caption.className='batch-caption';
  const heading=document.createElement('span');heading.textContent=title;
  const counter=document.createElement('span');counter.className='batch-count';batchCounts.push(counter);
  caption.append(heading,counter);summary.append(caption);block.append(summary);
  const inner=document.createElement('div');inner.className='batch-content';
  tasks.forEach((t,j)=>{
    const id=i+'-'+j;all++;
    const l=document.createElement('label');l.className='task';
    const c=document.createElement('input');c.type='checkbox';c.checked=!!done[id];
    c.addEventListener('change',()=>{done[id]=c.checked;store.set('tasks',done);progress()});
    const span=document.createElement('span');span.textContent=t;l.append(c,span);inner.append(l)
  });
  block.append(inner);$('#tasks').append(block);
});
function progress(){
  let n=0;
  taskBatches.forEach(([,tasks],i)=>{
    const k=tasks.reduce((sum,_,j)=>sum+(done[i+'-'+j]?1:0),0);n+=k;
    batchCounts[i].textContent=k+'/'+tasks.length;
  });
  $('#progress-bar').style.width=Math.round(n/all*100)+'%';
  $('#progress-text').textContent='已完成 '+n+' / '+all+' 项';
}progress();
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch{const el=document.createElement('textarea');el.value=t;el.style.position='fixed';el.style.left='-9999px';document.body.append(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();if(!ok){window.prompt('请复制以下文字',t)}return ok}}
$('#export-tasks').onclick=async()=>{const text='三一三制作所｜筹备进度\n'+taskBatches.map(([name,items],i)=>name+'\n'+items.map((t,j)=>(done[i+'-'+j]?'✓ ':'□ ')+t).join('\n')).join('\n\n');await copy(text);$('#export-tasks').textContent='进度已准备（可粘贴到微信）';setTimeout(()=>$('#export-tasks').textContent='复制筹备进度',2200)};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.city').forEach(c=>c.hidden=b.dataset.filter!=='all'&&c.dataset.city!==b.dataset.filter)});
const ids=['orders','price','classes','people','course','kits','sewing','costrate','fixed'];const money=n=>'¥'+Math.round(n).toLocaleString('zh-CN');const old=store.get('calc',{});ids.forEach(id=>{if(old[id]!=null)$('#'+id).value=old[id];$('#'+id).addEventListener('input',calculate)});function calculate(){const v=Object.fromEntries(ids.map(id=>[id,Math.max(0,Number($('#'+id).value)||0)]));const revenue=v.orders*v.price+v.classes*v.people*v.course+v.kits+v.sewing;const profit=revenue*(1-Math.min(100,v.costrate)/100)-v.fixed;$('#revenue').textContent=money(revenue);$('#profit').textContent=money(profit);$('#each').textContent=money(profit/3);store.set('calc',v)}calculate();
const fields={store:['填写人 / 日期 / 城市','店名、地址、联系方式及营业时间','实际消费、收费与是否含料','客群、到访人数、预约情况','值得借鉴的三个细节','不足、照片或小票证据','下一步与负责人'],supplier:['填写人 / 日期 / 城市','供应商及商位、联系方式','样品编码、材质、门幅、克重','样品、小单、50件/米、100件/米报价','MOQ、混批、交期、运费','质量资料、发票、退换货','拟采购量、用途和决定'],customer:['填写人 / 日期 / 场景','客群特征（匿名）','最近买了什么？实际支付多少？','尺寸、材质、价格、不满意的地方','成品、自己制作还是定制？','竞品名称、挂牌价、成交证据','是否愿意后续付费测试？'],decision:['日期与参与人','可的判断','灿的判断','珊的判断','共同结论：首发2款、材料、机位与价格','需暂停的业务和预算','10个订单、2场活动的验证计划','负责人及期限']};
let drafts=store.get('drafts',{}),records=store.get('records',[]),type=$('#record-type').value;function renderFields(){type=$('#record-type').value;$('#record-form').replaceChildren();fields[type].forEach((f,i)=>{let label=document.createElement('label');label.textContent=f;let field=document.createElement('textarea');field.name='f'+i;field.rows=2;field.value=drafts[type]?.[i]||'';field.oninput=()=>{drafts[type]=Array.from($('#record-form').querySelectorAll('textarea')).map(x=>x.value);store.set('drafts',drafts)};label.append(field);$('#record-form').append(label)})}$('#record-type').onchange=renderFields;renderFields();
function current(){return Array.from($('#record-form').querySelectorAll('textarea')).map(x=>x.value)}function format(t,values){return '三一三制作所｜'+({store:'单店体验',supplier:'供应商询价',customer:'客户访谈',decision:'团队复盘'}[t])+'\n'+fields[t].map((f,i)=>f+'：'+(values[i]||'—')).join('\n')}
function status(s){$('#record-status').textContent=s}
$('#save-record').onclick=()=>{const values=current();if(!values.some(x=>x.trim())){status('请先填写至少一项。');return}records.unshift({type,values,time:new Date().toISOString()});const ok=store.set('records',records);drafts[type]=[];store.set('drafts',drafts);renderFields();renderRecords();status(ok?'已保存到当前设备。':'当前浏览器禁止保存，记录暂存在页面，请立即下载。')};
$('#copy-record').onclick=async()=>{await copy(format(type,current()));status('已准备记录文本；可粘贴到微信。')};
function renderRecords(){$('#saved-records').replaceChildren();records.forEach((r,i)=>{const d=document.createElement('details'),s=document.createElement('summary');s.textContent=new Date(r.time).toLocaleString('zh-CN')+' · '+({store:'单店体验',supplier:'供应商询价',customer:'客户访谈',decision:'团队复盘'}[r.type]);let body=document.createElement('div');body.className='record-card';const p=document.createElement('p');p.textContent=format(r.type,r.values);let c=document.createElement('button');c.textContent='复制记录';c.onclick=()=>copy(p.textContent);let del=document.createElement('button');del.textContent='删除';del.onclick=()=>{if(confirm('删除这条本地记录？')){records.splice(i,1);store.set('records',records);renderRecords()}};body.append(p,c,del);d.append(s,body);$('#saved-records').append(d)})}renderRecords();
$('#download-records').onclick=()=>{const draft=current();const content=records.map(r=>new Date(r.time).toLocaleString('zh-CN')+'\n'+format(r.type,r.values)).concat(draft.some(x=>x.trim())?['未保存草稿\n'+format(type,draft)]:[]).join('\n\n------------------\n\n');if(!content){status('还没有记录可导出。');return}const blob=new Blob(['\ufeff'+content],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Atelier313-考察记录.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);status('已生成记录文件；微信内若不支持下载，可使用复制功能。')};


// Chapter reader. Hash URLs remain shareable, but scrolling never switches chapters.
const chapterMenu=$('#chapter-menu');
const chapterDrawer=$('#chapter-drawer');
const drawerClose=$('#drawer-close');
const drawerScrim=$('#drawer-scrim');
const pageShell=$('#page-shell');
const chapterLinks=$('#chapter-links');
const chapterSections=Array.from(document.querySelectorAll('main>section[id]'));
const chapterAnchors=Array.from(chapterLinks.querySelectorAll('a[data-chapter]'));
const desktopSidebar=window.matchMedia('(min-width: 1000px)');
let activeChapter=null;
let menuOpen=false;
let lastOpener=null;

function setDrawer(open, {restoreFocus=true}={}){
  const wasOpen=menuOpen;
  menuOpen=!!open&&!desktopSidebar.matches;
  document.body.classList.toggle('drawer-open',menuOpen);
  chapterMenu.setAttribute('aria-expanded',menuOpen?'true':'false');
  chapterDrawer.setAttribute('aria-hidden',(!desktopSidebar.matches&&!menuOpen)?'true':'false');
  chapterDrawer.inert=!desktopSidebar.matches&&!menuOpen;
  pageShell.inert=menuOpen;
  drawerScrim.setAttribute('aria-hidden',menuOpen?'false':'true');
  if(menuOpen){
    const selected=chapterAnchors.find(a=>a.getAttribute('aria-current')==='page');
    (selected||drawerClose).focus({preventScroll:true});
    if(selected){
      const linkBox=selected.getBoundingClientRect(),listBox=chapterLinks.getBoundingClientRect();
      if(linkBox.top<listBox.top)chapterLinks.scrollTop-=listBox.top-linkBox.top;
      else if(linkBox.bottom>listBox.bottom)chapterLinks.scrollTop+=linkBox.bottom-listBox.bottom;
    }
  }else if(wasOpen&&restoreFocus&&lastOpener?.isConnected){
    lastOpener.focus({preventScroll:true});
  }
}
function openDrawer(opener){
  if(desktopSidebar.matches){
    const selected=chapterAnchors.find(a=>a.getAttribute('aria-current')==='page');
    (selected||chapterAnchors[0]).focus({preventScroll:true});
    selected?.scrollIntoView({block:'nearest',behavior:'auto'});
    return;
  }
  lastOpener=opener||chapterMenu;
  setDrawer(true);
}
chapterMenu.addEventListener('click',()=>openDrawer(chapterMenu));
drawerClose.addEventListener('click',()=>setDrawer(false));
drawerScrim.addEventListener('click',()=>setDrawer(false));
document.querySelectorAll('[data-open-directory]').forEach(button=>button.addEventListener('click',()=>openDrawer(button)));
$('#back-to-top').addEventListener('click',()=>window.scrollTo(0,0));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menuOpen)setDrawer(false);
  if(event.key==='Tab'&&menuOpen){
    const nodes=[drawerClose,...chapterAnchors];
    const first=nodes[0],last=nodes[nodes.length-1];
    if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  }
});
const handleSidebarResize=()=>setDrawer(false,{restoreFocus:false});
if(desktopSidebar.addEventListener)desktopSidebar.addEventListener('change',handleSidebarResize);
else desktopSidebar.addListener(handleSidebarResize);

function getRoute(hash){
  let id='';
  try{id=decodeURIComponent((hash||'').replace(/^#/,''))}catch{}
  const target=document.getElementById(id);
  const section=target?.closest('main>section[id]')||chapterSections[0];
  return {section,target:target&&section.contains(target)?target:section};
}
function readChapter(hash,{push=false,focusHeading=false}={}){
  const {section,target}=getRoute(hash);
  const changed=activeChapter!==section;
  chapterSections.forEach(item=>{item.hidden=item!==section});
  const selected=chapterAnchors.find(a=>a.dataset.chapter===section.id);
  const index=chapterSections.indexOf(section);
  chapterAnchors.forEach(a=>{
    if(a===selected)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const name=selected?.querySelector('.drawer-link-name')?.textContent||'封面';
  $('#current-chapter-name').textContent=name;
  $('#chapter-position').textContent=(index+1)+' / '+chapterSections.length;
  const color=getComputedStyle(section).getPropertyValue('--chapter-head').trim()||'#d7e6d2';
  $('.current-dot').style.backgroundColor=color;
  document.title='三一三制作所｜'+name;
  activeChapter=section;
  const newHash='#'+target.id;
  if(push&&window.location.hash!==newHash)history.pushState({chapter:section.id},'',newHash);
  setDrawer(false,{restoreFocus:false});
  document.documentElement.classList.remove('chapter-loading');
  document.body.classList.add('chapter-ready');
  if(changed||push||target!==section){
    // No scroll snapping or incidental chapter changes. Each chosen page starts at its title.
    window.scrollTo(0,0);
    requestAnimationFrame(()=>{
      if(target!==section)target.scrollIntoView({block:'start',behavior:'auto'});
      else window.scrollTo(0,0);
      if(focusHeading){
        const heading=section.querySelector('h1,h2');
        if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
      }
    });
  }
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#"]');
  if(!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const hash=a.getAttribute('href');
  if(!hash||hash==='#')return;
  const target=getRoute(hash).target;
  if(!target||('#'+target.id)!==hash)return;
  event.preventDefault();
  readChapter(hash,{push:true,focusHeading:true});
});
window.addEventListener('hashchange',()=>readChapter(window.location.hash));
if('scrollRestoration' in history)history.scrollRestoration='manual';

// Right swipe from the left side opens the directory; left swipe closes it.
// Preserve table/filter horizontal scrolling and all vertical scroll/inputs.
let startTouch=null;
document.addEventListener('touchstart',event=>{
  if(desktopSidebar.matches||event.touches.length!==1){startTouch=null;return}
  const target=event.target;
  if(!menuOpen&&target.closest?.('input,textarea,select,button,a,summary,.tablewrap,.filters')){startTouch=null;return}
  const finger=event.touches[0];
  startTouch={x:finger.clientX,y:finger.clientY,wasOpen:menuOpen};
},{passive:true});
document.addEventListener('touchend',event=>{
  if(!startTouch||event.changedTouches.length!==1){startTouch=null;return}
  const start=startTouch;startTouch=null;
  const finger=event.changedTouches[0],dx=finger.clientX-start.x,dy=finger.clientY-start.y;
  if(Math.abs(dx)<Math.max(70,Math.abs(dy)*1.6))return;
  if(start.wasOpen&&dx<-70)setDrawer(false);
  else if(!start.wasOpen&&dx>70&&(start.x<48||dx>130&&Math.abs(dy)<45))openDrawer(chapterMenu);
},{passive:true});
document.addEventListener('touchcancel',()=>{startTouch=null},{passive:true});
readChapter(window.location.hash);
