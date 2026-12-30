// Gestión del consentimiento compartida. Configurar aquí el único contenedor GTM cuando GA4 esté listo.
const siteConsent=(()=>{
  const GTM_CONTAINER_ID='';
  const key='gm-cookie-consent', version=1, maxAge=365*24*60*60*1000;
  const config=GTM_CONTAINER_ID||'analytics-disabled';
  let choice=readChoice(), banner, settings, analyticsLoaded=false, returnFocus;
  function readChoice(){
    try{const item=JSON.parse(localStorage.getItem(key));if(item&&item.version===version&&item.config===config&&typeof item.analytics==='boolean'&&typeof item.external==='boolean'&&Number.isFinite(item.at)&&Date.now()-item.at>=0&&Date.now()-item.at<maxAge)return item}catch{}
    return null;
  }
  function clearAnalyticsCookies(){
    try{const host=location.hostname;const domains=['',host,'.'+host];if(host.endsWith('.guillermomanso.es'))domains.push('.guillermomanso.es','guillermomanso.es');for(const cookie of document.cookie.split(';')){const name=cookie.split('=')[0].trim();if(!/^_(ga($|_)|gid$|gat($|_))/.test(name))continue;for(const domain of domains)document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'')}}catch{}
  }
  function loadAnalytics(){
    if(analyticsLoaded||!choice?.analytics||!/^GTM-[A-Z0-9]+$/.test(GTM_CONTAINER_ID))return;
    analyticsLoaded=true;
    const layer=window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){layer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'denied',personalization_storage:'denied',security_storage:'granted'});
    window.gtag('consent','update',{analytics_storage:'granted'});
    layer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(GTM_CONTAINER_ID);document.head.append(script);
  }
  function refreshEmbeds(root=document){
    root.querySelectorAll('[data-cookie-embed]').forEach(box=>{
      const frame=box.querySelector('iframe'), placeholder=box.querySelector('.cookie-embed-placeholder');
      if(!frame||!placeholder)return;
      if(choice?.external){placeholder.hidden=true;frame.hidden=false;if(!frame.hasAttribute('src'))frame.src=frame.dataset.cookieSrc}
      else{frame.removeAttribute('src');frame.hidden=true;placeholder.hidden=false}
    });
  }
  // El HTML de los proyectos se procesa dentro de un template inerte antes de montarlo.
  function prepareEmbeds(root){
    root.querySelectorAll('iframe').forEach(frame=>{
      const raw=frame.dataset.cookieSrc||frame.getAttribute('src');if(!raw||frame.closest('[data-cookie-embed]'))return;
      let url;try{url=new URL(raw,location.href)}catch{return}if(!/^https?:$/.test(url.protocol)||url.origin===location.origin)return;
      frame.removeAttribute('src');frame.dataset.cookieSrc=url.href;frame.hidden=true;
      const box=document.createElement('div');box.className='cookie-embed';box.dataset.cookieEmbed='';
      const width=Number(frame.getAttribute('width')),height=Number(frame.getAttribute('height'));if(width>0&&height>0)box.style.setProperty('--embed-ratio',width+'/'+height);
      const placeholder=document.createElement('div');placeholder.className='cookie-embed-placeholder';
      const provider=url.hostname.includes('youtube')?'YouTube':url.hostname.includes('linkedin')?'LinkedIn':url.hostname.includes('openstreetmap')?'OpenStreetMap':'un proveedor externo';
      const label=document.createElement('p');label.textContent='Contenido de '+provider+'. Activa los contenidos externos para mostrarlo.';
      const button=document.createElement('button');button.type='button';button.className='cookie-embed-button';button.dataset.cookieSettings='';button.textContent='Configurar cookies';
      placeholder.append(label,button);frame.replaceWith(box);box.append(placeholder,frame);
    });
    refreshEmbeds(root);
  }
  function save(analytics,external){
    const wasAnalytics=analyticsLoaded;
    choice={version,config,at:Date.now(),analytics,external};
    try{localStorage.setItem(key,JSON.stringify(choice))}catch{}
    if(!analytics)clearAnalyticsCookies();
    if(wasAnalytics&&!analytics){location.reload();return}
    refreshEmbeds();loadAnalytics();banner.hidden=true;settings.hidden=true;
    if(returnFocus?.isConnected&&!returnFocus.closest('[hidden]'))returnFocus.focus();returnFocus=null;
  }
  function openSettings(trigger){
    if(trigger&&!banner.contains(trigger))returnFocus=trigger;
    banner.hidden=false;settings.hidden=false;
    settings.querySelector('[name="analytics"]').checked=Boolean(choice?.analytics);
    settings.querySelector('[name="external"]').checked=Boolean(choice?.external);
    settings.querySelector('[name="analytics"]').focus();
  }
  function init(){
    banner=document.createElement('section');banner.className='cookie-banner';banner.hidden=Boolean(choice);banner.setAttribute('aria-labelledby','cookie-banner-title');
    banner.innerHTML=`<div class="cookie-banner__header"><div><h2 id="cookie-banner-title">Tu privacidad</h2><p>Utilizamos tecnologías necesarias para el funcionamiento de la web. Con tu permiso, podemos medir las visitas con Google Analytics y mostrar contenido de terceros. Puedes cambiar tu elección en cualquier momento. <a href="/politica-de-cookies">Política de cookies</a>.</p></div></div><div class="cookie-banner__actions"><button type="button" data-cookie-action="reject">Rechazar todas</button><button type="button" data-cookie-action="configure">Configurar</button><button type="button" data-cookie-action="accept">Aceptar todas</button></div><div class="cookie-banner__settings" hidden><h3>Preferencias de cookies</h3><div class="cookie-option"><div><strong>Necesarias</strong><small>Funcionamiento, seguridad y guardar tu elección.</small></div><span class="cookie-option__required">Siempre activas</span></div><label class="cookie-option"><div><strong>Analítica</strong><small>Medición de visitas e interacción con Google Analytics 4, cuando esté configurado.</small></div><input type="checkbox" name="analytics"></label><label class="cookie-option"><div><strong>Contenidos externos</strong><small>Vídeos de YouTube, publicaciones de LinkedIn y mapa de OpenStreetMap.</small></div><input type="checkbox" name="external"></label><button type="button" data-cookie-action="save" class="cookie-save">Guardar preferencias</button></div>`;
    settings=banner.querySelector('.cookie-banner__settings');
    document.body.append(banner);
    document.addEventListener('click',event=>{
      const trigger=event.target.closest('[data-cookie-settings]');if(trigger){event.preventDefault();openSettings(trigger);return}
      const action=event.target.closest('[data-cookie-action]')?.dataset.cookieAction;if(!action)return;
      if(action==='configure')openSettings();else if(action==='accept')save(true,true);else if(action==='reject')save(false,false);else if(action==='save')save(settings.querySelector('[name="analytics"]').checked,settings.querySelector('[name="external"]').checked);
    });
    window.addEventListener('storage',event=>{if(event.key!==key)return;choice=readChoice();if(!choice?.analytics){clearAnalyticsCookies();if(analyticsLoaded){location.reload();return}}banner.hidden=Boolean(choice);settings.hidden=true;refreshEmbeds();loadAnalytics()});
    if(!choice?.analytics)clearAnalyticsCookies();loadAnalytics();
  }
  return {init,prepareEmbeds};
})();

(() => {
  function mountFooter(slot){
    const template=slot.querySelector('#footer-template');
    if(!template)return;
    const footer=template.content.querySelector('footer');
    const nav=footer.querySelector('nav ul');
    for(const link of slot.querySelectorAll('.site-header__nav a')){
      const item=document.createElement('li');
      item.append(link.cloneNode(true));
      nav.append(item);
    }
    footer.querySelectorAll('.footer-legal a:not([data-cookie-settings])').forEach(link=>{if(link.pathname===location.pathname.replace(/\.html$|\/$/g,''))link.setAttribute('aria-current','page')});
    footer.querySelector('time').textContent=new Date().getFullYear();
    // Las dos familias de líneas comparten vértices para formar una superficie continua.
    const mesh=footer.querySelector('svg');
    const path=document.createElementNS(mesh.namespaceURI,'path');
    let lines='';
    function vertex(i,j){
      const x=i*20+j*7;
      const y=114+j*8+45*Math.sin(x/90-j*.085)+22*Math.cos(x/53+j*.07);
      return x+','+Math.round(y);
    }
    for(let j=0;j<=24;j++){
      for(let i=-9;i<=32;i++)lines+=(i===-9?'M':'L')+vertex(i,j);
    }
    for(let i=-9;i<=32;i++){
      for(let j=0;j<=24;j++)lines+=(j===0?'M':'L')+vertex(i,j);
    }
    path.setAttribute('d',lines);
    mesh.append(path);
    siteConsent.prepareEmbeds(footer);
    document.body.append(footer);
    template.remove();
  }
  function loadHeader(){const slot=document.getElementById('site-header-slot');if(!slot)return;fetch('/header.html').then(response=>{if(!response.ok)throw new Error('No se pudo cargar la cabecera: '+response.status);return response.text()}).then(html=>{slot.innerHTML=html;const label=slot.querySelector('[data-current-page]');if(label)label.textContent=slot.dataset.page||'Sección';slot.querySelectorAll('[data-page-link]').forEach(link=>{if(link.dataset.pageLink===slot.dataset.page)link.setAttribute('aria-current','page')});mountFooter(slot)}).catch(error=>console.error('Error al cargar la cabecera común:',error))}
  const initializers={home:initHome,development:initDevelopment,three:initThree,'three-detail':initThreeProjectDetail,'project-detail':initProjectDetail,contact:initContact};
  const start=()=>{siteConsent.init();initCursorDot();loadHeader();const init=initializers[document.body.dataset.page];if(init)init()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

function initCursorDot(){
  let dot=document.getElementById('cursor-dot');
  if(!dot){dot=document.createElement('div');dot.id='cursor-dot';dot.setAttribute('aria-hidden','true');document.body.append(dot)}
  document.addEventListener('mousemove',event=>{
    dot.style.left=event.clientX+'px';dot.style.top=event.clientY+'px';
    dot.classList.add('visible');
    dot.classList.toggle('hovering',Boolean(event.target.closest('a,button,[role="button"],input,select,textarea')));
  });
  document.addEventListener('mouseleave',()=>dot.classList.remove('visible','hovering','clicking'));
  document.addEventListener('mousedown',()=>dot.classList.add('clicking'));
  document.addEventListener('mouseup',()=>dot.classList.remove('clicking'));
}
function initContact(){
  const form=document.getElementById('contact-form');
  if(!form)return;
  const status=document.getElementById('contact-status');
  const button=form.querySelector('[type="submit"]');
  const buttonLabel=button.querySelector('span')||button;
  button.disabled=false;
  buttonLabel.textContent='Enviar mensaje';
  status.textContent='';
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    status.textContent='Enviando tu mensaje…';
    status.classList.remove('is-error','is-success');
    button.disabled=true;
    buttonLabel.textContent='Enviando…';
    try{
      const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||'No se pudo enviar el mensaje. Inténtalo más tarde.');
      form.reset();
      status.textContent='Mensaje enviado. Gracias por escribirme.';
      status.classList.add('is-success');
    }catch(error){
      status.textContent=error.message||'No se pudo enviar el mensaje. Inténtalo más tarde.';
      status.classList.add('is-error');
    }finally{
      button.disabled=false;
      buttonLabel.textContent='Enviar mensaje';
    }
  });
}

