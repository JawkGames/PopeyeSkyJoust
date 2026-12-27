import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {ADS,AD_RULES} from "../src/config.js";

const source=fs.readFileSync(new URL("../src/ads.js",import.meta.url),"utf8").replace(/^import .*;$/gm,"");
let sequence=0;
const I={Dismissed:"I.dismiss",FailedToShow:"I.fail"},R={Rewarded:"R.earned",Dismissed:"R.dismiss",FailedToShow:"R.fail"},RI={Rewarded:"RI.earned",Dismissed:"RI.dismiss",FailedToShow:"RI.fail"};
async function harness({consent=true,native=true,formRequired=false,formConsent=true}={}){
 let now=0,seq=0,consentQueries=0,showMode="resolve",overlay,button={};
 const timers=new Map(),events=new Map(),calls=[],ducks=[],deferred=[];
 const schedule=(fn,ms)=>{const id=++seq;timers.set(id,{fn,due:now+ms});return id};
 const advance=ms=>{const end=now+ms;while(true){const due=[...timers.entries()].filter(([,t])=>t.due<=end).sort((a,b)=>a[1].due-b[1].due)[0];if(!due)break;timers.delete(due[0]);now=due[1].due;due[1].fn()}now=end;};
 const show=(kind,opts)=>{calls.push(["show",kind,opts]);if(showMode==="throw")throw new Error("sync");if(showMode==="reject")return Promise.reject(new Error("reject"));if(showMode==="hang")return new Promise((resolve,reject)=>deferred.push({resolve,reject}));return Promise.resolve()};
 const prep=(kind,opts)=>{calls.push(["prepare",kind,opts]);return Promise.resolve()};
 const AdMob={
  requestConsentInfo:async()=>{consentQueries++;return {canRequestAds:consent,status:formRequired?"REQUIRED":"OBTAINED",isConsentFormAvailable:formRequired}},
  showConsentForm:async()=>{consent=formConsent;formRequired=false;return {canRequestAds:consent}},
  showPrivacyOptionsForm:async()=>{calls.push(["privacy"])},
  initialize:async()=>{calls.push(["initialize"])},
  addListener:async(event,fn)=>{assert.ok(!events.has(event),"duplicate listener");events.set(event,fn)},
  prepareRewardVideoAd:opts=>prep("rewarded",opts),prepareRewardInterstitialAd:opts=>prep("rewardedInterstitial",opts),prepareInterstitial:opts=>prep("interstitial",opts),
  showRewardVideoAd:opts=>show("rewarded",opts),showRewardInterstitialAd:opts=>show("rewardedInterstitial",opts),showInterstitial:opts=>show("interstitial",opts)
 };
 const document={createElement:()=>({remove(){overlay=null}}),body:{append(el){overlay=el}},getElementById:()=>button};
 const env={Capacitor:{isNativePlatform:()=>native,getPlatform:()=>native?"android":"web"},AdMob,I,R,RI,ADS,AD_RULES,audioDuck:v=>ducks.push(v),location:{search:""},performance:{now:()=>now},setTimeout:schedule,clearTimeout:id=>timers.delete(id),document};
 globalThis.__skyAdsTest=env;
 const prefix="const {Capacitor,AdMob,I,R,RI,ADS,AD_RULES,audioDuck,location,performance,setTimeout,clearTimeout,document}=globalThis.__skyAdsTest;\n";
 const mod=await import("data:text/javascript;base64,"+Buffer.from(prefix+source+"\n// "+(++sequence)).toString("base64"));
 delete globalThis.__skyAdsTest;
 const settle=async()=>{for(let i=0;i<5;i++)await Promise.resolve()};
 await mod.initAds();await settle();
 return {mod,calls,ducks,deferred,timers,advance,settle,emit:ev=>events.get(ev)?.(),mode:v=>showMode=v,consent:v=>consent=v,queries:()=>consentQueries,overlay:()=>overlay,cancel:()=>button.onclick()};
}
test("earned reward plus dismissal grants once, with unchanged Android ID; duplicate terminal ignored",async()=>{
 const h=await harness();const got=[];
 h.mod.show("rewarded",v=>got.push(v));assert.equal(h.mod.busy(),true);
 h.emit(R.Rewarded);h.emit(R.Rewarded);assert.deepEqual(got,[]);
 h.emit(R.Dismissed);h.emit(R.Dismissed);h.emit(R.FailedToShow);assert.deepEqual(got,[true]);
 assert.equal(h.mod.busy(),false);assert.equal(h.timers.size,0);assert.deepEqual(h.ducks,[true,false]);
 assert.equal(h.calls.find(x=>x[0]==="show")[2].adId,ADS.android.rewarded);
 await h.settle();assert.equal(h.mod.available("rewarded"),true);
});
test("early dismissal and failed-to-show never grant rewards",async()=>{
 const h=await harness();const got=[];
 h.mod.show("rewardedInterstitial",v=>got.push(v));h.emit(RI.Dismissed);await h.settle();
 h.mod.show("rewardedInterstitial",v=>got.push(v));h.emit(RI.Rewarded);h.emit(RI.FailedToShow);await h.settle();
 assert.deepEqual(got,[false,false]);assert.equal(h.mod.busy(),false);assert.equal(h.mod.available("rewardedInterstitial"),true);
});
test("hung show without callbacks releases gameplay, quarantines only that kind and rejects late credit",async()=>{
 const h=await harness();h.mode("hang");const got=[];
 h.mod.show("rewarded",v=>got.push(v));h.advance(149999);assert.equal(h.mod.busy(),true);
 h.advance(1);assert.deepEqual(got,[false]);assert.equal(h.mod.busy(),false);assert.equal(h.mod.available("rewarded"),false);assert.equal(h.mod.available("rewardedInterstitial"),true);
 h.mod.show("rewarded",v=>got.push(v));assert.deepEqual(got,[false,false]);
 h.mod.show("rewardedInterstitial",v=>got.push(v));h.emit(R.Rewarded);h.emit(R.Dismissed);h.deferred[0].reject(new Error("late"));await h.settle();
 assert.equal(h.mod.busy(),true);h.emit(RI.Rewarded);h.emit(RI.Dismissed);assert.deepEqual(got,[false,false,true]);assert.equal(h.mod.busy(),false);
 assert.equal(h.timers.size,0);
});
test("SDK resolves show but emits earned without dismissal: timeout never grants",async()=>{
 const h=await harness();const got=[];
 h.mod.show("rewarded",v=>got.push(v));h.emit(R.Rewarded);h.advance(150000);h.emit(R.Dismissed);
 assert.deepEqual(got,[false]);assert.equal(h.mod.busy(),false);assert.equal(h.mod.available("rewarded"),false);
});
test("stalled interstitial does not indefinitely block Retry or Next",async()=>{
 const h=await harness();let progressed=0;h.mode("hang");h.advance(110001);
 h.mod.between(8,()=>progressed++);assert.equal(h.mod.busy(),true);assert.equal(progressed,0);
 h.advance(150000);assert.equal(progressed,1);assert.equal(h.mod.busy(),false);h.emit(I.Dismissed);assert.equal(progressed,1);
 h.mod.between(8,()=>progressed++);assert.equal(progressed,2);
});
test("synchronous throw and rejected show promise fail open without earning",async()=>{
 const h=await harness();const got=[];
 h.mode("throw");h.mod.show("rewarded",v=>got.push(v));assert.equal(h.mod.busy(),false);assert.deepEqual(got,[false]);
 h.mode("reject");h.mod.show("rewardedInterstitial",v=>got.push(v));await h.settle();assert.equal(h.mod.busy(),false);assert.deepEqual(got,[false,false]);
 assert.equal(h.timers.size,0);assert.equal(h.mod.available("rewarded"),false);assert.equal(h.mod.available("rewardedInterstitial"),false);
});
test("stale rejection after a genuine terminal event cannot finish a subsequent request",async()=>{
 const h=await harness();const got=[];h.mode("hang");
 h.mod.show("rewarded",v=>got.push(v));h.emit(R.Rewarded);h.emit(R.Dismissed);await h.settle();
 h.mod.show("rewarded",v=>got.push(v));h.deferred[0].reject(new Error("stale"));await h.settle();assert.equal(h.mod.busy(),true);
 h.emit(R.Dismissed);assert.deepEqual(got,[true,false]);assert.equal(h.mod.busy(),false);
});
test("consent declined (including required form) never initializes or prepares native ads",async()=>{
 for(const opts of [{consent:false},{consent:true,formRequired:true,formConsent:false}]){
  const h=await harness(opts);let got;
  assert.equal(h.mod.available("rewarded"),false);
  h.mod.show("rewarded",x=>got=x);assert.equal(got,false);assert.equal(h.calls.length,0);assert.equal(h.mod.busy(),false);
 }
});
test("privacy choice revokes readiness and re-consent restores it without duplicate initialization",async()=>{
 const h=await harness();h.consent(false);await h.mod.privacy();
 assert.equal(h.mod.available("rewarded"),false);let got;
 h.mod.show("rewarded",x=>got=x);assert.equal(got,false);
 h.consent(true);await h.mod.privacy();await h.settle();
 assert.equal(h.mod.available("rewarded"),true);assert.equal(h.calls.filter(x=>x[0]==="initialize").length,1);
});
test("web test overlay remains labeled, cancelable, and no native SDK call occurs",async()=>{
 const h=await harness({native:false});const got=[];
 h.mod.show("rewarded",x=>got.push(x));assert.match(h.overlay().innerHTML,/WEB TEST • NO REAL AD/);h.cancel();
 assert.equal(h.mod.busy(),false);assert.deepEqual(got,[false]);assert.equal(h.timers.size,0);
 h.mod.show("rewarded",x=>got.push(x));h.advance(1300);assert.deepEqual(got,[false,true]);assert.equal(h.mod.busy(),false);assert.equal(h.calls.length,0);
});
