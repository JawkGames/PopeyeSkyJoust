import { OUTFITS, GLIDERS, SKILLS, SKILL_ADS, CHEST_ADS, adsFor } from "./config.js";
const KEY="popeye-sky-joust-save-v1", obj=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{}, nonneg=x=>Number.isSafeInteger(x)&&x>=0?x:0;
export const today=(d=new Date())=>d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
const base=()=>({open:0,stars:{},score:{},coins:0,skin:"sailor",owned:["sailor"],glider:"teal",ownedGliders:["teal"],skills:{},watches:{},skillAds:{},chest:{day:"",free:false,spins:0},audio:0,language:"en",daily:"",best:0});
export function migrate(x={}){const s={...base(),...obj(x)};
 s.open=nonneg(s.open);s.best=Math.max(s.open,nonneg(s.best));s.coins=nonneg(s.coins);s.stars=obj(s.stars);s.score=obj(s.score);
 s.owned=Array.isArray(s.owned)?s.owned.filter(id=>OUTFITS.some(o=>o.id===id)):["sailor"];if(!s.owned.includes("sailor"))s.owned.unshift("sailor");
 if(!s.owned.includes(s.skin))s.skin="sailor";s.ownedGliders=Array.isArray(s.ownedGliders)?s.ownedGliders.filter(id=>GLIDERS.some(o=>o.id===id)):["teal"];if(!s.ownedGliders.includes("teal"))s.ownedGliders.unshift("teal");if(!s.ownedGliders.includes(s.glider))s.glider="teal";
 s.skills=obj(s.skills);s.watches=obj(s.watches);s.skillAds=obj(s.skillAds);s.skills.heart=Math.max(nonneg(s.hearts),nonneg(s.skills.heart));delete s.hearts;
 for(const q of SKILLS)s.skills[q.id]=Math.min(q.cost.length,nonneg(s.skills[q.id]));
 s.chest={...base().chest,...obj(s.chest)};s.chest.spins=Math.min(CHEST_ADS,nonneg(s.chest.spins));s.chest.free=!!s.chest.free;
 return s;
}
let raw={};try{raw=JSON.parse(localStorage.getItem(KEY)||"{}")}catch{}
export const SAVE=migrate(raw);
export function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch{}}
export function win(idx,score,stars,cargo){SAVE.stars[idx]=Math.max(SAVE.stars[idx]||0,stars);SAVE.score[idx]=Math.max(SAVE.score[idx]||0,score);SAVE.open=Math.max(SAVE.open,Math.min(Number.MAX_SAFE_INTEGER,idx+1));SAVE.best=Math.max(SAVE.best,SAVE.open);SAVE.coins=Math.min(Number.MAX_SAFE_INTEGER,SAVE.coins+cargo);save()}
export const skill=(id,s=SAVE)=>s.skills[id]||0;
export function chestDay(s=SAVE,day=today()){if(s.chest.day!==day)s.chest={day,free:false,spins:0};return s.chest}
const list=tab=>tab==="glider"?GLIDERS:OUTFITS, ownList=(s,tab)=>tab==="glider"?s.ownedGliders:s.owned;
export const owns=(tab,id,s=SAVE)=>ownList(s,tab).includes(id);
export function selectItem(tab,id,s=SAVE){if(!owns(tab,id,s))return false;s[tab==="glider"?"glider":"skin"]=id;return true}
function unlock(tab,id,s){if(!owns(tab,id,s))ownList(s,tab).push(id);delete s.watches[tab+"-"+id];}
export function buyItem(tab,id,s=SAVE){const q=list(tab).find(o=>o.id===id);if(!q||owns(tab,id,s)||q.cost<=0||s.coins<q.cost)return false;s.coins-=q.cost;unlock(tab,id,s);return true}
export function itemProgress(tab,id,s=SAVE){const q=list(tab).find(o=>o.id===id);if(!q||owns(tab,id,s)||!q.cost)return false;const k=tab+"-"+id;s.watches[k]=nonneg(s.watches[k])+1;if(s.watches[k]>=adsFor(q.cost))unlock(tab,id,s);return true}
function levelUp(id,s){s.skills[id]=skill(id,s)+1;delete s.skillAds[id];}
export function buySkill(id,s=SAVE){const q=SKILLS.find(o=>o.id===id),c=q?.cost[skill(id,s)];if(!c||s.coins<c)return false;s.coins-=c;levelUp(id,s);return true}
export function skillProgress(id,s=SAVE){const q=SKILLS.find(o=>o.id===id);if(!q||skill(id,s)>=q.cost.length)return false;s.skillAds[id]=nonneg(s.skillAds[id])+1;if(s.skillAds[id]>=SKILL_ADS)levelUp(id,s);return true}
export function chestSpin(ad=false,s=SAVE,rng=Math.random,day=today()){
 const c=chestDay(s,day);if(ad?c.spins>=CHEST_ADS:c.free)return null;
 if(ad)c.spins++;else c.free=true;
 const locked=[...OUTFITS.filter(q=>q.cost&&!owns("suit",q.id,s)).map(q=>["suit",q.id]),...GLIDERS.filter(q=>q.cost&&!owns("glider",q.id,s)).map(q=>["glider",q.id])];
 const skills=SKILLS.filter(q=>skill(q.id,s)<q.cost.length),r=rng(),pick=a=>a[Math.min(a.length-1,Math.floor(rng()*a.length))];
 if(r<.07&&locked.length){const [tab,id]=pick(locked);unlock(tab,id,s);return {kind:"item",tab,id}}
 if(r<.32&&locked.length){const [tab,id]=pick(locked);itemProgress(tab,id,s);return {kind:"itemProgress",tab,id,unlocked:owns(tab,id,s)}}
 if(r<.47&&skills.length){const {id}=pick(skills);skillProgress(id,s);return {kind:"skill",id}}
 const n=Math.round(pick([60,80,100,120,150,200,280])*(1+Math.min(3,s.open/40)));s.coins+=n;return {kind:"coins",n};
}