// Resoluciones disponibles en la carpeta común. El resto de imágenes usa el WebP principal.
const projectVariants={
  "assets/images/lorena-galeria.webp": {
    "960": "assets/images/lorena-galeria-960.webp",
    "1440": "assets/images/lorena-galeria-1440.webp"
  },
  "assets/images/piedra.webp": {
    "960": "assets/images/piedra-960.webp",
    "1440": "assets/images/piedra-1440.webp"
  },
  "assets/images/multijugador.webp": {
    "960": "assets/images/multijugador-960.webp",
    "1440": "assets/images/multijugador-1440.webp"
  },
  "assets/images/tanque-8x8.webp": {
    "960": "assets/images/tanque-8x8-960.webp",
    "1440": "assets/images/tanque-8x8-1440.webp"
  },
  "assets/images/lorena-render.webp": {
    "1440": "assets/images/lorena-render-1440.webp"
  },
  "assets/images/tanque-8x8-geometria.webp": {
    "1440": "assets/images/tanque-8x8-geometria-1440.webp"
  },
  "assets/images/piedra-musgo.webp": {
    "1440": "assets/images/piedra-musgo-1440.webp"
  }
};
// Buscar el texto por ruta, también al reordenar un carrusel o cambiar el hero.
function projectAlt(p,src){
 if(!src||!p)return '';
 if(src===p.image&&p.imageAlt)return p.imageAlt;
 if(p.imageAlts?.[src])return p.imageAlts[src];
 function lookup(blocks){
   for(const b of blocks||[]){
     if(src===b.frontSrc)return b.frontAlt||b.alt;
     if(src===b.backSrc)return b.backAlt||b.alt;
     if(src===b.src&&b.alt)return b.alt;
     const nested=lookup(b.children||b.columns?.flatMap(col=>col.blocks||[]));
     if(nested)return nested;
   }
 }
 return lookup(p.pageContent?.blocks)||'';
}
function loadHomeImage(img,path,fallback){projectImage(img,path,fallback,960)}
function projectImage(img,path,fallback=null,size=1440){
  if(!path)return;
  const key=String(path).replace(/^\/+/,''),original='/'+key;
  const preview=projectVariants[key]?.[size];
  img.decoding='async';
  img.onerror=preview?()=>{img.onerror=fallback;img.src=original}:fallback;
  img.src=preview?'/'+preview:original;
}

function initHome(){
const hero=document.querySelector('.wrapper');let headerTick=false;function updateScrollHeader(){if(!hero)return;document.body.classList.toggle('has-left-hero',hero.getBoundingClientRect().bottom<=75);headerTick=false}window.addEventListener('scroll',()=>{if(!headerTick){headerTick=true;requestAnimationFrame(updateScrollHeader)}},{passive:true});window.addEventListener('resize',updateScrollHeader);updateScrollHeader();initHomeScroll();(async()=>{const card=(item,kind)=>{const c=document.createElement('article');c.className='featured-card';const href=item.detailPage||('/'+(kind==='dev'?'desarrollo':'3d')+'/'+String(item.key||'proyecto').toLowerCase().replace(/[^a-z0-9_-]+/g,'-'));const imageLink=document.createElement('a');imageLink.className='featured-image-link';imageLink.href=href;const f=document.createElement('div');f.className='featured-image';if(item.image){const img=document.createElement('img');img.alt=item.imageAlt||item.name||'Proyecto';img.loading='lazy';loadHomeImage(img,item.image,()=>{img.remove();const x=document.createElement('span');x.className='featured-image-fallback';x.textContent=(item.emoji||item.name||kind).slice(0,2);f.append(x)});f.append(img)}else{const x=document.createElement('span');x.className='featured-image-fallback';x.textContent=(item.emoji||item.name||kind).slice(0,2);f.append(x)}imageLink.append(f);const b=document.createElement('div');b.className='featured-body';const titleLink=document.createElement('a');titleLink.className='featured-title-link';titleLink.href=href;const title=document.createElement('h3');title.className='featured-name';const homeHeadings={dev:{bugged:'Bugged!: juego multijugador',tripp:'Tripp: videojuego de aventuras',darkfiles:'Dark Files: videojuego de miedo',tesoro:'Aplicación de realidad aumentada'},'3d':{darkfiles:'Lorena: Personaje femenino 3D',tripp:'Tanque 8×8: modelo 3D de vehículo','piedra prodedural':'Textura de piedra procedural'}};title.textContent=item.homeHeading||homeHeadings[kind]?.[item.key]||item.name||'Proyecto';titleLink.append(title);const desc=document.createElement('p');desc.className='featured-copy';desc.textContent=item.desc||'';b.append(titleLink,desc);c.append(imageLink,b);return c};try{const [a,b,c]=await Promise.all([fetch('/data/projects.json'),fetch('/data/projects-3d.json'),fetch('/data/site-content.json')]);if(!a.ok||!b.ok)throw Error('No se pudieron cargar los proyectos destacados.');const [dev,three]=await Promise.all([a.json(),b.json()]);const siteContent=c.ok?await c.json():{},home=siteContent.home||{};if(home.devTitle)document.getElementById('dev-featured-title').textContent=home.devTitle;if(home.devDescription)document.querySelector('[aria-labelledby="dev-featured-title"] .featured-description').textContent=home.devDescription;if(home.threeTitle)document.getElementById('three-featured-title').textContent=home.threeTitle;if(home.threeDescription)document.querySelector('[aria-labelledby="three-featured-title"] .featured-description').textContent=home.threeDescription;initProjectPlanet((dev.dev||[]).slice(0,4),card);initHomeViewport(three['3d']||[]);}catch(e){console.error('Error al mostrar proyectos destacados:',e)}})();
const pCanvas = document.getElementById('particles');
const pCtx = pCanvas.getContext('2d');
let PW, PH, pts = [];
function resizeP(){ PW = pCanvas.width = innerWidth; PH = pCanvas.height = innerHeight; }
resizeP(); addEventListener('resize', resizeP);
function mkP(){ return {x:Math.random()*PW,y:Math.random()*PH,r:Math.random()*1.2+.3,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,a:Math.random()*.3+.05}; }
for(let i=0;i<85;i++) pts.push(mkP());
(function drawP(){
  pCtx.clearRect(0,0,PW,PH);
  for(const p of pts){
    pCtx.beginPath(); pCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
    pCtx.fillStyle=`rgba(33,130,191,${p.a})`; pCtx.fill();
    p.x+=p.vx; p.y+=p.vy;
    if(p.x<0||p.x>PW) p.vx*=-1;
    if(p.y<0||p.y>PH) p.vy*=-1;
  }
  requestAnimationFrame(drawP);
})();

/* ══ REVEAL CANVAS — redraws the navy overlay with a transparent "hole" at cursor ══ */
const revCanvas = document.getElementById('reveal-canvas');
const revCtx = revCanvas.getContext('2d');
let RW, RH;
function resizeRev(){
  RW = revCanvas.width  = innerWidth;
  RH = revCanvas.height = innerHeight;
}
resizeRev(); addEventListener('resize', resizeRev);

const OVERLAY_COLOR = 'rgba(9,31,54,0.70)';
const REVEAL_RADIUS = 160;

let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
let pointerInside = false;
let pointerOnButton = false;
let hasReveal = false;

function drawReveal(){
  revCtx.clearRect(0, 0, RW, RH);
  revCtx.fillStyle = OVERLAY_COLOR;
  revCtx.fillRect(0, 0, RW, RH);

  // Keep the page covered while the pointer is outside or over a section button.
  if (hasReveal && !pointerOnButton) {
    if (pointerInside) {
      targetX += (mouseX - targetX) * 0.12;
      targetY += (mouseY - targetY) * 0.12;
    }
    const grad = revCtx.createRadialGradient(targetX, targetY, 0, targetX, targetY, REVEAL_RADIUS);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.6, 'rgba(0,0,0,0.85)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    revCtx.globalCompositeOperation = 'destination-out';
    revCtx.fillStyle = grad;
    revCtx.beginPath();
    revCtx.arc(targetX, targetY, REVEAL_RADIUS, 0, Math.PI * 2);
    revCtx.fill();
    revCtx.globalCompositeOperation = 'source-over';
  }

  requestAnimationFrame(drawReveal);
}
drawReveal();

document.addEventListener('mousemove', e => {
  const x=e.clientX,y=e.clientY;
  mouseX=x;mouseY=y;pointerInside=true;
  pointerOnButton=Boolean(e.target.closest('.trap-btn'));
  if(pointerOnButton)hasReveal=false;
  else{if(!hasReveal){targetX=x;targetY=y}hasReveal=true}
});
document.addEventListener('mouseleave',()=>{pointerInside=false;pointerOnButton=false});
/* ══ WHITE HIGHLIGHT EFFECT ON BUTTONS ══ */
const trapBtns = document.querySelectorAll('.trap-btn');

function updateButtonHighlight(mx, my) {
  trapBtns.forEach(btn => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dist = Math.hypot(mx - cx, my - cy);
    const maxDist = 220;
    const highlightEl = btn.querySelector('.trap-face-highlight');
    if (!highlightEl) return;
    if (dist < maxDist) {
      const t = 1 - dist / maxDist;
      // Ease in: t^2 for a sharper falloff
      highlightEl.style.opacity = (t * t * 0.85).toFixed(3);
    } else {
      highlightEl.style.opacity = '0';
    }
  });
}

document.addEventListener('mousemove', e => {
  updateButtonHighlight(e.clientX, e.clientY);
});
document.addEventListener('mouseleave', () => {
  trapBtns.forEach(btn => {
    const o = btn.querySelector('.trap-face-highlight');
    if (o) o.style.opacity = '0';
  });
});

