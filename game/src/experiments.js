import {World} from './physics.js';
export const missions=[{name:'The proof span',tag:'01 / STRUCTURES',brief:'Catch the orange proof load. Timber alone will fold.',goal:'Hold the same drop load for 4 seconds.',hint:'Try the steel retrofit, then edit its joints.'},{name:'Parcel slingshot',tag:'02 / STORED ENERGY',brief:'A compressed spring sends a parcel across the valley.',goal:'Land the parcel in the orange receiver.',hint:'Move the parcel to tune spring compression.'},{name:'Rocket courier',tag:'03 / MOBILITY',brief:'Motor wheels grip the ground. Rockets lift the whole frame.',goal:'Reach the striped destination at the far right.',hint:'R toggles thrust. Test wheels alone, or fly.'},{name:'Open workshop',tag:'04 / NO RULES',brief:'Make a machine, pull it apart, try something unreasonable.',goal:'Your field laboratory. No pass or fail.',hint:'Place joints, link materials, add a load and test.'}];
export function experiment(id){const w=new World();w.id=id;
 if(id===0){let deck=[];for(let i=0;i<9;i++)deck.push(w.point(370+i*90,410,{fixed:i===0||i===8,m:1.5}));for(let i=0;i<8;i++){let l=w.link(deck[i],deck[i+1]);l.road=true;}
 w.point(730,210,{r:29,m:18,role:'load'});
 }
 if(id===1){const a=w.point(340,615,{fixed:true}),b=w.point(430,525,{r:19,role:'parcel'});const s=w.link(a,b,'spring',260);s.release=true;}
 if(id===2){const a=w.point(350,566,{craft:true,role:'chassis',m:2}),b=w.point(440,566,{craft:true,m:2}),c=w.point(350,600,{craft:true,wheel:true,r:20}),d=w.point(440,600,{craft:true,wheel:true,r:20});for(const [i,j]of[[a,b],[a,c],[b,d],[c,d],[a,d],[b,c]]){const l=w.link(i,j,'steel');l.unbreakable=true;} }
 if(id===3){const a=w.point(530,430,{fixed:true}),b=w.point(690,440),c=w.point(610,320);w.link(a,b,'timber');w.link(a,c,'steel');w.link(c,b,'cable');w.point(870,260,{r:23,m:8,role:'load'});}
 return w;
}
export function reinforce(w){if(w.id!==0||w.reinforced)return;w.reinforced=true;for(const l of w.links)if(l.road)l.type='steel';const lower=[];for(let i=0;i<9;i++)lower.push(w.point(370+i*90,510,{fixed:i===0||i===8,m:1.5}));for(let i=0;i<9;i++){w.link(i,lower[i],'steel');if(i<8){w.link(lower[i],lower[i+1],'steel');w.link(i,lower[i+1],'steel');w.link(lower[i],i+1,'steel');}}}
