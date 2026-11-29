import {experiment,reinforce} from './experiments.js';
import {World} from './physics.js';
import {renderer} from './render.js';
const canvas=document.querySelector('canvas'),draw=renderer(canvas);
const tools=['grab','joint','timber','steel','cable','spring','anchor','erase','load'];
const s={w:experiment(0),running:false,slow:false,tool:'grab',buttons:[],linkStart:null,mouse:{x:0,y:0},notice:''};
let grabbed=null,prior=null,blueprint=null;
const pack=()=>JSON.stringify({id:s.w.id,p:s.w.p,links:s.w.links,reinforced:s.w.reinforced,thrust:s.w.thrust});
function restore(str){let data=JSON.parse(str);if(!Array.isArray(data.p)||!Array.isArray(data.links))throw Error('Invalid plan');let w=new World();Object.assign(w,data);for(const p of w.p){p.ox=p.x;p.oy=p.y;}s.w=w;s.running=false;s.linkStart=null;}
function select(id){s.w=experiment(id);s.running=false;s.linkStart=null;s.tool='grab';blueprint=null;s.notice='';}
function toggle(){if(!s.running&&s.w.time===0)blueprint=pack();s.running=!s.running;}
function action(id){if(id.startsWith('mission'))select(+id.slice(7));else if(id.startsWith('tool')){s.tool=tools[+id.slice(4)];s.linkStart=null;}else if(id==='run')toggle();else if(id==='slow')s.slow=!s.slow;else if(id==='reset'){if(blueprint)restore(blueprint);else select(s.w.id);}else if(id==='retrofit'){if(s.w.time>0){if(blueprint)restore(blueprint);else select(0);}reinforce(s.w);blueprint=pack();}else if(id==='save'){try{localStorage.setItem('loose-parts-plan',pack());s.notice='BLUEPRINT SAVED';}catch{s.notice='SAVE UNAVAILABLE';}}else if(id==='load'){try{let p=localStorage.getItem('loose-parts-plan');if(p){restore(p);blueprint=p;s.notice='BLUEPRINT LOADED';}else s.notice='NO SAVED BLUEPRINT';}catch{s.notice='INVALID BLUEPRINT';}}draw(s);}
const coords=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*800/r.height};};
function nearest(x,y){let best=-1,dist=30;for(let i=0;i<s.w.p.length;i++){let p=s.w.p[i],d=Math.hypot(x-p.x,y-p.y);if(!p.removed&&d<Math.max(dist,p.r+7)){best=i;dist=d;}}return best;}
canvas.addEventListener('pointerdown',e=>{canvas.focus();s.mouse=coords(e);const{x,y}=s.mouse;let b=s.buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(b){action(b.id);return;}if(x<230||y<170||y>665)return;let i=nearest(x,y);const w=s.w;
 if(s.tool==='grab'&&i>=0){grabbed=i;prior={x:w.p[i].x,y:w.p[i].y};canvas.setPointerCapture(e.pointerId);}
 if(s.tool==='joint')w.point(x,y,{fixed:e.shiftKey});
 if(s.tool==='load')w.point(x,y,{r:24,m:12,role:'load',fixed:e.shiftKey});
 if(s.tool==='anchor'&&i>=0){w.p[i].fixed=!w.p[i].fixed;w.p[i].ox=w.p[i].x;w.p[i].oy=w.p[i].y;}
 if(s.tool==='erase'){if(i>=0){w.p[i].removed=true;for(const l of w.links)if(l.a===i||l.b===i)l.dead=true;}else{let closest=null,d=15;for(const l of w.links){if(l.dead)continue;let a=w.p[l.a],b=w.p[l.b],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1))),v=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);if(v<d){d=v;closest=l;}}if(closest)closest.dead=true;}}
 if(['timber','steel','cable','spring'].includes(s.tool)&&i>=0){if(s.linkStart===null)s.linkStart=i;else{let l=w.link(s.linkStart,i,s.tool);if(l&&s.tool==='spring')l.len*=1.4;s.linkStart=null;}}
 draw(s);
});
canvas.addEventListener('pointermove',e=>{s.mouse=coords(e);if(grabbed!==null){const p=s.w.p[grabbed];prior={x:p.x,y:p.y};p.x=s.mouse.x;p.y=s.mouse.y;p.ox=p.x;p.oy=p.y;}draw(s);});
function release(){if(grabbed!==null){let p=s.w.p[grabbed];if(s.running&&prior){p.ox=p.x-(p.x-prior.x)*.3;p.oy=p.y-(p.y-prior.y)*.3;}grabbed=null;}}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
window.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();toggle();}if(e.key>='1'&&e.key<='9'){s.tool=tools[+e.key-1];s.linkStart=null;}if(e.key==='Escape')s.linkStart=null;if(e.key.toLowerCase()==='r')s.w.thrust=!s.w.thrust;if(e.key.toLowerCase()==='s')s.slow=!s.slow;draw(s);});
let accumulator=0,last=0;
function frame(ms){let delta=Math.min(.05,(ms-last)/1000||0);last=ms;if(s.running){accumulator+=delta*(s.slow?.25:1);while(accumulator>=1/120){s.w.step();if(grabbed!==null){let p=s.w.p[grabbed];p.x=s.mouse.x;p.y=s.mouse.y;p.ox=p.x;p.oy=p.y;}accumulator-=1/120;}}else accumulator=0;draw(s);requestAnimationFrame(frame);}requestAnimationFrame(frame);
window.lab={state:s,select,action,advance(n){s.running=false;if(s.w.time===0)blueprint=pack();for(let i=0;i<n;i++)s.w.step();draw(s);return this.metrics();},reinforce(){reinforce(s.w);draw(s);},metrics(){return{time:s.w.time,breaks:s.w.broken,success:s.w.success,finite:s.w.p.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)),points:s.w.p.map(p=>({x:p.x,y:p.y,role:p.role}))};}};
draw(s);
