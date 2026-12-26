import assert from "node:assert/strict";import {openBrowser,wait} from "./browser.mjs";
const b=await openBrowser(),{page,errors}=b;
try{
await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");await page.getByRole("button",{name:"Play",exact:true}).click();await page.getByRole("button",{name:"Play",exact:true}).click();await wait(page,()=>window.__QA.state==="playing");assert.equal(await page.evaluate(()=>window.__QA.run.p.hearts),3);
const before=await page.evaluate(()=>window.__QA.run.p.y),flap=await page.getByRole("button",{name:"Flap",exact:true}).boundingBox(),client=await page.context().newCDPSession(page);
await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:flap.x+flap.width/2,y:flap.y+flap.height/2}]});await wait(page,b=>window.__QA.run.p.y>b+1,before);await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
const x=await page.evaluate(()=>window.__QA.run.p.x);await page.keyboard.down("ArrowRight");await wait(page,x=>window.__QA.run.p.x>x+.4,x);await page.keyboard.up("ArrowRight");
await page.keyboard.press("KeyE");await wait(page,()=>window.__QA.run.p.golden>0);
await page.keyboard.press("Escape");await wait(page,()=>window.__QA.state==="pause");await page.getByRole("button",{name:"Resume",exact:true}).click();await wait(page,()=>window.__QA.state==="playing");
await page.evaluate(()=>{window.__QA.start(0);window.__QA.freeze(true);const r=window.__QA.run,C=(v,a,b)=>Math.max(a,Math.min(b,v));let n=0;while(r.collected<1&&r.status==="play"&&n++<6000){const p=r.p,e=r.enemies.find(e=>e.stun<.15),f=r.flags[0],t=f||e&&{x:e.x,y:e.y+.83}||{x:0,y:8.5},dx=t.x-p.x,dy=t.y-p.y,vx=C(dx*2.6,-5.6,5.6),vy=C(dy*3,-6.3,5);r.step(1/60,{x:C((vx-p.vx)*.85,-1,1),flap:p.flap<=0&&p.vy<vy-1.4&&p.y<16.6,dive:dy<-.6&&p.vy>vy+.4})}window.__QA.freeze(false);});assert(await page.evaluate(()=>window.__QA.run.collected>=1));
for(const i of [0,5,10,15,20,25,29]){await page.evaluate(i=>window.__QA.start(i),i);await wait(page,i=>window.__QA.run.index===i&&window.__QA.run.time>.7,i);assert(await page.evaluate(()=>window.__QA.view.renderer.info.render.calls>0))}
await page.evaluate(()=>window.__QA.forceLost());await wait(page,()=>window.__QA.state==="lost");await page.getByRole("button",{name:/Watch ad.*Continue/}).click();await wait(page,()=>window.__QA.state==="playing");assert.equal(await page.evaluate(()=>window.__QA.run.p.hearts),3);
if(errors.length)throw Error(errors.join("\n"));console.log("Browser smoke: touch flap, keyboard steering, natural aerial tag and pennant, pause, seven scenes and reward passed.")
}finally{await b.close()}
