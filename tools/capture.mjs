import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(3),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
for(const [n,i] of [0,6,12,18,24,25,29].entries()){
 await page.evaluate(i=>{window.__QA.freeze(false);window.__QA.start(i)},i);await wait(page,()=>window.__QA.run.time>.05);
 const result=await page.evaluate(({n,i})=>{const qa=window.__QA,r=qa.run,C=(v,a,b)=>Math.max(a,Math.min(b,v));qa.freeze(true);let steps=0,goal=i===29?Math.max(1,r.level.goal-3):1+n%2;
 while(r.status==="play"&&steps++<12000){
 const p=r.p,e=r.enemies.filter(e=>e.stun<.15).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0],f=r.flags.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
 if(r.collected>=goal&&r.enemies.length>0&&e&&Math.hypot(e.x-p.x,e.y-p.y)<4.8&&p.y>3)break;
 const target=f||e&&{x:e.x,y:e.y+.83}||{x:0,y:8.5},dx=target.x-p.x,dy=target.y-p.y,vx=C(dx*2.6,-5.6,5.6),vy=C(dy*3,-6.3,5.0);
 if(!f&&e&&r.power&&p.golden<=0&&p.inv<.2&&p.hearts===1&&Math.hypot(dx,dy)<3.5)r.boost();
 r.step(1/60,{x:C((vx-p.vx)*.85,-1,1),flap:p.flap<=0&&p.vy<vy-1.4&&p.y<16.6,dive:dy<-.6&&p.vy>vy+.4});
 }qa.freeze(false);return {status:r.status,flags:r.collected,hearts:r.p.hearts,active:r.enemies.length};},{n,i});
 if(result.status!=="play"||result.hearts<1||!result.active)throw Error("capture failed "+JSON.stringify(result));
 await wait(page,()=>!document.getElementById("toast").classList.contains("on"));
 await page.evaluate(()=>window.__QA.freeze(true));await page.screenshot({timeout:90000,path:"store/gameplay-"+String(n+1).padStart(2,"0")+".jpg",type:"jpeg",quality:91});
}
if(errors.length)throw Error(errors.join("\n"));console.log("7 real aerial game captures verified");
}finally{await b.close()}
