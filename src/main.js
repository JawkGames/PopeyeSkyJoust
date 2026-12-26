import {initUI,loadingStep,loadingDone} from "./jawk-ui.js";
import { VERSION, OUTFITS, GLIDERS, adsFor, SKILLS, SKILL_ADS, CHEST_ADS } from "./config.js";
import { WORLDS, level } from "./sim/levels.js";
import { Run } from "./sim/game.js";
import { SkyView } from "./view/sky.js";
import { loadModels } from "./view/models.js";
import { SAVE,save,win,skill,chestDay,owns,selectItem,buyItem,itemProgress,buySkill,skillProgress,chestSpin } from "./save.js";
import { L,LANGS,RTL,deviceLanguage } from "./sky-i18n.js";
import { audioStart,audioMode,cue } from "./audio.js";
import * as ads from "./ads.js";
if(!L[SAVE.language])SAVE.language=deviceLanguage();document.documentElement.lang=SAVE.language;SAVE.audio=[0,1,2].includes(SAVE.audio)?SAVE.audio:0;audioMode(SAVE.audio);initUI();
const $=id=>document.getElementById(id),screen=$("screen"),hud=$("hud"),controls=$("controls"),hint=$("hint");
let view,run,state="load",currentIndex=0,awarded=false,doubled=false,spinachAd=false,toastUntil=0,last=performance.now(),acc=0,frozen=false,shop={tab:"suit",id:SAVE.skin},chestPrize=null,page=0,record=false;
const down=new Set(),held=new Map();
const lang=()=>L[SAVE.language]||L.en,tx=k=>lang()[k]??L.en[k]??k,lst=(k,i)=>(lang()[k]||L.en[k])[i];
const P={play:"M7 4L20 12 7 20Z",pause:"M7 4V20M17 4V20",home:"M2 11L12 3 22 11M5 10V21H10V15H14V21H19V10",shop:"M8 4L3 6 1 11 6 13 7 11V21H17V11L18 13 23 11 21 6 16 4Q12 11 8 4Z",gift:"M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8C1 8 6 -3 12 8C18 -3 23 8 12 8",lang:"M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2",x:"M5 5L19 19M19 5L5 19",ad:"M2 5H22V19H2ZM10 9L15 12 10 15Z",check:"M3 12L9 18 21 5",retry:"M4 10A8.6 8.6 0 1 1 6 18M4 4V10H10",loud:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15M19 5Q26 12 19 19",fx:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15",mute:"M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15",medal:"M6 3H18V8Q18 15 12 15T6 8ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 15V20M7 21H17",bolt:"M13 2L4 14H11L10 22 20 9H13Z",help:"M9 9Q9 5 12 5T15 9Q15 11 12 12V15M12 19V19.5",next:"M5 12H19M13 6L19 12 13 18"};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'" stroke-width="'+(n==="pause"?5:2.55)+'" fill="'+(n==="play"?"currentColor":"none")+'"/></svg>';
const COIN='<b class="coin">★</b>',money=n=>'<span class="money">'+COIN+' '+n+'</span>';
const btn=(act,html,css="",title="",disabled=false)=>'<button type="button" class="'+css+'" data-act="'+act+'"'+(title?' aria-label="'+title+'"':'')+(disabled?" disabled":"")+'>'+html+'</button>';
const round=(act,n,title,css="")=>btn(act,icon(n),"round "+css,title);
const adBtn=(act,label,css="blue")=>btn(act,icon("ad")+'<span>'+label+'</span>',css+" reward");
const closeBtn=act=>round(act,"x",tx("back"),"red close");
const panel=(title,body,cls="",back="home")=>'<section class="modal"><div class="panel '+cls+'"><header>'+title+'</header>'+closeBtn(back)+body+'</div></section>';
const starsTxt=n=>"★".repeat(Math.max(0,Math.min(3,Number(n)||0)))+"☆".repeat(3-Math.max(0,Math.min(3,Number(n)||0)));
const totalStars=()=>Object.values(SAVE.stars).reduce((a,b)=>a+(Number(b)||0),0);
const speaker=()=>round("audio",["loud","fx","mute"][SAVE.audio],lst("sound",SAVE.audio))+(SAVE.audio===1?'<small class="effects">FX</small>':"");
const topbar=(left)=>'<div class="bar topbar"><div>'+left+'</div><div class="wallet">'+money(SAVE.coins)+'</div></div>';
const toast=t=>{$("toast").textContent=t;$("toast").classList.add("on");toastUntil=performance.now()+1800};
const worldName=w=>{const i=WORLDS.indexOf(w);return (i>=0&&lang().worlds?.[i])||w?.en||""};
const chestReady=()=>{const c=chestDay();return !c.free||c.spins<CHEST_ADS};
const list=()=>shop.tab==="glider"?GLIDERS:OUTFITS,kindName=tab=>tx(tab==="glider"?"gull":"suit"),locked=(tab,id)=>!owns(tab,id);
function clearInput(){down.clear();held.clear();controls.querySelectorAll(".pressed").forEach(el=>el.classList.remove("pressed"))}
function setState(s,html=""){state=s;const play=s==="playing";screen.hidden=play;hud.hidden=!play;controls.hidden=!play;hint.hidden=!play;document.body.dataset.mode=s;screen.dir=RTL.has(SAVE.language)?"rtl":"ltr";screen.innerHTML=html;clearInput();if(view)view.setMode(["home","shop","skills","chest","levels","language","help"].includes(s)?"show":"play",s==="shop"?-.5:0)}
function stageRun(i){return new Run(i,{hearts:3+skill("heart"),magnet:skill("magnet"),power:2+skill("spinach"),grip:skill("grip"),time:skill("time")*6,shield:skill("shield")})}
function menuScene(){if(!run||run.index!==SAVE.open||run.time>0||run.status!=="play"){run=stageRun(SAVE.open);view.build(run)}view.equip(SAVE.skin,SAVE.glider)}
function home(){menuScene();const dot=chestReady()?'<b class="dot"></b>':"";setState("home",topbar(speaker())+'<h1 id="title" dir="ltr"><span class="t1">POPEYE</span><span class="t2">SKY JOUST</span><small>AERIAL TAG ADVENTURE</small></h1><div id="dock">'+btn("levels",icon("medal")+' '+tx("stage")+' '+(SAVE.open+1)+'<i></i>★ '+totalStars(),"medal")+btn("play",icon("play")+tx("play"),"green play")+'<nav>'+btn("shop",icon("shop")+'<span>'+tx("wardrobe")+'</span>',"navbtn")+btn("skills",icon("bolt")+'<span>'+tx("skills")+'</span>',"navbtn")+btn("chest",icon("gift")+'<span>'+tx("chest")+'</span>'+dot,"navbtn gold"+(dot?" glow":""))+round("language","lang",tx("language"))+'</nav><small class="ver">v'+VERSION+'</small></div>')}
function tile(q){const active=shop.id===q.id,unlocked=owns(shop.tab,q.id),fill=shop.tab==="glider"?q.c:"linear-gradient(130deg,"+q.c[0]+" 52%,"+q.c[1]+" 53%)",badge=unlocked?icon("check"):q.cost<0?icon("ad"):COIN;return btn("pick:"+q.id,'<b style="background:'+fill+'">'+(shop.tab==="suit"?"⚓":"✦")+'</b><small>'+badge+'</small>',"item"+(active?" active":""),q.name)}
function wardrobe(){menuScene();const q=list().find(o=>o.id===shop.id)||list()[0];shop.id=q.id;const cost=q.cost||0,unlocked=owns(shop.tab,q.id),wearing=SAVE[shop.tab==="glider"?"glider":"skin"]===q.id,k=shop.tab+"-"+q.id,have=SAVE.watches[k]||0;
 let act=wearing?btn("none",icon("check")+tx("using"),"worn","",true):unlocked?btn("wear",tx("wear"),"green"):(cost>0?btn("buy",tx("buy")+' '+money(cost),"gold","",SAVE.coins<cost):"")+(ads.available("rewarded")?adBtn("adItem",tx("watch")+' · '+have+'/'+adsFor(cost)):"");
 if(!act)act='<p>'+tx("unavailable")+'</p>';
 view.equip(shop.tab==="suit"?q.id:SAVE.skin,shop.tab==="glider"?q.id:SAVE.glider);
 setState("shop",'<div class="shopbar topbar">'+money(SAVE.coins)+closeBtn("shopClose")+'</div><section class="locker"><h2 class="shop-title">'+tx("wardrobe")+'</h2><nav>'+["suit","glider"].map(t=>btn("tab:"+t,kindName(t),shop.tab===t?"gold":"")).join("")+'</nav><div class="tiles" dir="ltr">'+list().map(tile).join("")+'</div><h3 class="itemName">'+q.name+'</h3><div class="purchase">'+act+'</div></section>')}
