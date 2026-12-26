// Original airy arcade cues and instrumental, no sampled soundtrack.
let ctx,master,music,fx,mode=0,duck=false,beat=0;
const seq=[0,7,2,9,4,12,7,14,5,9,3,11,2,7,12,4],roots=[48,55,53,50];
function note(n,dt=.14,v=.08,type="triangle",gain=fx,delay=0){if(!ctx||!gain||blocked()||mode===2||(gain===music&&mode!==0)||ctx.state!=="running")return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=440*2**((n-69)/12);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+dt);o.connect(a);a.connect(gain);track(o,gain);o.start(t);o.stop(t+dt+.02)}
function tick(){if(!ctx||mode)return;const r=roots[Math.floor(beat/8)%4];note(r+seq[beat%16]+12,.19,.045,"triangle",music);if(beat%4===0)note(r-12,.25,.05,"sine",music);beat++}

const voices=new Map();
let hidden=typeof document!=="undefined"&&document.hidden,blurred=false,nativeInactive=false,pageAway=false,interval=null;
const blocked=()=>hidden||blurred||nativeInactive||pageAway||duck;
function stopVoices(onlyMusic=false){for(const [o,bus] of voices)if(!onlyMusic||bus===music){try{o.stop()}catch{}try{o.disconnect()}catch{}voices.delete(o)}}
function track(o,bus){voices.set(o,bus);o.addEventListener("ended",()=>voices.delete(o),{once:true})}
function refresh(){if(!ctx||!master||!music||!fx)return;const mute=blocked()||mode===2;
 master.gain.value=mute?0:.72;music.gain.value=mode===0&&!mute?.25:0;fx.gain.value=!mute?.72:0;
 if(mute)stopVoices();else if(mode===1)stopVoices(true);
 if(!mute&&mode===0&&interval===null)interval=setInterval(tick,265);
 else if((mute||mode!==0)&&interval!==null){clearInterval(interval);interval=null}
 if(!mute&&ctx.state==="suspended")ctx.resume().catch(()=>{});
}
function lifecycle(){if(typeof window==="undefined")return;
 document.addEventListener("visibilitychange",()=>{hidden=document.hidden;refresh()});
 window.addEventListener("blur",()=>{blurred=true;refresh()});
 window.addEventListener("focus",()=>{blurred=false;refresh()});
 window.addEventListener("pagehide",()=>{pageAway=true;refresh()});
 window.addEventListener("pageshow",()=>{pageAway=false;hidden=document.hidden;refresh()});
 window.addEventListener("jawk-app-inactive",()=>{nativeInactive=true;refresh()});
 window.addEventListener("jawk-app-active",()=>{nativeInactive=false;blurred=false;hidden=document.hidden;refresh()});
 document.addEventListener("pause",()=>{nativeInactive=true;refresh()});
 document.addEventListener("resume",()=>{nativeInactive=false;blurred=false;hidden=document.hidden;refresh()});
}
lifecycle();
export function audioStart(){if(blocked())return;if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master);master.connect(ctx.destination)}catch{return}}refresh()}
export function audioMode(m){mode=[0,1,2].includes(m)?m:0;refresh()}
export function audioDuck(v){duck=!!v;refresh()}
export const audioStatus=()=>({mode,blocked:blocked(),music:music?.gain.value??0,fx:fx?.gain.value??0,master:master?.gain.value??0,voices:voices.size,timer:interval!==null});
export function cue(k){if(mode===2)return;switch(k){case"flap":note(56,.10,.055,"sine");break;case"land":note(43,.1,.07);break;case"tag":note(64,.14,.11);note(76,.18,.08,"triangle",fx,.08);break;case"pennant":note(83,.18,.10);break;case"power":note(51,.21,.11);note(75,.27,.10,"triangle",fx,.12);break;case"hit":case"fall":note(34,.24,.13,"sawtooth");break;case"win":[60,65,71,78].forEach((n,i)=>note(n,.32,.10,"triangle",fx,i*.10));break;case"lost":case"timeout":note(41,.33,.11);note(33,.5,.09,"triangle",fx,.22);break}}
