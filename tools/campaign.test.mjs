import test from "node:test";import assert from "node:assert/strict";import {Run} from "../src/sim/game.js";import {TOTAL,level,EDGE,CEILING} from "../src/sim/levels.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for(let i=0;i<TOTAL;i++)test("arena "+(i+1)+" fully playable with normal flaps, tags, flags and timers",()=>{
 const r=new Run(i);let steps=0;while(r.status!=="won"&&steps++<(r.level.limit+100)*60){
  if(r.status==="lost"){if(!r.continueRun())break}
  const p=r.p,enemy=r.enemies.filter(e=>e.stun<.15).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  let flag=r.flags.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  let target=flag?{x:flag.x,y:flag.y}:enemy?{x:enemy.x,y:enemy.y+.83}:{x:0,y:8.5};
  let dx=target.x-p.x,dy=target.y-p.y,vx=clamp(dx*2.6,-5.6,5.6),vy=clamp(dy*3,-6.3,5.0);
  if(!flag&&enemy&&r.power&&p.golden<=0&&p.inv<.2&&p.hearts===1&&Math.hypot(dx,dy)<3.5)r.boost();
  const flap=p.flap<=0&&p.vy<vy-1.4&&p.y<CEILING-.3,dive=dy<-.6&&p.vy>vy+.4;
  r.step(1/60,{x:clamp((vx-p.vx)*.85,-1,1),flap,dive});
 }
 assert.equal(r.status,"won",JSON.stringify({i,remaining:r.remaining,tags:r.tags,goal:r.level.goal,flags:r.collected,enemies:r.enemies.length,queue:r.queue.length,p:r.p,continues:r.continues}));assert.equal(r.collected,r.level.goal);assert(r.continues<=2)
});
test("flapping uses cooldown, sea fall loses one life and restores checkpoint",()=>{let r=new Run(0);r.step(1/60,{flap:true});assert(r.p.vy>0);const v=r.p.vy;r.step(1/60,{flap:true});assert(r.p.vy<v);r.p.x=EDGE-.3;r.p.y=.04;r.p.vy=-2;r.p.ground=false;r.p.inv=0;r.step(.05,{});assert.equal(r.p.hearts,2);assert(r.p.y>1)});
test("reward preserves tagged pennants and progress, caps two",()=>{let r=new Run(0);r.collected=1;r.remaining=.001;r.step(.05);assert.equal(r.status,"lost");assert(r.continueRun());assert.equal(r.collected,1);assert.equal(r.p.hearts,3);r.status="lost";assert(r.continueRun());r.status="lost";assert(!r.continueRun())});
