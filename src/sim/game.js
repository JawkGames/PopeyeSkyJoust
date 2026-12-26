import {level,EDGE,CEILING,RIVALS} from "./levels.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
export const FLAP_COOLDOWN=.25,GRAVITY=9.2,FOOT=.54;
export class Run{
 constructor(index,{hearts=3,magnet=0,power=2,grip=0,time=0,shield=0}={}){this.level=level(index);this.index=index;let s=this.level.start;this.p={x:s.x,y:s.y,vx:0,vy:0,dir:1,hearts,maxHearts:hearts,flap:0,inv:1.5,golden:0,hurt:0,ground:true,state:"idle",drop:0};this.time=0;this.remaining=this.level.limit+time;this.magnet=magnet;this.grip=grip;this.shield=shield;this.status="play";this.score=0;this.coins=0;this.power=power;this.tags=0;this.collected=0;this.continues=0;this.events=[];this.combo=0;this.damage=0;this.checkpoint={...s};this.queue=this.level.opponents.map(e=>({...e}));this.enemies=[];this.flags=[];this.flagSeq=0;this.nextBonus=4}
 emit(name,meta={}){this.events.push({name,...meta})}
 get progress(){return this.collected/this.level.goal}
 get champion(){return this.enemies.find(e=>e.champion)||null}
 recover(){Object.assign(this.p,{x:this.checkpoint.x,y:this.checkpoint.y,vx:0,vy:0,flap:0,ground:true,inv:2.0,hurt:0,drop:0,state:"idle"});}
 hurt(reason){const p=this.p;if(this.status!=="play"||p.inv>0&&reason!=="fall")return false;if(this.shield>0&&reason==="hit"){this.shield--;p.inv=1.4;this.emit("shield");return false}p.hearts--;this.damage++;this.combo=0;p.hurt=.28;p.inv=2.3;this.emit(reason);if(p.hearts<=0){this.status="lost";p.state="dead";this.emit("lost");return true;}if(reason==="fall")this.recover();else{p.vy=3.8;p.vx=-p.dir*2.1;p.ground=false}return true}
 boost(){if(this.status!=="play"||this.power<=0||this.p.golden>0)return false;this.power--;this.p.golden=5.5;this.p.inv=5.5;this.emit("power");return true}
 spawn(e){let y=e.base+Math.sin(e.phase)*e.amp;this.enemies.push({...e,y,vx:(e.x<0?1:-1)*e.speed,dir:e.x<0?1:-1,stun:0,age:0,dead:false});this.emit("rival",{kind:e.kind});}
 tag(e){e.hp--;this.tags++;this.combo++;this.score+=150+Math.min(10,this.combo)*20+(e.champion?100:0);this.flags.push({id:this.flagSeq++,x:e.x,y:e.y,originX:e.x,originY:e.y,age:0});this.emit("tag",{champion:e.champion});if(e.hp<=0)e.dead=true;else{e.stun=2.0;e.x=clamp(e.x-e.dir*2.4,-EDGE+.8,EDGE-.8);e.base=clamp(e.base+.35,4,13);e.y=e.base;}
 const p=this.p;p.vy=Math.max(2.3,p.vy*.6+1.2);p.inv=Math.max(p.inv,.22);
 }
 step(dt,input={}){
  this.events=[];if(this.status!=="play")return;dt=clamp(dt,0,.05);this.time+=dt;this.remaining=Math.max(0,this.remaining-dt);const p=this.p,l=this.level;
  if(this.remaining<=0){p.hearts=0;this.status="lost";p.state="dead";this.emit("timeout");return}
  p.drop=Math.max(0,p.drop-dt);p.flap=Math.max(0,p.flap-dt);p.inv=Math.max(0,p.inv-dt);p.golden=Math.max(0,p.golden-dt);p.hurt=Math.max(0,p.hurt-dt);
  let x=clamp(+input.x||0,-1,1);if(x)p.dir=x>0?1:-1;
  p.vx+=x*((p.golden>0?21:17)+this.grip*1.05)*dt; p.vx*=Math.exp(-(p.ground?3.8:1.7)*dt);if(l.gust)p.vx+=Math.sin(this.time*1.7+p.y*.13)*l.gust*dt;
  p.vx=clamp(p.vx,-6.4,6.4);
  if(input.flap&&p.flap<=0){p.vy=Math.min(7.8,Math.max(2.5,p.vy+4.95));p.flap=FLAP_COOLDOWN;p.ground=false;this.emit("flap")}
  if(input.dive&&p.ground&&p.y>3){p.ground=false;p.drop=.38;p.vy=-2.0;}
  if(input.dive&&!p.ground)p.vy-=9.6*dt;
  let old=p.y;p.x+=p.vx*dt;if(p.x>EDGE-.3){p.x=EDGE-.3;p.vx*= -.32}else if(p.x<-EDGE+.3){p.x=-EDGE+.3;p.vx*= -.32}
  if(p.ground&&!l.perches.some(b=>Math.abs(p.y-(b.y+FOOT))<.11&&Math.abs(p.x-b.x)<b.w/2+.16))p.ground=false;
  if(!p.ground){p.vy-=GRAVITY*dt;p.vy=clamp(p.vy,-10,8.0);p.y+=p.vy*dt;if(p.y>=CEILING){p.y=CEILING;p.vy=Math.min(0,p.vy)}
   if(p.vy<=0&&p.drop<=0){const b=l.perches.filter(v=>old>=v.y+FOOT-.07&&p.y<=v.y+FOOT&&Math.abs(p.x-v.x)<=v.w/2+.15).sort((a,b)=>b.y-a.y)[0];if(b){p.y=b.y+FOOT;p.vy=0;p.ground=true;this.checkpoint={x:clamp(p.x,b.x-b.w*.35,b.x+b.w*.35),y:p.y};this.emit("land")}}}
  if(p.y<.1){p.inv=0;this.hurt("fall");if(this.status!=="play")return}
  p.state=p.ground?(Math.abs(p.vx)>.2?"run":"idle"):p.vy>.2?"jump":"fall";if(p.hurt>0)p.state="hurt";
  while(this.enemies.length<Math.min(3,1+Math.floor(l.world/2))&&this.queue.length&&this.queue[0].at<=this.time)this.spawn(this.queue.shift());
  for(let e of this.enemies){if(e.dead)continue;e.age+=dt;e.stun=Math.max(0,e.stun-dt);let vx=e.dir*e.speed;if(e.kind>=2&&Math.abs(p.x-e.x)>2.4&&Math.sin(e.age*1.3+e.phase)>.6)vx=Math.sign(p.x-e.x)*e.speed;
   e.x+=vx*dt;if(e.x>=EDGE-.65){e.x=EDGE-.65;e.dir=-1}else if(e.x<=-EDGE+.65){e.x=-EDGE+.65;e.dir=1}
   const want=clamp(e.base+Math.sin(e.age*(.80+e.kind*.09)+e.phase)*e.amp,2.7,14.6);e.y+=(want-e.y)*Math.min(1,dt*2.7);
   const dx=p.x-e.x,dy=p.y-e.y,rx=e.champion?1.3:1.06,ry=e.champion?1.4:1.14;
   if(Math.abs(dx)<rx&&Math.abs(dy)<ry&&e.stun<=0){
    if(dy>.16||p.golden>0)this.tag(e);
    else if(dy<-.18&&p.inv<=0){this.hurt("hit");e.stun=.5}
    else if(Math.abs(dy)<=.18&&p.inv<=0){p.vy=3.0;p.inv=.35;e.stun=.3;}
   }}
  this.enemies=this.enemies.filter(e=>!e.dead);
  for(const f of this.flags){f.age+=dt;let old=f.y;if(!f.docked){f.y=Math.max(1.15,f.y-dt*.75);f.x=clamp(f.originX+Math.sin(f.age*1.6+f.id)*.45,-EDGE+.5,EDGE-.5);}
   const perch=l.perches.filter(b=>old>=b.y+.40&&f.y<=b.y+.40&&Math.abs(f.x-b.x)<b.w/2).sort((a,b)=>b.y-a.y)[0];if(perch){f.y=perch.y+.72;f.x=clamp(f.x,perch.x-perch.w*.32,perch.x+perch.w*.32);f.docked=true;}
   if(f.age>14){const b=l.perches[0];f.x=b.x;f.y=b.y+.72;f.originY=f.y;f.originX=f.x;f.age=0;f.docked=true;this.emit("flagReturn")}
   if(near(f,p,1.0+.16*this.magnet)){f.got=true;this.collected++;this.score+=220;this.coins++;this.emit("pennant");if(this.collected>=this.nextBonus){this.power=Math.min(5,this.power+1);this.nextBonus+=4}}
  }
  this.flags=this.flags.filter(f=>!f.got);
  if(this.collected>=l.goal&&this.enemies.length===0&&this.queue.length===0){this.status="won";p.state="win";this.score+=Math.round(this.remaining)*7+p.hearts*220;this.coins+=8+l.world;this.emit("win")}
 }
 continueRun(){if(this.status!=="lost"||this.continues>=2)return false;this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(55,this.remaining+35);this.power=Math.max(1,this.power);this.recover();return true}
 stars(){return this.continues?1:this.damage===0&&this.remaining>this.level.limit*.3?3:2}
}