function skills(){menuScene();const rows=SKILLS.map((s,i)=>{const lv=skill(s.id),max=s.cost.length,cost=s.cost[lv],have=SAVE.skillAds[s.id]||0;const pips='<span class="pips">'+Array.from({length:max},(_,k)=>'<i class="'+(k<lv?"on":"")+'"></i>').join("")+'</span>';const acts=lv>=max?'<b class="maxed">'+tx("max")+'</b>':'<nav>'+btn("skill:"+s.id,money(cost),"gold","",SAVE.coins<cost)+(ads.available("rewarded")?adBtn("skillAd:"+s.id,have+'/'+SKILL_ADS):"")+'</nav>';return '<article class="skill"><div class="ico">'+s.icon+'</div><div class="info"><strong>'+lst("sk",i)+'</strong>'+pips+'<small>'+lst("sd",i)+'</small></div>'+acts+'</article>'}).join("");setState("skills",topbar('')+panel(tx("skills"),'<div class="list">'+rows+'</div>',"skills"))}
function prizeText(p){if(!p)return "";if(p.kind==="coins")return "★ "+p.n;if(p.kind==="skill"){const i=SKILLS.findIndex(q=>q.id===p.id);return tx("prizeSkill")+" · "+lst("sk",i)}const q=(p.tab==="glider"?GLIDERS:OUTFITS).find(q=>q.id===p.id);return tx(p.kind==="item"||p.unlocked?"prizeItem":"prizeProgress")+" · "+q.name}
function chest(){menuScene();const c=chestDay(),left=CHEST_ADS-c.spins;let act;
 if(!c.free)act=btn("spinFree",icon("gift")+tx("open")+' · '+tx("free"),"green");else if(left>0)act=ads.available("rewarded")?adBtn("spinAd",tx("open")+' · '+left+' '+tx("spinsLeft"),"green"):'<p>'+tx("unavailable")+'</p>';else act='<b class="maxed">'+tx("tomorrow")+'</b>';const prize=chestPrize?'<article class="prize"><small>'+tx("prize")+'</small><h3>'+prizeText(chestPrize)+'</h3></article>':'';setState("chest",topbar('')+panel(tx("chest"),'<div class="chestbox'+(chestPrize?' opened':'')+'">🎁</div><p>'+tx("chestText")+'</p>'+prize+act,"chest"))}
