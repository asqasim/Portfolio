/* ---- Projects come from assets/data/projects.json: add, remove or reorder them there (see assets/README.md). ---- */
let P=[],cats=[],cards=[];
/* stand-in screenshots for projects that have no thumb yet (p1..p3 cycle). Set DUMMY=[] to show the gradient placeholder instead. */
const DUMMY=['p1.webp','p2.webp','p3.webp'];

/* thumbnails: "name.webp" is looked up in assets/images/projects/; a path or URL is used as given.
   Two different images (light + dark) are both rendered and CSS shows the one that matches the theme, so the toggle switches instantly. */
const thumbFile=v=>!v?'':(/^(https?:)?\/\//.test(v)||v.includes('/'))?v:'assets/images/projects/'+v;
window.thumbErr=img=>{const shot=img.parentNode;img.remove();const left=shot.querySelector('img');if(left)left.className='';else shot.remove()};   /* a missing file falls back to the other theme's image, then to the placeholder */
function thumbImgs(p){
  const t=typeof p.thumb==='string'?{light:p.thumb,dark:p.thumb}:(p.thumb||{});
  const L=thumbFile(t.light||t.dark),D=thumbFile(t.dark||t.light);
  if(!L)return'';
  const img=(src,cls)=>`<img${cls?` class="${cls}"`:''} src="${esc(src)}" alt="" loading="lazy" data-fb="thumb">`;
  return L===D?img(L,''):img(L,'t-light')+img(D,'t-dark');
}

const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=(p,w=16)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={out:ic('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',14),
  star:ic('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',14)};

function closeAll(){$('#tagpop').classList.remove('open')}

/* cards */
const fmt=d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const thumbHTML=p=>`<div class="ph" style="--h:${hash(p.name)%360}"><div class="win"><i></i><i></i><i></i></div><b>${esc(p.cat)}</b>${thumbImgs(p)?`<div class="shot">${thumbImgs(p)}</div>`:''}</div>`;
const ARR=ic('<path d="M5 12h14M13 6l6 6-6 6"/>',14);
const cardHTML=(p,i,n)=>`<article class="card" data-i="${i}">
  <span class="num" aria-hidden="true">${String(n).padStart(2,'0')}</span>
  <div class="main"><div class="badges"><span class="badge sec">${esc(p.cat)}</span>${p.lang?`<span class="badge out">${esc(p.lang)}</span>`:''}${p.featured?'<span class="badge pri">Featured</span>':''}</div>
    <h3 class="name"><a href="${p.page}"><span>${esc(p.name)}</span>${I.out}</a></h3>
    <p class="desc">${esc(p.desc)}</p>
    <div class="tags">${p.tags.slice(0,3).map(t=>`<span class="pill" title="${esc(t)}">${esc(t)}</span>`).join('')}${p.tags.length>3?`<button type="button" class="pill" data-tags aria-haspopup="dialog" aria-label="Show ${p.tags.length-3} more tags">+${p.tags.length-3}</button>`:''}</div>
    <div class="foot"><div class="stat">${p.stars!=null?`<span>${I.star}${p.stars}</span>`:''}${p.updated?`<span>Updated ${fmt(p.updated)}</span>`:''}</div>
      <a class="btn" href="${p.page}" aria-label="Open ${esc(p.name)}"><span>Open</span>${I.out}</a></div></div>
  <a class="thumb" href="${p.page}" aria-label="Open ${esc(p.name)} (preview image)" tabindex="-1">${thumbHTML(p)}</a></article>`;

/* Home shows a short, grouped selection: each focus in assets/data/projects.json ("focuses") shows up to its "home" count of projects
   marked home:true (3 analytics, 2 engineering, 1 agents by default). Everything else lives on projects.html.
   ?focus=data-engineering (or analytics, agentic-ai) puts that group first and swaps the hero role; it is remembered for this visit. */
function focusWant(F){
  let w='';
  try{const u=new URLSearchParams(location.search).get('focus');if(u){w=u;sessionStorage.setItem('asq_focus',u)}else w=sessionStorage.getItem('asq_focus')||''}catch(e){}
  return F.some(f=>f.slug===w)?w:'';
}
function initProjects(F){
  P.forEach((p,i)=>{p.tags=p.tags||[];p.lang=p.lang||'';p.desc=p.desc||'';p.url=p.url||'#';p.page='project.html?id='+encodeURIComponent(p.id||p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));if(!p.thumb&&DUMMY.length)p.thumb=DUMMY[i%DUMMY.length]});
  const want=focusWant(F);
  let groups;
  if(F.length){
    groups=F.map(f=>{const all=P.filter(p=>p.focus===f.slug);let items=all.filter(p=>p.home);if(!items.length)items=all.slice(0,f.home||2);return{f,all,items:items.slice(0,f.home||3)}}).filter(g=>g.items.length);
    if(want)groups.sort((a,b)=>(b.f.slug===want)-(a.f.slug===want));   /* stable: the rest keep their order */
  }else{const fl=P.filter(p=>p.home);groups=[{f:null,all:P,items:(fl.length?fl:P).slice(0,6)}]}
  let n=0;
  $('#grid').innerHTML=groups.map(g=>`<section class="fg"${g.f?` data-focus="${esc(g.f.slug)}" aria-labelledby="fg-${esc(g.f.slug)}"`:''}>${g.f?`
    <header class="fg-h"><div><h3 class="fg-t" id="fg-${esc(g.f.slug)}">${esc(g.f.name)}</h3>${g.f.blurb?`<p>${esc(g.f.blurb)}</p>`:''}</div><a class="fg-all" href="projects.html?focus=${encodeURIComponent(g.f.slug)}">All ${g.all.length}${ARR}</a></header>`:''}
    <div class="fg-list">${g.items.map(p=>cardHTML(p,P.indexOf(p),++n)).join('')}</div></section>`).join('');

  /* "Browse by focus" + the big View all button */
  const chips=F.filter(f=>P.some(p=>p.focus===f.slug)).map(f=>({name:f.name,href:'projects.html?focus='+encodeURIComponent(f.slug),n:P.filter(p=>p.focus===f.slug).length}));
  const other=P.filter(p=>!F.some(f=>f.slug===p.focus)).length;
  if(F.length&&other)chips.push({name:'Other work',href:'projects.html?focus=other-work',n:other});
  $('#focusStrip').innerHTML=F.length?`<span class="fs-l">Browse by focus</span>${chips.map(c=>`<a class="fs-chip" href="${c.href}"><b>${esc(c.name)}</b><em>${c.n}</em></a>`).join('')}`:'';
  const all=$('#allBtn');all.href=want?'projects.html?focus='+encodeURIComponent(want):'projects.html';all.innerHTML=`View all ${P.length} projects${ARR}`;

  /* a ?focus= link also says what I am applying for: swap the hero role and line */
  const lead=F.find(f=>f.slug===want),role=document.querySelector('.hero-role'),tag=$('#heroTag');
  if(lead&&lead.role&&role&&role.firstChild&&role.firstChild.nodeType===3)role.firstChild.nodeValue=lead.role;
  if(lead&&lead.tag&&tag)tag.textContent=lead.tag;
}