/* ══ INTRO ══ */
window.addEventListener('load', () => {
  const intro = document.getElementById('intro');
  if(!intro)return;
  const showUI=()=>document.body.classList.add('ui-visible');
  let fallback;
  function finish(){
    clearTimeout(fallback);
    intro.remove();
    showUI();
    document.body.style.overflow = '';
    document.querySelectorAll('.trap-btn').forEach(b=>b.classList.add('ready'));
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
  const curtains=intro.querySelectorAll('.intro-curtain');
  for(const canvas of curtains){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const density=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*density);
    canvas.height=Math.round(h*density);
    const ctx=canvas.getContext('2d');
    if(!ctx)continue;
    ctx.scale(density,density);
    ctx.fillStyle='#a1dcff';
    const count=Math.min(1200,Math.max(110,w*h/2200));
    for(let i=0;i<count;i++){
      const depth=Math.random();
      ctx.globalAlpha=.16+.55*depth;
      ctx.beginPath();
      ctx.arc(Math.random()*w,Math.random()*h,.45+1.25*depth,0,2*Math.PI);
      ctx.fill();
    }
  }

  setTimeout(()=>{
    intro.querySelector('.intro-curtains').addEventListener('animationend',finish,{once:true});
    intro.querySelector('.intro-curtains').addEventListener('animationcancel',finish,{once:true});
    fallback=setTimeout(finish,950);
    intro.classList.add('reveal');
    setTimeout(showUI,300);
  },650);
},{once:true});

/* ══ MODAL ══ */
let cur = null;
function openModal(key){
  const el = document.getElementById('modal-'+key);
  if(!el) return;
  el.classList.add('open'); cur = el;
  document.body.style.overflow = 'hidden';
}
function closeModal(){
  if(cur){ cur.classList.remove('open'); cur=null; document.body.style.overflow=''; }
}
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if(e.target===m) closeModal(); }));
document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });

}


