import {T} from "./core.js";import {Hero} from "./hero.js";import {EDGE,CEILING,RIVALS} from "../sim/levels.js";import {GLIDERS} from "../config.js";import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
const G={box:new T.BoxGeometry(1,1,1),bevel:new RoundedBoxGeometry(1,1,1,3,.05),ball:new T.SphereGeometry(1,20,14),cyl:new T.CylinderGeometry(1,1,1,18),cone:new T.ConeGeometry(1,1,12),ring:new T.TorusGeometry(1,.085,9,24)};
const M=(c,r=.65,m=.10)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function part(g,m,p,x,y,z,sx=1,sy=1,sz=1){const a=new T.Mesh(G[g]||g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}
const rand=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
function waterTex(color){const c=document.createElement("canvas");c.width=c.height=512;const g=c.getContext("2d"),r=rand(color+19);g.fillStyle="#"+color.toString(16).padStart(6,"0");g.fillRect(0,0,512,512);for(let j=0;j<900;j++){let x=r()*512,y=r()*512,w=10+r()*70;g.strokeStyle=j%3===0?"#d8ffff26":"#09364c24";g.lineWidth=.7+r()*1.6;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y-2,x+w*.7,y+2,x+w,y);g.stroke()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(11,11);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function wingGeo(){let s=new T.Shape();s.moveTo(-.24,0);s.quadraticCurveTo(-.43,.55,-.19,1.4);s.quadraticCurveTo(.18,1.84,.55,1.66);s.quadraticCurveTo(.71,.98,.61,.34);s.lineTo(.39,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.055,bevelEnabled:true,bevelSize:.045,bevelThickness:.025,bevelSegments:2,curveSegments:8,steps:1});g.rotateX(-Math.PI/2);g.rotateY(-Math.PI/2);return g}
const WING=wingGeo();
function nameBadge(t,color){const c=document.createElement("canvas");c.width=128;c.height=128;const g=c.getContext("2d");g.beginPath();g.arc(64,64,51,0,Math.PI*2);g.fillStyle="#142c45d9";g.fill();g.strokeStyle="#ffe4b2";g.lineWidth=6;g.stroke();g.fillStyle="#"+color.toString(16).padStart(6,"0");g.font="900 72px system-ui";g.textAlign="center";g.textBaseline="middle";g.fillText(t,64,65);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false})}
export class SkyView{
 constructor(canvas,skin){this.canvas=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.17;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-8,8,15,-15,.1,100);
  this.sun=new T.DirectionalLight(0xffeed1,3.1);this.sun.position.set(-10,18,12);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-12,right:12,top:14,bottom:-12,near:.5,far:48});this.sun.shadow.bias=-.0006;this.scene.add(this.sun,this.sun.target,new T.HemisphereLight(0xf5fdff,0x81bedd,2.45));let rim=new T.DirectionalLight(0x80ccff,1.2);rim.position.set(8,8,-9);this.scene.add(rim);
  this.world=new T.Group();this.scene.add(this.world);this.owned=[];this.live=new Map();this.flagModels=new Map();this.hero=new Hero(skin);this.hero.root.scale.setScalar(1.08);this.scene.add(this.hero.root);
  this.dark=M(0x2c425b,.5,.45);this.brass=M(0xe4b866,.35,.58);this.white=M(0xffedcf,.48,.04);this.teal=M(0x36bdad,.30,.43);this.feather=M(0x5392aa,.43,.25);this.flagMat=M(0xffcb56,.33,.4);this.red=M(0xd86e53,.45,.15);this.rivalMats=RIVALS.map(e=>M(e.color,.42,.32));this.badges=RIVALS.map((e,i)=>nameBadge(i===5?"★":"◆",e.color));this.playerPaint=M(0x36bdad,.30,.43);this.playerFeather=M(0x85dabd,.43,.25);this.player=this.glider(this.playerPaint,0,this.playerFeather);this.player.root.scale.setScalar(1.14);this.scene.add(this.player.root);this.t=0;this.mode="play";this.lift=0;this.quality=2;this.fpsTime=0;this.frames=0;this.resize();addEventListener("resize",()=>this.resize())
 }
 own(v){this.owned.push(v);return v}
 clear(){this.scene.remove(this.world);for(const m of this.owned){m.map?.dispose?.();m.dispose?.()}this.owned=[];this.world=new T.Group();this.scene.add(this.world);this.live.clear();this.flagModels.clear()}
 resize(){let w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.25,1.65][this.quality]));this.renderer.setSize(w,h,false);let a=w/h,H=this.mode==="show"?Math.max(4.6,3.0/a):Math.max(10.4,7.75/a);this.camera.left=-H*a;this.camera.right=H*a;this.camera.top=H;this.camera.bottom=-H;this.cameraPose();this.camera.updateProjectionMatrix()}
 setMode(mode,lift=0){this.lift=lift;if(this.mode!==mode){this.mode=mode;this.resize()}else this.cameraPose()}
 cameraPose(){const p=this.run?.p;if(this.mode==="show"&&p){const y=p.y+1.1+this.lift;this.camera.position.set(p.x,y+1.4,18);this.camera.lookAt(p.x,y,0);}else{this.camera.position.set(0,10.3,22);this.camera.lookAt(0,8.2,0)}}
 glider(paint,kind,feather=this.feather){const root=new T.Group(),hull=new T.Group();root.add(hull);const d=this.dark,b=this.brass,w=this.white;
  part("ball",paint,hull,0,0,0,.45,.30,.70);part("ball",d,hull,0,-.08,-.12,.39,.24,.49);part("ring",b,hull,0,.04,.16,.46,.34,.46).rotation.x=Math.PI/2;
  part("ball",paint,hull,0,.16,.55,.30,.24,.36);part("bevel",d,hull,0,.30,-.15,.33,.18,.46);part("cone",b,hull,0,.13,.95,.18,.40,.17).rotation.x=Math.PI/2;
  for(const s of [-1,1]){part("ball",w,hull,s*.19,.25,.67,.077,.08,.066);part("ball",d,hull,s*.235,.25,.69,.037,.042,.035);part("cyl",b,hull,s*.31,-.22,-.05,.04,.30,.04);part("bevel",d,hull,s*.31,-.36,.02,.11,.09,.46)}
  let tail=part("bevel",paint,hull,0,.10,-.83,.56,.13,.55);tail.rotation.x=-.13;part("bevel",b,hull,0,.16,-.94,.12,.13,.35);
  const wings=[];for(const s of [-1,1]){const piv=new T.Group();piv.position.set(s*.30,.04,-.05);hull.add(piv);piv.scale.x=s*1.20;const o=new T.Mesh(WING,paint);o.rotation.z=.065;o.castShadow=true;o.receiveShadow=true;piv.add(o);
   for(let j=0;j<5;j++){let a=part("bevel",j%2?feather:b,piv,.43+j*.22,.028,.08-j*.055,.31,.075,.66-j*.07);a.rotation.y=-.12-j*.055;}
   part("cyl",b,piv,.18,.025,-.03,.08,.11,.08);for(let j=0;j<3;j++)part("ball",b,piv,.44+j*.33,.075,0,.067,.049,.067);wings.push(piv)}
  if(kind>0){part("cyl",d,hull,0,.10,-.42,.18,.25,.18);part("ball",w,hull,0,.23,-.42,.17,.15,.17)}
  if(kind===5){part("ring",b,hull,0,.39,.30,.26,.26,.26).rotation.x=Math.PI/2;part("cone",b,hull,0,.70,.30,.18,.35,.18)}
  return {root,hull,wings}
 }
 build(run){this.run=run;this.clear();let l=run.level,th=l.theme,g=this.world;this.scene.background=new T.Color(th.sky);this.scene.fog=new T.Fog(th.sky,30,70);const deck=this.own(M(th.deck,.76,.05)),trim=this.own(M(th.trim,.45,.34)),cloud=this.own(M(th.cloud,.92,0));const water=this.own(new T.MeshStandardMaterial({map:waterTex(th.sea),roughness:.38,metalness:.12}));this.water=water;const accent=this.own(M(th.kind==="night"?0x62c4df:th.kind==="ice"?0x449cdb:0xe78343,.64,.07)),cream=this.own(M(0xfff3ce,.55,.05)),flagRed=this.own(M(0xf35e51,.58,.06)),grass=this.own(M(0x69bf58,.85,.02));this.decorFlags=[];part("box",water,g,0,-.55,-8,100,.18,80).castShadow=false;const r=rand(l.world+740);
  // Elevated perches are tethered to coherent buoy supports and rear structural deck pylons.
  for(const p of l.perches){part("bevel",this.dark,g,p.x,p.y-.19,0,p.w,.40,1.70);part("bevel",deck,g,p.x,p.y-.05,.04,p.w,.17,1.78);for(let x=-p.w/2+.23,k=0;x<p.w/2;x+=.46,k++){if(k%2===0)part("bevel",accent,g,p.x+x,p.y+.052,.05,.40,.045,1.70);part("box",trim,g,p.x+x,p.y+.037,.04,.027,.045,1.74);part("cyl",trim,g,p.x+x,p.y-.08,.93,.045,.045,.045).rotation.x=Math.PI/2}
   for(const s of [-1,1]){let x=p.x+s*(p.w/2-.22);part("cyl",this.dark,g,x,p.y+.65,-.64,.055,1.35,.055);part("bevel",trim,g,x,p.y+1.27,-.64,.15,.15,.15);
    if(p.y<2.5){part("cyl",trim,g,x,p.y/2-.15,-.70,.115,p.y+.3,.115);}
    else{const dx=p.x+s*.42-x,dy=1.60,midX=(x+p.x+s*.42)/2;let c=part("cyl",this.dark,g,midX,p.y+dy/2,-1.03,.035,Math.hypot(dx,dy),.035);c.rotation.z=-Math.atan2(dx,dy);}
   }
   if(p.y>=2.5){part("ball",th.kind==="ice"?this.white:trim,g,p.x,p.y+1.88,-1.10,p.w*.42,.55,.53);part("ring",this.dark,g,p.x,p.y+1.87,-1.10,.46,.54,.46).rotation.y=Math.PI/2;part("bevel",this.dark,g,p.x,p.y+1.17,-1.02,.65,.17,.46);}
   part("box",trim,g,p.x,p.y+.78,-.68,p.w-.33,.08,.09);
   // A row of tiny colored signal pennants on the rear rail, clear of the collision plane.
   for(let j=0;j<3;j++){const f=part("box",j%2?cream:flagRed,g,p.x+(j-1)*p.w*.25,p.y+.60,-.73,.22,.26,.032);f.rotation.z=(j-1)*.07;this.decorFlags.push(f)}
  }
  // Soft volumetric clouds in depth; visible area never hides duel silhouettes.
  this.clouds=[];for(let j=0;j<18;j++){let x=(r()-.5)*29,y=1+r()*18,z=-8-r()*12;let c=new T.Group();c.position.set(x,y,z);g.add(c);for(let k=0;k<5;k++){let b=part("ball",cloud,c,(k-2)*.56,r()*.37,0,.77+r()*.35,.40+r()*.30,.55);b.castShadow=false;b.receiveShadow=false}this.clouds.push({c,x,y,z,phase:r()*6})}
  // The world silhouettes and matching thematic landmark details remain behind the playable area.
  const far=this.own(M(th.kind==="ice"?0xb4d4e7:0x6aa7bb,.9));for(let j=0;j<9;j++){let x=-20+j*4.7,ht=1+r()*4;part("cone",far,g,x,.1,-14-r()*4,3.7,ht,3.0);if(j%3===0&&th.kind!=="ice"){part("ball",grass,g,x,-.02,-10.7,2.0,.38,1.24);part("ball",cream,g,x,.03,-10.65,1.5,.15,1.08)}}
  const ship=new T.Group();ship.position.set(-4.1,.1,-6.7);g.add(ship);part("bevel",deck,ship,0,.14,0,4.1,.56,1.3);part("bevel",this.white,ship,-.5,.78,0,1.6,.79,.85);part("cyl",this.dark,ship,.6,1.8,0,.07,2.75,.07);part("box",trim,ship,.98,2.54,.04,.70,.41,.04);
  const x=5.8,z=-7.1;
  if(th.kind==="forge"){for(let j=0;j<3;j++){let xx=x+j*.86;part("cyl",this.dark,g,xx,1.7,z,.36,3.5,.36);part("cyl",trim,g,xx,3.45,z,.45,.18,.45);for(let k=0;k<3;k++){let q=part("ball",cloud,g,xx+.2*k,3.9+k*.45,z,.32+k*.1,.33,.33);q.castShadow=false}}}
  else if(th.kind==="ice"){for(let j=0;j<4;j++)part("cone",this.white,g,x+j*.77,1.4,z,.75,2.9+j*.3,.8)}
  else if(th.kind==="jungle"){for(let j=0;j<3;j++){let xx=x+j*.8;part("cyl",this.dark,g,xx,1.6,z,.14,3.2,.14);for(let k=0;k<7;k++){let a=k/7*Math.PI*2,b=part("cone",this.teal,g,xx+Math.cos(a)*.6,3.2,z+Math.sin(a)*.6,.32,1.46,.35);b.rotation.z=Math.cos(a)*1.1;b.rotation.x=Math.sin(a)*1.1}}}
  else{for(let j=0;j<6;j++)part("cyl",j%2?flagRed:cream,g,x,.35+j*.70,z,.73-j*.032,.70,.73-j*.032);part("cyl",trim,g,x,4.3,z,.87,.35,.87);part("cyl",this.white,g,x,4.65,z,.48,.50,.48);part("cone",this.dark,g,x,5.15,z,.80,.75,.80);}
  this.hero.root.visible=true;this.resize();this.render(0,run);
 }
 equip(id,glider="teal"){this.hero.wear(id);const col=GLIDERS.find(q=>q.id===glider)?.c||GLIDERS[0].c;this.playerPaint.color.set(col);this.playerFeather.color.set(col).lerp(new T.Color(0xffffff),.48)}
 makeEnemy(e){let m=this.glider(this.rivalMats[e.kind],e.champion?5:1);if(e.champion)m.root.scale.setScalar(1.24);let sp=new T.Sprite(this.badges[e.kind]);sp.position.set(0,.85,0);sp.scale.set(.55,.55,1);m.root.add(sp);this.world.add(m.root);return m}
 flag(f){const root=new T.Group();this.world.add(root);part("cyl",this.brass,root,0,0,0,.04,.60,.04);const shape=new T.Shape();shape.moveTo(0,.22);shape.lineTo(.40,.12);shape.lineTo(0,-.08);shape.closePath();let geom=new T.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false});this.owned.push(geom);let m=new T.Mesh(geom,this.flagMat);m.position.set(0,.13,0);root.add(m);part("ball",this.white,root,0,.33,0,.07,.07,.07);return root}
 pose(m,p,dt){m.root.position.set(p.x,p.y,0);m.root.rotation.y=p.dir>0?1.12:-1.12;m.hull.rotation.x=(p.vy||0)*-.025;const a=Math.sin(this.t*14+p.x*.25)*.86;for(let i=0;i<m.wings.length;i++)m.wings[i].rotation.z=(i===0?1:-1)*a;}
 render(dt,run){this.t+=dt;let p=run.p;this.pose(this.player,p,dt);this.player.root.visible=true;this.hero.root.position.set(p.x,p.y+.34,.04);const show=this.mode==="show";this.hero.root.rotation.y=show?Math.sin(this.t*.65)*.27-.20:(p.dir>0?1.12:-1.12)-.72;this.hero.update(Math.max(.001,dt),{...p,inv:0,dir:1,yaw:show?.2:.72,vs:Math.abs(p.vx),punch:0,combo:0},show?"idle":run.status==="won"?"win":p.hurt?"hurt":"ride");if(show){this.player.root.rotation.y=.44+Math.sin(this.t*.64)*.18;this.player.hull.rotation.x=0;this.cameraPose()}this.hero.root.visible=true;this.playerPaint.emissive.set(p.golden>0?0x2ab59c:0x000000);this.playerPaint.emissiveIntensity=p.golden>0?.4:0;
  let es=new Set();for(const e of run.enemies){es.add(e.id);let m=this.live.get(e.id);if(!m){m=this.makeEnemy(e);this.live.set(e.id,m)}this.pose(m,{...e,vy:Math.sin(e.age*2)},dt);m.root.visible=!(e.stun>.1&&Math.sin(this.t*14)>.5)}
  for(const [id,m] of this.live)if(!es.has(id)){this.world.remove(m.root);this.live.delete(id)}
  let fs=new Set();for(const f of run.flags){fs.add(f.id);let m=this.flagModels.get(f.id);if(!m){m=this.flag(f);this.flagModels.set(f.id,m)}m.position.set(f.x,f.y,0);m.rotation.y=this.t*2.2}
  for(const [id,m] of this.flagModels)if(!fs.has(id)){this.world.remove(m);this.flagModels.delete(id)}
  for(let i=0;i<this.decorFlags.length;i++)this.decorFlags[i].rotation.z=Math.sin(this.t*2.7+i*.76)*.16;this.water.map.offset.x=this.t*.009;for(const c of this.clouds){c.c.position.x=c.x+Math.sin(this.t*.11+c.phase)*1.6;}
  this.renderer.render(this.scene,this.camera);this.frames++;this.fpsTime+=dt;if(this.fpsTime>2.5){if(this.frames/this.fpsTime<24&&this.quality>0){this.quality--;if(!this.quality)this.renderer.shadowMap.enabled=false;this.resize()}this.fpsTime=0;this.frames=0}
 }
}