/* events */
document.addEventListener('click',e=>{
  const tb=e.target.closest('[data-tags]');
  if(tb){e.stopPropagation();const pop=$('#tagpop'),p=P[tb.closest('.card').dataset.i],was=pop.classList.contains('open')&&pop.dataset.i===tb.closest('.card').dataset.i;
    closeAll();if(was)return;pop.dataset.i=tb.closest('.card').dataset.i;pop.innerHTML=p.tags.map(t=>`<span class="pill">${esc(t)}</span>`).join('');
    const r=tb.getBoundingClientRect();pop.style.left=Math.min(r.left,innerWidth-312)+'px';pop.style.top=(r.bottom+8)+'px';pop.classList.add('open');return}
  if(!e.target.closest('.tagpop'))closeAll();
});
addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
addEventListener('scroll',()=>$('#tagpop').classList.remove('open'),{passive:true});
fetch('assets/data/projects.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{P=d.projects||[];initProjects(d.focuses||[])}).catch(err=>{
  console.error('projects.json could not be loaded',err);
  $('#grid').innerHTML='<p class="ct-err">Projects could not be loaded. If you opened index.html straight from a folder, serve the site instead (for example <code>python3 -m http.server</code>) so the browser can read <code>assets/data/projects.json</code>.</p>';
});

