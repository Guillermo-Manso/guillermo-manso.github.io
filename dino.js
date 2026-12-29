const banner = document.querySelector('.dino-banner');
const canvas = banner.querySelector('canvas');
const ctx = canvas.getContext('2d');
const play = banner.querySelector('.dino-play');
const jump = banner.querySelector('.dino-jump');
const score = banner.querySelector('output');
const runSprite = new Image();
const jumpSprite = new Image();
const cactusSprite = new Image();
cactusSprite.src = '/assets/images/dino-cactus.webp';
runSprite.src = '/assets/images/dino-run.webp';
jumpSprite.src = '/assets/images/dino-jump.webp';
const mobile = matchMedia('(max-width: 650px)');
const ground = 178;
const sky = ctx.createLinearGradient(0,0,0,ground);
sky.addColorStop(0,'#091f36');
sky.addColorStop(1,'#2182bf');

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}

const stars = Array.from({length: 120}, () => ({
  x: Math.random(), y: Math.random(), size: Math.random() < .12 ? 2 : 1
}));
const upperSky = document.createElement('div');
upperSky.className = 'dino-stars';
upperSky.setAttribute('aria-hidden','true');
for (const star of stars) {
  const point = document.createElement('i');
  point.style.left = star.x * 100 + '%';
  point.style.top = star.y * 100 + '%';
  point.style.width = point.style.height = star.size + 'px';
  upperSky.append(point);
}
banner.prepend(upperSky);

function landscape(distance) {
  const width = canvas.width;
  rect(0,0,width,210,sky);
  for(const star of stars){
    rect(star.x*width,star.y*116,star.size,star.size,'#a5dbf5');
  }
  for(const [speed,base,shade] of [[.06,127,'#146ba1'],[.16,150,'#0a4873'],[.32,169,'#0a3051']]){
    for(let x=0;x<width;x+=3){
      const offset = (x+distance*speed)*Math.PI/180;
      const height = base + 14*Math.cos(offset) + 10*Math.sin(3*offset) + 6*Math.sin(7*offset);
      rect(x,height,3,ground-height+1,shade);
    }
  }
  rect(0,ground,width,32,'#091f36');
  rect(0,ground,width,2,'#83cef4');
  for(let i=0;i<36;i++){
    rect((i*59-distance%width+width)%width,185+i%4*5,3+i%6,2,'#2182bf');
  }
}

function cactusGroup(x, heights){
  let width = 0;
  const plants = heights.map(height => {
    const plant = {offset:width, height, width:Math.round(height * .75)};
    width += plant.width;
    return plant;
  });
  return {x, width, plants};
}

function nextGroup(x){
  const count = 1 + Math.floor(Math.random() * 3);
  // Los grupos más anchos usan cactus bajos para poder pasarlos de un salto.
  const limit = [0, 52, 44, 32][count];
  const heights = Array.from({length:count}, () => 24 + Math.floor(Math.random() * (limit - 23)));
  return cactusGroup(x,heights);
}

function draw(distance, lift, obstacles, jumpProgress = null){
  landscape(distance);
  ctx.imageSmoothingEnabled = false;
  for(const group of obstacles){
    for(const plant of group.plants){
      ctx.drawImage(cactusSprite, Math.round(group.x+plant.offset), ground-plant.height, plant.width, plant.height);
    }
  }
  const x = Math.round(canvas.width*.13);
  const airborne = jumpProgress !== null;
  const sprite = airborne ? jumpSprite : runSprite;
  const frame = airborne ? Math.min(7, Math.floor(jumpProgress * 8)) : Math.floor(distance / 20) % 6;
  ctx.drawImage(sprite, frame * 32, 0, 32, 32, x, ground - 58 - Math.round(lift), 64, 64);
}

let state = 'preview';
let distance, lift, velocity, obstacles, lastTime, animation;
const jumpSpeed = 365;
const gravity = 820;
const maxSpeed = 340;
const jumpDuration = 2 * jumpSpeed / gravity;
// Un salto completo a velocidad máxima más un margen para el siguiente impulso.
const minimumGap = Math.ceil(maxSpeed * jumpDuration) + 52;
function currentJumpProgress(){
  return lift > 0 ? (jumpSpeed - velocity) / (2 * jumpSpeed) : null;
}
function resize(){
  canvas.width = mobile.matches ? 360 : 720;
  if(state==='running') pause();
  if(state!=='preview') draw(distance,lift,obstacles,currentJumpProgress());
}
function pause(){
  cancelAnimationFrame(animation);
  state = 'paused';
  play.textContent = 'Continuar';
  play.hidden = false;
  jump.hidden = true;
}

function tick(time){
  const elapsed = Math.min((time-lastTime)/1000,.04);
  lastTime = time;
  const step = elapsed*Math.min(maxSpeed,205+distance/85);
  distance += step;
  velocity -= gravity*elapsed;
  lift = Math.max(0,lift+velocity*elapsed);
  if(!lift) velocity = 0;
  for(const obstacle of obstacles) obstacle.x -= step;
  const last = obstacles.at(-1);
  if(last.x + last.width < canvas.width){
    const gap = minimumGap + Math.floor(Math.random() * 220);
    obstacles.push(nextGroup(last.x + last.width + gap));
  }
  if(obstacles[0].x + obstacles[0].width < 0) obstacles.shift();
  draw(distance,lift,obstacles,currentJumpProgress());
  score.textContent = Math.floor(distance/10)+' puntos';
  const x = Math.round(canvas.width*.13);
  const collision = obstacles.some(group => group.plants.some(plant => {
    const left = group.x + plant.offset;
    return left < x + 55 && left + plant.width > x + 16 && lift < plant.height - 2;
  }));
  if(collision){
    state = 'over';
    banner.classList.add('game-over');
    score.textContent = 'Puntuación final: '+score.textContent;
    play.textContent = 'Volver a jugar';
    play.hidden = false;
    jump.hidden = true;
    play.focus({preventScroll:true});
    return;
  }
  animation = requestAnimationFrame(tick);
}

function start(){
  if(state==='running')return;
  if(state!=='paused'){
    distance = lift = velocity = 0;
    obstacles = [nextGroup(canvas.width*.85)];
  }
  state = 'running';
  banner.classList.remove('game-over');
  banner.classList.add('is-playing');
  play.hidden = true;
  jump.hidden = score.hidden = false;
  jump.focus({preventScroll:true});
  lastTime = performance.now();
  tick(lastTime);
}
function leap(){
  if(state==='running' && !lift && !velocity)velocity = jumpSpeed;
}
play.disabled = true;
Promise.all([runSprite.decode(), jumpSprite.decode(), cactusSprite.decode()]).then(() => {
  play.disabled = false;
}).catch(() => {
  play.textContent = 'Recarga para jugar';
});
play.addEventListener('click', start);
jump.addEventListener('click', leap);
window.addEventListener('keydown', event=>{
  if(state!=='running' || event.code!=='Space' || event.altKey || event.ctrlKey || event.metaKey)return;
  if(event.target.closest('input,textarea,select,[contenteditable]'))return;
  event.preventDefault();
  if(!event.repeat)leap();
});
window.addEventListener('blur',()=>{if(state==='running')pause()});
new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting && state==='running')pause();
}).observe(banner);
mobile.addEventListener('change',resize);
resize();
