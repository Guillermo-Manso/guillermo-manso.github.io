const banner = document.querySelector('.dino-banner');
const canvas = banner.querySelector('canvas');
const ctx = canvas.getContext('2d');
const play = banner.querySelector('.dino-play');
const jump = banner.querySelector('.dino-jump');
const score = banner.querySelector('output');
const runSprite = new Image();
const jumpSprite = new Image();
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

function landscape(distance) {
  const width = canvas.width;
  rect(0,0,width,210,sky);
  for(let i=0;i<95;i++){
    rect((i*137+31)%width,(i*71)%116,i%7===0?2:1,1,'#a5dbf5');
  }
  const moon = Math.round(width*.76);
  for(let y=-23;y<=23;y++){
    const radius = Math.round(Math.sqrt(529-y*y));
    rect(moon-radius,49+y,radius*2,1,'#f2f2f2');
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

function cactus(x,h){
  const y = ground-h;
  const color = '#6bd6d1';
  rect(x+9,y,8,h,color);
  rect(x+11,y-2,4,2,color);
  rect(x,y+9,5,13,color);
  rect(x,y+18,10,5,color);
  rect(x+16,y+13,10,5,color);
  rect(x+21,y+5,5,13,color);
  rect(x+14,y+3,3,h-3,'#309ca8');
}

function draw(distance, lift, obstacles, jumpProgress = null){
  landscape(distance);
  for(const obstacle of obstacles) cactus(obstacle.x,obstacle.height);
  const x = Math.round(canvas.width*.13);
  const airborne = jumpProgress !== null;
  const sprite = airborne ? jumpSprite : runSprite;
  const frame = airborne ? Math.min(7, Math.floor(jumpProgress * 8)) : Math.floor(distance / 20) % 6;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, frame * 32, 0, 32, 32, x, ground - 58 - Math.round(lift), 64, 64);
}

let state = 'preview';
let distance, lift, velocity, obstacles, lastTime, animation;
const jumpSpeed = 365;
const gravity = 820;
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
  const step = elapsed*Math.min(340,205+distance/85);
  distance += step;
  velocity -= gravity*elapsed;
  lift = Math.max(0,lift+velocity*elapsed);
  if(!lift) velocity = 0;
  for(const obstacle of obstacles) obstacle.x -= step;
  if(obstacles[0]?.x < -26) obstacles.shift();
  const last = obstacles.at(-1);
  if(!last || last.x < canvas.width-300){
    obstacles.push({x:canvas.width+Math.random()*90,height:26+Math.round(Math.random()*14)});
  }
  draw(distance,lift,obstacles,currentJumpProgress());
  score.textContent = Math.floor(distance/10)+' puntos';
  const x = Math.round(canvas.width*.13);
  if(obstacles.some(o=>o.x<x+55 && o.x+24>x+16 && lift<o.height-2)){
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
    obstacles = [{x:canvas.width*.85,height:32}];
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
Promise.all([runSprite.decode(), jumpSprite.decode()]).then(() => {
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