function initDevelopment(){ renderProjectPage('/data/projects.json','dev','projects-grid'); }
async function initThree(){ await renderProjectPage('/data/projects-3d.json','3d','project-grid'); renderThreeHero(); const explore=document.querySelector('.three-hero__button'),heading=document.getElementById('three-projects-heading'); explore?.addEventListener('click',event=>{if(!heading)return;event.preventDefault();heading.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}) }
async function renderThreeHero(){
  const collage=document.getElementById('three-collage');if(!collage)return;
  try{
    const response=await fetch('/data/projects-3d.json');if(!response.ok)throw Error('No se pudieron cargar las imágenes del hero.');
    const data=await response.json(),allItems=Array.isArray(data['3d'])?data['3d']:[],preferred=['tripp','darkfiles','tesoro'];
    const heroItems=preferred.map(key=>allItems.find(item=>item.key===key));
    const oldItems=heroItems.every(Boolean)?heroItems:allItems.slice(0,3),config=data.hero&&typeof data.hero==='object'?data.hero:null;
    const panels=[
      {front:config?.leftImage??oldItems[0]?.image,back:config?.leftBehindImage??oldItems[0]?.heroRevealImage},
      {front:config?.centerImage??oldItems[1]?.image,back:config?.centerBehindImage??oldItems[1]?.heroRevealImage},
      {front:config?.rightImage??oldItems[2]?.image,back:config?.rightBehindImage??oldItems[2]?.heroRevealImage}
    ];
    collage.replaceChildren();
    panels.forEach((item,index)=>{
      const panel=document.createElement('figure');panel.className=`three-collage__item three-collage__item--${index+1}`;
      panel.style.setProperty('--panel-index',index);
      panel.style.setProperty('--panel-center',['16.666%','50%','83.333%'][index]);
      const heroAlt=src=>config?.imageAlts?.[src]||allItems.map(p=>projectAlt(p,src)).find(Boolean);
      const visualName=allItems.find(p=>p.image===item.front||p.carouselImages?.includes(item.front))?.name||oldItems[index]?.name||'Proyecto 3D';
      const back=document.createElement('div');back.className='three-collage__back';
      if(item.back){const backImage=document.createElement('img');backImage.className='three-collage__back-image';projectImage(backImage,item.back);backImage.alt=heroAlt(item.back)||'Vista alternativa de '+visualName;backImage.fetchPriority='low';back.append(backImage)}
      else back.hidden=true
      const front=document.createElement('img');front.className='three-collage__front';projectImage(front,item.front);front.alt=heroAlt(item.front)||visualName;front.loading=index===0?'eager':'lazy';if(index===0)front.fetchPriority='high';
      panel.append(back,front);collage.append(panel);
    });
    for(let i=1;i<3;i++){
      const seam=document.createElementNS('http://www.w3.org/2000/svg','svg');seam.classList.add('three-collage__seam',`three-collage__seam--${i}`);seam.setAttribute('viewBox','0 0 100 100');seam.setAttribute('preserveAspectRatio','none');seam.setAttribute('aria-hidden','true');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',i===1?'M35.333 0 L31.333 100':'M68.666 0 L64.666 100');path.setAttribute('vector-effect','non-scaling-stroke');seam.append(path);collage.append(seam);
    }
    const hero=collage.closest('.three-hero');let active=null;
    hero?.addEventListener('pointermove',event=>{
      const rect=collage.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
      const normalizedY=Math.max(0,Math.min(1,y/rect.height)),first=rect.width*(.35333-.04*normalizedY),second=rect.width*(.68666-.04*normalizedY);
      const next=x<first?0:x<second?1:2;active=next;
      collage.querySelectorAll('.three-collage__item').forEach((panel,index)=>{panel.classList.toggle('is-revealing',index===next);panel.style.setProperty('--pointer-x',`${x/rect.width*100}%`);panel.style.setProperty('--pointer-y',`${y/rect.height*100}%`)});
    });
    hero?.addEventListener('pointerleave',()=>{active=null;collage.querySelectorAll('.is-revealing').forEach(panel=>panel.classList.remove('is-revealing'))});
  }catch(error){console.error(error)}
}
function projectPageDefaultBlocks(item,section){const blocks=[{type:'h1',text:item.name||'Proyecto'}],seo=item.seoTitle||item.category;if(seo)blocks.push({type:'h2',text:seo});const image=section==='3d'?(item.carouselImages?.[0]||item.image):item.image;if(image)blocks.push({type:'image',src:image,alt:item.name||'Imagen del proyecto'});const description=item.longDescription||item.desc;if(description)blocks.push({type:'p',text:description});if(item.link)blocks.push({type:'link',url:item.link,label:'Ver proyecto externo'});return blocks}
function renderProjectPageBlocks(host,item,section){const blocks=Array.isArray(item.pageContent?.blocks)?item.pageContent.blocks:projectPageDefaultBlocks(item,section);host.replaceChildren();let meaningfulIndex=0;function draw(target,list){for(let index=0;index<list.length;index++){const block=list[index];if(['group','row','grid','columns'].includes(block.type)){const wrapper=document.createElement('div');wrapper.className=block.type==='group'?'wp-block-group page-content-group':block.type==='row'?'page-content-row':block.type==='grid'?'page-content-grid':'wp-block-columns page-content-columns';wrapper.dataset.pageBlockIndex=index;wrapper.dataset.blockAlignment=block.alignment||'default';if(block.type==='grid'){wrapper.style.setProperty('--block-columns',block.gridColumns||'1fr 1fr');wrapper.style.setProperty('--block-rows',block.gridRows||'auto');wrapper.style.setProperty('--block-gap',block.gap||'16px')}if(block.type==='columns'){for(const col of block.columns||[]){const column=document.createElement('div');column.className='wp-block-column page-content-column';draw(column,col.blocks||[]);wrapper.append(column)}}else draw(wrapper,block.children||[]);target.append(wrapper);continue}if(block.type==='image-compare'){if(!block.frontSrc&&!block.backSrc)continue;const figure=document.createElement('figure');figure.className='project-detail-image page-content-image page-image-compare';figure.dataset.pageBlockIndex=index;figure.dataset.blockAlignment=block.alignment||'default';figure.style.setProperty('--compare-position',(block.position??50)+'%');const back=document.createElement('img');back.className='compare-image compare-image-back';if(block.backSrc)projectImage(back,block.backSrc);back.alt=block.backAlt||block.alt||'Vista posterior del comparador';const clip=document.createElement('div');clip.className='compare-image-clip';const front=document.createElement('img');front.className='compare-image compare-image-front';if(block.frontSrc)projectImage(front,block.frontSrc);front.alt=block.frontAlt||block.alt||'Vista principal del comparador';clip.append(front);const handle=document.createElement('button');handle.type='button';handle.className='compare-image-handle';handle.setAttribute('role','slider');handle.setAttribute('aria-label','Comparar imagen delantera y trasera');handle.setAttribute('aria-valuemin','0');handle.setAttribute('aria-valuemax','100');handle.setAttribute('aria-valuenow',String(block.position??50));figure.append(back,clip,handle);target.append(figure);continue}if(block.type==='image'){if(!block.src)continue;const figure=document.createElement('figure');figure.className='project-detail-image page-content-image';figure.dataset.pageBlockIndex=index;figure.dataset.blockAlignment=block.alignment||'default';const image=document.createElement('img');image.loading='lazy';projectImage(image,block.src);image.alt=block.alt||item.name||'Imagen del proyecto';figure.append(image);target.append(figure);continue}if(block.type==='html'){const custom=document.createElement('div');custom.className='project-detail-custom page-content-html';custom.dataset.pageBlockIndex=index;custom.dataset.blockAlignment=block.alignment||'default';const fragment=document.createElement('template');fragment.innerHTML=block.html||'';fragment.content.querySelectorAll('iframe').forEach(frame=>{frame.loading='lazy';if(!frame.title||frame.title==='YouTube video player'||frame.title==='Publicación integrada')frame.title='Vídeo de '+item.name});siteConsent.prepareEmbeds(fragment.content);custom.append(fragment.content);target.append(custom);continue}if(block.type==='link'){if(!block.url)continue;const link=document.createElement('a');link.className='portfolio-project__link page-content-link';link.dataset.pageBlockIndex=index;link.dataset.blockAlignment=block.alignment||'default';link.href=block.url;link.textContent=block.label||'Ver enlace';if(/^https?:\/\//i.test(block.url)){link.target='_blank';link.rel='noopener noreferrer'}target.append(link);continue}const tag=/^h[1-6]$/.test(block.type)?block.type:'p',element=document.createElement(tag);element.className='page-content-block';element.dataset.pageBlockIndex=index;element.dataset.blockAlignment=block.alignment||'default';element.textContent=block.text||'';if(meaningfulIndex===0&&tag==='h1')element.classList.add('project-detail-title');if(meaningfulIndex===1&&tag==='h2')element.classList.add('project-detail-seo');if(tag==='p'&&!host.querySelector('.project-detail-description'))element.classList.add('project-detail-description');target.append(element);meaningfulIndex++}}draw(host,blocks);const layout=item.pageContent?.layout||{mode:'flow'};host.classList.remove('page-layout-flow','page-layout-grid','page-layout-flex-row','page-layout-flex-column');host.style.removeProperty('--page-layout-columns');host.style.removeProperty('--page-layout-rows');host.style.removeProperty('--page-layout-gap');host.querySelectorAll(':scope > [data-page-block-index]').forEach(element=>{element.style.removeProperty('grid-column');element.style.removeProperty('grid-row');element.style.removeProperty('flex')});if(['flow','grid','flex-row','flex-column'].includes(layout.mode)){host.classList.add('page-layout-'+layout.mode);host.style.setProperty('--page-layout-columns',layout.columns||'1fr 1fr');host.style.setProperty('--page-layout-rows',layout.rows||'auto');host.style.setProperty('--page-layout-gap',layout.gap||'24px');host.querySelectorAll(':scope > [data-page-block-index]').forEach(element=>{const block=blocks[Number(element.dataset.pageBlockIndex)];if(layout.mode==='grid'){element.style.gridColumn=block?.gridColumn||'auto';element.style.gridRow=block?.gridRow||'auto'}if(layout.mode==='flex-row')element.style.flex='1 1 0'})}initProjectImageComparisons(host);fitProjectPageMedia(host);if(!host.children.length){const empty=document.createElement('p');empty.textContent='Esta página aún no tiene contenido.';host.append(empty)}}
function fitProjectPageMedia(root){const figures=[...root.querySelectorAll('.project-detail-image')];for(const figure of figures){const comparison=figure.classList.contains('page-image-compare');const image=comparison?(figure.querySelector('.compare-image-front[src]')||figure.querySelector('.compare-image-back[src]')):figure.querySelector('img');if(!image)continue;const fit=()=>{if(!image.naturalWidth||!image.naturalHeight)return;const ratio=image.naturalWidth/image.naturalHeight;const availableHeight=700;const maxWidth=comparison?900:Number.POSITIVE_INFINITY;const requestedWidth=Math.min(availableHeight*ratio,maxWidth);figure.style.maxWidth='100%';figure.style.width=requestedWidth+'px';const actualWidth=figure.getBoundingClientRect().width;if(!actualWidth)return;figure.style.height=(actualWidth/ratio)+'px'};if(image.complete)fit();else image.addEventListener('load',fit,{once:true});if('ResizeObserver'in window){const observer=new ResizeObserver(fit);observer.observe(figure.parentElement)}}}function initProjectImageComparisons(root){root.querySelectorAll('.page-image-compare').forEach(slider=>{if(slider.dataset.ready)return;slider.dataset.ready='true';const handle=slider.querySelector('.compare-image-handle');const update=value=>{const rect=slider.getBoundingClientRect();if(!rect.width)return;const position=Math.max(0,Math.min(100,value));slider.style.setProperty('--compare-position',position+'%');handle.setAttribute('aria-valuenow',String(Math.round(position)))};const move=event=>{const rect=slider.getBoundingClientRect();if(rect.width)update((event.clientX-rect.left)/rect.width*100)};slider.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();slider.setPointerCapture(event.pointerId);move(event)});slider.addEventListener('pointermove',event=>{if(slider.hasPointerCapture(event.pointerId))move(event)});slider.addEventListener('keydown',event=>{if(event.target!==handle)return;const current=Number(handle.getAttribute('aria-valuenow'))||0;if(event.key==='ArrowLeft'||event.key==='ArrowDown'){event.preventDefault();update(current-2)}else if(event.key==='ArrowRight'||event.key==='ArrowUp'){event.preventDefault();update(current+2)}else if(event.key==='Home'){event.preventDefault();update(0)}else if(event.key==='End'){event.preventDefault();update(100)}})})}
async function initProjectDetail(){const host=document.getElementById('project-detail-content');if(!host)return;const section=document.body.dataset.projectSection==='dev'?'dev':'3d';try{const response=await fetch(section==='dev'?'/data/projects.json':'/data/projects-3d.json');if(!response.ok)throw Error('No se pudieron cargar los proyectos.');const data=await response.json(),items=section==='dev'?data.dev:data['3d'],item=(items||[]).find(project=>project.key===document.body.dataset.projectKey);if(!item)throw Error('Este proyecto ya no está disponible.');document.title=item.metaTitle||(item.name||'Proyecto')+' — Guillermo Manso';const description=item.metaDescription||item.longDescription||item.desc||'Proyecto de Guillermo Manso';const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=description;renderProjectPageBlocks(host,item,section)}catch(error){if(!host.children.length)host.textContent=error.message;console.error('Error al mostrar la página de proyecto:',error)}}
async function initThreeProjectDetail(){document.body.dataset.projectSection='3d';return initProjectDetail()}
function getPortfolioGroups(key,siteContent={}){
  const configured=siteContent?.categories?.[key];
  if(Array.isArray(configured))return configured.map((group,index)=>({id:group.id||key+'-category-'+(index+1),title:group.title||'Nueva categoría',description:group.description||'',keys:[]}));
  if(key==='dev')return [
    {id:'dev-group-multiplayer',title:'Juegos multijugador',intro:'Proyectos centrados en experiencias online, donde la conexión entre jugadores, la sincronización de partidas y las mecánicas cooperativas o competitivas definen la experiencia.',keys:['bugged']},
    {id:'dev-group-adventure-horror',title:'Videojuegos de aventuras y de miedo',intro:'Proyectos que combinan exploración, narrativa y acción en mundos interactivos. Cada propuesta desarrolla sus propios retos, escenarios y sistemas de juego, desde la aventura hasta el suspense.',keys:['tripp','darkfiles']},
    {id:'dev-group-mobile',title:'Desarrollo de aplicaciones móviles',intro:'Experiencias para dispositivos móviles que exploran nuevas formas de interacción, combinando interfaces, recursos digitales y funciones adaptadas al uso en movimiento.',keys:['tesoro']}
  ];
  if(key==='3d')return [
    {id:'three-projects-heading',title:'Modelado 3D',intro:'Proyectos de creación tridimensional que abarcan modelado de personajes, vehículos y elementos de entorno. Cada pieza explora formas, proporciones y detalles pensados para construir mundos visuales coherentes.',keys:['tripp','darkfiles']},
    {id:'three-group-texturing',title:'Texturizado procedural',intro:'Materiales creados mediante procedimientos y parámetros ajustables para generar variaciones de superficie, relieve y acabado, manteniendo un resultado consistente y reutilizable en distintos entornos 3D.',keys:['piedra prodedural']}
  ];
  return [];
}
async function renderProjectPage(url,key,containerId){
  const grid=document.getElementById(containerId); if(!grid)return;
  try{
    const [response,contentResponse]=await Promise.all([fetch(url),fetch('/data/site-content.json')]); if(!response.ok)throw Error('No se pudieron cargar los proyectos.');
    const data=await response.json(),items=data[key]; if(!Array.isArray(items))throw Error('El archivo de proyectos no tiene el formato esperado.');
    let siteContent={};if(contentResponse.ok){try{siteContent=await contentResponse.json()}catch{}}
    grid.replaceChildren();
    const groups=getPortfolioGroups(key,siteContent),groupByProject=new Map(),groupCardHosts=new Map(),groupCounts=new Map();groups.forEach(group=>{groupByProject.set(group.id,group);(group.keys||[]).forEach(projectKey=>groupByProject.set(projectKey,group))});if(groups.length)grid.classList.add('project-list--grouped');
    groups.forEach(group=>{const groupHost=document.createElement('section');groupHost.className='project-category';const heading=document.createElement('h2');heading.id=group.id;heading.className='project-category__heading';heading.textContent=group.title;const intro=document.createElement('p');intro.className='project-category__intro';intro.textContent=group.description||group.intro||'';const cardsHost=document.createElement('div');cardsHost.className='project-category__cards';groupHost.append(heading,intro,cardsHost);groupCardHosts.set(group.id,cardsHost);grid.append(groupHost)});
    const bindGuide = initProjectGuide();
    items.forEach((item,index)=>{
      const group=groupByProject.get(item.pageCategoryId)||groupByProject.get(item.key);let itemHost=group?groupCardHosts.get(group.id):grid
      const safeKey=String(item.key||'project').toLowerCase().replace(/[^a-z0-9_-]+/g,'-');
      const card=document.createElement('article');card.className='portfolio-project portfolio-project--'+safeKey;
      const container=key==='dev'?document.createElement('section'):null;
      if(container){
        container.className='dev-project-container dev-project-container--'+safeKey;
        container.style.setProperty('--deck-offset',`${index * 18}px`);
        container.style.setProperty('--deck-layer',String(index+1));
        container.style.setProperty('--container-width',`${Math.max(320,Math.min(2400,Number(item.containerWidth)||1200))}px`);
        container.style.setProperty('--container-height',`${Math.max(240,Math.min(2400,Number(item.containerHeight)||500))}px`);
        const background=String(item.containerImage||'').replace(/["\\]/g,'');
        if(background)container.style.backgroundImage=`linear-gradient(rgba(242,242,242,.18),rgba(242,242,242,.18)),url("/${background.replace(/^\/+/, '')}")`;
      }
      const visual=document.createElement('div');visual.className='portfolio-project__image';
      if(key==='3d'){
        const images=Array.isArray(item.carouselImages)?item.carouselImages.filter(Boolean):[];
        if(!images.length&&item.image)images.push(item.image);
        if(images.length){
          visual.classList.add('portfolio-project__carousel');
          let current=document.createElement('img');current.className='carousel-current';projectImage(current,images[0]);current.alt=projectAlt(item,images[0])||item.name||'Imagen del proyecto';current.loading='lazy';
          let behind=document.createElement('img');behind.className='carousel-behind';projectImage(behind,images.length>1?images[1]:images[0]);behind.alt=projectAlt(item,images[1]||images[0])||item.name;behind.loading='lazy';
          let incoming=document.createElement('img');incoming.className='carousel-incoming';projectImage(incoming,images.length>2?images[2]:images[0]);incoming.alt=projectAlt(item,images[2]||images[0])||item.name;incoming.loading='lazy';incoming.setAttribute('aria-hidden','true');
          if(images.length>1){behind.setAttribute('role','button');behind.tabIndex=0;behind.setAttribute('aria-label','Mostrar '+behind.alt);behind.title='Pulsa para mostrar esta imagen'}else{behind.hidden=true;incoming.hidden=true;visual.classList.add('has-one-image')}
          visual.append(current,behind,incoming);if(item.detailPage){current.setAttribute('role','link');current.tabIndex=0;current.setAttribute('aria-label','Abrir '+(item.name||'proyecto')+' · '+current.alt);visual.addEventListener('click',event=>{if(event.target.closest('.carousel-current'))window.location.assign(item.detailPage)});visual.addEventListener('keydown',event=>{if(event.target.closest('.carousel-current')&&(event.key==='Enter'||event.key===' ')){event.preventDefault();window.location.assign(item.detailPage)}})}
          if(images.length>1){let index=0,timer=null,visible=false,animating=false;const delay=6000;const setSource=(image,path)=>{image.alt=projectAlt(item,path)||item.name;projectImage(image,path)};const schedule=()=>{clearTimeout(timer);if(visible&&!document.hidden&&!animating)timer=setTimeout(()=>advance(),delay)};const advance=()=>{if(!visible||document.hidden||animating||images.length<2)return;animating=true;visual.classList.add('is-sliding');setTimeout(()=>{index=(index+1)%images.length;const oldCurrent=current;current=behind;behind=incoming;incoming=oldCurrent;current.className='carousel-current';behind.className='carousel-behind';incoming.className='carousel-incoming';current.removeAttribute('aria-hidden');behind.removeAttribute('aria-hidden');setSource(current,images[index]);setSource(behind,images[(index+1)%images.length]);setSource(incoming,images[(index+2)%images.length]);incoming.removeAttribute('role');incoming.removeAttribute('tabindex');incoming.removeAttribute('aria-label');incoming.removeAttribute('title');current.setAttribute('role','link');current.tabIndex=0;current.setAttribute('aria-label','Abrir '+(item.name||'proyecto')+' · '+current.alt);current.removeAttribute('title');behind.setAttribute('role','button');behind.tabIndex=0;behind.setAttribute('aria-label','Mostrar '+behind.alt);behind.title='Pulsa para mostrar esta imagen';incoming.setAttribute('aria-hidden','true');visual.classList.remove('is-sliding');animating=false;schedule()},720)};visual.addEventListener('click',event=>{if(event.target.closest('.carousel-behind'))advance()});visual.addEventListener('keydown',event=>{if(event.target.closest('.carousel-behind')&&(event.key==='Enter'||event.key===' ')){event.preventDefault();advance()}});if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);schedule()},{threshold:.15});observer.observe(visual)}else{visible=true;schedule()}document.addEventListener('visibilitychange',schedule)}
        }else{visual.classList.add('is-empty');visual.textContent=item.emoji||'✦'}
      }else if(item.image){const img=document.createElement('img');projectImage(img,item.image);img.alt=item.imageAlt||item.name||'Imagen del proyecto';img.loading='lazy';visual.append(img)}else{visual.classList.add('is-empty');visual.textContent=item.emoji||'✦'}
      const content=document.createElement('div');content.className='portfolio-project__content';
      const titles=document.createElement('div');titles.className='portfolio-project__titles';
      const title=document.createElement('h3');title.className='portfolio-project__name';
      const primary=document.createElement('span');primary.className='portfolio-project__name-primary';primary.textContent=item.name||'Proyecto';
      const rawHeading=String(item.listingHeading||'').trim();let detailText=rawHeading;
      const namedHeading=rawHeading.match(/^(.+?):\s*(.+)$/);if(namedHeading&&namedHeading[1].trim().toLocaleLowerCase()===String(item.name||'').trim().toLocaleLowerCase())detailText=namedHeading[2].trim();
      const detail=document.createElement('span');detail.className='portfolio-project__name-detail';detail.textContent=detailText||item.seoTitle||item.category||item.caption||'';
      title.setAttribute('aria-label',(item.name||'Proyecto')+' '+detail.textContent);title.append(primary,document.createTextNode(' '),detail);
      if(item.detailPage){const titleLink=document.createElement('a');titleLink.className='portfolio-project__title-link';titleLink.href=item.detailPage;titleLink.append(title);titles.append(titleLink)}else titles.append(title);
      const desc=document.createElement('p');desc.className='portfolio-project__description';desc.textContent=item.longDescription||item.desc||'';
      content.append(titles,desc);
      if(Array.isArray(item.tags)&&item.tags.length){const tags=document.createElement('p');tags.className='portfolio-project__meta';tags.textContent=item.tags.join(' · ');content.append(tags)}
      if(item.detailPage){
        const cta=document.createElement('a');
        cta.className='featured-all portfolio-project__cta';
        cta.href=item.detailPage;
        cta.textContent=item.ctaLabel?.trim()||'Descubre el proyecto';
        content.append(cta);
      }else if(key!=='3d'&&item.link){const link=document.createElement('a');link.className='portfolio-project__link';link.href=item.link;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ver proyecto ↗';content.append(link)}
      if(key==='dev'&&item.detailPage){const imageLink=document.createElement('a');imageLink.className='portfolio-project__image-link';imageLink.href=item.detailPage;imageLink.setAttribute('aria-label','Abrir proyecto '+(item.name||''));imageLink.append(visual);card.append(imageLink)}else card.append(visual);
      card.append(content);
      if(container){container.append(card);itemHost.append(container)}else itemHost.append(card);
      bindGuide?.(container || card,item);
    });
    if(key==='dev')initDevelopmentDeck(grid);
  }catch(error){const message=document.createElement('p');message.className='load-error';message.textContent=error.message;if(!grid.children.length)grid.replaceChildren(message);console.error(error)}
}


function initDevelopmentDeck(grid){
  if(!grid||!document.body.classList.contains('page-development'))return;
  const stacks=Array.from(grid.querySelectorAll('.project-category__cards'))
    .map(host=>Array.from(host.querySelectorAll(':scope > .dev-project-container')))
    .filter(cards=>cards.length);
  if(!stacks.length)return;
  let frame=0;
  const update=()=>{
    frame=0;
    const base=window.innerWidth<=700?74:86;
    const step=18;
    stacks.forEach(cards=>{
      const tops=cards.map(card=>card.getBoundingClientRect().top);
      cards.forEach((card,index)=>{
        let depth=0;
        for(let next=index+1;next<cards.length;next++){
          if(tops[next]<=base+(next-index)*step+1)depth++;
        }
        card.style.setProperty('--deck-scale',(1+depth*.012).toFixed(3));
      });
    });
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  update();
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
}

function initProjectGuide(){
  const robot = document.getElementById('robot-container');
  const panel = document.getElementById('project-guide');
  if(!robot || !panel) return;
  const title = panel.querySelector('#guide-title');
  const description = panel.querySelector('#guide-description');
  const copy = panel.querySelector('.guide-copy');
  const category = panel.querySelector('.guide-category');
  const close = panel.querySelector('.guide-close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('#site-header-slot');
  if(header){
    const updateTop = () => {
      const bar = header.querySelector('.site-header');
      if(bar) panel.style.setProperty('--guide-top',bar.offsetHeight+'px');
    };
    new MutationObserver(updateTop).observe(header,{childList:true});
    window.addEventListener('resize',updateTop);
    updateTop();
  }
  if(matchMedia('(hover: none)').matches){
    panel.querySelector('.guide-hint').textContent = 'Toca una tarjeta para leer la descripción del proyecto.';
  }
  let activeItem;
  let timer;
  function show(item){
    if(panel.hidden || activeItem === item) return;
    activeItem = item;
    clearTimeout(timer);
    title.textContent = item.name;
    category.textContent = item.category || item.seoTitle || item.caption || '';
    category.hidden = !category.textContent;
    copy.hidden = false;
    const text = (item.robotText || '').trim() || item.longDescription || item.desc || '';
    description.textContent = '';
    copy.scrollTop = 0;
    robot.classList.add('robot-speaking');
    let index = 0;
    function write(){
      index = reduced.matches ? text.length : index + 2;
      description.textContent = text.slice(0,index);
      if(index < text.length) timer = setTimeout(write,16);
      else robot.classList.remove('robot-speaking');
    }
    write();
  }
  function toggle(open){
    panel.hidden = !open;
    document.body.classList.toggle('guide-open',open);
    robot.setAttribute('aria-expanded',String(open));
    robot.setAttribute('aria-label',open ? 'Cerrar guía de proyectos' : 'Abrir guía de proyectos');
    if(!open){
      clearTimeout(timer);
      robot.classList.remove('robot-speaking');
      activeItem = null;
      copy.hidden = true;
      title.textContent = description.textContent = category.textContent = '';
    }
    (open ? close : robot).focus({preventScroll:true});
  }
  robot.addEventListener('click',()=>toggle(panel.hidden));
  close.addEventListener('click',()=>toggle(false));
  document.addEventListener('keydown',event=>{
    if(event.key === 'Escape' && !panel.hidden) toggle(false);
  });
  return (card,item)=>{
    card.addEventListener('mouseenter',()=>show(item));
    card.addEventListener('focusin',()=>show(item));
    card.addEventListener('pointerdown',event=>{
      if(event.pointerType !== 'mouse') show(item);
    });
  };
}

function initProjectPlanet(items,makeCard){
  const root=document.getElementById('dev-featured');
  if(!root||!items.length)return;
  root.innerHTML=`
    <div class="planet-stage">
      <canvas width="1100" height="1100" aria-hidden="true"></canvas>
    </div>
    <svg class="planet-wire" aria-hidden="true"><path/><circle r="5"/><circle r="5"/></svg>
    <div class="planet-selection" aria-live="polite"></div>
    <div class="planet-controls" role="group" aria-label="Controles del planeta">
      <button type="button" aria-label="Proyecto anterior">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4 3 12l8 8h4l-6.5-6.5H21v-3H8.5L15 4Z"/></svg>
      </button>
      <button type="button" class="planet-toggle" aria-label="Pausar giro">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path fill="var(--navy)" d="M24 1 45 13v22L24 47 3 35V13Z"/>
          <path class="planet-facet" d="M3 13 24 1l21 12-21 12Z"/>
          <path class="planet-pause" d="M16 15h5v18h-5zm11 0h5v18h-5z"/>
          <path class="planet-play" d="M18 14v20l16-10Z"/>
        </svg>
      </button>
      <button type="button" aria-label="Proyecto siguiente">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(180 12 12)" d="M11 4 3 12l8 8h4l-6.5-6.5H21v-3H8.5L15 4Z"/></svg>
      </button>
    </div>`;
  const stage=root.querySelector('.planet-stage'),ctx=stage.querySelector('canvas').getContext('2d');
  const wire=root.querySelector('svg'),panel=root.querySelector('.planet-selection');
  const [prev,pause,next]=root.querySelectorAll('.planet-controls button');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pi=Math.PI, rad=pi/180, period=220, step=period/items.length;
  const wrap=x=>((x+110)%period+period)%period-110;
  let angle=38,active=0,paused=reduced.matches,drag=null,goal=null,hover=false,visible=false,frame=0,last=0;
  const cards=items.map(p=>makeCard(p,'dev'));
  const pins=items.map((p,i)=>{
    const b=document.createElement('button');
    b.className='planet-pin';
    b.setAttribute('aria-label','Mostrar '+p.name);
    b.title=p.name;
    const image=new Image();
    image.alt=p.imageAlt||p.name||'Proyecto de desarrollo';image.draggable=false;
    image.onerror=()=>b.textContent=p.name;
    if(p.image){loadHomeImage(image,p.image,image.onerror);b.append(image)}
    else b.textContent=p.name;
    b.onclick=()=>choose(i);
    stage.append(b);
    return b;
  });
  function select(i){
    active=i;
    pins.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    panel.replaceChildren(cards[i]);
    if(!reduced.matches)cards[i].animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280});
  }
  function controls(){
    pause.classList.toggle('is-paused',paused);
    pause.setAttribute('aria-label',paused?'Reanudar giro':'Pausar giro');
  }
  function choose(i){
    paused=true;controls();select(i);
    goal=angle+wrap(38+i*step-angle);
    if(reduced.matches){angle=goal;goal=null}
    draw();wake();
  }
  prev.onclick=()=>choose((active+items.length-1)%items.length);
  next.onclick=()=>choose((active+1)%items.length);
  pause.onclick=()=>{paused=!paused;controls();wake()};
  ctx.translate(550,550);ctx.scale(548,548);
  let tilt=0;
  const surface=ctx.createRadialGradient(-.36,-.44,.04,-.12,-.16,1.22);
  surface.addColorStop(0,'#135d8b');
  surface.addColorStop(.52,'#0b395e');
  surface.addColorStop(1,'#06172c');
  const dust=Array.from({length:460},(_,i)=>({
    lon:i*137.508,lat:Math.asin(2*(i+.5)/460-1)/rad,
    radius:.35+.63*Math.random(),size:.0016+.004*Math.random()
  }));
  function project(lon,lat){
    const y=Math.sin(lat*rad),r=Math.cos(lat*rad),z=r*Math.cos(lon*rad);
    const a=Math.sin(tilt*rad),b=Math.cos(tilt*rad);
    return [r*Math.sin(lon*rad),y*b+z*a,z*b-y*a];
  }
  function globe(){
    ctx.clearRect(-1.01,-1.01,2.02,2.02);
    ctx.beginPath();ctx.arc(0,0,1,0,2*pi);
    ctx.fillStyle=surface;ctx.fill();
    ctx.fillStyle='#a1dcff';
    for(const d of dust){
      const [x,y,z]=project(angle+d.lon,d.lat);
      ctx.globalAlpha=.12+.48*(z+1)/2;
      ctx.beginPath();ctx.arc(x*d.radius,y*d.radius,d.size*(1+.35*z),0,2*pi);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle='#3897cf88';ctx.lineWidth=.003;
    ctx.beginPath();
    function line(lon,lat,dx,dy,count){
      let drawing=false;
      for(let k=0;k<=count;k++){
        const [x,y,z]=project(lon+k*dx,lat+k*dy);
        if(z<0){drawing=false;continue}
        if(drawing)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        drawing=true;
      }
    }
    for(let i=-9;i<=9;i++)line(-180,i*9,1,0,360);
    for(let i=0;i<40;i++)line(angle+i*9,-90,0,1,180);
    ctx.stroke();
  }
  function draw(){
    globe();
    let anchor;
    const size=stage.clientWidth;
    pins.forEach((b,i)=>{
      const lon=wrap(angle-i*step),lat=[0,-32,29,-12][i%4];
      const [px,py,depth]=project(lon,lat);
      b.hidden=depth<=0||Math.abs(lon)>=90;
      if(b.hidden)return;
      const x=size/2*(1+px),y=size/2*(1+py);
      const scale=(.68+.32*depth)*(i===active?1.09:1);
      b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) perspective('+size+'px) rotateX('+(-tilt)+'deg) rotateY('+lon+'deg) rotateX('+(-lat)+'deg) scale('+scale+')';
      b.style.opacity=Math.min(1,depth*5,(90-Math.abs(lon))/10);
      b.style.zIndex=Math.round(depth*100);
      if(i===active)anchor=b;
    });
    wire.style.visibility=anchor?'visible':'hidden';
    if(!anchor)return;
    const a=anchor.getBoundingClientRect(),r=root.getBoundingClientRect(),p=panel.getBoundingClientRect();
    const mobile=p.top>=stage.getBoundingClientRect().bottom-1;
    const x=(mobile?a.left+a.width/2:a.right)-r.left,y=(mobile?a.bottom:a.top+a.height/2)-r.top;
    const X=(mobile?p.left+p.width/2:p.left)-r.left,Y=(mobile?p.top:p.top+p.height*.42)-r.top;
    const bend=mobile?'V'+(Y-38)+' L'+X+' '+(Y-12):'H'+(X-60)+' L'+(X-20)+' '+Y;
    wire.firstElementChild.setAttribute('d','M'+x+' '+y+bend+' L'+X+' '+Y);
    wire.querySelectorAll('circle').forEach((dot,i)=>{dot.setAttribute('cx',i?X:x);dot.setAttribute('cy',i?Y:y)});
  }
  function wake(){
    if(!frame&&visible&&!drag&&(goal!==null||(!paused&&!hover)))frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!visible||drag)return;
    const dt=Math.min(50,now-last);last=now;
    if(goal!==null){
      angle+=(goal-angle)*(1-Math.exp(-dt/130));
      if(Math.abs(goal-angle)<.1){angle=goal;goal=null}
    }else if(!paused&&!hover)angle+=dt*.009;
    else return;
    if(goal===null&&!paused&&Math.abs(wrap(angle-active*step))>68){
      const nearest=Math.round(angle/step);
      const i=(nearest%items.length+items.length)%items.length;
      if(i!==active)select(i);
    }
    draw();wake();
  }
  stage.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,tilt,angle,moved:false};goal=null;
  };
  window.addEventListener("pointermove",e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;stage.setPointerCapture(e.pointerId);
    angle=drag.angle+dx*150/stage.clientWidth;
    tilt=Math.max(-48,Math.min(48,drag.tilt+dy*150/stage.clientWidth));
    draw();
  });
  function release(e){
    if(drag?.id!==e.pointerId)return;
    const moved=drag.moved;drag=null;
    if(moved){
      const i=Math.round(angle/step);
      select((i%items.length+items.length)%items.length);draw();
    }
    wake();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  root.onpointerover=e=>{if(e.pointerType==='mouse')hover=!!e.target.closest('.planet-pin,.planet-selection');wake()};
  root.onpointerleave=()=>{hover=false;wake()};
  select(0);controls();
  new ResizeObserver(draw).observe(root);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(root);
}