/* experience / education: one source of truth, assets/data/profile.json ("experience" and "education": date, role, org, text). The AI assistant reads the same lists. */
fetch('assets/data/profile.json').then(r=>r.ok?r.json():null).then(d=>{
  if(!d)return;
  const fill=(id,list)=>{const tl=document.getElementById(id);if(!tl)return;
    tl.insertAdjacentHTML('beforeend',(list||[]).map((x,i)=>`<div class="timeline-item" style="--i:${i}"><div class="timeline-node${i===0?' is-current':''}"></div><div class="tl-card"><span class="tl-date">${esc(x.date||'')}</span><h3 class="tl-role">${esc(x.role||'')}</h3><p class="tl-org">${esc(x.org||'')}</p><p>${esc(x.text||'')}</p></div></div>`).join(''))};
  fill('tl-exp',d.experience);fill('tl-edu',d.education);
}).catch(()=>{});

/* experience / education: click either big word (arrow keys work on the words); the swap icon on the slash is decoration only */
{
  const tabs=[...document.querySelectorAll('.xt-tab')],bar=$('#xtBar'),panels={exp:$('#tl-exp'),edu:$('#tl-edu')};
  let cur='exp';
  const place=()=>{const a=tabs.find(t=>t.dataset.k===cur);bar.style.width=a.offsetWidth+'px';bar.style.transform=`translateX(${a.offsetLeft}px)`};
  const show=(k,focus)=>{cur=k;
    tabs.forEach(t=>{const on=t.dataset.k===k;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
    Object.entries(panels).forEach(([key,p])=>{const on=key===k;p.dataset.active=on;on?p.removeAttribute('inert'):p.setAttribute('inert','')});
    place()};
  tabs.forEach(t=>{t.addEventListener('click',()=>show(t.dataset.k));
    t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(cur==='exp'?'edu':'exp',true)}})});
  addEventListener('resize',place);document.fonts&&document.fonts.ready.then(place);place();
}

