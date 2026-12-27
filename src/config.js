export const VERSION="1.1.1",APP_ID="com.jawk.popeyeskyjoust";
export const ADS={"android":{"app":"ca-app-pub-7983529419004158~3715450817","interstitial":"ca-app-pub-7983529419004158/3447857508","rewarded":"ca-app-pub-7983529419004158/2134775835","rewardedInterstitial":"ca-app-pub-7983529419004158/9821694168"},"ios":{"app":"ca-app-pub-7983529419004158~5906499883","interstitial":"ca-app-pub-7983529419004158/8508612497","rewarded":"ca-app-pub-7983529419004158/7652348909","rewardedInterstitial":"ca-app-pub-7983529419004158/5700972980"}};
export const AD_RULES={gap:110,quiet:60,freeStages:2};
export const OUTFITS=[
{id:"sailor",name:"Harbor Sailor",cost:0,hat:"sailor",c:["#1f2f52","#c23a34","#e9e4d6","#6b3f22","#f4efe2"]},
{id:"keeper",name:"Dock Keeper",cost:540,hat:"souwester",c:["#eab72e","#22304a","#354663","#23262d","#dfc574"]},
{id:"captain",name:"Captain",cost:1080,hat:"captain",c:["#24344c","#eee7d2","#1b2744","#17191f","#e9b949"]},
{id:"engineer",name:"Engineer",cost:1800,hat:"helmet",c:["#b66e3a","#442c20","#594c3a","#303539","#e8c169"]},
{id:"deckhand",name:"Deckhand",cost:690,hat:"captain",c:["#159f96","#fbd747","#0a4851","#3a2a22","#18ac9a"]},
{id:"fisher",name:"Fisher",cost:1050,hat:"souwester",c:["#c63432","#fff0cb","#23344d","#2a2230","#c13726"]},
{id:"spinach",name:"Spinach",cost:960,hat:"sailor",c:["#3fae49","#ffd33d","#1f5a35","#3a2a22","#fff9ed"]},
{id:"night",name:"Night pilot",cost:1530,hat:"captain",c:["#473065","#70eaff","#201c46","#1b1830","#4c3979"]},
{id:"midnight",name:"Midnight",cost:-3,hat:"captain",c:["#17253d","#f5ac32","#162035","#111622","#19263a"]},
{id:"admiral",name:"Admiral",cost:-5,hat:"captain",c:["#f2c230","#ffffff","#1d2f5e","#17191f","#ffffff"]}];
export const GLIDERS=[
{id:"teal",name:"Harbor",cost:0,c:"#36bdad"},
{id:"coral",name:"Coral",cost:140,c:"#ff6258"},
{id:"gold",name:"Gold",cost:250,c:"#ffc631"},
{id:"ocean",name:"Ocean",cost:290,c:"#1886df"},
{id:"lime",name:"Lime",cost:350,c:"#8dd43a"},
{id:"orchid",name:"Orchid",cost:420,c:"#aa62d6"},
{id:"pearl",name:"Pearl",cost:600,c:"#f8f2db"},
{id:"royal",name:"Royal",cost:-3,c:"#c39135"}];
export const adsFor=cost=>cost<0?-cost:Math.max(2,Math.min(5,Math.ceil(cost/350)));
export const SKILLS=[
{id:"heart",icon:"♥",cost:[540,1250]},
{id:"magnet",icon:"🧲",cost:[220,440,760]},
{id:"spinach",icon:"✦",cost:[300,750]},
{id:"grip",icon:"➤",cost:[200,480,820]},
{id:"time",icon:"⌛",cost:[150,380,700]},
{id:"shield",icon:"🛡",cost:[900]}];
export const SKILL_ADS=3, CHEST_ADS=6;