/* Visor de proyectos 3D de inicio. El comparador de la ficha es la fuente principal. */
function initHomeViewport(items){
 const root=document.getElementById('3d-featured');
 if(!root||!items.length)return;
 const $=selector=>root.querySelector(selector);
 function comparison(blocks){
   for(const b of blocks||[]){
     if(b.type==='image-compare' && b.frontSrc)return b;
     const child=comparison(b.children||b.columns?.flatMap(col=>col.blocks||[]));
     if(child)return child;
   }
 }
 const projects=items.map(item=>{
   const pair=comparison(item.pageContent?.blocks);
   const material=/procedural|texturizado/i.test(item.category||'');
   const pics=pair?[pair.frontSrc,pair.backSrc]:[item.carouselImages?.[0]||item.image,item.carouselImages?.[1]];
   return {...item,pics,material,secondary:item.detailPage==='/3d/textura-procedural'?'Con musgo':pair&&!material?'Geometría':'Otra vista'};
 });
 const texture=projects.find(a=>a.detailPage==='/3d/textura-procedural'&&a.pics.every(Boolean)&&projects.length>1);
 const data=projects.filter(a=>a!==texture);
 root.innerHTML=`<div class="app">
<div class="topP"><img class="program-logo" src="/assets/images/logo-autodesk-maya.webp" width="20" height="20" alt="Logo de Autodesk Maya" title="Autodesk Maya" decoding="async"> Autodesk Maya <span>/</span><span id="mayaProject"></span></div>
<div class="body"><aside><div class="tabs"><button>Outliner</button><button>Tool Settings</button><button>Component Editor</button></div><div id="tree"><div class="menus"></div><label class="search"><span id="lens"></span><input type="search" placeholder="Buscar proyecto…" aria-label="Buscar proyecto"></label>
<button class="folder" aria-expanded="true"><span id="chev">▾</span><span id="folder"></span>Modelado</button><div id="rows"></div><p id="empty" hidden>Sin resultados</p></div><div id="settings" hidden></div></aside>
<div class="view"><div class="bar"></div><div class="shelf"></div><div class="scene">
<svg id="grid" viewBox="0 0 940 500" preserveAspectRatio="none"></svg>
<div class="views"><button id="render" class="active"></button><button id="alt"></button></div>
<svg class="orientation" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true"></svg>
<div class="card" aria-live="polite"><a class="art"><img loading="lazy" alt=""></a><div class="copy"><div class="tag"></div><h3><a></a></h3><p></p><a class="featured-all"></a></div></div>
<svg class="axis" width="65" height="65" viewBox="0 0 72 72" aria-hidden="true"></svg><span class="persp">persp</span>
</div></div></div>
</div>`;
 const cube='M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10',ball='M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2Q2 12 12 22Q22 12 12 2M2 12Q12 17 22 12M2 12Q12 7 22 12',grid='M2 2H22V22H2ZM9 2V22M15 2V22M2 9H22M2 15H22';
function icon(d,w=17){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'}
$('#folder').innerHTML='<svg width="17" height="16"><path fill="#dbb773" d="M0 2h7l2 2h8v10H0Z"/><path fill="#f3d695" d="M0 6h17v8H0Z"/></svg>';
$('#lens').innerHTML=icon('M16 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 14l7 7',15);let current=0;function choose(i,back=false){current=i;let a=data[i];root.querySelectorAll('.row').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)});
$('#mayaProject').textContent=a.name;
$('h3 a').textContent=a.name;$('.tag').textContent=a.category||a.seoTitle||'Proyecto 3D';$('.copy p').textContent=a.desc;$('.featured-all').textContent=a.ctaLabel||'Ver proyecto';
 for(const anchor of root.querySelectorAll('.card a')){
   if(/^\/3d\/[a-z0-9_-]+$/i.test(a.detailPage))anchor.href=a.detailPage;
   else anchor.removeAttribute('href');
 }
 $('.featured-all').hidden=!$('.featured-all').hasAttribute('href');
 $('#alt').hidden=!a.pics[1];