const PAGE_SIZE=20;
function levels(reset=false){menuScene();const maxPage=Math.floor(SAVE.open/PAGE_SIZE)+1;if(reset)page=Math.floor(SAVE.open/PAGE_SIZE);page=Math.max(0,Math.min(maxPage,page));const from=page*PAGE_SIZE;let h='<div class="levels" dir="ltr">';for(let n=0;n<PAGE_SIZE;n++){const i=from+n;if(!Number.isSafeInteger(i))break;h+=btn("stage:"+i,(i+1)+(i%5===4?" ⚓":"")+'<small>'+starsTxt(SAVE.stars[i])+'</small>',"lvl"+(i%5===4?" boss":"")+(i===SAVE.open?" gold":""),"",i>SAVE.open)}h+='</div><div class="pagebar" dir="ltr">'+btn("page:-1","◀","blue",tx("back"),page===0)+'<strong>'+(from+1)+' – '+(from+PAGE_SIZE)+'</strong>'+btn("page:1","▶","blue",tx("next"),page===maxPage)+'</div>';setState("levels",topbar('')+panel(tx("stages"),h,"levelsp"))}
function chooseLanguage(){menuScene();setState("language",topbar('')+panel(tx("language"),'<div class="languages">'+LANGS.map(([c,n])=>btn("select-language:"+c,'<span dir="auto">'+n+'</span>',SAVE.language===c?"gold":"")).join("")+'</div><nav>'+btn("help",icon("help")+tx("how"),"")+btn("privacy",tx("privacy"),"")+'</nav>'))}
function how(back="language"){menuScene();setState("help",topbar('')+panel(tx("how"),'<div class="help">'+lang().tips.map((x,i)=>'<p><b>'+(i+1)+'</b> '+x+'</p>').join("")+'</div>'+btn("go",icon("play")+tx("play"),"green"),"helpp",back))}
function start(i){if(!Number.isSafeInteger(i)||i<0||i>SAVE.open)return;audioStart();audioMode(SAVE.audio);currentIndex=i;awarded=false;doubled=false;spinachAd=false;acc=0;run=stageRun(i);view.build(run);view.equip(SAVE.skin,SAVE.glider);setState("playing");toast(worldName(run.level.theme)+" · "+tx("stage")+" "+(i+1));syncHud()}
function showPause(){const offer=!spinachAd&&ads.available("rewarded")?'<article><strong>'+tx("spinach")+'</strong><nav>'+adBtn("spinachAd",tx("spinachAd"),"green")+'</nav></article>':"";setState("pause",panel(tx("pause"),btn("resume",icon("play")+tx("resume"),"green")+offer+'<nav>'+round("home","home",tx("home"))+'<div>'+speaker()+'</div>'+round("retry","retry",tx("restart"))+'</nav>',"pausep","resume"))}
function pause(){if(state==="playing")showPause()}
function summary(){return '<div class="summary"><b>'+tx("paint")+'<em>◆ '+run.collected+'/'+run.level.goal+'</em></b><b>'+tx("stage")+'<em>'+(run.index+1)+'</em></b><b>'+COIN+'<em>+'+(run.coins*(doubled?2:1))+'</em></b></div>'}
function finish(){if(state!=="playing")return;if(run.status==="won"&&!awarded){record=run.index===SAVE.open;win(currentIndex,run.score,run.stars(),run.coins);awarded=true}showResult()}
function showResult(){if(run.status==="won")setState("won",panel(record?tx("record"):tx("victory"),'<div class="stars">'+starsTxt(run.stars())+'</div>'+summary()+(!doubled&&ads.available("rewardedInterstitial")&&run.coins>0?adBtn("double",'×2 '+money(run.coins),"gold"):"")+btn("next",tx("next")+icon("next"),"green")+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"),"blue")+'</nav>',"results","home"));
 else setState("lost",panel(tx("lost"),summary()+(run.continues<2&&ads.available("rewarded")?adBtn("reward",tx("reward"),"green"):"")+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"),"blue")+'</nav>',"results","home"))}
let hudStamp="";
function syncHud(){if(!run)return;const p=run.p,stamp=[run.index,Math.ceil(run.remaining),p.hearts,run.collected,run.power,run.shield,SAVE.coins,run.coins,run.champion?.hp,SAVE.language].join();if(stamp===hudStamp)return;hudStamp=stamp;
 $("points").innerHTML=tx("stage")+' '+(run.index+1)+'<small>⌛ '+Math.ceil(run.remaining)+'</small>';$("hearts").textContent="♥".repeat(Math.max(0,p.hearts))+"♡".repeat(Math.max(0,p.maxHearts-p.hearts))+(run.shield?" 🛡":"");
 $("pennants").textContent=tx("paint")+" ◆ "+run.collected+"/"+run.level.goal+(run.champion?" · "+tx("boss")+" "+run.champion.hp:"");
 $("hud-coins").innerHTML=COIN+" "+(SAVE.coins+(awarded?0:run.coins));$("power-num").textContent=run.power;$("power").disabled=!run.power;$("power-text").textContent=tx("spinach");$("flap-text").textContent=tx("flap");$("dive-text").textContent=tx("dive");hint.textContent=tx("hint")}
function power(){if(state==="playing"&&run.boost()){cue("power");toast(tx("power"));syncHud()}}
function reward(kind,ok,fail){if(ads.busy())return;ads.show(kind,got=>{if(got)ok();else{toast(tx("unavailable"));fail?.()}})}
function refreshSpeaker(){for(const el of document.querySelectorAll('[data-act="audio"]')){el.parentElement.querySelector(".effects")?.remove();el.outerHTML=speaker()}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled||ads.busy())return;audioStart();const [a,arg]=b.dataset.act.split(":");switch(a){
case"play":if(!SAVE.tutorial){SAVE.tutorial=true;save();how("home");break}start(SAVE.open);break;case"go":start(SAVE.open);break;
case"stage":start(+arg);break;case"home":home();break;case"levels":levels(true);break;case"page":page+=Number(arg);levels();break;case"skills":skills();break;case"chest":chestPrize=null;chest();break;case"language":chooseLanguage();break;case"help":how();break;
case"shop":shop={tab:"suit",id:SAVE.skin};wardrobe();break;case"shopClose":view.equip(SAVE.skin,SAVE.glider);home();break;
case"tab":if(["suit","glider"].includes(arg)){shop={tab:arg,id:arg==="glider"?SAVE.glider:SAVE.skin};wardrobe()}break;case"pick":if(list().some(q=>q.id===arg)){shop.id=arg;wardrobe()}break;
case"wear":if(selectItem(shop.tab,shop.id)){save();wardrobe()}break;case"buy":if(buyItem(shop.tab,shop.id)){selectItem(shop.tab,shop.id);save();wardrobe()}break;
case"adItem":{const t=shop.tab,id=shop.id;reward("rewarded",()=>{if(itemProgress(t,id)){if(owns(t,id))selectItem(t,id);save();toast(tx("rewarded"))}if(state==="shop")wardrobe()});break}
case"skill":if(buySkill(arg)){save();skills()}break;case"skillAd":{const id=arg;reward("rewarded",()=>{if(skillProgress(id)){save();toast(tx("rewarded"))}if(state==="skills")skills()});break}
case"spinFree":chestPrize=chestSpin();if(chestPrize){save();cue("pennant");chest()}break;
case"spinAd":reward("rewarded",()=>{chestPrize=chestSpin(true);if(chestPrize){save();cue("pennant")}if(state==="chest")chest()});break;
case"resume":setState("playing");syncHud();break;case"retry":ads.between(SAVE.best,()=>start(currentIndex));break;case"next":ads.between(SAVE.best,()=>start(currentIndex+1));break;
case"spinachAd":{const r=run;if(!spinachAd)reward("rewarded",()=>{if(run!==r||spinachAd)return;spinachAd=true;r.power=Math.min(6,r.power+1);toast(tx("spinachAd"));if(state==="pause")showPause()});break}
case"reward":{const r=run;reward("rewarded",()=>{if(run===r&&r.continueRun()){setState("playing");toast(tx("rewarded"));syncHud()}});break}
case"double":{const r=run;b.disabled=true;reward("rewardedInterstitial",()=>{if(run===r&&!doubled&&awarded){doubled=true;SAVE.coins+=r.coins;save();toast(tx("rewarded"));if(state==="won")showResult()}},()=>{b.disabled=false});break}
case"audio":SAVE.audio=(SAVE.audio+1)%3;audioMode(SAVE.audio);save();refreshSpeaker();break;
case"select-language":if(L[arg]){SAVE.language=arg;document.documentElement.lang=arg;save();chooseLanguage()}break;case"privacy":ads.privacy();break;
}});
$("pause").addEventListener("click",pause);$("power").addEventListener("click",power);
controls.querySelectorAll("[data-hold]").forEach(b=>{b.addEventListener("pointerdown",e=>{e.preventDefault();if(state!=="playing")return;held.set(e.pointerId,b.dataset.hold);b.setPointerCapture(e.pointerId);b.classList.add("pressed")});for(const k of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(k,e=>{held.delete(e.pointerId);if(![...held.values()].includes(b.dataset.hold))b.classList.remove("pressed")})});
const keys=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","KeyA","KeyD","KeyW","KeyS","Space"]);
addEventListener("keydown",e=>{if(keys.has(e.code)&&state==="playing"){e.preventDefault();down.add(e.code)}else if(e.code==="KeyE"&&!e.repeat){e.preventDefault();power()}else if(e.code==="Escape"&&!e.repeat&&!ads.busy()){e.preventDefault();if(state==="playing")pause();else if(state==="pause"){setState("playing");syncHud()}else if(["shop","levels","skills","help","language","chest"].includes(state))home()}});
addEventListener("keyup",e=>down.delete(e.code));addEventListener("blur",()=>{clearInput();if(state==="playing")pause()});
const hold=(name,...cs)=>[...held.values()].includes(name)||cs.some(k=>down.has(k));
const input=()=>({x:(hold("right","ArrowRight","KeyD")?1:0)-(hold("left","ArrowLeft","KeyA")?1:0),flap:hold("flap","ArrowUp","Space","KeyW"),dive:hold("dive","ArrowDown","KeyS")});
function loop(now){let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(frozen){requestAnimationFrame(loop);return}if($("toast").classList.contains("on")&&now>toastUntil)$("toast").classList.remove("on");if(view&&run){if(state==="playing"){acc+=dt;while(acc>=1/60){run.step(1/60,input());acc-=1/60;for(const event of run.events){cue(event.name);if(["tag","pennant","power","fall","hit","flagReturn","shield"].includes(event.name))toast(tx(event.name))}if(run.status!=="play"){finish();break}}syncHud()}view.render(dt,run)}requestAnimationFrame(loop)}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing")pause()});
(async()=>{try{await loadModels("assets/",loadingStep);view=new SkyView($("world"),SAVE.skin);await loadingDone();home();requestAnimationFrame(loop);ads.initAds();
 if(location.protocol==="http:"&&["127.0.0.1","localhost"].includes(location.hostname)&&new URLSearchParams(location.search).has("qa"))window.__QA={get state(){return state},get run(){return run},get view(){return view},freeze(v){frozen=v},start(i){SAVE.open=Math.max(SAVE.open,i);SAVE.tutorial=true;start(i)},power,forceLost(){run.p.hearts=0;run.status="lost";finish()}};}catch(e){console.error(e);setState("error",panel("Loading error","<p>"+String(e.message).replaceAll("<","&lt;")+"</p>"))}})();
