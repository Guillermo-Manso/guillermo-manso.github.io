(() => {
  const dataLayer=window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){dataLayer.push(arguments)};
  window.gtag('js',new Date());
  ['GTM-MJTC49D4','GTM-TC8T4P2D'].forEach(containerId=>{const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+containerId;script.dataset.gtmContainer=containerId;document.head.appendChild(script)});
  function loadHeader(){const slot=document.getElementById('site-header-slot');if(!slot)return;fetch('/header.html').then(response=>{if(!response.ok)throw new Error('No se pudo cargar la cabecera: '+response.status);return response.text()}).then(html=>{slot.innerHTML=html;const label=slot.querySelector('[data-current-page]');if(label)label.textContent=slot.dataset.page||'Sección';slot.querySelectorAll('[data-page-link]').forEach(link=>{if(link.dataset.pageLink===slot.dataset.page)link.setAttribute('aria-current','page')})}).catch(error=>console.error('Error al cargar la cabecera común:',error))}
  const initializers={home:initHome,development:initDevelopment,three:initThree,'three-detail':initThreeProjectDetail,'project-detail':initProjectDetail,contact:initContact};
  const start=()=>{initCursorDot();loadHeader();const init=initializers[document.body.dataset.page];if(init)init()};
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

// Portada: reutilizar la misma miniatura en el planeta y las tarjetas.
const homePreviews = new Set(['darkfiles.jpg','hero-right.jpg','multijugador.png','tesoro.png','tripp.jpg']);
function loadHomeImage(img,path,fallback){
  const original='/'+path.replace(/^\/+/, '');
  const file=original.split('/').pop();
  img.decoding='async';
  img.onerror=fallback;
  if(original==='/assets/images/projects/'+file && homePreviews.has(file)){
    img.onerror=()=>{img.onerror=fallback;img.src=original};
    img.src='/assets/images/home/'+file+'.webp';
  }else projectImage(img,path,fallback);
}

// Copias WebP de los proyectos. Las rutas del editor siguen apuntando a los originales.
function projectImage(img,path,fallback=null){
  if(!path)return;
  const original='/'+String(path).replace(/^\/+/, '');
  const file=original.split('/').pop();
  img.decoding='async';
  img.onerror=fallback;
  if(original==='/assets/images/projects/'+file && /\.(?:png|jpe?g)$/i.test(file)){
    img.onerror=()=>{img.onerror=fallback;img.src=original};
    img.src='/assets/images/optimized/'+file+'.webp';
  }else img.src=original;
}

function initHome(){
const hero=document.querySelector('.wrapper');let headerTick=false;function updateScrollHeader(){if(!hero)return;document.body.classList.toggle('has-left-hero',hero.getBoundingClientRect().bottom<=0);headerTick=false}window.addEventListener('scroll',()=>{if(!headerTick){headerTick=true;requestAnimationFrame(updateScrollHeader)}},{passive:true});window.addEventListener('resize',updateScrollHeader);updateScrollHeader();document.querySelectorAll('.hero-scroll-cue').forEach(cue=>cue.addEventListener('click',event=>{const target=document.getElementById('first-featured-project')||document.getElementById('dev-featured-title');if(!target)return;event.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}));(async()=>{const card=(item,kind)=>{const c=document.createElement('article');c.className='featured-card';const href=item.detailPage||('/'+(kind==='dev'?'desarrollo':'3d')+'/'+String(item.key||'proyecto').toLowerCase().replace(/[^a-z0-9_-]+/g,'-'));const imageLink=document.createElement('a');imageLink.className='featured-image-link';imageLink.href=href;const f=document.createElement('div');f.className='featured-image';if(item.image){const img=document.createElement('img');img.alt=item.name||'Proyecto';img.loading='lazy';loadHomeImage(img,item.image,()=>{img.remove();const x=document.createElement('span');x.className='featured-image-fallback';x.textContent=(item.emoji||item.name||kind).slice(0,2);f.append(x)});f.append(img)}else{const x=document.createElement('span');x.className='featured-image-fallback';x.textContent=(item.emoji||item.name||kind).slice(0,2);f.append(x)}imageLink.append(f);const b=document.createElement('div');b.className='featured-body';const titleLink=document.createElement('a');titleLink.className='featured-title-link';titleLink.href=href;const title=document.createElement('h3');title.className='featured-name';const homeHeadings={dev:{bugged:'Bugged!: juego multijugador',tripp:'Tripp: videojuego de aventuras',darkfiles:'Dark Files: videojuego de miedo',tesoro:'Aplicación de realidad aumentada'},'3d':{darkfiles:'Lorena: Personaje femenino 3D',tripp:'Tanque 8×8: modelo 3D de vehículo','piedra prodedural':'Textura de piedra procedural'}};title.textContent=item.homeHeading||homeHeadings[kind]?.[item.key]||item.name||'Proyecto';titleLink.append(title);const desc=document.createElement('p');desc.className='featured-copy';desc.textContent=item.desc||'';b.append(titleLink,desc);c.append(imageLink,b);return c};try{const [a,b,c]=await Promise.all([fetch('/data/projects.json'),fetch('/data/projects-3d.json'),fetch('/data/site-content.json')]);if(!a.ok||!b.ok)throw Error('No se pudieron cargar los proyectos destacados.');const [dev,three]=await Promise.all([a.json(),b.json()]);const siteContent=c.ok?await c.json():{},home=siteContent.home||{};if(home.devTitle)document.getElementById('dev-featured-title').textContent=home.devTitle;if(home.devDescription)document.querySelector('[aria-labelledby="dev-featured-title"] .featured-description').textContent=home.devDescription;if(home.threeTitle)document.getElementById('three-featured-title').textContent=home.threeTitle;if(home.threeDescription)document.querySelector('[aria-labelledby="three-featured-title"] .featured-description').textContent=home.threeDescription;initProjectPlanet((dev.dev||[]).slice(0,4),card);document.getElementById('3d-featured').replaceChildren();(three['3d']||[]).slice(0,4).sort((a,b)=>['darkfiles','tripp','piedra prodedural'].indexOf(a.key)-['darkfiles','tripp','piedra prodedural'].indexOf(b.key)).forEach(p=>document.getElementById('3d-featured').append(card(p,'3d')))}catch(e){console.error('Error al mostrar proyectos destacados:',e)}})();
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
  const halfL = document.getElementById('halfLeft');
  const halfR = document.getElementById('halfRight');

  const curtains=intro.querySelectorAll('.intro-curtain');
  // Paint once per side. The compositor moves the particles with their curtain.
  for(const canvas of curtains){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const density=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*density);
    canvas.height=Math.round(h*density);
    const ctx=canvas.getContext('2d');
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

  // Phase 1: hold 650ms, then split
  setTimeout(() => {
    curtains.forEach(canvas=>canvas.classList.add('split'));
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
    curtains.forEach(canvas=>canvas.remove());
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
      const visualName=allItems.find(p=>p.image===item.front||p.carouselImages?.includes(item.front))?.name||oldItems[index]?.name||'Proyecto 3D';
      const back=document.createElement('div');back.className='three-collage__back';
      if(item.back){const backImage=document.createElement('img');backImage.className='three-collage__back-image';projectImage(backImage,item.back);backImage.alt='Vista alternativa de '+visualName;backImage.fetchPriority='low';back.append(backImage)}
      else back.hidden=true
      const front=document.createElement('img');front.className='three-collage__front';projectImage(front,item.front);front.alt=visualName;front.loading=index===0?'eager':'lazy';if(index===0)front.fetchPriority='high';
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
function renderProjectPageBlocks(host,item,section){const blocks=Array.isArray(item.pageContent?.blocks)?item.pageContent.blocks:projectPageDefaultBlocks(item,section);host.replaceChildren();let meaningfulIndex=0;function draw(target,list){for(let index=0;index<list.length;index++){const block=list[index];if(['group','row','grid','columns'].includes(block.type)){const wrapper=document.createElement('div');wrapper.className=block.type==='group'?'wp-block-group page-content-group':block.type==='row'?'page-content-row':block.type==='grid'?'page-content-grid':'wp-block-columns page-content-columns';wrapper.dataset.pageBlockIndex=index;wrapper.dataset.blockAlignment=block.alignment||'default';if(block.type==='grid'){wrapper.style.setProperty('--block-columns',block.gridColumns||'1fr 1fr');wrapper.style.setProperty('--block-rows',block.gridRows||'auto');wrapper.style.setProperty('--block-gap',block.gap||'16px')}if(block.type==='columns'){for(const col of block.columns||[]){const column=document.createElement('div');column.className='wp-block-column page-content-column';draw(column,col.blocks||[]);wrapper.append(column)}}else draw(wrapper,block.children||[]);target.append(wrapper);continue}if(block.type==='image-compare'){if(!block.frontSrc&&!block.backSrc)continue;const figure=document.createElement('figure');figure.className='project-detail-image page-content-image page-image-compare';figure.dataset.pageBlockIndex=index;figure.dataset.blockAlignment=block.alignment||'default';figure.style.setProperty('--compare-position',(block.position??50)+'%');const back=document.createElement('img');back.className='compare-image compare-image-back';if(block.backSrc)projectImage(back,block.backSrc);back.alt=(block.alt||'')+' (detrás)';const clip=document.createElement('div');clip.className='compare-image-clip';const front=document.createElement('img');front.className='compare-image compare-image-front';if(block.frontSrc)projectImage(front,block.frontSrc);front.alt=(block.alt||'')+' (delante)';clip.append(front);const handle=document.createElement('button');handle.type='button';handle.className='compare-image-handle';handle.setAttribute('role','slider');handle.setAttribute('aria-label','Comparar imagen delantera y trasera');handle.setAttribute('aria-valuemin','0');handle.setAttribute('aria-valuemax','100');handle.setAttribute('aria-valuenow',String(block.position??50));figure.append(back,clip,handle);target.append(figure);continue}if(block.type==='image'){if(!block.src)continue;const figure=document.createElement('figure');figure.className='project-detail-image page-content-image';figure.dataset.pageBlockIndex=index;figure.dataset.blockAlignment=block.alignment||'default';const image=document.createElement('img');image.loading='lazy';projectImage(image,block.src);image.alt=block.alt||item.name||'Imagen del proyecto';figure.append(image);target.append(figure);continue}if(block.type==='html'){const custom=document.createElement('div');custom.className='project-detail-custom page-content-html';custom.dataset.pageBlockIndex=index;custom.dataset.blockAlignment=block.alignment||'default';custom.innerHTML=block.html||'';custom.querySelectorAll('iframe').forEach(frame=>{frame.loading='lazy';if(!frame.title||frame.title==='YouTube video player'||frame.title==='Publicación integrada')frame.title='Vídeo de '+item.name});target.append(custom);continue}if(block.type==='link'){if(!block.url)continue;const link=document.createElement('a');link.className='portfolio-project__link page-content-link';link.dataset.pageBlockIndex=index;link.dataset.blockAlignment=block.alignment||'default';link.href=block.url;link.textContent=block.label||'Ver enlace';if(/^https?:\/\//i.test(block.url)){link.target='_blank';link.rel='noopener noreferrer'}target.append(link);continue}const tag=/^h[1-6]$/.test(block.type)?block.type:'p',element=document.createElement(tag);element.className='page-content-block';element.dataset.pageBlockIndex=index;element.dataset.blockAlignment=block.alignment||'default';element.textContent=block.text||'';if(meaningfulIndex===0&&tag==='h1')element.classList.add('project-detail-title');if(meaningfulIndex===1&&tag==='h2')element.classList.add('project-detail-seo');if(tag==='p'&&!host.querySelector('.project-detail-description'))element.classList.add('project-detail-description');target.append(element);meaningfulIndex++}}draw(host,blocks);const layout=item.pageContent?.layout||{mode:'flow'};host.classList.remove('page-layout-flow','page-layout-grid','page-layout-flex-row','page-layout-flex-column');host.style.removeProperty('--page-layout-columns');host.style.removeProperty('--page-layout-rows');host.style.removeProperty('--page-layout-gap');host.querySelectorAll(':scope > [data-page-block-index]').forEach(element=>{element.style.removeProperty('grid-column');element.style.removeProperty('grid-row');element.style.removeProperty('flex')});if(['flow','grid','flex-row','flex-column'].includes(layout.mode)){host.classList.add('page-layout-'+layout.mode);host.style.setProperty('--page-layout-columns',layout.columns||'1fr 1fr');host.style.setProperty('--page-layout-rows',layout.rows||'auto');host.style.setProperty('--page-layout-gap',layout.gap||'24px');host.querySelectorAll(':scope > [data-page-block-index]').forEach(element=>{const block=blocks[Number(element.dataset.pageBlockIndex)];if(layout.mode==='grid'){element.style.gridColumn=block?.gridColumn||'auto';element.style.gridRow=block?.gridRow||'auto'}if(layout.mode==='flex-row')element.style.flex='1 1 0'})}initProjectImageComparisons(host);fitProjectPageMedia(host);if(!host.children.length){const empty=document.createElement('p');empty.textContent='Esta página aún no tiene contenido.';host.append(empty)}}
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
          let current=document.createElement('img');current.className='carousel-current';projectImage(current,images[0]);current.alt=item.name||'Imagen del proyecto';current.loading='lazy';
          let behind=document.createElement('img');behind.className='carousel-behind';projectImage(behind,images.length>1?images[1]:images[0]);behind.alt='Siguiente imagen de '+(item.name||'proyecto');behind.loading='lazy';
          let incoming=document.createElement('img');incoming.className='carousel-incoming';projectImage(incoming,images.length>2?images[2]:images[0]);incoming.alt='Vista adicional de '+item.name;incoming.loading='lazy';incoming.setAttribute('aria-hidden','true');
          if(images.length>1){behind.setAttribute('role','button');behind.tabIndex=0;behind.setAttribute('aria-label','Mostrar ahora la siguiente imagen');behind.title='Pulsa para mostrar esta imagen'}else{behind.hidden=true;incoming.hidden=true;visual.classList.add('has-one-image')}
          visual.append(current,behind,incoming);if(item.detailPage){current.setAttribute('role','link');current.tabIndex=0;current.setAttribute('aria-label','Abrir proyecto '+(item.name||'proyecto'));visual.addEventListener('click',event=>{if(event.target.closest('.carousel-current'))window.location.assign(item.detailPage)});visual.addEventListener('keydown',event=>{if(event.target.closest('.carousel-current')&&(event.key==='Enter'||event.key===' ')){event.preventDefault();window.location.assign(item.detailPage)}})}
          if(images.length>1){let index=0,timer=null,visible=false,animating=false;const delay=6000;const setSource=(image,path)=>{projectImage(image,path)};const schedule=()=>{clearTimeout(timer);if(visible&&!document.hidden&&!animating)timer=setTimeout(()=>advance(),delay)};const advance=()=>{if(!visible||document.hidden||animating||images.length<2)return;animating=true;visual.classList.add('is-sliding');setTimeout(()=>{index=(index+1)%images.length;const oldCurrent=current;current=behind;behind=incoming;incoming=oldCurrent;current.className='carousel-current';behind.className='carousel-behind';incoming.className='carousel-incoming';current.alt=item.name;behind.alt='Siguiente imagen de '+item.name;incoming.alt='Vista adicional de '+item.name;current.removeAttribute('aria-hidden');behind.removeAttribute('aria-hidden');setSource(current,images[index]);setSource(behind,images[(index+1)%images.length]);setSource(incoming,images[(index+2)%images.length]);incoming.removeAttribute('role');incoming.removeAttribute('tabindex');incoming.removeAttribute('aria-label');incoming.removeAttribute('title');current.setAttribute('role','link');current.tabIndex=0;current.setAttribute('aria-label','Abrir proyecto '+(item.name||'proyecto'));current.removeAttribute('title');behind.setAttribute('role','button');behind.tabIndex=0;behind.setAttribute('aria-label','Mostrar ahora la siguiente imagen de '+(item.name||'proyecto'));behind.title='Pulsa para mostrar esta imagen';incoming.setAttribute('aria-hidden','true');visual.classList.remove('is-sliding');animating=false;schedule()},720)};visual.addEventListener('click',event=>{if(event.target.closest('.carousel-behind'))advance()});visual.addEventListener('keydown',event=>{if(event.target.closest('.carousel-behind')&&(event.key==='Enter'||event.key===' ')){event.preventDefault();advance()}});if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);schedule()},{threshold:.15});observer.observe(visual)}else{visible=true;schedule()}document.addEventListener('visibilitychange',schedule)}
        }else{visual.classList.add('is-empty');visual.textContent=item.emoji||'✦'}
      }else if(item.image){const img=document.createElement('img');projectImage(img,item.image);img.alt=item.name||'Imagen del proyecto';img.loading='lazy';visual.append(img)}else{visual.classList.add('is-empty');visual.textContent=item.emoji||'✦'}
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
      card.addEventListener('mouseenter',()=>narrateProject(item));
      card.addEventListener('focusin',()=>narrateProject(item));
      card.addEventListener('mouseleave',event=>{if(!event.relatedTarget?.closest?.('.robot-speech'))stopRobotNarration()});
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

let robotTypingTimer=null;
function narrateProject(item){
  const speech=document.getElementById('robot-speech');
  const output=document.getElementById('robot-speech-text');
  const robot=document.getElementById('robot-container');
  if(!speech||!output)return;
  const text=String(item.robotText||[item.name,item.seoTitle||item.category||item.caption,item.longDescription||item.desc,Array.isArray(item.tags)?item.tags.join(', '):'',item.link?'Ver proyecto.':''].filter(Boolean).join('. ')).trim();
  if(!text)return;
  if(robotTypingTimer!==null)clearTimeout(robotTypingTimer);
  output.textContent='';speech.hidden=false;robot?.classList.add('robot-speaking');
  const letters=Array.from(text);let index=0;
  function writeNextLetter(){
    if(index>=letters.length){robotTypingTimer=null;robot?.classList.remove('robot-speaking');return}
    const letter=letters[index++];output.textContent+=letter;
    robotTypingTimer=setTimeout(writeNextLetter,/[,.!?;:]/.test(letter)?45:10);
  }
  writeNextLetter();
}
function stopRobotNarration(){
  if(robotTypingTimer!==null){clearTimeout(robotTypingTimer);robotTypingTimer=null}
  document.getElementById('robot-container')?.classList.remove('robot-speaking');
  const speech=document.getElementById('robot-speech');if(speech)speech.hidden=true;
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
    image.alt=p.name||'Proyecto de desarrollo';image.draggable=false;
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