$('#render').innerHTML=icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 12q2-6 7-7',15)+'Render';$('#alt').innerHTML=icon(data[i].material?ball:cube,15)+(a.secondary);
$('#render').classList.toggle('active',!back);$('#alt').classList.toggle('active',back);const img=$('.art img'),src=a.pics[Number(back)];
 img.removeAttribute('src');img.hidden=!src;
 if(src)projectImage(img,src,()=>{img.hidden=true});
 $('#render').setAttribute('aria-pressed',!back);
 $('#alt').setAttribute('aria-pressed',back);img.alt=projectAlt(a,src)||a.name+' · '+(back?$('#alt'):$('#render')).textContent;
}
data.forEach((a,i)=>{let b=document.createElement('button');b.className='row';b.innerHTML=icon(data[i].material?ball:cube);b.append(a.name);b.onclick=()=>choose(i);$('#rows').append(b)});choose(0);
$('#render').onclick=()=>choose(current);$('#alt').onclick=()=>choose(current,true);$('.folder').onclick=()=>{let h=$('#rows').hidden=!$('#rows').hidden;$('#chev').textContent=h?'▸':'▾';$('.folder').setAttribute('aria-expanded',!h)};
function controls(){
const scene=$('.scene'),app=$('.app'),g=$('#grid');
let tab=0;
const defaults={angle:0,yaw:0,pitch:0,palette:0,light:1,grid:false,axis:true,cube:true,label:true,frame:true,details:20,plain:false,wide:false,shelf:true};
let st={...defaults,compact:false,icons:true,flat:false,sort:false,filter:0};

const card=$('.card'),cubeView=$('.orientation'),axes=$('.axis');
const radians=Math.PI/180;
let drag=null,frame=0,blockClick=false;
function mesh(){
 const w=scene.clientWidth,h=scene.clientHeight;
 if(!w||!h)return;
 const [yaw,pitch]=[[-33,25],[-45,35.264],[0,90]][st.angle].map(v=>v*radians);
 // La órbita se calcula sobre el eje vertical del mundo para mantener el horizonte nivelado.
 function camera(azimuth,elevation){
   const cx=Math.cos(elevation),sx=Math.sin(elevation),cy=Math.cos(azimuth),sy=Math.sin(azimuth);
   return (x,y,z)=>{
     const depth=cy*z-sy*x;
     return [cy*x+sy*z,cx*y+sx*depth,cx*depth-sx*y];
   };
 }
 const base=camera(yaw,pitch);
 const gain=matchMedia('(prefers-reduced-motion: reduce)').matches?0:.15;
 const rotate=camera(yaw+st.yaw*radians*gain,pitch-st.pitch*radians*gain);
 card.style.transform=`perspective(${Math.max(950,w*1.5)}px) rotateX(${st.pitch}deg) rotateY(${st.yaw}deg)`;
 g.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const perspective=st.angle===0?.215:0;
 const point=(x,z,view=rotate)=>{
   const [u,v,d]=view(x,0,z),k=1-perspective*d;
   return [u/k,v/k];
 };
 // Encuadre fijo de la vista inicial. El arrastre no cambia el zoom ni el centro.
 const corners=[point(-1,-1,base),point(-1,1,base),point(1,-1,base),point(1,1,base)];
 const bounds=[0,1].map(i=>corners.map(p=>p[i]));
 const mins=bounds.map(a=>Math.min(...a)),spans=bounds.map((a,i)=>Math.max(...a)-mins[i]);
 const scale=Math.min(.97*w/spans[0],.92*h/spans[1]);
 const project=(x,z)=>point(x,z).map((v,i)=>((i?h:w)/2+(v-mins[i]-spans[i]/2)*scale).toFixed(2)).join(' ');
 let lines='';
 for(let i=-st.details;i<=st.details;i++){
   const a=i/st.details;
   lines+=`<path stroke-width="${i===0?1.7:i%5===0?1:.7}" d="M${project(a,-1)}L${project(a,1)}M${project(-1,a)}L${project(1,a)}"/>`;
 }
 g.innerHTML=`<g stroke="${st.light===0?'#8899a6':'#111b24'}" opacity="${st.light===0?.4:.52}">${lines}</g>`;
 const X=rotate(1,0,0),Y=rotate(0,1,0),Z=rotate(0,0,1),neg=a=>a.map(v=>-v);
 const faces=[
  ['FRONT',Z,X,Y,'#a5b3bf'],['BACK',neg(Z),neg(X),Y,'#8797a6'],
  ['RIGHT',X,neg(Z),Y,'#8294a5'],['LEFT',neg(X),Z,Y,'#8294a5'],
  ['TOP',neg(Y),X,Z,'#d0dbe4'],['BOTTOM',Y,X,neg(Z),'#a4b2be']
 ];
 cubeView.innerHTML=faces.filter(([,n])=>n[2]>.0001).map(([name,n,u,v,color])=>{
   const matrix=[u[0],u[1],v[0],v[1],36+20*n[0],36+20*n[1]].join(' ');
   return `<g transform="matrix(${matrix})"><rect x="-20" y="-20" width="40" height="40" fill="${color}" stroke="#283541" vector-effect="non-scaling-stroke"/><text y="3" font-family="Arial" font-weight="bold" text-anchor="middle" font-size="9" fill="#192b3a">${name}</text></g>`;
 }).join('');
 axes.innerHTML=[X,neg(Y),Z].map(([x,y],i)=>{
   const color=['#ff847f','#88dc68','#60b6ff'][i];
   return Math.hypot(x,y)<.22?'':`<path stroke="${color}" stroke-width="2.5" d="M36 36l${24*x} ${24*y}"/><text x="${36+31*x}" y="${40+31*y}" fill="${color}" font-size="11" font-weight="bold" text-anchor="middle">${'XYZ'[i]}</text>`;
 }).join('');
}
function redraw(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;mesh()});
}
scene.addEventListener('dragstart',e=>e.preventDefault());
scene.addEventListener('pointerdown',e=>{
 blockClick=false;
 if(!e.isPrimary||e.button!==0||e.target.closest('button,.views'))return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:st.yaw,pitch:st.pitch};
});
scene.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!blockClick){
   if(Math.hypot(dx,dy)<6)return;
   scene.setPointerCapture(e.pointerId);
   scene.classList.add('orbiting');
   blockClick=true;
 }
 const limit=(v,n)=>Math.max(-n,Math.min(n,v));
 const small=scene.clientWidth<600;
 st.yaw=limit(drag.yaw+dx*.13,small?11:20);
 st.pitch=limit(drag.pitch-dy*.11,small?8:13);
 redraw();
});
function endDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 drag=null;
 scene.classList.remove('orbiting');
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(type,endDrag);
scene.addEventListener('click',e=>{
 if(blockClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation()}
 blockClick=false;
},true);
new ResizeObserver(redraw).observe(scene);

