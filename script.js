const rocket = document.getElementById('rocket');
const button = document.getElementById('surpriseBtn');
const caption = document.getElementById('skyCaption');
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');
let particles = [], running = false;

function resize(){ const r=canvas.getBoundingClientRect(); canvas.width=r.width*devicePixelRatio; canvas.height=r.height*devicePixelRatio; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); }
window.addEventListener('resize',resize); resize();

function burst(x,y){
  const colors=['#ffd77e','#fff2cf','#ff9db7','#9edcff','#f8a85b'];
  for(let i=0;i<75;i++){
    const a=Math.random()*Math.PI*2, speed=1.2+Math.random()*4;
    particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:55+Math.random()*35,max:90,color:colors[Math.floor(Math.random()*colors.length)],size:1+Math.random()*2.2});
  }
}
function animate(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  ctx.clearRect(0,0,w,h);
  particles=particles.filter(p=>p.life>0);
  for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.vx*=.992;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
  if(running) requestAnimationFrame(animate);
}
function showCelebration(){
  if(running) return; running=true; animate();
  const w=canvas.clientWidth,h=canvas.clientHeight;
  let count=0;
  const timer=setInterval(()=>{burst(45+Math.random()*(w-90),35+Math.random()*(h*.55));count++;if(count>=12)clearInterval(timer);},330);
}
button.addEventListener('click',()=>{
  rocket.classList.add('launched');
  caption.textContent='¡Que todos tus sueños despeguen! ✨';
  button.textContent='💖 ¡Feliz 2027, mi niña hermosa!';
  showCelebration();
  setTimeout(()=>{burst(canvas.clientWidth*.5,canvas.clientHeight*.28);},1800);
});
