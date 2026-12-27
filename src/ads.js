import {Capacitor} from "@capacitor/core";
import {AdMob,InterstitialAdPluginEvents as I,RewardAdPluginEvents as R,RewardInterstitialAdPluginEvents as RI} from "@capacitor-community/admob";
import {ADS,AD_RULES} from "./config.js";
import {audioDuck} from "./audio.js";

const native=Capacitor.isNativePlatform(),platform=Capacitor.getPlatform(),ids=ADS[platform],test=new URLSearchParams(location.search).has("testads");
const SHOW_TIMEOUT_MS=150000;
const ready={rewarded:false,interstitial:false,rewardedInterstitial:false};
const preparing=new Set(),quarantined=new Set();
let pending=null,lastShown=performance.now(),lastReward=-1e9,initialized=false,initBusy=false,consentAllowed=false,privacyBusy=false;
const live=()=>native&&!!ids?.app;

async function load(kind){
 if(!initialized||!consentAllowed||!ids?.[kind]||preparing.has(kind)||quarantined.has(kind)||ready[kind]||pending?.kind===kind)return;
 preparing.add(kind);
 try{
  const opts={adId:ids[kind],isTesting:test,npa:true};
  await (kind==="rewarded"?AdMob.prepareRewardVideoAd(opts):kind==="rewardedInterstitial"?AdMob.prepareRewardInterstitialAd(opts):AdMob.prepareInterstitial(opts));
  ready[kind]=consentAllowed&&!quarantined.has(kind);
 }catch{ready[kind]=false}finally{preparing.delete(kind)}
}
function finish(tx,earned,quarantine=false){
 if(!tx||pending!==tx)return;
 // Native events carry no request ID. After an ambiguous timeout/rejection,
 // disable this ad kind for this app session rather than credit a late event
 // to another player action. Other kinds and ordinary play remain available.
 if(quarantine){quarantined.add(tx.kind);ready[tx.kind]=false}
 pending=null;clearTimeout(tx.deadline);audioDuck(false);
 lastShown=performance.now();if(tx.kind!=="interstitial")lastReward=lastShown;
 try{tx.cb(earned)}finally{load(tx.kind)}
}
function terminal(kind,success){
 const tx=pending;
 if(tx?.kind===kind)finish(tx,success&&(kind==="interstitial"||tx.earned));
}
function earned(kind){if(pending?.kind===kind)pending.earned=true}
export async function initAds(){
 if(!live()||initialized||initBusy)return;
 initBusy=true;
 try{
  const c=await AdMob.requestConsentInfo();let info=c;
  if(c?.isConsentFormAvailable&&c?.status==="REQUIRED")info=await AdMob.showConsentForm();
  consentAllowed=info?.canRequestAds===true;if(!consentAllowed)return;
  await AdMob.initialize({initializeForTesting:test});
  await AdMob.addListener(I.Dismissed,()=>terminal("interstitial",true));
  await AdMob.addListener(I.FailedToShow,()=>terminal("interstitial",false));
  await AdMob.addListener(R.Rewarded,()=>earned("rewarded"));
  await AdMob.addListener(R.Dismissed,()=>terminal("rewarded",true));
  await AdMob.addListener(R.FailedToShow,()=>terminal("rewarded",false));
  await AdMob.addListener(RI.Rewarded,()=>earned("rewardedInterstitial"));
  await AdMob.addListener(RI.Dismissed,()=>terminal("rewardedInterstitial",true));
  await AdMob.addListener(RI.FailedToShow,()=>terminal("rewardedInterstitial",false));
  initialized=true;
  for(const k in ready)load(k);
 }catch{consentAllowed=false}finally{initBusy=false}
}
export const privacy=async()=>{
 if(!live()||pending||privacyBusy||initBusy)return;
 privacyBusy=true;audioDuck(true);
 try{
  await AdMob.showPrivacyOptionsForm();
  const c=await AdMob.requestConsentInfo();consentAllowed=c?.canRequestAds===true;
  if(consentAllowed){if(!initialized)await initAds();else for(const k in ready)load(k)}
 }catch{consentAllowed=false}
 finally{
  if(!consentAllowed)for(const k in ready)ready[k]=false;
  privacyBusy=false;audioDuck(false);
 }
};
export const available=kind=>native?Boolean(initialized&&consentAllowed&&!privacyBusy&&!quarantined.has(kind)&&ready[kind]):true;
export const busy=()=>!!pending;
export function show(kind,cb){
 if(pending||!available(kind))return cb(false);
 const tx={kind,cb,earned:false,deadline:null};
 pending=tx;audioDuck(true);
 if(!native){
  const a=document.createElement("div");a.id="ad-overlay";a.innerHTML='<div><small>WEB TEST • NO REAL AD</small><h2>'+ (kind!=="interstitial"?"Rewarded video":"Interstitial")+'</h2><div class="ad-progress"></div><button id="ad-close">Cancel</button></div>';document.body.append(a);
  let done=false;const close=b=>{if(done)return;done=true;a.remove();finish(tx,b)};
  tx.deadline=setTimeout(()=>close(true),1300);document.getElementById("ad-close").onclick=()=>close(false);return;
 }
 ready[kind]=false;
 tx.deadline=setTimeout(()=>finish(tx,false,true),SHOW_TIMEOUT_MS);
 try{
  const p=kind==="rewarded"?AdMob.showRewardVideoAd({adId:ids.rewarded}):kind==="rewardedInterstitial"?AdMob.showRewardInterstitialAd({adId:ids.rewardedInterstitial}):AdMob.showInterstitial({adId:ids.interstitial});
  // Closure identity prevents a delayed rejection from touching a newer ad.
  Promise.resolve(p).catch(()=>finish(tx,false,true));
 }catch{finish(tx,false,true)}
}
export function between(cleared,cb){
 const n=performance.now();
 if(cleared<AD_RULES.freeStages||n-lastShown<AD_RULES.gap*1000||n-lastReward<AD_RULES.quiet*1000||!available("interstitial"))return cb();
 show("interstitial",()=>cb());
}