/* ---- certifications: everything comes from assets/data/certifications.json, so adding or removing one never touches this code ---- */
{
  const DATA='assets/data/certifications.json',IMG='assets/images/certificates/',PDF='assets/docs/certificates/',BADGE='assets/images/badges/';
  const file=(base,v)=>!v?'':(/^(https?:)?\/\//.test(v)||v.includes('/'))?v:base+v;     /* "name.jpg" -> inside its folder; a full path or URL is used as given */
  const mon=d=>d?new Date(d+'-01T00:00:00').toLocaleDateString('en-US',{month:'short',year:'numeric'}):'';
  const ini=n=>n.split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const seal='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const eye='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const doc='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>';
  const paper=c=>`<div class="ct-paper"><p class="ct-iss">${esc(c.issuer)}</p><p class="ct-kicker">Certificate of achievement</p><h4>${esc(c.title)}</h4><span class="ct-rule"></span><span class="ct-seal">${seal}</span></div>`;
  const feat=$('#ctFeat'),small=$('#ctSmall'),sub=$('#ctSubrow'),dlg=$('#ctModal');

  function render(d){
    window.CERTS=d;   /* the chat assistant reads this */
    const certs=d.certificates||[],badges=d.badges||[];
    if(d.profileUrl)$('#ctCred').href=d.profileUrl;
    feat.innerHTML=certs.map((c,i)=>`<article class="ct-card" style="--h:${hash(c.title)%360}">
      <button class="ct-open" type="button" data-i="${i}" aria-label="View ${esc(c.title)} certificate"><span class="ct-frame">
        ${paper(c)}${c.image?`<img src="${esc(file(IMG,c.image))}" alt="" loading="lazy" data-fb="remove">`:''}
        <span class="ct-zoom">${eye}<span>View</span></span></span></button>
      <div class="ct-body"><div class="ct-meta"><span>${esc(c.issuer)}</span>${c.date?`<span>Issued ${mon(c.date)}</span>`:''}</div>
        <h3>${esc(c.title)}</h3>${c.id?`<p class="ct-id">${esc(c.id)}</p>`:''}
        <div class="ct-actions">${c.url?`<a class="ct-verify" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="Verify ${esc(c.title)}"><span>Verify credential</span>${I.out}</a>`:''}</div></div></article>`).join('');
    small.innerHTML=badges.map(c=>`<a class="ct-mini" href="${esc(c.url||d.profileUrl||'#')}" target="_blank" rel="noopener noreferrer" style="--h:${hash(c.issuer)%360}" aria-label="${esc(c.title)}, ${esc(c.issuer)}">
      <span class="ct-mark${c.image?' has-img':''}" aria-hidden="true">${c.image?`<img src="${esc(file(BADGE,c.image))}" alt="" loading="lazy" data-fb="mark">`:''}<span class="ct-ini">${esc(ini(c.issuer))}</span></span>
      <span style="min-width:0"><b>${esc(c.title)}</b><small>${esc(c.issuer)}${c.date?' · '+new Date(c.date+'-01T00:00:00').getFullYear():''}</small></span></a>`).join('');
    $('#ctCount').textContent=badges.length;
    sub.hidden=small.hidden=!badges.length;
    feat.onclick=e=>{const b=e.target.closest('[data-i]');if(b)openCert(certs[+b.dataset.i])};
  }

  /* the big viewer: certificate image (or the generated sheet if there is no image yet) with a View PDF button underneath */
  function openCert(c){
    $('#ctmTitle').textContent=c.title;
    $('#ctmMeta').textContent=[c.issuer,c.date&&('Issued '+mon(c.date)),c.id].filter(Boolean).join(' · ');
    const view=$('#ctmView');view.innerHTML=paper(c);view.classList.remove('has-img');
    if(c.image){const im=new Image();im.alt=c.title+' certificate';im.onload=()=>{view.innerHTML='';view.appendChild(im);view.classList.add('has-img')};im.src=file(IMG,c.image)}
    const pdf=$('#ctmPdf'),foot=$('.ct-m-foot');
    foot.hidden=!c.pdf;if(c.pdf)pdf.href=file(PDF,c.pdf);
    dlg.showModal();
  }
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});

  fetch(DATA).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(render).catch(err=>{
    console.error('certifications.json could not be loaded',err);
    feat.innerHTML='<p class="ct-err">Certificates could not be loaded. If you opened index.html straight from a folder, serve the site instead (for example <code>python3 -m http.server</code>) so the browser can read <code>assets/data/certifications.json</code>.</p>';
    sub.hidden=small.hidden=true;
  });
}

/* hero: copy-email row */
{
  const row=$('#heroCopy'),lab=row.querySelector('.hc-lab'),MAIL='qasim.datadev@gmail.com';
  row.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(MAIL)}catch(e){const t=document.createElement('textarea');t.value=MAIL;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(x){}t.remove()}
    row.classList.add('is-copied');lab.textContent='Copied';
    clearTimeout(row._t);row._t=setTimeout(()=>{row.classList.remove('is-copied');lab.textContent='Email'},1800);
  });
}