const options={},toggle=(id,label)=>options[id]=[label,()=>st[id],()=>st[id]=!st[id]],choice=(id,key,val,label)=>options[id]=[label,()=>st[key]===val,()=>{st[key]=val;if(key==="angle")st.yaw=st.pitch=0}],action=(id,label,fn)=>options[id]=[label,()=>false,fn];
for(const [k,v] of Object.entries({grid:'Cuadrícula',axis:'Ejes XYZ',cube:'Cubo de orientación',label:'Nombre de vista',frame:'Marco de selección',plain:'Vista limpia',wide:'Ocultar panel izquierdo',shelf:'Barra de herramientas',compact:'Filas compactas',icons:'Iconos de proyecto',flat:'Lista sin carpeta',sort:'Orden alfabético'}))toggle(k,v);
for(const [k,labels] of Object.entries({angle:['Perspectiva','Isométrica','Superior'],palette:['Gris Maya','Azul profundo','Grafito','Arena'],light:['Tenue','Normal','Intensa'],filter:['Todos los proyectos','Solo modelos','Solo materiales']}))labels.forEach((v,i)=>choice(k+i,k,i,v));
[10,20,30].forEach(n=>choice('d'+n,'details',n,`${n*2} × ${n*2} celdas`));
action('reset','Restablecer entorno',()=>Object.assign(st,defaults));
action('clear','Limpiar búsqueda',()=>{$('input').value='';st.filter=0});
action('expand','Expandir carpeta',()=>{st.flat=false;if($('#rows').hidden)$('.folder').click()});
action('collapse','Contraer carpeta',()=>{st.flat=false;if(!$('#rows').hidden)$('.folder').click()});
action('help','Cómo usar el visor',()=>setTab(3));
const panelMenus={View:'angle0 angle1 angle2 reset',Shading:'palette0 palette1 palette2 palette3',Lighting:'light0 light1 light2',Show:'grid axis cube label frame',Renderer:'d10 d20 d30 plain',Panels:'wide shelf reset'};
const outMenus={Display:'compact sort flat icons expand collapse',Show:'filter0 filter1 filter2 clear',Help:'help'};
const popup=document.createElement('div');popup.className='pop';popup.hidden=true;root.append(popup);
let open=null;
function close(){if(open){open.classList.remove('on');open.setAttribute('aria-expanded','false')}popup.hidden=true;open=null}
function button(label,fn){let b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
function items(host,keys){
 for(const k of keys.split(' ')){const [name,test,run]=options[k];const b=button(name,()=>{const owner=open;close();run();update();if(owner)owner.focus()});let check=document.createElement('i');check.textContent=test()?'✓':'';b.prepend(check);host.append(b)}
}
function menus(sel,entries){
for(const [name,keys] of Object.entries(entries)){
const b=button(name,()=>{const prev=open;close();if(prev===b)return;open=b;b.classList.add('on');b.setAttribute('aria-expanded','true');popup.replaceChildren();items(popup,keys);popup.hidden=false;const r=b.getBoundingClientRect();popup.style.left=Math.min(innerWidth-216,r.left)+'px';popup.style.top=(r.bottom+popup.offsetHeight>innerHeight?Math.max(4,r.top-popup.offsetHeight):r.bottom)+'px';popup.firstChild.focus({preventScroll:true})});
b.setAttribute('aria-expanded','false');$(sel).append(b)
}}
menus('.menus',outMenus);menus('.bar',panelMenus);
document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&e.target!==open)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){open?.focus();close()}if(open&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let b=document.activeElement;(e.key==='ArrowDown'?b.nextElementSibling||popup.firstChild:b.previousElementSibling||popup.lastChild).focus()}});
window.addEventListener('scroll',close);window.addEventListener('resize',close);
const glyphs={angle0:'M2 12l10-7 10 7-10 7Z M12 5v14 M2 12h20',angle1:cube,angle2:grid,grid,axis:'M8 3v13l13 4M8 16l-6 5',cube,label:'M4 6V3h16v3M12 3v18M8 21h8',frame:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',light0:'M18 18A10 10 0 0 1 7 3a10 10 0 1 0 11 15Z',light1:'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 1v3M1 12h3M20 12h3M12 20v3',light2:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3M1 12h3M20 12h3M12 20v3M4 4l2 2M18 6l2-2M4 20l2-2M18 18l2 2',plain:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',wide:'M2 4H22V20H2ZM9 4V20',reset:'M4 10a9 9 0 1 1 2 9M3 5v6h6'};
for(const k of 'angle0 angle1 angle2 | grid axis cube label frame | palette0 palette1 palette2 palette3 | light0 light1 light2 | plain wide reset'.split(' ')){
if(k==='|'){$('.shelf').insertAdjacentHTML('beforeend','<div class="sep"></div>');continue}
let [name,test,run]=options[k],b=button('',()=>{run();update()});b.dataset.key=k;b.title=name;b.setAttribute('aria-label',name);b.innerHTML=glyphs[k]?icon(glyphs[k],16):`<svg width="16" height="16"><circle cx="8" cy="8" r="6" stroke="#ddd" fill="${['#747474','#23507c','#292a30','#bda989'][+k.slice(-1)]}"/></svg>`;$('.shelf').append(b)
}
const rows=[...root.querySelectorAll('.row')];
function filter(){
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const q=normal($('input').value.trim());
let count=0;
rows.forEach((b,i)=>{const material=data[i].material;b.hidden=!normal(b.textContent).includes(q)||(st.filter===1&&material)||(st.filter===2&&!material);if(!b.hidden)count++});
const folder=$('#textureFolder');
if(folder){
 folder.hidden=st.filter===1||!normal('Texturizado '+texture.name).includes(q);
 if(!folder.hidden)count++;
}
$('#empty').hidden=count>0;
}
$('input').oninput=()=>{if($('#rows').hidden)$('.folder').click();filter()};
function setTab(i){
tab=i;$('#tree').hidden=!!i;const s=$('#settings');s.hidden=!i;s.replaceChildren();
root.querySelectorAll('.tabs button').forEach((b,j)=>b.classList.toggle('on',j===i));
if(i===1){s.innerHTML='<b>Vista y densidad de la cuadrícula</b>';items(s,'angle0 angle1 angle2 d10 d20 d30 reset')}
if(i===2){s.innerHTML='<b>Elementos del visor</b>';items(s,'grid axis cube label frame shelf')}
if(i===3){s.innerHTML='<b>Cómo usar el visor</b><p>Elige un proyecto en el Outliner. Cambia el render por su geometría o compara los acabados del material.</p><p>Arrastra en el visor para girar la tarjeta. Elige una vista para centrarla de nuevo. En View puedes restaurarlo. Pulsa Esc para cerrar un menú.</p>';s.append(button('← Volver al Outliner',()=>setTab(0)))}
}
root.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>setTab(i));
function update(){
for(const k of ['wide','flat','compact'])app.classList.toggle(k,st[k]);
app.classList.toggle('noIcons',!st.icons);
scene.classList.toggle('clean',st.plain);scene.classList.toggle('noSelection',!st.frame);
for(const [k,sel]of Object.entries({axis:'.axis',grid:'#grid',label:'.persp',cube:'.orientation',shelf:'.shelf'}))$(sel).style.display=st[k]?'':'none';
$('.persp').textContent=['persp','iso','top'][st.angle];
scene.style.background=`hsl(${['0 0%','211 31%','225 8%','36 17%'][st.palette]} ${[36,31,23,48][st.palette]+[-10,0,15][st.light]}%)`;
root.querySelectorAll('[data-key]').forEach(b=>{let on=options[b.dataset.key][1]();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
if(st.flat&&$('#rows').hidden)$('.folder').click();
$('#rows').append(...(st.sort?[...rows].sort((a,b)=>a.textContent.localeCompare(b.textContent,'es')):rows));filter();setTab(tab);mesh()
}
update()
}
function painter(){
const go=document.createElement('button'), f=$('#folder').innerHTML
go.id='textureFolder';go.className='folder';go.innerHTML='▸ '+f+' Texturizado';$('#rows').after(go)
const panel=document.createElement('div');panel.id='paint';panel.hidden=true;$('.app').after(panel)
panel.innerHTML=`<div class="topP"><img class="program-logo" src="/assets/images/logo-adobe-substance-3d-painter.webp" width="20" height="20" alt="Logo de Adobe Substance 3D Painter" title="Adobe Substance 3D Painter" decoding="async"> Adobe Substance 3D Painter <span> / </span> Piedra procedural <button id="resetP">↺ Restablecer</button></div>
<div class="leftP"><b>Texture Set List</b><button id="backP">▸ ${f} Modelado</button><button id="openP" aria-expanded="true">▾ ${f} Texturizado</button><div id="stoneP">${icon(ball)} Piedra procedural</div><b>Layers</b><button id="eyeP">${icon('M1 12Q12 -4 23 12Q12 28 1 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0')}<img> Musgo <output></output></button><div class="baseP">${icon('M6 10V7a6 6 0 0 1 12 0v3M4 10H20V22H4Z')}<img> Piedra base</div></div>
<div class="stageP"><div class="barP"><button id="splitP">${icon('M2 3H22V21H2ZM12 1V23')} Comparar</button><select aria-label="Canal"><option>Material</option><option>Escala de grises</option><option>Color suave</option></select></div><div class="orbP"><img alt="Piedra procedural"><img alt="Capa de musgo"></div><a href="/3d/textura-procedural">Ver proyecto ↗</a></div>
<div class="rightP"><div class="tabsP"><button>Properties</button><button>Texture Set Settings</button></div><section><b>Fill · Musgo</b></section><section hidden><b>Viewport</b></section></div>
`
const q=s=>panel.querySelector(s),imgs=panel.querySelectorAll('.leftP img,.orbP img')
imgs.forEach((img,i)=>{img.alt=['','',texture.name,texture.name+' con musgo'][i];projectImage(img,texture.pics[[1,0,0,1][i]],null,i<2?480:960)})
q('select').setAttribute('aria-label','Vista simulada')
q('#eyeP').setAttribute('aria-label','Mostrar capa de musgo')
const tabs=panel.querySelectorAll('.tabsP button'),sections=panel.querySelectorAll('section')
tabs.forEach((t,i)=>t.onclick=()=>tabs.forEach((u,j)=>{u.classList.toggle('selP',i===j);sections[j].hidden=i!==j}))
const inputs=['Opacidad','Luminosidad','Contraste','Saturación','Zoom','Fondo'].map((name,i)=>{
let l=document.createElement('label');l.innerHTML=name+`<output></output><input type="range" min="${[0,50,50,0,60,10][i]}" max="${[100,160,160,200,125,85][i]}" value="${[100,100,100,100,100,15][i]}">`;sections[+(i>=4)].append(l);let r=l.lastChild;r.oninput=draw;return r})
let visible=true,split=false
function draw(){
let [a,b,c,d,z,h]=inputs.map(r=>{r.previousSibling.value=r.value+'%';return +r.value})
q('#eyeP output').value=(visible?a:0)+'%';q('#eyeP svg').style.opacity=visible?1:.25;q('#eyeP').setAttribute('aria-pressed',visible)
imgs[3].style.opacity=visible?a/100:0;imgs[3].style.clipPath=split?'inset(0 0 0 50%)':'none'
q('#splitP').classList.toggle('selP',split)
q('.orbP').style.transform=`scale(${z/100})`;q('.stageP').style.background=`radial-gradient(circle,hsl(0 0% ${h+10}%),hsl(0 0% ${h-4}%))`
q('.orbP').style.filter=`brightness(${b}%) contrast(${c}%) saturate(${d}%) ${['','grayscale(1)','contrast(.75) brightness(1.2)'][q('select').selectedIndex]}`
}
q('select').onchange=draw;q('#eyeP').onclick=()=>{visible=!visible;draw()};q('#splitP').onclick=()=>{split=!split;draw()}
q('#openP').onclick=e=>{let v=q('#stoneP').hidden=!q('#stoneP').hidden;e.currentTarget.setAttribute('aria-expanded',!v);e.currentTarget.firstChild.data=v?'▸ ':'▾ '}
q('#resetP').onclick=()=>{visible=true;split=false;inputs.forEach(r=>r.value=r.defaultValue);q('select').selectedIndex=0;tabs[0].click();draw()}
q('#resetP').click()
const maya=$('.app')
let wipe
function switchProgram(toPaint){
 const [from,to]=toPaint?[maya,panel]:[panel,maya]
 if(wipe){const finish=wipe.onfinish;wipe.onfinish=wipe.oncancel=null;wipe.cancel();finish()}
 to.hidden=false
 from.inert=true
 const done=()=>{
   from.hidden=true
   from.inert=false
   from.classList.remove('program-out')
   to.classList.remove('program-in')
   wipe=null
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!to.animate)done()
 else{
   from.classList.add('program-out')
   to.classList.add('program-in')
   const edges=toPaint
     ? ['0 0, 0 0, -14% 100%, 0 100%','0 0, 114% 0, 100% 100%, 0 100%']
     : ['114% 0, 100% 0, 100% 100%, 100% 100%','0 0, 100% 0, 100% 100%, -14% 100%']
   wipe=to.animate(edges.map(points=>({clipPath:'polygon('+points+')'})),{duration:480,easing:'cubic-bezier(.22,.7,.25,1)'})
   wipe.onfinish=wipe.oncancel=done
 }
 ;(toPaint?q('#backP'):go).focus({preventScroll:true})
}
go.onclick=()=>switchProgram(true)
q('#backP').onclick=()=>switchProgram(false)
}
if(texture)painter();
controls();
}

function initHomeScroll(){
const route=document.querySelector('#route'),links=[...document.querySelectorAll('#route a')],sections=links.map(a=>document.querySelector(a.hash)),cue=document.querySelector('.hero-scroll-cue');
if(!route||links.length!==3||!cue||sections.some(s=>!s))return;
function draw(){
 const y=scrollY,first=sections[1].offsetTop,second=sections[2].offsetTop;
 const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const a=Math.max(1,Math.min(first-74,max-1)),b=Math.max(a+1,Math.min(second-74,max));
 const progress=Math.min(2,y<a?y/a:1+(y-a)/(b-a));
 route.style.setProperty('--progress',progress*50+'%');
 route.classList.toggle('light',first-y<innerHeight/2);
 links.forEach((l,i)=>{if(Math.round(progress)===i)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')});
 cue.style.setProperty('--visible',Math.max(0,1-y/170));cue.inert=y>165
}
for(const a of [...links,cue])a.onclick=e=>{e.preventDefault();document.querySelector(a.hash).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
window.addEventListener('scroll',draw,{passive:true});window.addEventListener('resize',draw);new ResizeObserver(draw).observe(document.body);draw()
}
