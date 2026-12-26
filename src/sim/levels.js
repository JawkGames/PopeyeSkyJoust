export const WORLDS=[
 {en:"Harbor Skies",tr:"Liman Gökyüzü",sky:0x92d7f2,cloud:0xffffff,sea:0x1c7eaa,deck:0xa96d39,trim:0xe5b46d,kind:"harbor"},
 {en:"Copper Clouds",tr:"Bakır Bulutlar",sky:0xffb478,cloud:0xffe1c8,sea:0x98505b,deck:0x845840,trim:0xe6a64d,kind:"forge"},
 {en:"Polar Updraft",tr:"Kutup Akımı",sky:0xbce5f4,cloud:0xffffff,sea:0x367fac,deck:0x94c9d8,trim:0xe1f1f6,kind:"ice"},
 {en:"Palm Archipelago",tr:"Palmiye Adaları",sky:0x8fd7c5,cloud:0xf3fff7,sea:0x238573,deck:0x837342,trim:0xb9d177,kind:"jungle"},
 {en:"Thunder Front",tr:"Fırtına Cephesi",sky:0x8399c2,cloud:0xb5c9e8,sea:0x293e66,deck:0x70647c,trim:0xffcf76,kind:"storm"},
 {en:"Lantern Horizon",tr:"Fener Ufku",sky:0x797eae,cloud:0xb5bce5,sea:0x354767,deck:0x77647b,trim:0xe8b072,kind:"night"}];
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
 if(!Number.isInteger(i)||i<0||i>=TOTAL)throw RangeError("stage");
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