/* navigation: fixed glass pill (collapses to a menu button on phones). Links scroll smoothly; Ctrl/Cmd+K jumps to the project search. */
{
  const links=[...document.querySelectorAll('.nav-links a.nav-link,.nav-menu a.nav-link')];   /* the raised ASQ Ai button is never highlighted */
  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* phone menu: the burger opens a small glass list; it closes on a link, Esc, a tap outside, or when the screen grows */
  const menu=$('#navMenu'),burger=$('#navToggle');
  /* the "More" drop-down: two columns (left, right), each a list of groups. {g:'Title'} starts a group. Items are:
       {t,h}            a link (add x:1 to open in a new tab and show the arrow)
       {t,act:'theme'}  / {t,act:'analytics'}  switches that show their current state */
  const MORE=[
    [{g:'Browse'},{t:'About me',h:'about.html'},{t:'All projects',h:'projects.html'},{t:'All certificates',h:'certifications.html'},
     {g:'Site'},{t:'Privacy & data',h:'privacy.html'},{t:'Theme',act:'theme'},{t:'Analytics',act:'analytics'}],
    [{g:'Find me elsewhere'},{t:'GitHub',h:'https://github.com/asqasim',x:1},{t:'LinkedIn',h:'https://linkedin.com/in/asqasim',x:1},{t:'Kaggle',h:'https://www.kaggle.com/asqasim',x:1},{t:'Hugging Face',h:'https://huggingface.co/asqasim',x:1},{t:'Credly badges',h:'https://www.credly.com/users/asqasim',x:1},
     {g:'Downloads'},{t:'Resume (PDF)',h:'assets/docs/resume.pdf',x:1}]
  ];
  const extIc='<svg class="ext" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
  const dnt=navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.globalPrivacyControl===true;
  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const mmState=act=>act==='theme'?(document.documentElement.dataset.theme==='dark'?'Dark':'Light'):(dnt?'Off (Do Not Track)':lsGet('asq_ignore')==='1'?'Off':'On');
  $('#moreMenu').innerHTML='<div class="mm-cols">'+MORE.map(col=>'<ul>'+col.map((m,i)=>{
    if(m.g)return(i?'<li class="menu-sep" role="separator"></li>':'')+`<li class="menu-label" role="presentation">${m.g}</li>`;
    if(m.act)return `<li><button class="nav-link style_btn_hover" type="button" data-act="${m.act}"${m.act==='analytics'&&dnt?' disabled':''}>${m.t}<em class="mm-pill mm-state" data-state="${m.act}">${mmState(m.act)}</em></button></li>`;
    return `<li><a class="nav-link style_btn_hover" href="${m.h}"${m.x?' target="_blank" rel="noopener noreferrer"':''}>${m.t}${m.x?extIc:''}</a></li>`;
  }).join('')+'</ul>').join('')+'</div>';
  window.pfSyncMenu=()=>document.querySelectorAll('#moreMenu [data-state]').forEach(el=>el.textContent=mmState(el.dataset.state));
  const more=$('#moreMenu'),moreBtn=$('#moreBtn');
  function setMore(open){more.classList.toggle('is-open',open);moreBtn.setAttribute('aria-expanded',open);if(open)setMenu(false)}
  moreBtn.addEventListener('click',()=>setMore(!more.classList.contains('is-open')));
  more.addEventListener('click',e=>{
    if(e.target.closest('a'))setMore(false);
    const b=e.target.closest('button[data-act]');if(!b)return;
    if(b.dataset.act==='theme')switchTheme(b);                                      /* same circle reveal as the footer button, starting from this row */
    else{ if(dnt)return;try{if(lsGet('asq_ignore')==='1')localStorage.removeItem('asq_ignore');else localStorage.setItem('asq_ignore','1')}catch(x){}   /* read by track.js: takes effect from the next page */
      pfSyncMenu();b.title='Applies from the next page you open'}
  });
  function setMenu(open){menu.classList.toggle('is-open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Close menu':'Menu');if(open)setMore(false)}
  burger.addEventListener('click',()=>setMenu(!menu.classList.contains('is-open')));
  addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(menu.classList.contains('is-open')){setMenu(false);burger.focus()}if(more.classList.contains('is-open')){setMore(false);moreBtn.focus()}});
  document.addEventListener('pointerdown',e=>{if(menu.classList.contains('is-open')&&!menu.contains(e.target)&&!burger.contains(e.target))setMenu(false);if(more.classList.contains('is-open')&&!more.contains(e.target)&&!moreBtn.contains(e.target))setMore(false)});
  matchMedia('(min-width:821px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
  window.pfGoTo=y=>scrollTo({top:Math.max(0,y),behavior:reduced()?'auto':'smooth'});   /* shared by the hero buttons and footer */
  document.querySelectorAll('.nav-links a,.nav-menu a,.hero-call').forEach(a=>a.addEventListener('click',e=>{
    const h=a.getAttribute('href');if(h[0]!=='#')return;const t=document.getElementById(h.slice(1));if(!t)return;
    e.preventDefault();setMenu(false);pfGoTo(t.getBoundingClientRect().top+scrollY-8);history.replaceState(null,'','#'+t.id)}));
  const openSearch=()=>{location.href='projects.html#search'};   /* search lives on the projects page */
  addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
  if('IntersectionObserver' in window){                        /* the link of the section you are in keeps the hover look */
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
    ['hero','tech-stack','experience','projects','certifications','contact'].forEach(id=>{const el=document.getElementById(id);if(el)io.observe(el)});
  }
}

