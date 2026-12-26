import assert from "node:assert/strict";
import {openBrowser,wait} from "./browser.mjs";
const b=await openBrowser(),{page,errors}=b;
try{
 await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");await page.locator('[data-act="audio"]').click();
 assert.equal(await page.locator('[data-act="audio"]').getAttribute("aria-label"),"Effects only");
 await page.locator('[data-act="language"]').click();assert.equal(await page.locator('[data-act^="select-language:"]').count(),16);await page.locator('[data-act="select-language:tr"]').click();assert.equal(await page.locator("html").getAttribute("lang"),"tr");await page.locator('[data-act="select-language:en"]').click();await page.locator('[data-act="home"]').click();
 await page.locator('[data-act="shop"]').click();assert.equal(await page.locator('[data-act^="pick:"]').count(),10);await page.locator('[data-act="pick:midnight"]').click();
 await page.locator('[data-act="adItem"]').click();await wait(page,()=>!document.getElementById("ad-overlay"));assert.match(await page.locator('[data-act="adItem"]').innerText(),/1\/3/);
 await page.locator('[data-act="tab:glider"]').click();assert.equal(await page.locator('[data-act^="pick:"]').count(),8);await page.locator('[data-act="shopClose"]').click();
 await page.locator('[data-act="chest"]').click();await page.locator('[data-act="spinFree"]').click();assert.equal(await page.locator('[data-act="spinFree"]').count(),0);await page.locator('[data-act="home"]').click();
 await page.locator('[data-act="skills"]').click();assert.equal(await page.locator('.skill').count(),6);await page.locator('[data-act="home"]').click();
 await page.evaluate(()=>window.__QA.start(30));await wait(page,()=>window.__QA.run.index===30&&window.__QA.state==="playing");assert(await page.locator("#points").innerText().then(s=>s.includes("31")&&!s.includes("/30")));
 for(const id of ["#moves","#air","#power"])assert(await page.locator(id).isVisible());
 assert.equal(errors.length,0,errors.join("\n"));
 console.log("Web UI sanity passed: live screens, 16 language options, three-stage sound, costume reward, chest, skills and stage 31");
}finally{await b.close()}
