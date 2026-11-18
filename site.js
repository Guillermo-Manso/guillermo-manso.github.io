(() => {
  const dataLayer=window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){dataLayer.push(arguments)};
  window.gtag('js',new Date());
  ['GTM-MJTC49D4','GTM-TC8T4P2D'].forEach(containerId=>{const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+containerId;script.dataset.gtmContainer=containerId;document.head.appendChild(script)});
  function loadHeader(){const slot=document.getElementById('site-header-slot');if(!slot)return;fetch('/header.html').then(response=>{if(!response.ok)throw new Error('No se pudo cargar la cabecera: '+response.status);return response.text()}).then(html=>{slot.innerHTML=html;const label=slot.querySelector('[data-current-page]');if(label)label.textContent=slot.dataset.page||'Sección';slot.querySelectorAll('[data-page-link]').forEach(link=>{if(link.dataset.pageLink===slot.dataset.page)link.setAttribute('aria-current','page')})}).catch(error=>console.error('Error al cargar la cabecera común:',error))}
  const initializers={home:initHome,development:initDevelopment,three:initThree,contact:initContact};
  const start=()=>{loadHeader();const init=initializers[document.body.dataset.page];if(init)init()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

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

function initHome(){
const hero=document.querySelector('.wrapper');let headerTick=false;function updateScrollHeader(){if(!hero)return;document.body.classList.toggle('has-left-hero',hero.getBoundingClientRect().bottom<=0);headerTick=false}window.addEventListener('scroll',()=>{if(!headerTick){headerTick=true;requestAnimationFrame(updateScrollHeader)}},{passive:true});window.addEventListener('resize',updateScrollHeader);updateScrollHeader();(async()=>{const card=(item,kind)=>{const c=document.createElement('article');c.className='featured-card';const f=document.createElement('div');f.className='featured-image';if(item.image){const img=document.createElement('img');img.src='/'+String(item.image).replace(/^\/+/, '');img.alt=item.name||'Proyecto';img.loading='lazy';img.onerror=()=>{img.remove();const x=document.createElement('span');x.className='featured-image-fallback';x.textContent=(item.emoji||item.name||kind).slice(0,2);f.append(x)};f.append(img)}else{const x=document.createElement('span');x.className='featured-image-fallback';x.textContent=(item.emoji||item.name||kind).slice(0,2);f.append(x)}const b=document.createElement('div');b.className='featured-body';const title=document.createElement('h3');title.className='featured-name';title.textContent=item.name||'Proyecto';const desc=document.createElement('p');desc.className='featured-copy';desc.textContent=item.desc||'';b.append(title,desc);c.append(f,b);return c};try{const [a,b]=await Promise.all([fetch('/data/projects.json'),fetch('/data/projects-3d.json')]);if(!a.ok||!b.ok)throw Error('No se pudieron cargar los proyectos destacados.');const [dev,three]=await Promise.all([a.json(),b.json()]);(dev.dev||[]).slice(0,4).forEach(p=>document.getElementById('dev-featured').append(card(p,'dev')));(three['3d']||[]).slice(0,4).forEach(p=>document.getElementById('3d-featured').append(card(p,'3d')))}catch(e){console.error('Error al mostrar proyectos destacados:',e)}})();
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

/* ══ CURSOR DOT ══ */
const dot = document.getElementById('cursor-dot');
let dotVisible = false;

document.addEventListener('mousemove', e => {
  const x = e.clientX, y = e.clientY;
  dot.style.left = x + 'px';
  dot.style.top  = y + 'px';
  mouseX = x; mouseY = y;
  pointerInside = true;
  pointerOnButton = Boolean(e.target.closest('.trap-btn'));
  if (pointerOnButton) {
    hasReveal = false;
  } else {
    if (!hasReveal) { targetX = x; targetY = y; }
    hasReveal = true;
  }
  if (!dotVisible) { dot.classList.add('visible'); dotVisible = true; }
});
document.addEventListener('mouseleave', () => {
  pointerInside = false;
  pointerOnButton = false;
  dot.classList.remove('visible');
  dotVisible = false;
});
document.addEventListener('mouseenter', () => { if(dotVisible) dot.classList.add('visible'); });
document.addEventListener('mousedown', () => dot.classList.add('clicking'));
document.addEventListener('mouseup',   () => dot.classList.remove('clicking'));
document.querySelectorAll('button, a').forEach(el => {
  el.addEventListener('mouseenter', () => dot.classList.add('hovering'));
  el.addEventListener('mouseleave', () => dot.classList.remove('hovering'));
});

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
  const halfL = document.getElementById('halfLeft');
  const halfR = document.getElementById('halfRight');

  // Phase 1: hold 650ms, then split
  setTimeout(() => {
    halfL.classList.add('split');
    halfR.classList.add('split');
  }, 650);

  // Phase 2: show UI
  setTimeout(() => {
    document.body.classList.add('ui-visible');
  }, 950);

  // Phase 3: clean up
  setTimeout(() => {
    intro.style.display = 'none';
    document.body.style.overflow = '';
    document.querySelectorAll('.trap-btn').forEach(b => b.classList.add('ready'));
  }, 1600);
});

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
  document.querySelectorAll('.trap-btn[data-href]').forEach(button=>button.addEventListener('click',()=>{window.location.href=button.dataset.href}));
}


