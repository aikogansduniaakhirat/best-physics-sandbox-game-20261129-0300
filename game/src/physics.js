export const materials={timber:{k:.65,limit:.012},steel:{k:.95,limit:.65},cable:{k:.8,limit:.7},spring:{k:.025,limit:8}};
export class World{
 constructor(){this.p=[];this.links=[];this.time=0;this.broken=0;this.sparks=[];this.success=false;this.thrust=true;this.id=3;this.trails=[];}
 point(x,y,o={}){this.p.push({x,y,ox:x,oy:y,r:7,m:1,fixed:false,...o});return this.p.length-1;}
 link(a,b,type='timber',len){if(a===b)return;const p=this.p[a],q=this.p[b];this.links.push({a,b,type,len:len??Math.hypot(p.x-q.x,p.y-q.y),dead:false,road:false,strain:0});return this.links.at(-1);}
 step(){const dt=1/120;this.time+=dt;
 for(const p of this.p){if(p.fixed||p.removed)continue;let vx=(p.x-p.ox)*.999,vy=(p.y-p.oy)*.999;p.ox=p.x;p.oy=p.y;
 let ax=0,ay=480;
 if(p.craft&&this.thrust&&this.time<1.65){ax+=220;ay-=760;}
 if(p.wheel&&p.y+p.r>618){ax+=260;vx*=.99;}
 p.x+=vx+ax*dt*dt;p.y+=vy+ay*dt*dt;
 }
 for(const l of this.links){if(l.dead||l.type!=='spring')continue;let a=this.p[l.a],b=this.p[l.b],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
 if(l.release&&d>=l.len){l.dead=true;continue;}
 const f=(d-l.len)*22*dt*dt; if(!a.fixed){a.x+=dx/d*f/a.m;a.y+=dy/d*f/a.m;}if(!b.fixed){b.x-=dx/d*f/b.m;b.y-=dy/d*f/b.m;}}
 for(let it=0;it<12;it++){
 for(const l of this.links){if(l.dead||l.type==='spring')continue;const a=this.p[l.a],b=this.p[l.b];if(a.removed||b.removed){l.dead=true;continue;}let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001;let strain=(d-l.len)/l.len;l.strain=Math.abs(strain);
 const mat=materials[l.type];if(it===0&&l.strain>mat.limit&&this.time>.08&&!l.unbreakable){l.dead=true;this.broken++;for(let k=0;k<9;k++)this.sparks.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:Math.cos(k*2.4)*100,vy:Math.sin(k*2.4)*100,life:.6});continue;}
 if(l.type==='cable'&&strain<0)continue;
 let ia=a.fixed?0:1/a.m,ib=b.fixed?0:1/b.m,den=ia+ib;if(!den)continue;let f=(d-l.len)/d*mat.k;
 a.x+=dx*f*ia/den;a.y+=dy*f*ia/den;b.x-=dx*f*ib/den;b.y-=dy*f*ib/den;
 }
 for(const p of this.p){if(p.fixed||p.removed)continue;
 let floor=this.id===0&&p.x>370&&p.x<1090?663:620;
 if(p.y+p.r>floor){const vx=p.x-p.ox,vy=p.y-p.oy;p.y=floor-p.r;p.oy=p.y+Math.max(0,vy)*.1;p.ox=p.x-vx*(p.wheel?.995:.85);}
 p.x=Math.max(238+p.r,Math.min(1240-p.r,p.x));
 if(this.id===1&&p.role==='parcel'&&p.y+p.r>555&&p.x>1178-p.r&&p.x<1210){p.x=1178-p.r;p.ox=p.x;}
 if(p.role==='load'||p.wheel){for(const l of this.links){if(!l.road||l.dead)continue;const a=this.p[l.a],b=this.p[l.b],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1))),qx=a.x+t*dx,qy=a.y+t*dy,dist=Math.hypot(p.x-qx,p.y-qy);if(dist<p.r+5&&p.y<qy+3){let push=p.r+5-dist,ia=a.fixed?0:1/a.m,ib=b.fixed?0:1/b.m,ip=1/p.m,den=ip+ia*(1-t)+ib*t;p.y-=push*ip/den;if(!a.fixed)a.y+=push*ia*(1-t)/den;if(!b.fixed)b.y+=push*ib*t/den;}}}
 }
 }
 for(const s of this.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=400*dt;s.life-=dt;}this.sparks=this.sparks.filter(s=>s.life>0);
 if(Math.round(this.time*120)%5===0){for(const p of this.p)if(p.role==='load'||p.role==='parcel'||p.role==='chassis')this.trails.push({x:p.x,y:p.y,life:1});}for(const t of this.trails)t.life-=dt*.38;this.trails=this.trails.filter(t=>t.life>0);
 const load=this.p.find(p=>p.role==='load'),parcel=this.p.find(p=>p.role==='parcel'),car=this.p.find(p=>p.role==='chassis');
 if(this.id===0&&this.time>4&&this.broken===0&&load&&load.y<470)this.success=true;
 if(this.id===1&&parcel&&parcel.x>890&&parcel.x<1190&&parcel.y>580&&parcel.y<625)this.success=true;
 if(this.id===2&&car&&car.x>1020)this.success=true;
 }
}