/* ---- footer: local clock, copy email, contact form ----
   The form posts to this site's own Worker (/api/contact), which saves the message in your database (admin > Messages)
   and emails you through your own Google Apps Script (apps-script/Code.gs). */
{
  const MAIL='qasim.datadev@gmail.com';
  const clock=$('#ftClock'),tick=()=>{clock.textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Karachi',hour:'numeric',minute:'2-digit'})+' PKT'};
  tick();setInterval(tick,30000);

  const cp=$('#copyMail'),cpLabel=cp.querySelector('span');
  cp.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(MAIL)}catch(e){const t=document.createElement('textarea');t.value=MAIL;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(x){}t.remove()}
    cp.classList.add('done');cpLabel.textContent='Copied';
    clearTimeout(cp._t);cp._t=setTimeout(()=>{cp.classList.remove('done');cpLabel.textContent='Copy'},1800);
  });

  const form=$('#contactForm'),status=$('#contactStatus'),btn=$('#contactSubmitBtn'),label=btn.querySelector('.btn-label');
  const say=(t,c)=>{status.textContent=t;status.className='ft-status'+(c?' '+c:'')};
  /* bots submit the form almost instantly after the page loads; the server ignores anything under 2.5 s since page load (not since first focus, so autofill is never mistaken for a bot) */
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const f=new FormData(form);
    const name=String(f.get('name')).trim(),email=String(f.get('email')).trim(),message=String(f.get('message')).trim();
    if(!name||!email||!message){say('Please fill in every field.','err');return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){say('That email address doesn’t look right.','err');return}
    btn.disabled=true;label.textContent='Sending…';say('');
    fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,email,message,website:String(f.get('website')||''),t:Math.round(performance.now()),ctx:window.asqTrack?asqTrack.ctx():{}})})
      .then(async r=>{
        if(r.ok){form.reset();say('Message sent. Thanks, I’ll get back to you soon.','ok');return}
        const j=await r.json().catch(()=>({}));say(j.message||'Couldn’t send that. Please email me directly instead.','err')})
      .catch(()=>say('Couldn’t send that. Please email me directly instead.','err'))
      .finally(()=>{btn.disabled=false;label.textContent='Send message'});
  });

  $('#toTop').addEventListener('click',()=>window.pfGoTo?pfGoTo(0):scrollTo({top:0,behavior:'smooth'}));   /* shares the header's smooth scroll so it does not collapse mid-jump */
}

