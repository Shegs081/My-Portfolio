const root=document.documentElement, toggle=document.querySelector('#motion'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const [left,right]=document.querySelectorAll('.orbit');
function shape(torus){
 let paths='';
 for(let j=0;j<48;j++){
 const angle=j*Math.PI/24,x=torus?57*Math.cos(angle):0,y=torus?57*Math.sin(angle):0;
 paths+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(torus?33:80)+'" ry="'+(torus?18:32+16*Math.cos(3*angle))+'" transform="rotate('+(7.5*j+26)+' '+x+' '+y+')" stroke="hsl(5 96% '+(47+18*Math.cos(angle-1))+'%)"/>';
 }
 return '<svg viewBox="-110 -110 220 220" fill="none" stroke-width=".95"><g transform="rotate('+(torus?-36:30)+') scale(1 .73)">'+paths+'</g></svg>';
}
left.innerHTML=shape(true);right.innerHTML=shape(false);
document.querySelector('#contact').append(left.cloneNode(true),right.cloneNode(true));
let paused=localStorage.getItem('motion')==='off';
function update(){
 toggle.hidden=reduce.matches;
 root.classList.toggle('paused',paused||reduce.matches);
 toggle.textContent=paused?'Resume motion':'Pause motion';
}
toggle.onclick=()=>{paused=!paused;localStorage.setItem('motion',paused?'off':'on');update()};
reduce.addEventListener('change',update);update();
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||root.classList.contains('paused'))return;
 root.style.setProperty('--x',2*e.clientX/innerWidth-1);
 root.style.setProperty('--y',2*e.clientY/innerHeight-1);
},{passive:true});

const ring=document.createElement('div');
ring.className='follower';
ring.setAttribute('aria-hidden','true');
document.body.append(ring);
let px,py,tx,ty,frame,last;
function follow(now){
 const ease=1-Math.exp(-Math.min(64,now-last)/62);
 last=now;
 px+=(tx-px)*ease;py+=(ty-py)*ease;
 if(Math.hypot(tx-px,ty-py)<.15){px=tx;py=ty;frame=null}
 else frame=requestAnimationFrame(follow);
 ring.style.transform='translate3d('+px+'px,'+py+'px,0)';
}
function hideRing(){
 cancelAnimationFrame(frame);frame=null;
 ring.className='follower';
}
function track(e){
 if(e.pointerType!=='mouse'||root.classList.contains('paused'))return hideRing();
 tx=e.clientX;ty=e.clientY;
 if(!ring.classList.contains('visible')){
   px=tx;py=ty;ring.classList.add('visible');
 }
 ring.classList.toggle('over',!!e.target.closest('a,button,summary'));
 ring.classList.toggle('down',!!e.buttons);
 if(!frame){last=performance.now();frame=requestAnimationFrame(follow)}
}
for(const type of ['pointermove','pointerover','pointerdown','pointerup'])window.addEventListener(type,track,{passive:true});
document.documentElement.addEventListener('pointerleave',hideRing);
for(const type of ['blur','pointercancel','keydown'])window.addEventListener(type,hideRing);
toggle.addEventListener('click',hideRing);
reduce.addEventListener('change',hideRing);
