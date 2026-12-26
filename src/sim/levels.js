export const WORLDS=[
 {en:"Harbor Skies",tr:"Liman Gökyüzü",sky:0x82dcff,cloud:0xffffff,sea:0x1bb8cc,deck:0xc38a42,trim:0xffdf94,kind:"harbor"},
 {en:"Copper Clouds",tr:"Bakır Bulutlar",sky:0xffc476,cloud:0xffe1c8,sea:0x418bc8,deck:0xbb7640,trim:0xffdc84,kind:"forge"},
 {en:"Polar Updraft",tr:"Kutup Akımı",sky:0xbbeaff,cloud:0xffffff,sea:0x49bce6,deck:0xaad8ef,trim:0xe1f1f6,kind:"ice"},
 {en:"Palm Archipelago",tr:"Palmiye Adaları",sky:0x9de9d0,cloud:0xf3fff7,sea:0x17b5b5,deck:0xbb9449,trim:0xcffc8a,kind:"jungle"},
 {en:"Thunder Front",tr:"Fırtına Cephesi",sky:0x9fb8ee,cloud:0xb5c9e8,sea:0x317db5,deck:0x91738c,trim:0xffcf76,kind:"storm"},
 {en:"Lantern Horizon",tr:"Fener Ufku",sky:0x838fd0,cloud:0xb5bce5,sea:0x2e73ae,deck:0x9a7290,trim:0xe8b072,kind:"night"}];
export const TOTAL=30, EDGE=7.2, CEILING=16.9;
export const RIVALS=[{name:"Coral",color:0xe36c57,speed:2.2,amplitude:.7},{name:"Jade",color:0x40b9a0,speed:2.9,amplitude:1.2},{name:"Gold",color:0xf0b747,speed:3.2,amplitude:1.6},{name:"Slate",color:0x889dab,speed:3.5,amplitude:1.8},{name:"Violet",color:0xb18bd1,speed:3.7,amplitude:2.1},{name:"Champion",color:0xd5a54e,speed:3.8,amplitude:2.3}];
const seed=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
const designs=[
 [{x:0,y:1.5,w:5},{x:-4.3,y:5.2,w:3.6},{x:4.1,y:10.1,w:3.2}],
 [{x:-2.2,y:1.7,w:4.7},{x:4.4,y:5.8,w:3.3},{x:-4.2,y:10.8,w:3.2}],
 [{x:2.2,y:1.6,w:4.7},{x:-4.3,y:5.4,w:3.4},{x:3.8,y:10.4,w:3.6},{x:0,y:13.6,w:2.8}],
 [{x:0,y:1.6,w:4.4},{x:-4.2,y:6.5,w:3.4},{x:4.2,y:6.5,w:3.4},{x:0,y:12.0,w:3.3}],
 [{x:0,y:1.5,w:5.2},{x:-4.2,y:4.9,w:3.1},{x:4.2,y:8.6,w:3.1},{x:-3.5,y:12.6,w:3.5}]
];
export function level(i){
 if(!Number.isSafeInteger(i)||i<0)throw RangeError("stage");
 if(i>=TOTAL)return endless(i);
 const world=Math.floor(i/5),stage=i%5,theme=WORLDS[world],r=seed(771+i*191),flip=world%2?-1:1,boss=stage===4;
 const perches=designs[stage].map((p,j)=>({...p,x:p.x*flip,w:p.w-world*.095,y:p.y+(j?Math.sin(world+j)*.28:0)}));
 const normal=3+Math.floor(world*.65)+stage,opponents=[];let count=normal+(boss?1:0);
 for(let n=0;n<count;n++){
  let champion=boss&&n===count-1,kind=champion?5:Math.min(4,Math.floor((world+stage+n%2)/2)),hp=champion?3:1;
  opponents.push({id:n,kind,champion,hp,x:(n%2===0?-1:1)*(4.0+r()*1.8),base:3.6+r()*7.2,phase:r()*6.28,speed:RIVALS[kind].speed+world*.12,amp:RIVALS[kind].amplitude,at:n===0?.6:1+n*.65})
 }
 const goal=opponents.reduce((n,e)=>n+e.hp,0),limit=95+goal*15+world*10;
 return {i,world,stage,theme,perches,opponents,goal,boss,limit,start:{x:perches[0].x,y:perches[0].y+.6},gust:world===4?.80:world===2?.2:0};
}


// Each new sky is reproducible from its absolute stage number, with a difficulty
// curve that approaches safe flight/arena limits rather than growing without bound.
export const tier=i=>1-Math.exp(-Math.max(0,i-TOTAL+1)/100);
function endless(i){
 const cycle=Math.floor(i/TOTAL),world=Math.floor(i/5)%WORLDS.length,stage=i%5,theme=WORLDS[world],boss=stage===4;
 const r=seed((Math.imul(i|0,0x9e3779b1)^Math.imul(Math.floor(i/4294967296)|0,0x85ebca6b)^771)|0),t=tier(i),flip=r()<.5?-1:1;
 // Every layout has a predictable central home berth and at least two elevated
 // landing shelves. None extend across the wrap edges or block ascent.
 const perches=[{x:(r()-.5)*3.2,y:1.65,w:4.25-t*.35}];
 const layout=designs[(stage+cycle)%designs.length].slice(1);
 for(let j=0;j<layout.length;j++){const p=layout[j],w=Math.max(2.35,p.w-.35-t*.35+r()*.20);perches.push({x:Math.max(-EDGE+w/2+.35,Math.min(EDGE-w/2-.35,p.x*flip+(r()-.5)*1.35)),y:Math.max(4.6,Math.min(13.5,p.y+(r()-.5)*.85)),w})}
 // A spare shelf on alternating rounds is visual variety and an extra safe landing opportunity.
 if(layout.length===2&&r()<.45)perches.push({x:(r()-.5)*2.6,y:13.35,w:2.65});
 const count=6+Math.floor(stage*.55+t*2.7)+(boss?1:0),opponents=[];
 for(let n=0;n<count;n++){const champion=boss&&n===count-1,kind=champion?5:Math.min(4,1+Math.floor(r()*(2.2+t*1.8))),hp=champion?3:1;
  opponents.push({id:n,kind,champion,hp,x:(n%2===0?-1:1)*(4+r()*1.8),base:3.8+r()*7.6,phase:r()*6.28,speed:Math.min(4.6,RIVALS[kind].speed+.24+t*.56),amp:RIVALS[kind].amplitude,at:n===0?.6:1+n*(.56-t*.06)})}
 const goal=opponents.reduce((n,e)=>n+e.hp,0);
 // More goals receive more time. Maximum pace remains below the tested steering
 // capability; the difficulty changes in opponent combinations and flying windows.
 const limit=Math.round(102+goal*(17.5-t*1.5)+world*4);
 return {i,world,stage,theme,perches,opponents,goal,boss,limit,start:{x:perches[0].x,y:perches[0].y+.6},gust:world===4?.80+t*.18:world===2?.20+t*.06:t*.10};
}
