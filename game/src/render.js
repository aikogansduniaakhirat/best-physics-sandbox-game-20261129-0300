import {missions} from './experiments.js';
export const colors={ink:'#263d3d',paper:'#f1edde',line:'#d5d5c4',orange:'#dd6d39',sage:'#869b84',steel:'#557778'};
export function renderer(canvas){const c=canvas.getContext('2d');const C=colors;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const text=(s,x,y,size=14,col=C.ink,font='sans-serif')=>{c.fillStyle=col;c.font=`${size}px ${font}`;c.fillText(s,x,y);};
 const line=(x,y,X,Y,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
 return function draw(s){const w=s.w,m=missions[w.id];s.buttons=[];
 const button=(id,label,x,y,bw,bh,active=false)=>{s.buttons.push({id,x,y,w:bw,h:bh});rect(x,y,bw,bh,active?C.ink:'#e7e6d8');text(label,x+12,y+bh/2+5,13,active?C.paper:C.ink);};
 rect(0,0,1280,800,C.paper);rect(0,0,1280,6,C.orange);
 text('LOOSE PARTS',28,50,30,C.ink,'Georgia');text('FIELD ENGINEERING / PLAY LAB',29,73,10,C.steel);text('BUILD. BREAK. UNDERSTAND.',424,43,11,C.steel);
 button('reset','↺ Reset',816,25,90,36);button('slow',s.slow?'¼× SLOW':'1× Time',914,25,86,36,s.slow);button('run',s.running?'Ⅱ PAUSE':'▶ TEST',1010,21,242,44,true);
 line(24,93,1254,93,C.line);text('EXPERIMENTS',26,121,10,C.steel);
 for(let i=0;i<4;i++){let y=137+i*78,selected=i===w.id;button('mission'+i,'',18,y,192,67,selected);text('0'+(i+1),30,y+24,11,selected?'#b8caba':C.steel);text(missions[i].name,30,y+48,16,selected?C.paper:C.ink,'Georgia');if(selected)rect(18,y,3,67,C.orange);}
 text('FIELD NOTES',28,481,10,C.steel);const wrap=(str,x,y,max=25)=>{let words=str.split(' '),l='',n=0;for(const word of words){if((l+word).length>max){text(l,x,y+n*19,13);l='';n++;}l+=word+' ';}text(l,x,y+n*19,13);return y+(n+1)*19;};let yy=wrap(m.brief,28,506);yy=wrap(m.goal,28,yy+14);wrap(m.hint,28,yy+18);
 button('save','Save plan',20,687,91,31);button('load','Load',118,687,90,31);text(s.notice||'LOCAL / OFFLINE',26,745,10,C.steel);text('A LITTLE FAILURE HELPS.',26,774,9,C.steel);
 c.save();c.beginPath();c.rect(228,109,1028,562);c.clip();rect(228,109,1028,562,'#e6eadc');
 circle(1090,205,54,'#e9d9ab');poly([[210,450],[420,204],[585,390],[752,230],[970,445],[1190,246],[1310,435],[1310,680],[210,680]],'#becab5');poly([[220,500],[495,327],[625,447],[840,309],[1050,493],[1230,370],[1310,550],[1310,680],[220,680]],'#9caf97');poly([[220,580],[430,450],[710,569],[970,415],[1280,555],[1280,690],[220,690]],'#879c87');
 for(let x=250;x<1250;x+=30)for(let y=140;y<640;y+=30){circle(x,y,.7,'#82957c50');}
 if(w.id===0){rect(228,421,142,250,'#627c70');rect(1090,421,166,250,'#627c70');rect(228,409,142,12,'#435c54');rect(1090,409,166,12,'#435c54');rect(370,652,720,30,'#9eb7ae');for(let x=380;x<1080;x+=40)line(x,660,x+23,660,'#d4dfce',2);text('RAVINE  /  720 m',655,640,10,'#e6eadc');
 for(const x of[354,1090]){rect(x,396,16,45,'#c6bfaa');for(let y=399;y<439;y+=9)line(x,y,x+16,y+7,'#6d7c70',2);}
 }else{rect(228,620,1028,60,'#788b76');rect(228,620,1028,5,'#415e53');for(let x=235;x<1250;x+=20)line(x,638,x+9,629,'#97a58a',1);}
 if(w.id===1){rect(890,601,300,19,'#bd653e');rect(890,555,12,65,C.orange);rect(1178,555,12,65,C.orange);line(902,560,1178,560,C.orange,1);text('RECEIVER / DELIVERY ZONE',917,588,12,'#f9f1db');}
 if(w.id===2){rect(1020,617,230,7,C.orange);line(1040,490,1040,617,C.ink,3);poly([[1040,490],[1110,490],[1096,509],[1040,509]],C.orange);text('DESTINATION',1054,537,11,C.ink);}
 for(const t of w.trails)circle(t.x,t.y,3,`rgba(219,106,55,${t.life*.35})`);
 for(const l of w.links){if(l.dead)continue;let a=w.p[l.a],b=w.p[l.b];if(a.removed||b.removed)continue;
 let col={timber:'#aa794d',steel:C.steel,cable:'#4a5855',spring:C.orange}[l.type];
 if(l.type==='spring'){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;c.beginPath();c.moveTo(a.x,a.y);for(let k=1;k<20;k++){let f=k/20,off=(k%2?7:-7);c.lineTo(a.x+dx*f-dy/d*off,a.y+dy*f+dx/d*off);}c.lineTo(b.x,b.y);c.strokeStyle=col;c.lineWidth=3;c.stroke();}
 else{line(a.x,a.y,b.x,b.y,'#324943',l.road?13:l.type==='timber'?9:5);line(a.x,a.y,b.x,b.y,col,l.road?9:l.type==='timber'?6:3);if(l.type==='timber')line(a.x,a.y-1,b.x,b.y-1,'#d4aa70',1);}
 }
 for(const p of w.p){if(p.removed)continue;if(p.wheel){circle(p.x,p.y,p.r+2,C.ink);circle(p.x,p.y,p.r-5,'#c5c7b3');for(let k=0;k<6;k++){let a=k*Math.PI/3+p.x/20;line(p.x,p.y,p.x+Math.cos(a)*15,p.y+Math.sin(a)*15,C.ink,2);}circle(p.x,p.y,5,C.orange);}
 else if(p.role==='load'||p.role==='parcel'){c.save();c.translate(p.x,p.y);c.rotate((p.x-730)*.003);rect(-p.r,-p.r,p.r*2,p.r*2,C.orange);rect(-p.r+5,-p.r+5,p.r*2-10,p.r*2-10,'#e78948');line(-p.r+7,0,p.r-7,0,'#b64d2d',2);rect(-4,-p.r,8,p.r*2,'#f1c17c');text(p.role==='load'?'18t':'↑',-p.r+5,-8,10,'#803d2e');c.restore();}
 else{circle(p.x,p.y,p.fixed?10:6,p.fixed?'#d2c5a4':C.ink);circle(p.x,p.y,p.fixed?4:2,p.fixed?C.ink:'#e4e6d3');if(p.fixed){line(p.x-12,p.y+13,p.x+12,p.y+13,C.ink,2);}}
 }
 if(w.id===2){let a=w.p[0],b=w.p[1];if(a&&!a.removed){line(a.x-12,a.y-10,b.x+12,b.y-10,C.orange,18);text('LP–03',a.x+17,a.y-19,11,C.ink);if(w.thrust&&w.time<1.65&&w.time>0){for(const p of[a,b])poly([[p.x-7,p.y+1],[p.x+7,p.y+1],[p.x+Math.sin(w.time*75)*6,p.y+42]],'#f4b553');}}}
 for(const p of w.sparks)line(p.x,p.y,p.x-p.vx*.035,p.y-p.vy*.035,'#ffd08a',3);
 if(s.linkStart!==null&&w.p[s.linkStart]){let a=w.p[s.linkStart];line(a.x,a.y,s.mouse.x,s.mouse.y,C.orange,2);}
 c.restore();text(m.tag,250,136,11,C.steel);text(w.id===0?'PROOF LOAD / 18 t':w.id===1?'SPRING RANGE / 300 m RECEIVER':'FIELD SITE / LOOSE PARTS',250,158,10,C.steel);
 rect(906,119,334,46,'#f1eddef0');text(w.success?'✓ EXPERIMENT PASSED':w.broken?'! STRUCTURAL FAILURE — REPAIR & RETRY':w.time===0?'READY FOR YOUR EXPERIMENT':s.running?'LIVE SIMULATION':'PAUSED TEST',919,147,12,w.success?'#477254':w.broken?'#be562e':C.ink);
 rect(228,671,1028,35,C.ink);text(`${w.time.toFixed(2)} s   /   ${s.running?'RUNNING':w.time?'PAUSED':'BUILD'}    ·    ${w.broken} BREAKS    ·    ${w.p.filter(p=>!p.removed).length} JOINTS`,244,693,11,C.paper);text(w.success?'RESULT VERIFIED':s.tool.toUpperCase()+' TOOL',1090,693,10,'#eab17c');
 const tools=['Grab','Joint','Timber','Steel','Cable','Spring','Anchor','Erase','Load'];tools.forEach((t,i)=>button('tool'+i,`${i+1} ${t}`,228+i*94,719,88,38,s.tool===t.toLowerCase()));button('retrofit','Steel retrofit',1080,719,174,38,w.reinforced);
 text('Drag to grab / throw • Link tools: click two joints • Shift: anchor new joint • Space: test / pause • R: thrust',240,779,11,C.steel);
 };
}
