const banner = document.querySelector('.dino-banner');
const canvas = banner.querySelector('canvas');
const ctx = canvas.getContext('2d');
const play = banner.querySelector('.dino-play');
const jump = banner.querySelector('.dino-jump');
const score = banner.querySelector('output');
const runSprite = new Image();
const jumpSprite = new Image();
const cactusSprite = new Image();
const rockSprite = new Image();
rockSprite.src = '/assets/images/dino-rock.png';
cactusSprite.src = '/assets/images/dino-cactus.webp';
runSprite.src = '/assets/images/dino-run.webp';
jumpSprite.src = '/assets/images/dino-jump.webp';
const layers = [
  ['fondo', .06], ['montanas', .16], ['colinas', .32], ['carretera', 1]
].map(([name,speed]) => {
  const image = new Image();
  image.src = '/assets/images/dino-' + name + '.webp';
  return {image, speed};
});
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
  for(const {image,speed} of layers){
    const offset = Math.round(distance * speed) % image.width;
    for(let x=-offset; x<width; x+=image.width) ctx.drawImage(image,x,0);
  }
}

function cactusGroup(x, heights){
  let width = 0;
  const plants = heights.map(height => {
    const plant = {offset:width, height, width:height * .75};
    width += plant.width;
    return plant;
  });
  return {x, width, plants};
}

function nextGroup(x, difficulty = 0){
  const roll = Math.random();
  const count = roll < .55 - .4 * difficulty ? 1 : roll < .9 - .45 * difficulty ? 2 : 3;
  // Los grupos más anchos usan cactus bajos para poder pasarlos de un salto.
  const limit = [0, 52, 44, 32][count];
  const minHeight = 24 + Math.floor((limit - 26) * difficulty);
  // Cada unidad conserva los 3:4 del sprite de 24 × 32.
  const minUnits = Math.ceil(minHeight / 4);
  const maxUnits = limit / 4;
  const heights = Array.from({length:count}, () =>
    4 * (minUnits + Math.floor(Math.random() * (maxUnits - minUnits + 1)))
  );
  return cactusGroup(x,heights);
}

// Guardamos los tramos opacos de cada fila a la escala de dibujo.
const profiles = new Map();
function profile(sprite, frame, width, height){
  const key = sprite.src + ':' + frame + ':' + height;
  if(profiles.has(key)) return profiles.get(key);
  const buffer = document.createElement('canvas');
  buffer.width = width;
  buffer.height = height;
  const context = buffer.getContext('2d');
  context.imageSmoothingEnabled = false;
  const size = sprite === rockSprite ? 16 : sprite === cactusSprite ? 24 : 32;
  context.drawImage(sprite,frame * size,0,size,sprite.height,0,0,width,height);
  const pixels = context.getImageData(0,0,width,height).data;
  const rows = [];
  for(let y=0;y<height;y++){
    const spans = [];
    let start = -1;
    for(let x=0;x<=width;x++){
      const solid = x<width && pixels[(y*width+x)*4+3]>0;
      if(solid && start<0) start=x;
      if(!solid && start>=0){
        spans.push([start,x]);
        start=-1;
      }
    }
    rows.push(spans);
  }
  profiles.set(key,rows);
  return rows;
}

function touches(player, sprite, x, yTop, width, height){
  const dx = x - player.x;
  const dy = yTop - player.y;
  if(dx>=64 || dx+width<=0 || dy>=64 || dy+height<=0) return false;
  const body = profile(player.sprite,player.frame,64,64);
  const shape = profile(sprite,0,width,height);
  for(let y=Math.max(0,dy);y<Math.min(64,dy+height);y++){
    for(const [a,b] of body[y]){
      for(const [c,d] of shape[y-dy]){
        if(a<dx+d && b>dx+c) return true;
      }
    }
  }
  return false;
}

