const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,dpr,started=false;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const keys={},touch={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEvent('keyup');
function addEvent(n){addEventListener(n,e=>keys[e.key?.toLowerCase()] = n==='keydown')}
const player={x:0,y:350,angle:-Math.PI/2,speed:0,color:'#f7c94b'};
const targets=[{x:-480,y:-150},{x:520,y:-350},{x:650,y:420},{x:-620,y:520},{x:-40,y:-650}];
let targetIndex=0,particles=[],camera={x:0,y:0,shake:0},score=0,time=0;
const palm=[];for(let i=0;i<100;i++){const side=i%2?1:-1;palm.push({x:side*(280+Math.random()*1200),y:-900+Math.random()*1800,s:10+Math.random()*14})}
function rot(x,y,a){const c=Math.cos(a),s=Math.sin(a);return{x:x*c-y*s,y:x*s+y*c}}
function drawRoad(){ctx.fillStyle='#2a7258';ctx.fillRect(-W,-H,W*2,H*2);ctx.save();ctx.translate(W/2-camera.x,H/2-camera.y);
  // ocean
  ctx.fillStyle='#0876a0';ctx.fillRect(-900,-900,2000,1800);ctx.fillStyle='#0992b8';ctx.globalAlpha=.25;for(let i=-900;i<1100;i+=80){ctx.fillRect(i,-900,20,1800)}ctx.globalAlpha=1;
  // island land mass
  ctx.beginPath();ctx.moveTo(-760,-820);ctx.bezierCurveTo(-300,-980,300,-800,820,-620);ctx.bezierCurveTo(980,-300,860,180,720,780);ctx.bezierCurveTo(260,980,-320,900,-780,680);ctx.bezierCurveTo(-980,300,-920,-420,-760,-820);ctx.fillStyle='#58a65a';ctx.fill();
  // roads
  ctx.lineCap='round';ctx.strokeStyle='#c8bda1';ctx.lineWidth=240;ctx.beginPath();ctx.moveTo(-650,-650);ctx.bezierCurveTo(-500,-100,350,-80,680,350);ctx.stroke();ctx.strokeStyle='#30343a';ctx.lineWidth=220;ctx.stroke();
  ctx.lineWidth=190;ctx.beginPath();ctx.moveTo(-500,-520);ctx.bezierCurveTo(-200,-200,-100,300,500,420);ctx.strokeStyle='#30343a';ctx.stroke();
  ctx.setLineDash([20,30]);ctx.strokeStyle='#d9c56a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-650,-650);ctx.bezierCurveTo(-500,-100,350,-80,680,350);ctx.stroke();ctx.beginPath();ctx.moveTo(-500,-520);ctx.bezierCurveTo(-200,-200,-100,300,500,420);ctx.stroke();ctx.setLineDash([]);
  // buildings and palms
  const buildings=[[-560,-360],[ -320,-420],[-120,-300],[160,-300],[380,-180],[500,100],[260,260],[-220,260],[-420,80]];
  buildings.forEach((b,i)=>{ctx.fillStyle=i%2?'#e6c79a':'#b7d0c9';ctx.fillRect(b[0]-45,b[1]-35,90,70);ctx.fillStyle=i%2?'#d65e53':'#4f7f91';ctx.fillRect(b[0]-38,b[1]-28,76,22);ctx.fillStyle='#ffe17b';ctx.fillRect(b[0]-30,b[1]+8,12,12);ctx.fillRect(b[0]+18,b[1]+8,12,12)});
  palm.forEach(p=>{ctx.strokeStyle='#5d3d20';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x,p.y-p.s*3);ctx.stroke();ctx.fillStyle='#1d7b45';for(let j=0;j<6;j++){ctx.save();ctx.translate(p.x,p.y-p.s*3);ctx.rotate(j*Math.PI/3);ctx.beginPath();ctx.ellipse(p.s*1.2,0,p.s*1.4,p.s*.45,0,0,Math.PI*2);ctx.fill();ctx.restore()}});
  // target
  const t=targets[targetIndex];ctx.save();ctx.translate(t.x,t.y);ctx.rotate(time*.02);ctx.fillStyle='#baff4a';ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(0,0,35+Math.sin(time*.08)*5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.fillRect(-12,-12,24,24);ctx.restore();
  // car
  ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-19,-12,42,25);ctx.fillStyle=player.color;ctx.beginPath();ctx.roundRect(-22,-13,44,26,7);ctx.fill();ctx.fillStyle='#1a3546';ctx.beginPath();ctx.roundRect(-8,-11,18,22,4);ctx.fill();ctx.fillStyle='#ffef9a';ctx.fillRect(17,-9,4,7);ctx.fillRect(17,2,4,7);ctx.fillStyle='#a82738';ctx.fillRect(-22,-9,4,7);ctx.fillRect(-22,2,4,7);ctx.restore();ctx.restore();
}
function update(){time++;const accel=(keys.w||keys.arrowup||touch.gas?0.28:0)-(keys.s||keys.arrowdown||touch.brake?0.35:0);player.speed+=accel;if(!accel)player.speed*=.985;player.speed=Math.max(-2.5,Math.min(8,player.speed));const turn=(keys.a||keys.arrowleft||touch.left?-1:0)+(keys.d||keys.arrowright||touch.right?1:0);if(Math.abs(player.speed)>.05)player.angle+=turn*.035*Math.min(1,Math.abs(player.speed)/2)*(player.speed>=0?1:-1);player.x+=Math.cos(player.angle)*player.speed;player.y+=Math.sin(player.angle)*player.speed;
  player.x=Math.max(-780,Math.min(780,player.x));player.y=Math.max(-780,Math.min(780,player.y));camera.x+=(player.x-camera.x)*.08;camera.y+=(player.y-camera.y)*.08;
  const t=targets[targetIndex],dist=Math.hypot(player.x-t.x,player.y-t.y);if(dist<42){targetIndex=(targetIndex+1)%targets.length;score+=250;document.getElementById('task').textContent=['Reach the marina','Visit Ocean Drive','Find the lookout','Head downtown','Chase the sunset'][targetIndex];for(let i=0;i<18;i++)particles.push({x:t.x,y:t.y,vx:(Math.random-.5)*6,vy:(Math.random-.5)*6,l:40})}
  particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l--});particles=particles.filter(p=>p.l>0);
  document.getElementById('mph').textContent=String(Math.round(Math.abs(player.speed)*24)).padStart(3,'0');document.getElementById('stars').textContent=String(score).padStart(5,'0').slice(-5);
}
function loop(){if(started){update();drawRoad();ctx.save();ctx.translate(W/2-camera.x,H/2-camera.y);particles.forEach(p=>{ctx.globalAlpha=p.l/40;ctx.fillStyle='#baff4a';ctx.fillRect(p.x,p.y,5,5)});ctx.restore()}else drawRoad();requestAnimationFrame(loop)}loop();
function bindTouch(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();touch[key]=true});el.addEventListener('pointerup',()=>touch[key]=false);el.addEventListener('pointerleave',()=>touch[key]=false)}bindTouch('left','left');bindTouch('right','right');bindTouch('gas','gas');bindTouch('brake','brake');
document.getElementById('play').onclick=()=>{started=true;document.getElementById('start').classList.add('hide')};
