import './style.css';
const board=document.querySelector('#board'),scoreEl=document.querySelector('#score'),bestEl=document.querySelector('#best'),levelEl=document.querySelector('#level'),message=document.querySelector('#message');
const N=17;
const difficultySelect=document.querySelector('#difficulty');
const speeds={easy:220,hard:135,extreme:80};
let difficulty=localStorage.getItem('snake-difficulty')||'easy';
difficultySelect.value=difficulty;
function currentSpeed(){const base=speeds[difficulty]||speeds.easy;return Math.max(difficulty==='easy'?130:difficulty==='hard'?90:55,base-Math.floor(score/50)*8)}
function applySpeed(){if(running){clearInterval(timer);timer=setInterval(tick,currentSpeed())}}
let snake=[],food,dir,nextDir,score=0,timer=null,running=false,paused=false,gameOver=false,resetTimer=null;
let best=Number(localStorage.getItem('snake-best')||0);
bestEl.textContent=best;
function randomFood(){let p;do{p={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p}
function init(){
  if(resetTimer){clearTimeout(resetTimer);resetTimer=null}
  stop();paused=false;gameOver=false;
  difficultySelect.disabled=false;
  snake=[{x:8,y:8},{x:7,y:8},{x:6,y:8}];dir={x:1,y:0};nextDir=dir;
  score=0;food=randomFood();scoreEl.textContent='0';levelEl.textContent='1';
  draw();message.textContent='PRESS START';
}
function draw(){
  board.innerHTML='';
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const c=document.createElement('div');c.className='cell';
    const i=snake.findIndex(s=>s.x===x&&s.y===y);
    if(i===0)c.classList.add('snake','head');else if(i>0)c.classList.add('snake');
    if(food.x===x&&food.y===y)c.classList.add('food');
    board.append(c);
  }
}
function stop(){if(timer)clearInterval(timer);timer=null;running=false}
function finishGame(){
  stop();gameOver=true;paused=false;
  message.textContent='WALL HIT · RESETTING...';
  resetTimer=setTimeout(()=>{init()},1000);
}
function tick(){
  dir=nextDir;
  const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
  if(h.x<0||h.y<0||h.x>=N||h.y>=N||snake.some((s,i)=>i<snake.length-1&&s.x===h.x&&s.y===h.y)){
    finishGame();return;
  }
  snake.unshift(h);
  if(h.x===food.x&&h.y===food.y){
    score+=10;scoreEl.textContent=score;
    if(score>best){best=score;localStorage.setItem('snake-best',best);bestEl.textContent=best}
    food=randomFood();levelEl.textContent=String(1+Math.floor(score/50));
  }else snake.pop();
  draw();
  if(timer){clearInterval(timer);timer=setInterval(tick,currentSpeed())}
}
function start(){
  if(running||gameOver)return;
  paused=false;running=true;difficultySelect.disabled=true;message.textContent='';
  timer=setInterval(tick,currentSpeed());
}
function setDirection(name){
  if(gameOver)return;
  const map={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}},d=map[name];
  if(!d)return;
  if(d.x!==-dir.x||d.y!==-dir.y)nextDir=d;
  if(!running&&!paused)start();
}
difficultySelect.addEventListener('change',()=>{
  if(running||paused||gameOver)return;
  difficulty=difficultySelect.value;
  localStorage.setItem('snake-difficulty',difficulty);
});
document.querySelector('#start').onclick=start;
document.querySelector('#pause').onclick=()=>{if(gameOver)return;if(running){stop();paused=true;message.textContent='PAUSED'}else if(paused)start()};
document.querySelector('#reset').onclick=init;
document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>setDirection(b.dataset.dir)));
document.addEventListener('keydown',e=>{
  const m={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
  if(m[e.key]){e.preventDefault();setDirection(m[e.key])}
  if(e.key===' '){e.preventDefault();document.querySelector('#pause').click()}
});
let sx=0,sy=0;
board.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},{passive:true});
board.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.max(Math.abs(dx),Math.abs(dy))>18)setDirection(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
},{passive:true});
init();