function rockTop(rock){
  const offset = rock.x + rock.width / 2 - (Math.round(canvas.width * .13) + 32);
  const cycles = offset / rock.bounceLength;
  const phase = cycles - Math.floor(cycles);
  const bounce = 4 * 42 * phase * (1 - phase);
  // Comparten hasta el ápice del último bote. Solo entonces cambia la altura de llegada.
  const finish = Math.max(0, Math.min(1, 1 - 2 * cycles));
  const rise = rock.high ? 84 * finish * finish * (3 - 2 * finish) : 0;
  return ground - rock.width + 2 - Math.round(bounce + rise);
}

function draw(distance, lift, obstacles, jumpProgress = null){
  landscape(distance);
  ctx.imageSmoothingEnabled = false;
  for(const group of obstacles){
    if(group.rock){
      ctx.drawImage(rockSprite, Math.round(group.x), rockTop(group), group.width, group.width);
      continue;
    }
    for(const plant of group.plants){
      ctx.drawImage(cactusSprite, Math.round(group.x+plant.offset), ground-plant.height, plant.width, plant.height);
    }
  }
  const x = Math.round(canvas.width*.13);
  const airborne = jumpProgress !== null;
  const sprite = airborne ? jumpSprite : runSprite;
  const frame = airborne ? Math.min(7, Math.floor(jumpProgress * 8)) : Math.floor(distance / 20) % 6;
  const y = ground - 58 - Math.round(lift);
  ctx.drawImage(sprite, frame * 32, 0, 32, 32, x, y, 64, 64);
  return {sprite,frame,x,y};
}

let state = 'preview';
let distance, lift, velocity, obstacles, lastTime, animation;
const jumpSpeed = 365;
const gravity = 820;
const maxSpeed = 390;
const speedAt = travelled => Math.min(maxSpeed, 205 + travelled / 100);
const jumpDuration = 2 * jumpSpeed / gravity;
// Los centros de dos grupos deben quedar separados por al menos un salto
// completo, con margen para aterrizar y volver a pulsar.
function appendGroup(last){
  const difficulty = Math.min(1, distance / 20000);
  const speed = speedAt(distance + canvas.width + maxSpeed * 3);
  const next = !last.rock && Math.random() < .36 + .2 * difficulty
    ? {rock:true, high:Math.random() < .5, bounceLength:speed, x:0, width:32}
    : nextGroup(0, difficulty);
  const minInterval = jumpDuration + .075;
  const extra = (1 - difficulty) * (.65 + Math.random() * 1.15) + Math.random() * .14;
  const spacing = Math.ceil(speed * (minInterval + extra));
  next.x = last.x + (last.width - next.width) / 2 + spacing;
  obstacles.push(next);
}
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
  const step = elapsed*speedAt(distance);
  distance += step;
  velocity -= gravity*elapsed;
  lift = Math.max(0,lift+velocity*elapsed);
  if(!lift) velocity = 0;
  for(const obstacle of obstacles) obstacle.x -= step;
  const last = obstacles.at(-1);
  if(last.x + last.width < canvas.width) appendGroup(last);
  if(obstacles[0].x + obstacles[0].width < 0) obstacles.shift();
  const player = draw(distance,lift,obstacles,currentJumpProgress());
  score.textContent = Math.floor(distance/10)+' puntos';
  const collision = obstacles.some(group => group.rock
    ? touches(player,rockSprite,Math.round(group.x),rockTop(group),group.width,group.width)
    : group.plants.some(plant => touches(player,cactusSprite,Math.round(group.x+plant.offset),
        ground-plant.height,plant.width,plant.height)));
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
Promise.all([runSprite.decode(), jumpSprite.decode(), cactusSprite.decode(), rockSprite.decode(), ...layers.map(layer => layer.image.decode())]).then(() => {
  play.disabled = false;
}).catch(() => {
  play.textContent = 'Recarga para jugar';
});
play.addEventListener('click', start);
jump.addEventListener('click', leap);
banner.addEventListener('pointerdown', event => {
  if(event.button === 0 && !event.target.closest('button')) leap();
});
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