function initDevelopment(){
  const projects={};
  const colorClasses=new Set(['c1','c3','c4','c5']);
  const dot=document.getElementById('cursor-dot');
  let dotVisible=false;
  const projectGrid=document.getElementById('projects-grid');
  fetch('/data/projects.json').then(response=>{if(!response.ok)throw new Error('No se pudo cargar projects.json');return response.json()}).then(data=>{
    (data.dev||[]).forEach(project=>{
      projects[project.key]={title:project.bubble_title,text:project.bubble};
      const card=document.createElement('article');card.className='project-card';card.dataset.key=project.key;
      card.addEventListener('mouseenter',()=>showProject(project.key));card.addEventListener('mouseleave',hideProject);
      card.addEventListener('mouseenter',()=>dot.classList.add('hovering'));card.addEventListener('mouseleave',()=>dot.classList.remove('hovering'));
      const imageBox=document.createElement('div');imageBox.className='project-img '+(colorClasses.has(project.color)?project.color:'c1');
      if(project.image){const image=document.createElement('img');image.src='/'+String(project.image).replace(/^\/+/, '');image.alt=project.name||'Imagen del proyecto';image.loading='lazy';image.addEventListener('error',()=>{image.remove();imageBox.textContent=project.emoji||'✨';imageBox.classList.add('project-img-placeholder')},{once:true});imageBox.append(image)}else{imageBox.textContent=project.emoji||'✨';imageBox.classList.add('project-img-placeholder')}
      const info=document.createElement('div');info.className='project-info';const name=document.createElement('div');name.className='project-name';name.textContent=project.name||'';const desc=document.createElement('div');desc.className='project-desc';desc.textContent=project.desc||'';info.append(name,desc);card.append(imageBox,info);projectGrid.append(card)
    })
  }).catch(()=>{const error=document.createElement('p');error.className='load-error';error.textContent='No se pudo cargar projects.json. Abre el sitio desde un servidor web.';projectGrid.replaceChildren(error)});
  let typeTimer=null,mouthTimer=null,charIdx=0;const SPEED=6;
  function startMouth(){stopMouth();const smile=document.getElementById('mouth-smile'),open=document.getElementById('mouth-open');if(!smile||!open)return;smile.setAttribute('opacity','0');let talking=false;mouthTimer=setInterval(()=>{talking=!talking;open.setAttribute('opacity',talking?'1':'0')},140)}
  function stopMouth(){if(mouthTimer!==null){clearInterval(mouthTimer);mouthTimer=null}const smile=document.getElementById('mouth-smile'),open=document.getElementById('mouth-open');if(smile)smile.setAttribute('opacity','1');if(open)open.setAttribute('opacity','0')}
  function typeWrite(text){clearTimeout(typeTimer);charIdx=0;const el=document.getElementById('bubble-text');el.replaceChildren();startMouth();function tick(){if(charIdx<=text.length){const cursor=document.createElement('span');cursor.className='bubble-cursor';el.replaceChildren(document.createTextNode(text.slice(0,charIdx)),cursor);charIdx++;typeTimer=setTimeout(tick,SPEED)}else stopMouth()}tick()}
  function showProject(key){const project=projects[key];if(!project)return;document.getElementById('bubble-label').textContent=project.label||'Analizando...';document.getElementById('bubble-title').textContent=project.title||'';document.getElementById('bubble').classList.add('visible');typeWrite(project.text||'')}
  function hideProject(){clearTimeout(typeTimer);stopMouth();document.getElementById('bubble').classList.remove('visible');document.getElementById('bubble-text').replaceChildren();document.getElementById('bubble-title').textContent='';document.getElementById('bubble-label').textContent='Analizando...'}
  document.addEventListener('mousemove',event=>{dot.style.left=event.clientX+'px';dot.style.top=event.clientY+'px';if(!dotVisible){dot.classList.add('visible');dotVisible=true}});
  document.addEventListener('mouseleave',()=>{dot.classList.remove('visible');dotVisible=false});document.addEventListener('mouseenter',()=>{if(dotVisible)dot.classList.add('visible')});
  document.querySelectorAll('a,.project-card').forEach(element=>{element.addEventListener('mouseenter',()=>dot.classList.add('hovering'));element.addEventListener('mouseleave',()=>dot.classList.remove('hovering'))});
}

function initThree(){
(async()=>{const grid=document.getElementById('project-grid');try{const response=await fetch('/data/projects-3d.json');if(!response.ok)throw new Error('No se pudo cargar el catálogo 3D.');const data=await response.json();const items=data['3d'];if(!Array.isArray(items))throw new Error('El archivo de proyectos 3D no tiene el formato esperado.');for(const item of items){const card=document.createElement('article');card.className='project';const art=document.createElement('div');art.className='art';if(item.image){const img=document.createElement('img');img.src='/'+String(item.image).replace(/^\/+/, '');img.alt=item.name||'Proyecto 3D';art.append(img)}if(item.caption){const caption=document.createElement('span');caption.className='art-caption';caption.textContent=item.caption;art.append(caption)}const body=document.createElement('div');body.className='project-body';const category=document.createElement('span');category.className='project-type';category.textContent=item.category||'';const title=document.createElement('h2');title.textContent=item.name||'';const desc=document.createElement('p');desc.textContent=item.desc||'';body.append(category,title,desc);if(Array.isArray(item.tags)&&item.tags.length){const tags=document.createElement('div');tags.className='tags';for(const label of item.tags){const tag=document.createElement('span');tag.className='tag';tag.textContent=label;tags.append(tag)}body.append(tags)}if(item.link){const link=document.createElement('a');link.className='project-link';link.href=item.link;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ver proyecto ↗';body.append(link)}card.append(art,body);grid.append(card)}}catch(error){grid.innerHTML='<p class="sample-note">No se pudieron cargar los proyectos 3D. Comprueba data/projects-3d.json.</p>';console.error(error)}})();
}