/* theme toggle: circle reveal from the button via the View Transitions API (instant if unsupported or reduced motion) */
const THEME_MS=2400;   /* the easing lives in the theme-reveal rule in the CSS */
const root=document.documentElement,themeBtn=$('#theme');
const VT_VARS=['--vt-x','--vt-y','--vt-r','--vt-ms'];
let waving=false;
const themeLabel=()=>themeBtn.setAttribute('aria-label',root.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme');
themeLabel();
function switchTheme(src){
  if(waving)return;
  const next=root.dataset.theme==='dark'?'light':'dark';
  const apply=()=>{root.dataset.theme=next;themeLabel();if(window.pfSyncMenu)pfSyncMenu();try{localStorage.setItem('pf-theme',next)}catch(e){}};
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches){apply();return}
  const r=src.getBoundingClientRect(),ox=r.left+r.width/2,oy=r.top+r.height/2,vw=innerWidth,vh=innerHeight;
  const radius=Math.max(Math.hypot(ox,oy),Math.hypot(vw-ox,oy),Math.hypot(ox,vh-oy),Math.hypot(vw-ox,vh-oy));
  [ox+'px',oy+'px',radius+'px',THEME_MS+'ms'].forEach((v,i)=>root.style.setProperty(VT_VARS[i],v));
  waving=true;
  const vt=document.startViewTransition(()=>{root.dataset.themeWave='circle';apply()});
  vt.finished.finally(()=>{
    delete root.dataset.themeWave;VT_VARS.forEach(v=>root.style.removeProperty(v));waving=false;
    /* safety net: drop any leftover transition animations so nothing piles up across toggles */
    try{document.getAnimations().forEach(a=>{const p=a.effect&&a.effect.pseudoElement;if(p&&p.startsWith('::view-transition'))a.cancel()})}catch(e){}
  });
}
themeBtn.addEventListener('click',()=>switchTheme(themeBtn));

  /* toolbox: a lead card and two more, one per field (assets/data/skills.json). The project count and link come from projects.json. */
  (function(){
    const stage=document.getElementById('tk'),root=document.getElementById('sk');if(!root)return;
    const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const svg=(p,w)=>`<svg width="${w||24}" height="${w||24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const FI={analytics:'<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx=".5"/><rect x="12" y="8" width="3" height="10" rx=".5"/><rect x="17" y="5" width="3" height="13" rx=".5"/>',
      'data-engineering':'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
      'agentic-ai':'<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/><path d="M9 13h.01M15 13h.01M9.5 16.5h5"/>'};
    /* brand icons that ship with the site (assets/icons/tech) */
    const ICONS={python:'python',pytorch:'pytorch',tensorflow:'tensorflow',pandas:'pandas',numpy:'numpy',jupyter:'jupyter',opencv:'opencv','c++':'cplusplus',fastapi:'fastapi',bash:'bash',linux:'linux',ubuntu:'ubuntu',git:'git',gcp:'googlecloud',docker:'docker',kubernetes:'kubernetes',spark:'spark',postgresql:'postgresql',pgvector:'postgresql'};
    const ICLS={pandas:'ic-inv',numpy:'ic-inv',bash:'ic-inv',linux:'ic-inv',cplusplus:'ic-lift',kubernetes:'ic-lift',postgresql:'ic-lift'};
    /* line icons for the rest, drawn to match (colored with the card's accent) */
    const GL={sql:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
      excel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
      'power bi':'<rect x="4" y="12" width="4" height="8" rx="1"/><rect x="10" y="7" width="4" height="13" rx="1"/><rect x="16" y="3" width="4" height="17" rx="1"/>',
      statistics:'<path d="M2 19c3 0 3-14 10-14s7 14 10 14"/><path d="M2 19h20"/>',
      'scikit-learn':'<circle cx="6" cy="16" r="1.5"/><circle cx="10" cy="11" r="1.5"/><circle cx="15" cy="14" r="1.5"/><circle cx="18" cy="6" r="1.5"/><path d="M3.5 19 20.5 4.5"/>',
      cognos:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-6"/><circle cx="12" cy="17" r="1"/>',
      airflow:'<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h3c2.5 0 2.5-6 7-6M10 12c2.5 0 2.5 6 7 6"/>',
      snowflake:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>',
      databricks:'<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
      langchain:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
      rag:'<path d="M4 5a2 2 0 0 1 2-2h8v13H6a2 2 0 0 0-2 2z"/><path d="M4 18a2 2 0 0 0 2 2h4"/><circle cx="17" cy="15" r="3"/><path d="m19.3 17.3 2 2"/>',
      'tool use':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
      pinecone:'<path d="m12 2-4.5 6H10l-4 6h3.5L7 20h10l-2.5-6H18l-4-6h2.5z"/><path d="M12 20v2"/>'};
    const CODE='<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>';
    const ARR='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const tile=k=>{const key=String(k).toLowerCase(),f=ICONS[key];
      return`<li class="sk-tile">${f?`<img class="${ICLS[f]||''}" src="assets/icons/tech/${f}.svg" alt="" width="32" height="32" loading="lazy">`:`<span class="ti">${svg(GL[key]||CODE,30)}</span>`}<span>${E(k)}</span></li>`};
    const get=f=>fetch('assets/data/'+f).then(r=>r.ok?r.json():null).catch(()=>null);
    Promise.all([get('skills.json'),get('projects.json')]).then(([S,PJ])=>{
      if(!S||!S.fields||!S.fields.length){stage.classList.remove('sk-live');return}
      const projects=(PJ&&PJ.projects)||[];
      if(S.lead)document.getElementById('skLead').textContent=S.lead;
      /* a ?focus= link (or an earlier one this visit) makes that field the lead card */
      let want='';try{want=new URLSearchParams(location.search).get('focus')||sessionStorage.getItem('asq_focus')||''}catch(e){}
      const fields=S.fields.slice();
      const wi=fields.findIndex(f=>f.slug===want);if(wi>0)fields.unshift(fields.splice(wi,1)[0]);
      root.innerHTML='<div class="sk-grid">'+fields.map((f,i)=>{
        const n=projects.filter(p=>p.focus===f.slug).length,sk=f.skills||[],cols=i===0?4:(sk.length<=6?3:4);
        return`<article class="sk-card${i===0?' is-lead':''}" data-f="${E(f.slug)}" style="--i:${i};--cols:${cols};--mc:3">
          <div class="sk-info"><div class="sk-top"><span class="sk-ic">${svg(FI[f.slug]||FI.analytics,24)}</span>${i===0?'<span class="pill lead">Main focus</span>':''}${f.learning?'<span class="pill">Still learning</span>':''}<span class="sk-n" aria-hidden="true">${String(i+1).padStart(2,'0')}</span></div>
            <h3>${E(f.title)}</h3><p class="sk-line">${E(f.line)}</p></div>
          <ul class="sk-tiles" aria-label="${E(f.title)} skills">${sk.map(tile).join('')}</ul>
          ${n?`<a class="btn sk-go" href="projects.html?focus=${encodeURIComponent(f.slug)}">${n} project${n>1?'s':''} ${ARR}</a>`:''}</article>`}).join('')+'</div>';
      stage.classList.add('sk-live');
      if(reduce||!('IntersectionObserver' in window))stage.classList.add('is-in');
      else{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){stage.classList.add('is-in');io.disconnect()}},{threshold:.1});io.observe(stage)}
    });
  })();

