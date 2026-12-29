/* 蛋定茶楼：画面、触屏、声音 */
{
const V=THREE,$=i=>document.getElementById(i),C=CORE,{DISH,ING,T,POT,LV}=C,H=M3.H,NAME=['大佬','细佬'];
let save={lv:{},hint:null,mute:0,cur:0,money:null,own:{}};try{Object.assign(save,JSON.parse(localStorage.getItem('egg-teahouse')||'{}'))}catch(e){}
if(!save.lv)save.lv={};if(save.best&&!save.lv[0])save.lv[0]={b:save.best,s:save.star||0};if(save.done!==undefined){delete save.done;save.hint=null}save.cur=save.cur<LV.length?save.cur|0:0;if(typeof save.money!='number')save.money=Object.values(save.lv).reduce((a,v)=>a+(v.b||0),0);if(!save.own||typeof save.own!='object')save.own={};
const keep=()=>{try{localStorage.setItem('egg-teahouse',JSON.stringify(save))}catch(e){}};
/* ---- 声音：全部是真实录音 ---- */
let ac,buf={},loops={};
const wake=()=>{if(ac){if(ac.state!='running')ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
  for(const k in SND){const s=atob(SND[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);ac.decodeAudioData(u.buffer,b=>{buf[k]=b;if(LOOP[k])loop(k,b)},()=>{})}};
const LOOP={crowd:.5,water:.5,sizzle:.55,boil:.45,fire:.8,rain:.4};
/* 首尾叠起来，循环时听不出接口 */
const loop=(k,b)=>{const f=Math.floor(b.sampleRate*.5),n=b.length-f,o=ac.createBuffer(1,n,b.sampleRate),a=b.getChannelData(0),d=o.getChannelData(0);for(let i=0;i<n;i++)d[i]=i<f?a[i]*Math.sqrt(i/f)+a[n+i]*Math.sqrt(1-i/f):a[i];const s=ac.createBufferSource(),g=ac.createGain();s.buffer=o;s.loop=true;g.gain.value=0;s.connect(g).connect(ac.destination);s.start();loops[k]=g};
const snd=(k,v=.6,r=1)=>{if(!ac||save.mute||!buf[k])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.playbackRate.value=r*(.95+Math.random()*.1);g.gain.value=v;s.connect(g).connect(ac.destination);s.start()};
const hum=()=>{if(!ac)return;const G=C.G,on=run&&!save.mute,q=f=>on&&G.st.some(f)?1:0,L={crowd:phase=='hall'&&!save.mute&&owned()>1?1:0,sizzle:q(s=>s.ch=='W'&&s.c.s!='idle'&&s.c.s!='fire'),boil:q(s=>s.c&&s.ch!='W'&&s.c.s=='cook'),fire:q(s=>s.c?.s=='fire'),rain:on&&G.L.dark?1:0,water:on&&G.ch.some(c=>c.work?.ch=='N')?1:0};for(const k in loops)loops[k].gain.setTargetAtTime(L[k]*LOOP[k],ac.currentTime,.08)};
/* ---- 场景 ---- */
const cv=$('c'),rd=new V.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:false});rd.outputEncoding=V.sRGBEncoding;rd.setClearColor(0,0);rd.shadowMap.enabled=true;rd.shadowMap.type=V.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;
const sc=new V.Scene(),cam=new V.PerspectiveCamera(24,1,1,60),TILT=.96;
const lights=s=>{s.add(new V.HemisphereLight('#fff9ee','#a9bfae',.5));const d=new V.DirectionalLight('#fff1da',.62);d.position.set(-4,9,4.5);s.add(d);return d};
const sun=lights(sc);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5.5,right:5.5,top:6,bottom:-6,near:1,far:20});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=4;
const mat=new V.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}),food=new V.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:0,side:V.DoubleSide});
const vis={},gg={};
const mesh=(g,m=mat)=>new V.Mesh(g,m);
const X=x=>x-3,Z=z=>z-(ROWS-1)/2;let ROWS=8;
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new V.CanvasTexture(c);t.encoding=V.sRGBEncoding;t.anisotropy=8;return t};
const plane=(w,h,m,x,y,z,rx=0)=>{const p=new V.Mesh(new V.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.x=rx;sc.add(p);return p};
/* 每关的配色：柜子、花砖、窗户、页面底色 */
const TH=[{a:'#7fae9b',b:'#6b9c88',t:['#8fb5a3','#c97a5c'],bg:'#cfe2d7'},{a:'#c98a63',b:'#b3744f',t:['#c9a37c','#7d9a86'],bg:'#efdcc6'},{a:'#eebf62',b:'#dba845',t:['#f0b7a0','#e2a53c'],bg:'#fbeccb'},{a:'#b8493e',b:'#9d3a31',t:['#7f93ad','#b8493e'],bg:'#26354a',night:1,s:'#6a5a55'},{a:'#6f93a6',b:'#5a7d90',t:['#8aa5b3','#d0a657'],bg:'#8fb3bd',boat:1,s:'#96533a'},{a:'#b93f33',b:'#9f3127',t:['#d79a86','#c9a04a'],bg:'#f4dccf'},{a:'#3f8f86',b:'#347a72',t:['#e0b45a','#c9402f'],bg:'#f7e3b8'},{a:'#8f4a34',b:'#7a3c2a',t:['#e2b07a','#b5483a'],bg:'#f2d9c0'},{a:'#4f8f86',b:'#417a72',t:['#8fc0b2','#e9b84a'],bg:'#dcebe0'}];
const beltT=tex(128,96,g=>{g.clearRect(0,0,128,96);g.strokeStyle='#8c9aa0';g.lineWidth=9;g.lineCap='round';g.lineJoin='round';for(const x of[18,82]){g.beginPath();g.moveTo(x,28);g.lineTo(x+20,48);g.lineTo(x,68);g.stroke()}});beltT.wrapS=V.RepeatWrapping;
const beltM=new V.MeshBasicMaterial({map:beltT,transparent:true});beltM.keep=1;
const cartM=new V.Mesh(M3.cartG,mat);cartM.visible=false;sc.add(cartM);let plank=null;
/* 推点心车的阿婆：银发髻，老花镜 */
const poM=new V.Group(),poE=new V.Group();{const t=mesh(HALL.geo('trolley'),mat),h=new M3.B(),fm=new V.MeshBasicMaterial({transparent:true,side:V.DoubleSide,map:tex(420,260,q=>face(q,{f:'glass'},'#4a352a',0))});t.position.set(.45,0,1.75*1);t.rotation.y=Math.PI;fm.map.repeat.set(.74,.74);fm.map.offset.set(.13,.13);
  h.add(M3.eggG(),'#f0cfae');h.add(M3.sph(.41,18,10),'#cfcfca',[0,.2,-.035],[0,0,0],[.93,.86,.93]);h.add(M3.sph(.13,12,8),'#dcdcd6',[0,.56,-.12]);h.add(M3.tor(.09,.02,6,14),'#c9402f',[0,.49,-.1],[1.3,0,0]);h.add(M3.cyl(.36,.3,.26,20),'#8a5a78',[0,-.33,0]);for(const k of[-1,1])h.add(M3.sph(.075,10,8),'#f0cfae',[k*.3,-.06,.28]);
  poE.add(mesh(h.geo(),mat),mesh(M3.faceG(),fm));poE.position.set(-.62,.62,0);poM.add(t,poE);poM.visible=false;sc.add(poM)}
/* 醒狮：头、身、四条腿 */
const lionO=new V.Group(),lionH=new V.Mesh(M3.lionHeadG,mat),lionB=new V.Mesh(M3.lionBodyG,mat),lionL=[0,1,2,3].map(()=>new V.Mesh(M3.lionLegG,mat));lionO.add(lionH,lionB,...lionL);lionO.visible=false;sc.add(lionO);
function lionPose(k,z,t){lionO.visible=!!k;if(!k)return;k.vx=k.vx===undefined||Math.abs(k.vx-k.x)>2?k.x:k.vx+(k.x-k.vx)*Math.min(1,t*18);const sit=k.s=='sit',u=now*(sit?6:9);lionO.position.set(X(k.vx),0,z);const hop=Math.abs(Math.sin(u))*(sit?.12:.05);
  lionB.position.set(.1,hop*.7,0);lionB.rotation.z=Math.sin(u)*.03;lionH.position.set(.62,.92+hop+(sit?Math.sin(now*2.2)*.12:0),sit?.1:0);lionH.rotation.set(Math.sin(u)*.12,sit?.55+Math.sin(now*1.7)*.35:1.35,Math.sin(u*.5)*.16);
  lionL.forEach((l,i)=>{const f=i<2,p=u+(i%2?Math.PI:0);l.position.set((f?.25:-1.15)+(sit?0:Math.sin(p)*.1),Math.max(0,Math.cos(p))*.09,i%2?.2:-.2);l.rotation.y=Math.PI/2})}
let room=null,textures=[],lvNow=-1;
const label=(t,w,h,x,y,z,rx,o={})=>{const draw=(g,W,HH)=>{g.clearRect(0,0,W,HH);if(o.bg){g.fillStyle=o.bg;g.beginPath();g.roundRect?g.roundRect(4,4,W-8,HH-8,o.r||16):g.rect(4,4,W-8,HH-8);g.fill();if(o.line){g.strokeStyle=o.line;g.lineWidth=5;g.stroke()}}g.fillStyle=o.c||'#4a2f1c';g.textAlign='center';g.textBaseline='middle';g.font=`${Math.min(HH*.72,(W-(t.length>1?26:8))/t.length)}px Hand,"PingFang SC","Microsoft YaHei",sans-serif`;g.fillText(t,W/2,HH*.53)},m=tex(Math.round(w*220),Math.round(h*220),draw);textures.push([m,draw]);return plane(w,h,new V.MeshBasicMaterial({map:m,transparent:true}),x,y,z,rx)};
function build(li){if(li===lvNow)return;lvNow=li;const L=LV[li],MAP=L.map,th=TH[li];ROWS=MAP.length;const TZ=-ROWS/2,top=[...MAP[0]].map((c,x)=>c==' '?-1:x).filter(x=>x>=0),wx0=top[0]-3.5,wx1=top[top.length-1]-2.5,wW=wx1-wx0,wX=(wx0+wx1)/2;
  if(room){sc.remove(room);room.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!o.material.keep){o.material.map?.dispose();if(o.material!==mat)o.material.dispose()}})}
  for(const k in vis){sc.remove(vis[k].g);delete vis[k]}for(const k in gg){gg[k].el.remove();delete gg[k]}
  room=new V.Group();textures=[];const root=sc;const kids=sc.children.length;
  const PL=L.slide,noPlank=PL?MAP.map((r,z)=>z==PL.z?r.replace(/\./g,' '):r):MAP;const base=new V.Mesh(M3.kitchen(noPlank,th),mat);plank=null;if(PL){plank=mesh(M3.plankG(PL.x.length),mat);plank.x0=X(PL.x[0])+(PL.x.length-1)/2;plank.position.set(plank.x0,.02,Z(PL.z));sc.add(plank)}base.castShadow=base.receiveShadow=true;sc.add(base);
  /* 花阶砖 */
  {const[A,Bc]=th.t,bgc='#f1ead9',t=tex(256,256,(g)=>{g.fillStyle=bgc;g.fillRect(0,0,256,256);const arc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    if(li%3==1){g.fillStyle=A;g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);for(const[x,y]of[[64,64],[192,192]]){g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=bgc;g.fillRect(-26,-26,52,52);g.fillStyle=Bc;g.fillRect(-13,-13,26,26);g.restore()}}
    else if(li%3==2){for(const x of[0,256])for(const y of[0,256])arc(x,y,60,A);arc(128,128,60,A);arc(128,128,26,Bc);for(const x of[0,256])for(const y of[0,256])arc(x,y,26,Bc)}
    else{for(const x of[0,256])for(const y of[0,256]){arc(x,y,84,A);arc(x,y,66,bgc);arc(x,y,46,Bc)}g.fillStyle=A;for(let i=0;i<4;i++){g.save();g.translate(128,128);g.rotate(i*Math.PI/2);g.beginPath();g.ellipse(0,-40,17,36,0,0,7);g.fill();g.restore()}g.save();g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle=Bc;g.fillRect(-14,-14,28,28);g.restore()}
    g.strokeStyle='#d9cfb9';g.lineWidth=4;g.strokeRect(0,0,256,256)});t.wrapS=t.wrapT=V.RepeatWrapping;
    /* 有地砖的格子拼成一张地面，马路单独一张 */
    const lay=(ok,m)=>{const p=[],u=[],n=[];noPlank.forEach((r,z)=>[...r].forEach((c,x)=>{if(!ok(c))return;const a=X(x)-.5,b=Z(z)-.5;for(const[i,j]of[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){p.push(a+i,0,b+j);u.push(x+i,1-j);n.push(0,1,0)}}));if(!p.length)return;const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(p,3));g.setAttribute('normal',new V.Float32BufferAttribute(n,3));g.setAttribute('uv',new V.Float32BufferAttribute(u,2));const f=new V.Mesh(g,m);f.receiveShadow=true;sc.add(f)};
    const po=!!L.po;lay(c=>c!=' '&&(c!='='||po)&&c!='~',new V.MeshStandardMaterial({map:t,roughness:.8}));
    if(MAP.some(r=>r[0]=='~')){const rt=tex(128,128,g=>{g.fillStyle='#b8332a';g.fillRect(0,0,128,128);g.fillStyle='#e3b64a';g.fillRect(0,8,128,7);g.fillRect(0,113,128,7);g.strokeStyle='#d0533f';g.lineWidth=5;g.beginPath();g.moveTo(64,34);g.lineTo(94,64);g.lineTo(64,94);g.lineTo(34,64);g.closePath();g.stroke()});rt.wrapS=V.RepeatWrapping;lay(c=>c=='~',new V.MeshStandardMaterial({map:rt,roughness:.95}))}
    if(po){const z=MAP.findIndex(r=>r[0]=='=');for(const e of[-.46,.46])plane(7,.05,new V.MeshBasicMaterial({color:'#b5483a'}),0,.008,Z(z)+e,-Math.PI/2)}else if(MAP.some(r=>r[0]=='=')){const rt=tex(128,128,g=>{g.fillStyle='#56616e';g.fillRect(0,0,128,128);let q=5;for(let i=0;i<260;i++){q=q*48271%2147483647;g.fillStyle=i%2?'#4d5865':'#616d7a';g.fillRect(q%128,(q>>8)%128,2,2)}});lay(c=>c=='=',new V.MeshStandardMaterial({map:rt,roughness:.95}));const z0=MAP.findIndex(r=>r[0]=='=');for(let i=0;i<5;i++)plane(.8,.09,new V.MeshBasicMaterial({color:'#e9dcae'}),-2.8+i*1.4,.008,Z(z0+.5),-Math.PI/2);for(const e of[-.44,1.44])plane(7,.07,new V.MeshBasicMaterial({color:'#dfe3e6'}),0,.008,Z(z0+e),-Math.PI/2)}}
  /* 白瓷砖墙和满洲窗 */
  const pn=wW>6?5:wW>3.5?5:1,wall=tex(Math.round(wW*200),360,(g,w,h)=>{g.fillStyle='#8a5630';g.fillRect(0,0,w,h);const n=pn,pw=w/n,col=['#3f8f86','#d9a441','#b8483a'],pane=th.night?'#41536e':li==4?'#aebcc4':'#eef3ea';for(let i=0;i<n;i++){if(i==n>>1)continue;const W=pw-28,HH=h-28,x=i*pw+14,y=14,cx=x+W/2,cy=y+HH/2;g.save();g.beginPath();g.rect(x,y,W,HH);g.clip();g.fillStyle=pane;g.fillRect(x,y,W,HH);const a=col[i%2?1:0],b=col[i%2?0:1];g.fillStyle=a;const Q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const[sx,sy]of Q){g.beginPath();g.moveTo(cx+sx*W/2,cy+sy*HH/2);g.lineTo(cx+sx*W/2-sx*92,cy+sy*HH/2);g.lineTo(cx+sx*W/2,cy+sy*HH/2-sy*92);g.fill()}
    g.lineWidth=9;g.strokeStyle='#7a4a28';const dia=(r,f)=>{g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.closePath();g.fillStyle=f;g.fill();g.stroke()};dia(128,b);dia(84,pane);dia(40,col[2]);g.beginPath();for(const k of[-1,1]){g.moveTo(cx+k*W/2,cy);g.lineTo(cx+k*40,cy);g.moveTo(cx,cy+k*HH/2);g.lineTo(cx,cy+k*40)}for(const[sx,sy]of Q){g.moveTo(cx+sx*W/2-sx*92,cy+sy*HH/2);g.lineTo(cx+sx*W/2,cy+sy*HH/2-sy*92)}g.stroke();g.restore()}});
  plane(wW,1.12,new V.MeshBasicMaterial({map:wall}),wX,2.02,TZ-.05);
  const tile=tex(256,256,g=>{g.fillStyle='#dfe8e2';g.fillRect(0,0,256,256);g.fillStyle='#fbfbf7';for(let y=0;y<4;y++)for(let x=-1;x<2;x++)g.fillRect(x*128+(y%2)*64+3,y*64+3,122,58)});tile.wrapS=tile.wrapT=V.RepeatWrapping;tile.repeat.set(wW,1.4);plane(wW,1.4,new V.MeshStandardMaterial({map:tile,roughness:.4}),wX,.7,TZ-.04).receiveShadow=true;
  label(L.sign,1.9,.6,wX,2.05,TZ+.02,0,{bg:'#1f4a3d',c:'#f0cf83',line:'#d9b45f',r:10});
  const vz=[];MAP.forEach((r,z)=>[...r].forEach((c,x)=>{if(C.CRATE[c]){const f=MAP[z+1]?.[x],open=!f||f==' '||'.=~'.includes(f);open?label(ING[C.CRATE[c]][0],.84,.36,X(x),.5,Z(z)+.64,-.75,{bg:'#fffdf7',c:'#3a2a1e'}):label(ING[C.CRATE[c]][0],.6,.24,X(x),H+.28,Z(z)+.42,-.8,{bg:'#fffdf7',c:'#3a2a1e'})}if(c=='>'||c=='<'){const p=plane(1,.72,beltM,X(x),H+.002,Z(z),-Math.PI/2);if(c=='<')p.rotation.z=Math.PI}if(c=='V')vz.push([x,z]);if(c=='X')label('垃圾',.42,.26,X(x),1.02,Z(z)+.42,-.95,{bg:'#6b7a7e',c:'#fffdf7'});if(c=='E')label('电闸',.42,.24,X(x),H+.72,Z(z)+.1,-.6,{bg:'#c9402f',c:'#fffdf7'})}));
  const[vx,v0]=vz[0];if(v0==0)[...'出菜口'].forEach((t,i)=>label(t,.46,.46,X(vx)-.02+i*.52,H+.02,TZ+.42,-Math.PI/2,{c:'#fff4dc'}));else[...'出菜口'].forEach((t,i)=>label(t,.46,.46,X(vx)+(vx>3?.08:-.1),H+.02,Z(v0-.05+i*.52),-Math.PI/2,{c:'#fff4dc'}));
  for(const o of sc.children.slice(kids))room.add(o);sc.add(room);
  document.body.style.setProperty('--bg',th.bg);document.body.classList.toggle('night',!!th.night);rd.shadowMap.needsUpdate=true}
const redraw=()=>{for(const[t,f]of textures){const c=t.image;f(c.getContext('2d'),c.width,c.height);t.needsUpdate=true}};
/* ---- 台面上会变的东西 ---- */
const flames=[M3.flameG('#f2802b'),M3.flameG('#ffc83d')],flameM=new V.MeshBasicMaterial({vertexColors:true});
const FM=k=>mesh(M3.geo(k),food);
function sync(s,t){const v=vis[s.id]||(vis[s.id]={g:new V.Group(),sig:null,pop:1});if(!v.g.parent){v.g.position.set(X(s.x),H,Z(s.z));sc.add(v.g)}
  const sig=s.c?s.c.in.join()+s.c.s+s.c.d:s.ch=='D'?C.G.rack:s.ch=='N'?C.G.dirty:s.it?M3.keyOf(s.it):'';
  if(sig!==v.sig){const slid=s.sd>.8;v.sig=sig;v.g.clear();v.w=v.lid=v.fl=null;v.ly=0;v.pop=slid?1:0;const add=(o,x=0,y=0,z=0,k=1,to=v.g)=>{o.position.set(x,y,z);o.scale.setScalar(k);to.add(o);return o};
    if(s.c){const q=s.c,inn=(to,y,k)=>{if(q.s=='bad'||q.s=='fire')add(FM('burnt'),0,y,0,k*1.05,to);else if(q.s=='done')add(FM('D_'+q.d),0,y-.05,0,k,to);else q.in.forEach((i,n)=>add(FM(ING[i][1]?i+'1':i),q.in.length>1?(n?.09:-.09):0,y+n*.03,0,k*.85,to))};
      if(s.ch=='W'){v.w=add(new V.Group(),0,.2);add(mesh(M3.wokG),0,0,0,1,v.w);v.in=add(new V.Group(),0,-.1,0,1,v.w);inn(v.in,0,1.02)}
      if(s.ch=='S'){add(mesh(M3.basketG),0,.1);inn(v.g,.27,1);if(q.s=='cook')v.lid=add(mesh(M3.lidG),0,.33)}
      if(s.ch=='G'){if(q.s=='cook')v.lid=add(mesh(M3.lidGG),0,v.ly=.55);else inn(v.g,.5,1.1)}
      if(s.ch=='R'||s.ch=='O'){if(q.s=='cook')v.lid=add(mesh(s.ch=='R'?M3.lidRG:M3.lidOG),0,v.ly=.37);else inn(v.g,.38,1.05)}
      if(s.ch=='M'){if(q.s=='done')add(FM('P_cha'),0,.06,0,1.3);else{v.w=add(new V.Group(),0,.06);add(mesh(M3.kettleG),0,0,0,1.15,v.w);v.in=add(new V.Group(),0,-.1,0,1,v.w);if(q.s!='cook')inn(v.in,.46,.8)}}
      if(s.ch=='P')inn(v.g,.24,1.05);if(s.ch=='F'){if(q.s!='idle'||q.in.length){const w=add(FM('P_yang'),0,.2,0,q.s=='done'?1.25:.001);if(q.s!='done'){v.g.remove(w);inn(v.g,.24,.9)}}}if(s.ch=='C'){if(q.s=='done')add(FM('P_bao'),0,.04,0,1.24);else{add(mesh(M3.claypotG),0,.03);if(q.s=='cook')v.lid=add(mesh(M3.claylidG),0,.23);else inn(v.g,.14,.95)}v.ly=.23}
      if(q.s=='fire'){v.fl=[];for(let i=0;i<5;i++){const f=add(mesh(flames[i%2],flameM),Math.cos(i*1.26)*.15*(i?1:0),.15,Math.sin(i*1.26)*.15*(i?1:0));v.fl.push(f)}}}
    else if(s.ch=='D')for(let i=0;i<C.G.rack;i++)add(FM('plate'),0,.03+i*.04);
    else if(s.ch=='N')for(let i=0;i<C.G.dirty;i++){const p=add(FM('plate'),-.06,.05+i*.05,0,.8);p.rotation.z=.12*(i%2?1:-1)}
    else if(s.it)add(FM(M3.keyOf(s.it)),0,s.ch=='B'?.075:.01,0,1.15)}
  if(C.isK(s))v.g.position.x=X(s.x)-(s.sd>0?s.sd*(s.sv||1):0);
  if(v.pop<1){v.pop=Math.min(1,v.pop+t*5);const k=1+Math.sin(v.pop*Math.PI)*.12;v.g.scale.set(k,k,k)}
  if(v.w){const w=C.G.ch.some(c=>c.work==s)&&s.c.s=='cook',p=now*5%6.283;v.w.rotation.x=w?Math.sin(p)*.22:0;if(s.ch=='M'){v.w.position.y=.06+(w?Math.abs(Math.sin(now*2.4))*.3:0);v.w.rotation.z=w?.35:0}v.w.position.z=w?Math.cos(p)*.06:0;v.in.position.y=-.1+(w?Math.max(0,Math.sin(p-.8))*.32:0);v.in.rotation.y=w?now*2:0;if(w&&v.lp>p)snd('toss',.35);v.lp=p}
  if(v.lid){v.lid.position.y=(v.ly||.33)+(C.G.dark?0:Math.max(0,Math.sin(now*14))*.012)}
  if(v.fl)v.fl.forEach((f,i)=>{const k=1+.35*Math.sin(now*11+i*2);f.scale.set(1.2,k*1.4,1.2);f.rotation.y=now*3+i})}
/* ---- 蛋厨师 ---- */
const blobT=tex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(38,48,40,.5)');r.addColorStop(1,'rgba(38,48,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),blobM=new V.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false});
const ringG=new V.RingGeometry(.4,.47,40),shellC=['#e3ae86','#fbf3e6'],inkC=['#4a2a1c','#4a352a'];
const crackPaint=(g,i,n)=>{g.fillStyle=shellC[i];g.fillRect(0,0,512,256);let s=11+i;const r=()=>(s=s*48271%2147483647)/2147483647;g.fillStyle=i?'#e9dcc8':'#cf9168';g.globalAlpha=.5;for(let k=0;k<70;k++){g.beginPath();g.arc(r()*512,r()*256,.6+r()*1.6,0,7);g.fill()}g.globalAlpha=1;g.strokeStyle='#6b4a38';g.lineWidth=2.4;g.lineJoin='round';for(let k=0;k<n;k++){let x=256+(k%2?1:-1)*(26+k*17),y=36+k*4;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=(j%2?1:-1)*(7+r()*9);y+=9+r()*7;g.lineTo(x,y);if(j==2){g.moveTo(x,y);g.lineTo(x+14,y+10);g.moveTo(x,y)}}g.stroke()}};
const egg=C2=>{const i=C2,g=new V.Group(),b=new V.Group(),c=document.createElement('canvas');c.width=512;c.height=256;const ct=new V.CanvasTexture(c);ct.encoding=V.sRGBEncoding;ct.wrapS=V.RepeatWrapping;ct.offset.x=.5;crackPaint(c.getContext('2d'),i,0);
  const body=mesh(M3.eggG(),new V.MeshStandardMaterial({map:ct,roughness:.7}));
  /* 懒脸：平常、眨眼、干活、着火 */
  const F=[[{f:i?'soc':'late'},0],[{f:i?'soc':'perf'},1],[{f:'flop'},0],[{f:'glass'},0]].map(([t,f])=>{const m=tex(420,260,x=>face(x,t,inkC[i],f));m.repeat.set(.74,.74);m.offset.set(.13,.13);return m}),fm=new V.MeshBasicMaterial({map:F[0],transparent:true,side:V.DoubleSide});
  const fc=mesh(M3.faceG(),fm),cl=mesh(M3.clothes(i)),hl=mesh(M3.handG(shellC[i])),hr=mesh(M3.handG(shellC[i])),fl=mesh(M3.footG(i?'#c9402f':'#4f86b5')),fr=mesh(M3.footG(i?'#c9402f':'#4f86b5')),kn=mesh(M3.knifeG),hold=new V.Group();fc.renderOrder=2;cl.material=new V.MeshStandardMaterial({vertexColors:true,roughness:.8,side:V.DoubleSide});
  b.add(body,fc,cl,hl,hr,kn,hold);g.add(b,fl,fr);g.scale.setScalar(1.12);kn.visible=false;return{i,g,b,F,fm,hl,hr,fl,fr,kn,hold,ct,cx:c.getContext('2d'),n:0,a:0,ph:0,idle:0,sig:null,bl:2+i}};
const eggs=[egg(0),egg(1)];for(const e of eggs){sc.add(e.g);e.sh=plane(1.1,1.1,blobM,0,.012,0,-Math.PI/2);e.sh.renderOrder=1}
const ringM=new V.MeshBasicMaterial({color:'#c9402f',transparent:true,depthWrite:false}),sel=mesh(ringG,ringM);sel.rotation.x=-Math.PI/2;sel.renderOrder=1;sc.add(sel);
const goalR=[0,1].map(()=>{const m=mesh(new V.RingGeometry(.5,.56,4,1),new V.MeshBasicMaterial({color:'#c9402f',transparent:true,depthTest:false}));m.rotation.set(-Math.PI/2,0,Math.PI/4);m.renderOrder=5;sc.add(m);return m});
const hintR=mesh(new V.RingGeometry(.54,.66,4,1),new V.MeshBasicMaterial({color:'#ffd23f',transparent:true,depthTest:false}));hintR.rotation.set(-Math.PI/2,0,Math.PI/4);hintR.renderOrder=6;sc.add(hintR);
const rot4=m=>{m.geometry.rotateZ(Math.PI/4);m.rotation.z=0};goalR.forEach(rot4);rot4(hintR);
function poseEgg(e,c,t){const G=C.G,mv=c.mv&&run,w=c.work,slip=c.slip>0,mop=c.mopT>0;e.idle=mv||w||slip||mop?0:e.idle+t;e.ph+=t*(mv?15:2);
  const o=G.ch[1-c.i],dx=c.x-o.x,dz=c.z-o.z,d=Math.hypot(dx,dz),p=d<.72?(.72-d)/2:0;e.ox=(e.ox||0)+((d>.01?dx/d:c.i?1:-1)*p-(e.ox||0))*Math.min(1,t*12);e.g.position.set(X(c.x)+e.ox,0,Z(c.z)+(d>.01?dz/d*p:0));
  const want=e.idle>.45?0:c.dir;let a=((want-e.a+Math.PI)%6.283+6.283)%6.283-Math.PI;e.a+=a*Math.min(1,t*13);e.g.rotation.y=e.a;
  const s=Math.sin(e.ph);e.b.position.y=.6+(mv?Math.abs(s)*.06:s*.008);e.b.rotation.z=mv?s*.1:0;e.b.rotation.x=slip?-1.25+Math.sin(now*16)*.06:w||mop?.16:-.16*Math.max(0,Math.cos(e.a));if(slip){e.b.position.y=.42;e.a=e.g.rotation.y=0}e.b.scale.set(1,mv?1+Math.abs(s)*.03:1+s*.008,1);
  e.fl.position.set(-.14,mv?Math.max(0,s)*.1:0,.04+(mv?-s*.08:0));e.fr.position.set(.14,mv?Math.max(0,-s)*.1:0,.04+(mv?s*.08:0));
  const k=c.h?M3.keyOf(c.h):'';if(k!=e.sig){e.sig=k;e.hold.clear();if(k)e.hold.add(FM(k))}e.hold.position.y=(e.i?.63:.5);e.hold.scale.setScalar(1.15);
  const chop=w?.ch=='B',ch=Math.abs(Math.sin(w?w.p*8*Math.PI:0));e.kn.visible=!!chop;
  if(k){e.hl.position.set(-.35,.42,.06);e.hr.position.set(.35,.42,.06)}else if(chop){e.hl.position.set(-.18,-.02,.45);e.hr.position.set(.12,.08+ch*.2,.44);e.kn.position.set(.12,.06+ch*.2,.5)}else if(w||mop){const u=now*9;e.hl.position.set(-.16+Math.sin(u)*.05,-.02,.44);e.hr.position.set(.16+Math.cos(u)*.05,.02,.44)}else{e.hl.position.set(-.41,-.1+(mv?s*.05:0),.08);e.hr.position.set(.41,-.1-(mv?s*.05:0),.08)}
  e.bl-=t;if(e.bl<-.14)e.bl=2+Math.random()*3;const f=slip||G.st.some(s=>s.c?.s=='fire')?3:e.bl<0?1:w?2:0;if(e.fm.map!=e.F[f])e.fm.map=e.F[f];
  if(e.n!=G.missed){e.n=G.missed;crackPaint(e.cx,e.i,e.n);e.ct.needsUpdate=true}
  e.sh.position.set(e.g.position.x+.05,.012,e.g.position.z+.03)}
/* ---- 蒸汽、烟、碎屑 ---- */
const puffT=tex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.5,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const parts=[...Array(36)].map(()=>{const s=new V.Sprite(new V.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=7;sc.add(s);return s});let pi=0;
const puff=(x,y,z,o)=>{const s=parts[pi=(pi+1)%parts.length];s.visible=true;s.position.set(x,y,z);s.u={l:1,vx:0,vy:.6,vz:0,g:0,s:.25,gr:.5,a:.6,...o};s.material.color.set(o.c||'#ffffff').convertSRGBToLinear()};
const mist=t=>{for(const s of C.G.st){if(!s.c)continue;const q=s.c,r=(k,o)=>{if(Math.random()<k*t)puff(X(s.x)+(Math.random()-.5)*.35,H+.4,Z(s.z)+(Math.random()-.5)*.3,o)};if(C.G.dark&&q.s!='fire')continue;if(s.ch=='F'){if(q.s=='cook')r(3,{vy:.1,a:.5,c:'#e6f6ff'});continue}if(q.s=='cook')r(s.ch=='S'?7:4,{});if(q.s=='done')r(3,{a:.45});if(q.s=='bad')r(6,{c:'#3a3632',a:.6,s:.3});if(q.s=='fire')r(9,{c:'#2c2826',a:.7,s:.35,vy:1.1})}
  for(const s of parts)if(s.visible){const u=s.u;u.l-=t/(u.d||1.1);if(u.l<=0){s.visible=false;continue}u.vy-=u.g*t;s.position.x+=u.vx*t;s.position.y+=u.vy*t;s.position.z+=u.vz*t;s.scale.setScalar(u.s+(1-u.l)*u.gr);s.material.opacity=u.a*Math.min(1,u.l*2)}};
const bits=(s,cols,n=3)=>{for(let i=0;i<n;i++)puff(X(s.x),H+.18,Z(s.z),{c:cols[i%cols.length],vx:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,vy:1.6+Math.random(),g:7,s:.1,gr:0,a:1,d:.5})};
/* ---- 镜头：把整间厨房塞进订单和按钮之间 ---- */
let W=0,HH=0,dpr0=0;const DMAX=Math.min(devicePixelRatio||1,2.5),DMIN=Math.min(DMAX,1.5);let dpr=DMAX;
function fit(){W=innerWidth;HH=innerHeight;rd.setPixelRatio(dpr);rd.setSize(W,HH,false);cam.aspect=W/HH;cam.clearViewOffset();
  const top=$('hud').hidden?20:$('hud').getBoundingClientRect().bottom+2,bot=$('foot').hidden?(phase=='menu'||phase=='hall'?$('sheet').offsetHeight+22:20):HH-$('foot').getBoundingClientRect().top+2,rw=W-6,rh=Math.max(120,HH-top-bot);
const zz=ROWS/2,pts=[],mp=C.G.L.map;if(phase=='hall')for(const x of[-3.65,3.55])for(const[y,z]of[[-.4,3],[2.98,-3.1],[x<0?2.95:.2,3]])pts.push([x,y,z]);else mp.forEach((r,z)=>[...r].forEach((c,x)=>{if(c!=' ')for(const a of[-.55,.55])for(const b of[-.55,.55])pts.push([X(x)+a,'.=~'.includes(c)?0:1.1,Z(z)+b],[X(x)+a,-.4,Z(z)+b])}));if(phase!='hall')[...mp[0]].forEach((c,x)=>{if(c!=' ')pts.push([X(x)-.6,2.72,-zz],[X(x)+.6,2.72,-zz])});let lo=8,hi=70,b;
  const box=d=>{cam.position.set(0,Math.sin(TILT)*d,Math.cos(TILT)*d);cam.lookAt(0,0,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();const v=new V.Vector3(),r=[1e9,-1e9,1e9,-1e9];for(const p of pts){v.set(...p).project(cam);const x=(v.x+1)/2*W,y=(1-v.y)/2*HH;r[0]=Math.min(r[0],x);r[1]=Math.max(r[1],x);r[2]=Math.min(r[2],y);r[3]=Math.max(r[3],y)}return r};
  for(let i=0;i<24;i++){const m=(lo+hi)/2;b=box(m);if(b[1]-b[0]>rw||b[3]-b[2]>rh)lo=m;else hi=m}b=box(hi);cam.far=hi+12;cam.near=Math.max(1,hi-12);cam.setViewOffset(W,HH,0,(b[2]+b[3])/2-(top+rh/2),W,HH);cam.updateProjectionMatrix();rd.shadowMap.needsUpdate=true;for(const k in gg)place(gg[k])}
const pv=new V.Vector3(),scr=(x,y,z)=>{pv.set(x,y,z).project(cam);return[(pv.x+1)/2*W,(1-pv.y)/2*HH]};
/* ---- 进度条 ---- */
const place=g=>{const[x,y]=scr(X(g.s.x),H+(g.s.c?.75:.55),Z(g.s.z));g.el.style.left=x+'px';g.el.style.top=y+'px'};
function gauge(s){let k=0,c='',t='';if(s.c){const q=s.c,D=DISH[q.d];if(q.s=='cook'){k=Math.max(.02,q.t/D.cook);if(C.G.dark&&s.ch!='X')t='没电'}else if(q.s=='done'){k=1-q.t/D.keep;c=k<.35?'hot':'done';t=k<.35?'快装碟！':s.ch=='F'?'冰好了':'熟了'}else if(q.s=='bad'){c='hot only';t=POT[s.ch][1]}else if(q.s=='fire'){k=s.p;c=k>0?'hot':'hot only';t='着火了！'}}else if(s.ch=='B'&&s.it&&!s.it.cut)k=Math.max(.01,s.p);else if(s.ch=='N'&&s.p>0)k=s.p;
  let g=gg[s.id];if(!k&&!t){if(g&&!g.el.hidden)g.el.hidden=true;return}if(!g){const el=document.createElement('div');el.className='g';el.innerHTML='<i></i><em></em>';$('lay').append(el);g=gg[s.id]={s,el,i:el.firstChild,e:el.lastChild,c:'',t:null};place(g)}
  g.el.hidden=false;if(g.c!==c){g.c=c;g.el.className='g '+c}if(g.t!==t){g.t=t;g.e.textContent=t;g.e.hidden=!t}g.i.style.transform=`scaleX(${Math.max(0,Math.min(1,k))})`}
const float=(x,y,z,t,c='')=>{const p=scr(x,y,z),e=document.createElement('div');e.className='f '+c;e.textContent=t;e.style.top=p[1]+'px';$('lay').append(e);const w=e.offsetWidth/2+6;e.style.left=Math.max(w,Math.min(W-w,p[0]))+'px';setTimeout(()=>e.remove(),1500)};
/* ---- 小图：用同一套模型拍出来 ---- */
const pic={};function shoot(){const s=new V.Scene();lights(s);const c=new V.PerspectiveCamera(20,1,.1,20),one=(k,o,y,d,h=.9)=>{s.add(o);c.position.set(0,Math.sin(h)*d+y,Math.cos(h)*d);c.lookAt(0,y,0);rd.render(s,c);const v=document.createElement('canvas');v.width=v.height=160;v.getContext('2d').drawImage(cv,0,0,160,160);pic[k]=v.toDataURL();s.remove(o)};rd.setPixelRatio(1);rd.setSize(160,160,false);
  for(const k in DISH)one(k,FM('P_'+k),.06,2.05);for(const k in ING)one('i'+k,FM(k),.05,1.45);
  eggs.forEach((e,i)=>{sc.remove(e.g);poseEgg(e,{i,x:3,z:3.5,dir:0,h:null,work:null},0);e.g.rotation.y=0;e.g.position.set(0,0,0);one('e'+i,e.g,.62,3.9,.22);sc.add(e.g)})}
/* ---- 猫、积水、停电 ---- */
const cat=mesh(M3.catG);cat.visible=false;cat.scale.setScalar(1.12);sc.add(cat);const csh=plane(.95,.95,blobM,0,0,0,-Math.PI/2);let run4=null;
const wetM=new V.MeshStandardMaterial({color:'#9fd0e0',transparent:true,opacity:.72,roughness:.12}),wetG=(()=>{const g=new V.CircleGeometry(.4,30),a=g.attributes.position;for(let i=1;i<a.count;i++){const t=i*.21,k=1+.16*Math.sin(t*3)+.08*Math.sin(t*5+1);a.setXY(i,a.getX(i)*k,a.getY(i)*k*.85)}return g})(),wets=[0,1,2].map(i=>{const m=mesh(wetG,wetM);m.rotation.set(-Math.PI/2,0,i*2);m.position.y=.014;sc.add(m);return m});
let drumT=0,drumN=0;
function critters(t){const G=C.G,k=G.cat;if(k){run4=null;cat.visible=true;const y=H+(k.s.ch=='B'?.1:0),pop=Math.min(1,(T.catStay-k.t)*4);cat.position.set(X(k.s.x)+.08,y+(1-pop)*.8,Z(k.s.z)-.12);cat.rotation.set(0,Math.sin(now*1.5)*.15,k.t<2?Math.sin(now*22)*.07:0)}
  else if(cat.visible){if(!run4){const d=cat.position.x<0?-1:1;run4={d,v:2.6}}cat.position.x+=run4.d*t*7;cat.position.y+=run4.v*t;run4.v-=t*9;cat.rotation.y=run4.d*1.4;if(Math.abs(cat.position.x)>6)cat.visible=false}
  if(plank){const S=G.L.slide,f=G.mvA/T.ride;plank.position.x=plank.x0+S.d*(G.mv?1-f:f);if(f>0)rd.shadowMap.needsUpdate=true}
  beltT.offset.x=-now*.55%1;const kc=G.cart;const pq=!!G.L.po;cartM.visible=!!kc&&!pq;poM.visible=!!kc&&pq;if(kc){kc.vx=kc.vx===undefined||Math.abs(kc.vx-kc.x)>2?kc.x:kc.vx+(kc.x-kc.vx)*Math.min(1,t*20);cartM.position.set(X(kc.vx),Math.abs(Math.sin(now*18))*.02,Z(kc.z));cartM.rotation.y=kc.d>0?0:Math.PI;if(pq){poM.position.set(X(kc.vx),0,Z(kc.z));poM.rotation.y=cartM.rotation.y;poE.position.y=.62+Math.abs(Math.sin(now*5))*.04;poE.rotation.y=kc.d>0?.75:Math.PI-.75;poE.rotation.z=Math.sin(now*5)*.07}}
  lionPose(G.lion,G.L.lion?Z(G.L.map.findIndex(r=>r[0]=='~')):0,t);if(G.lion&&(drumT-=t)<=0&&phase=='play'){const sit=G.lion.s=='sit';drumT=sit?.24:.32;snd(drumN%4==0?'drum2':'drum1',.38);if(drumN%2)snd('cym',.2);drumN++}
  csh.visible=!!k;if(k)csh.position.set(cat.position.x,H+.06,cat.position.z);
  wets.forEach((m,i)=>{const w=G.wet[i];m.visible=!!w;if(w)m.position.set(X(w.x),.014,Z(w.z))});
  const dk=phase!='menu'&&G.dark>0;if($('dark').d!==dk){$('dark').d=dk;const e=G.st.find(s=>s.ch=='E');if(e){const[x,y]=scr(X(e.x),H+.3,Z(e.z));$('dark').style.background=`radial-gradient(circle at ${x}px ${y}px,rgba(18,28,48,.05) 24px,rgba(18,28,48,.74) 95px)`}$('dark').className=dk?'on':'';document.body.classList.toggle('out',dk)}
  const rn=!!G.L.dark;if($('rain').hidden==rn)$('rain').hidden=!rn}
/* ---- 界面 ---- */
const star=f=>`<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.500l6.500-.9z" fill="${f?'#e0a92e':'#e4e1d4'}" stroke-linejoin="round"/></svg>`;
const sndIcon=()=>{$('snd').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${save.mute?'<path d="M16 9.500l5 5M21 9.500l-5 5"/>':'<path d="M15.500 9a4.500 4.500 0 010 6M18.200 6.500a8 8 0 010 11"/>'}</svg>`};
const shell=n=>{const K=['M9 5l2 3-2 2 2 3','M15 6l-2 3 2 2-2 2','M6 11l3 1-1 3 2 1','M18 11l-3 2 1 2-2 2','M10 16l2 2-1 2'];$('shell').innerHTML=`<svg viewBox="0 0 24 24"><path d="M12 2c4 0 7.500 6 7.500 11a7.500 8 0 01-15 0C4.500 8 8 2 12 2z" fill="#fbf3e6" stroke="#8a6a54" stroke-width="1.300"/><path d="${K.slice(0,n).join('')||'M0 0'}" fill="none" stroke="#a3402f" stroke-width="1.500"/></svg>${n}/${T.lives}`};
$('who').innerHTML='';const wb=[0,1].map(i=>{const b=document.createElement('button');b.className='w';b.innerHTML='<img alt=""><span><b></b><small></small></span>';b.querySelector('b').textContent=NAME[i];b.onclick=()=>pickEgg(i);$('who').append(b);return b});
const pickEgg=i=>{if(!run||NET.on)return;C.G.act=i;hintAt=0;snd('put',.25)};
const doing=c=>c.work?({B:'切着',N:'洗碗中',M:'拉茶中',W:c.work.c?.s=='fire'?'救火中':'颠锅中'})[c.work.ch]||'救火中':c.slip>0?'滑倒了':c.mopT>0?'拖地中':c.mv?'走着':c.h?(c.h.k=='plate'?(c.h.d?'端着'+DISH[c.h.d].n:'拿着空碟'):c.h.k=='burnt'?'拿着黑炭':'拿着'+(c.h.cut?'切好的':'')+ING[c.h.k][0]):'发呆';
const oe={};
function hud(){const G=C.G,l=Math.ceil(G.left),t=(l/60|0)+':'+String(l%60).padStart(2,'0');if($('time').textContent!=t){$('time').textContent=t;$('time').className=l<=30?'low':''}if($('coin').textContent!=G.coin)$('coin').textContent=G.coin;
  for(const id in oe)if(!G.orders.some(o=>o.id==id)){oe[id].remove();delete oe[id]}
  for(const o of G.orders){let e=oe[o.id];if(!e){const D=DISH[o.d];e=oe[o.id]=document.createElement('div');e.className='o';e.innerHTML=`${o.vip?'<q>包租婆 双倍</q>':''}<img alt="" src="${pic[o.d]}"><strong>${D.n}</strong><div>${D.need.map(k=>`<img alt="${ING[k][0]}" src="${pic['i'+k]}">`).join('')}<em>${D.v}</em></div><u><s></s></u>`;$('orders').append(e);e.s=e.querySelector('s')}const k=o.left/o.max,c=(k<.25?'o low':k<.5?'o mid':'o')+(o.vip?' vip':'');if(e.className!=c)e.className=c;e.s.style.transform=`scaleX(${k})`}
  G.ch.forEach((c,i)=>{const b=wb[i],dd=doing(c);let d=dd;if(NET.on&&i==NET.me)d='你，'+d;if(b.d!=d){b.d=d;b.querySelector('small').textContent=d}const cl=G.act==i?'w on':'w';if(b.className!=cl)b.className=cl})}
let hintAt=0,hintS=null;
const hintOn=()=>save.hint===null?C.G.served<4&&!save.lv[C.G.lv]:!!save.hint;
function hint(){const G=C.G,c=G.ch[G.act],h=$('hint');if(now<hintAt)return;hintAt=now+.15;let t='';hintS=null;const on=hintOn();if(on&&run){if(c.work||c.path.length){const o=G.ch[1-G.act],p=!NET.on&&!o.work&&!o.path.length&&C.plan(o);t=c.work?(p?`${NAME[G.act]}在忙，换${NAME[1-G.act]}干活`:NET.on?'':'两个都在忙，等一下'):''}else{const p=C.plan(c);if(p){hintS=p.s;t=p.t}else t='等锅里熟，盯着点'}}if(h.x!==t){h.x=t;h.textContent=t;h.style.visibility=t?'':'hidden'}if(h.hidden==on){h.hidden=!on;fitSoon()}}
/* ---- 规则那边发生的事 ---- */
const CC={cai:['#6fa83f','#2f7a3a'],xia:['#f3b7a3','#fadfd4'],niu:['#b8433a','#f0c9bd'],la:['#a32f28','#d9776a'],jiang:['#f2dc8e','#ead07a'],mang:['#f6b32e','#f9c44a'],rou:['#e58f88','#f3d9c8'],bo:['#f4c63f','#f6cd4c'],you:['#f8dc72','#fbe58c']};
C.listen((e,d)=>{fx(e,d);NET.ev(e,d)});
const G0=()=>C.G.L.map;
function fx(e,d){const s=d.s;if(e=='chop'){snd(Math.random()<.5?'chop1':'chop2',.7);bits(s,CC[d.k],2)}else if(e=='take')snd(d.k=='plate'?'dish1':'put',.35);else if(e=='put')snd(d.k=='plate'?'dish2':'put',.4);else if(e=='cook')snd(s.ch=='W'?'hiss':'PM'.includes(s.ch)?'splash':'dish1',.6);else if(e=='done')snd('ding',.7);else if(e=='bad'){snd('hiss',.7);float(X(s.x),H+1,Z(s.z),d.t)}else if(e=='fire')snd('clang',.6);else if(e=='out')snd('hiss',.8);else if(e=='dish')snd('dish2',.6);else if(e=='washed')snd('dish1',.5);else if(e=='trash')snd('put',.5);
  else if(e=='order')snd('bell',d.vip?.8:.45,d.vip?1.25:1);else if(e=='say'){if(!NET.on||d.c.i===NET.me)float(X(d.c.x),1.7,Z(d.c.z),d.t)}
  else if(e=='serve'){snd('cash',.7);float(X(s.x)+(s.z==0?0:s.x>3?-.5:.5),H+.9,Z(s.z),'+'+d.v,'coin');const m=FM('P_'+d.d);m.position.set(X(s.x),H+.02,Z(s.z));m.scale.setScalar(1.15);m.dir=s.z==0?0:s.x>3?1:-1;m.age=0;sc.add(m);out.push(m);}
  else if(e=='cat'){snd('cat1',.6);if(!seen.cat++)float(X(s.x),H+1.1,Z(s.z),'猫来了，快点它！')}else if(e=='shoo')snd('cat2',.5);else if(e=='steal'){snd('cat2',.7);float(X(s.x),H+1,Z(s.z),'只猫偷嘢食！')}
  else if(e=='wet'){snd('splash',.4);if(!seen.wet++)float(X(d.w.x),.5,Z(d.w.z),'地滑，点水去拖干')}else if(e=='slip'){snd('slip',.7);float(X(d.c.x),1.3,Z(d.c.z),'哎呀！')}else if(e=='mopped')snd('put',.5)
  else if(e=='ring'){snd('bell',.8,1.5);setTimeout(()=>snd('bell',.7,1.5),260);if(!seen.ring++)float(0,.6,Z(C.MAP.findIndex(r=>r[0]=='=')+.5),C.G.L.po?'点心车嚟啦，让一让':'叮叮，车来了，快让开')}else if(e=='bump'){snd('clang',.8);float(X(d.c.x),1.3,Z(d.c.z),'睇路啊！')}else if(e=='sway'){snd('splash',.6);if(!seen.sway++)float(0,.7,Z(C.G.L.slide.z),'船晃了，跳板会滑')}
  else if(e=='sit'){snd('put',.5);float(X(s.x),H+1.2,Z(s.z),seen.sit++%2?'呢度有冇人坐？':'搭个台得唔得？')}else if(e=='up'){snd('put',.35);float(X(s.x),H+1,Z(s.z),'唔阻你啦')}
  else if(e=='drum'){for(let i=0;i<6;i++)setTimeout(()=>{if(run)snd(i%3?'drum1':'drum2',.35)},i*230)}else if(e=='lion'){if(!seen.lion++)float(0,1.9,Z(G0().findIndex(r=>r[0]=='~')),'狮子要采青，拿棵菜心喂它')}else if(e=='push')float(X(d.c.x),1.3,Z(d.c.z),'借借！')
  else if(e=='feed'){snd('cracker',.6);snd('cash',.6);float(0,1.9,Z(s.z),'红包 +'+d.v,'coin');for(let i=0;i<14;i++)puff((Math.random()-.5)*3,1.2,Z(s.z),{c:i%2?'#d8432f':'#efb93a',vx:(Math.random()-.5)*3,vz:(Math.random()-.5)*2,vy:2+Math.random(),g:6,s:.12,gr:0,a:1,d:.9})}
  else if(e=='dark'){snd('thunder',.8);snd('switch',.6);float(0,1.6,0,'停电了，快去推电闸')}else if(e=='light')snd('switch',.8)
  else if(e=='miss'){snd('crack1',.9);snd('crack4',.7);shell(C.G.missed);float(0,1.8,-2.6,'客人走咗，蛋壳裂了一道')}
  else if(e=='end')setTimeout(()=>{if(C.G.over&&phase=='play')result()},700)}
const seen={cat:0,wet:0,ring:0,sway:0,lion:0,sit:0},out=[];let soon=0;const fitSoon=()=>{soon=2};
/* ---- 开始、暂停、收工 ---- */
let run=false,phase='menu',now=0,demo=0;
const sheet=(h,c)=>{$('sheet').innerHTML=h;$('ov').hidden=false;for(const k in c)if($(k))$(k).onclick=c[k]};
const clearO=()=>{for(const id in oe){oe[id].remove();delete oe[id]}for(const m of out.splice(0))sc.remove(m)};
const crackReset=()=>{eggs.forEach(e=>e.n=-1);cat.visible=false;run4=null;poM.visible=cartM.visible=lionO.visible=false};
function begin(){wake();setup(save.cur);NET.send({t:'start',i:save.cur})}
function setup(i){clearO();build(i);C.start(0,i,HALL.charm(save.own));C.G.act=NET.me;crackReset();for(const k in seen)seen[k]=0;shell(0);phase='play';run=true;$('ov').hidden=true;$('hud').hidden=$('foot').hidden=false;$('hint').hidden=!hintOn();hintAt=0;hud();hint();fit()}
const stars3=n=>[0,1,2].map(i=>star(i<n)).join('');
/* 首页：先选怎么玩 */
function home(){menu();sheet(`<h1>蛋定茶楼</h1><p>两个蛋，一间茶楼，手忙脚乱</p><div class="home"><button id="one"><span><img alt="" src="${pic.e0}"></span><b>一个人玩</b><small>一人管两个蛋</small></button>${inApp?'':`<button id="two"><span><img alt="" src="${pic.e0}"><img alt="" src="${pic.e1}"></span><b>两人联机</b><small>两台手机一起做</small></button>`}</div><button class="hall1" id="hl"><b>装修茶楼</b><small>钱箱 ${save.money} 元</small></button>`,{one:()=>{wake();menu()},two:()=>lobby2(),hl:hall});fit()}
function menu(){if(phase=='hall')hallOff();phase='menu';run=false;clearO();$('hud').hidden=$('foot').hidden=true;pickLv(save.cur)}
/* 选关：点哪关，后面的厨房就换成哪关 */
function pickLv(i){NET.send({t:'lv',i});save.cur=i;keep();build(i);C.start(5,i);crackReset();const L=LV[i],b=save.lv[i];
  sheet(`<h1>选关</h1><div class="lv">${LV.map((l,n)=>`${n==7?'<i>老广一条街</i>':''}<button id="l${n}" class="${n==i?'on':''}" aria-label="第${n+1}关 ${l.n}"><b>${n+1}</b><span>${stars3(save.lv[n]?.s||0)}</span></button>`).join('')}</div><h2>${L.n}</h2><p>${L.tip}</p><div class="how" style="grid-template-columns:repeat(${L.dish.length},minmax(0,1fr))">${L.dish.map(k=>`<div><img alt="" src="${pic[k]}">${DISH[k].n}</div>`).join('')}</div><button class="go" id="go">开工${b?`<small>最佳 ${b.b} 元</small>`:''}</button>${NET.on?`<p class="on2">朋友在线，一人一个蛋<button class="lk" id="off">断开</button></p>`:'<button class="lk" id="mn">回首页</button>'}`,{mn:home,off:()=>{NET.stop();home()},go:begin,...Object.fromEntries(LV.map((l,n)=>['l'+n,()=>{wake();pickLv(n)}]))});fit()}
function pause(far,title){if(phase!='play'||C.G.over)return;if(!run&&!title&&!far)return;run=false;hum();if(!far)NET.send({t:'pause'});const guest=NET.role=='guest';
  sheet(`<h1>${title||'歇一会'}</h1><p>${title?`房号 ${NET.code} 还开着，朋友可以再加入。也可以自己先玩。`:far===1?'朋友按了暂停。':'时间停住了，锅也停住了。'}</p><button class="go" id="go">继续</button>${guest?'':'<button class="lk" id="re">重新开工</button>'}<button class="lk" id="hi">${hintOn()?'关掉提示':'打开提示'}</button><button class="lk" id="mn">${guest?'离开房间':'选关'}</button>`,{mn:guest?leave:menu,go:()=>resume(),re:begin,hi:()=>{save.hint=hintOn()?0:1;keep();hintAt=0;$('hi').textContent=save.hint?'关掉提示':'打开提示';$('hint').hidden=!save.hint;fit()}})}
function resume(far){if(phase!='play'||C.G.over)return;if(!far){wake();NET.send({t:'go'})}run=true;$('ov').hidden=true}
/* ---- 装修茶楼 ---- */
let hs=null,hg={},hc=[],hfan=null,hpic={};
function hallOff(){document.body.classList.remove('hall');phase='menu';build(save.cur);fit()}
function hallBuild(){if(!hs){hs=new V.Scene();const d=lights(hs);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-5.5,right:5.5,top:6,bottom:-6,near:1,far:22});d.shadow.bias=-.0006;d.shadow.normalBias=.03;const b=mesh(HALL.base());b.castShadow=b.receiveShadow=true;hs.add(b);
    const ft=tex(256,256,g=>{g.fillStyle='#f1ead9';g.fillRect(0,0,256,256);const arc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};for(const x of[0,256])for(const y of[0,256]){arc(x,y,84,'#8fb5a3');arc(x,y,66,'#f1ead9');arc(x,y,46,'#c97a5c')}g.save();g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle='#d9a441';g.fillRect(-26,-26,52,52);g.fillStyle='#f1ead9';g.fillRect(-13,-13,26,26);g.restore();g.strokeStyle='#d9cfb9';g.lineWidth=4;g.strokeRect(0,0,256,256)});ft.wrapS=ft.wrapT=V.RepeatWrapping;ft.repeat.set(8,7);
    const f=new V.Mesh(new V.PlaneGeometry(6.98,5.98),new V.MeshStandardMaterial({map:ft,roughness:.8}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;hg.floor=f;
    const wt=tex(128,128,g=>{g.fillStyle='#dbe7dd';g.fillRect(0,0,128,128);g.fillStyle='#5f9c86';for(let y=0;y<4;y++)for(let x=-1;x<2;x++)g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28)});wt.wrapS=wt.wrapT=V.RepeatWrapping;wt.repeat.set(7,1);const w=new V.Group(),wm=new V.MeshStandardMaterial({map:wt,roughness:.35}),w1=new V.Mesh(new V.PlaneGeometry(7,1),wm),w2=new V.Mesh(new V.PlaneGeometry(6,1),wm);w1.position.set(0,.5,-2.985);w2.position.set(-3.49,.5,0);w2.rotation.y=Math.PI/2;w.add(w1,w2);hg.wall=w;
    for(const k in HALL.IT){const it=HALL.IT[k];if(!it.f)continue;const m=mesh(HALL.geo(k));m.castShadow=!it.spin;m.receiveShadow=true;if(it.spin){m.position.set(...it.spin);hfan=m}if(it.text){const[t,w,h,x,y,z,c]=it.text,q=new V.Group(),g=new V.Mesh(new V.PlaneGeometry(w,h),new V.MeshBasicMaterial({transparent:true,map:tex(256,144,p=>{p.font='110px hand,sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillStyle=c;p.shadowColor=c;p.shadowBlur=14;p.fillText(t,128,76)})}));g.position.set(x,y,z);q.add(m,g);hg[k]=q}else hg[k]=m}
    const sh=['#e3ae86','#fbf3e6','#d9c2a0','#f3d6c0','#cfe0d8','#fbf3e6'],fs=['late','soc','clingy','fast','perf','zen'];HALL.SEAT.forEach(([x,z,ry,t2],i)=>{const g=new V.Group(),b=new V.Group(),F=[0,1,3].map(f=>{const m=tex(420,260,q=>face(q,{f:fs[i]},'#4a352a',f));m.repeat.set(.74,.74);m.offset.set(.13,.13);return m}),fm=new V.MeshBasicMaterial({map:F[0],transparent:true,side:V.DoubleSide}),bd=new V.Mesh(M3.eggG(),new V.MeshStandardMaterial({color:new V.Color(sh[i]).convertSRGBToLinear(),roughness:.7}));bd.castShadow=true;b.add(bd,new V.Mesh(M3.faceG(),fm));b.position.y=.9;b.rotation.x=-.1;g.add(b);g.scale.setScalar(.95);g.position.set(x,0,z);g.rotation.y=ry*.8;hc.push({g,b,F,fm,t2,p:i*1.7,bl:1+i})})}
  for(const k in hg){const on=save.own[k]===1;if(on&&!hg[k].parent)hs.add(hg[k]);if(!on&&hg[k].parent)hs.remove(hg[k])}
  const n=Object.keys(save.own).length;hc.forEach((c,i)=>{const on=c.t2?save.own.table2===1&&n>=i:i<1+n/2;if(on&&!c.g.parent)hs.add(c.g);if(!on&&c.g.parent)hs.remove(c.g)});rd.shadowMap.needsUpdate=true}
function hallPics(){if(hpic.cage)return;const s=new V.Scene();lights(s);s.background=new V.Color('#e9e0cc').convertSRGBToLinear();const c=new V.PerspectiveCamera(24,1,.1,30);rd.setPixelRatio(1);rd.setSize(160,160,false);for(const k in HALL.IT){const it=HALL.IT[k],o=hg[k],p=o.parent;s.add(o);const[x,y,z,d]=it.cam||(k=='wall'?[0,.5,-3,4]:[0,0,0,5]);const h=k=='floor'?1.2:.42;c.position.set(x+d*.18,y+Math.sin(h)*d,z+Math.cos(h)*d);c.lookAt(x,y,z);rd.render(s,c);const v=document.createElement('canvas');v.width=v.height=160;v.getContext('2d').drawImage(cv,0,0,160,160);hpic[k]=v.toDataURL();s.remove(o);if(p)p.add(o)}}
function hall(){wake();phase='hall';hallBuild();hallPics();document.body.classList.add('hall');$('rain').hidden=true;document.body.classList.remove('night');document.body.style.setProperty('--bg','#e6d3b8');hallSheet();hallBuild();fit()}
const owned=()=>Object.keys(save.own).filter(k=>HALL.IT[k]).length;
function hallSheet(msg){const old=$('shop')?.scrollLeft||0,left=Object.keys(HALL.IT).filter(k=>!(k in save.own)),can=[];let m=save.money;for(const k of left.sort((a,b)=>HALL.IT[a].p-HALL.IT[b].p))if(HALL.IT[k].p<=m){m-=HALL.IT[k].p;can.push(k)}
  sheet(`<div class="bank"><h1>装修茶楼</h1><b>${save.money} 元</b></div><p>${msg||(owned()?`有 ${owned()} 件摆设，客人多等 ${Math.round(HALL.charm(save.own)*100)}%`:'每买一件，客人就多点耐心')}</p><div id="shop">${Object.entries(HALL.IT).map(([k,i])=>`<button data-k="${k}" class="${k in save.own?(save.own[k]?'has':'off'):i.p<=save.money?'':'no'}"><img alt="" src="${hpic[k]}"><b>${i.n}</b><span>${k in save.own?(save.own[k]?'摆着':'收起来了'):i.p+' 元'}</span></button>`).join('')}</div>${can.length>1?`<button class="go" id="all">买得起的全买<small>${can.length} 件 ${can.reduce((a,k)=>a+HALL.IT[k].p,0)} 元</small></button>`:''}<button class="lk" id="mn">返回</button>`,{mn:home,all:()=>buy(can)});
  $('shop').scrollLeft=old;for(const b of $('shop').children)b.onclick=()=>{const k=b.dataset.k,i=HALL.IT[k];if(k in save.own){save.own[k]=save.own[k]?0:1;keep();snd('put',.5);hallBuild();hallSheet()}else if(i.p<=save.money)buy([k]);else hallSheet(`${i.n}还差 ${i.p-save.money} 元，再开工几局`)}}
function buy(l){for(const k of l){save.money-=HALL.IT[k].p;save.own[k]=1}keep();snd('cash',.7);if(l.includes('cage'))snd('bird',.6);hallBuild();hallSheet(l.length>1?`一次买了 ${l.length} 件`:`${HALL.IT[l[0]].n}摆好了`);fit()}
function hallDraw(t){now+=t;for(const c of hc){if(!c.g.parent)continue;c.p+=t;c.b.rotation.z=Math.sin(c.p*1.6)*.05;c.b.position.y=.9+Math.sin(c.p*3)*.01;c.bl-=t;if(c.bl<-.14)c.bl=2+Math.random()*3;const f=c.F[c.bl<0?1:Math.sin(c.p*.9)>.55&&Math.sin(c.p*9)>0?2:0];if(c.fm.map!=f)c.fm.map=f}if(hfan)hfan.rotation.y=now*3;hum();rd.render(hs,cam)}
/* ---- 两人联机的界面 ---- */
const inApp=!!window.claude||window!==window.top,leave=()=>{NET.stop();if(/^#\d{6}$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);home()};
const note=(h,p)=>sheet(`<h1>${h}</h1><p>${p}</p><button class="lk" id="mn">取消</button>`,{mn:leave});
function lobby2(cd){wake();phase='menu';sheet(`<h1>两人联机</h1><p>两台手机打开同一个网址，一人管一个蛋</p><button class="go" id="mk">开房</button><p class="or">或者输入朋友的房号</p><form id="jf"><input id="cd" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="6 位房号" aria-label="房号"><button class="go">加入</button></form><button class="lk" id="mn">回首页</button>`,{mn:leave,mk:()=>{wake();note('正在开房','等几秒');NET.host(room2)}});
  if(typeof cd=='string')$('cd').value=cd;$('jf').onsubmit=e=>{e.preventDefault();wake();const v=$('cd').value.replace(/\D/g,'');if(v.length!=6){$('cd').focus();return}$('cd').blur();note('正在加入','房号 '+v);NET.join(v)};fit()}
function room2(code){const web=location.protocol!='file:',url=location.href.split('#')[0]+'#'+code;sheet(`<h1>等朋友加入</h1><p>朋友点“两人联机”，输入这个房号</p><div class="code">${code}</div>${web?'<button class="go" id="cp">复制邀请链接</button>':''}<button class="lk" id="mn">取消</button>`,{mn:leave,cp:()=>{const done=()=>{$('cp').textContent='复制好了，发给朋友'};navigator.clipboard?.writeText(url).then(done,()=>{$('cp').textContent=code})}});fit()}
NET.bind({fx,running:()=>run,playing:()=>phase=='play',pause:()=>pause(1),resume:()=>resume(1),
  joined(){snd('bell',.7);if(phase=='play'&&!C.G.over){C.G.act=0;NET.send({t:'start',i:C.G.lv});run=true;pause(0);$('sheet').querySelector('p').textContent='朋友回来了，点继续一起开工。'}else menu()},
  left(){if(phase=='play'&&!C.G.over){run=true;pause(1,'朋友掉线了')}else if(phase=='menu')room2(NET.code)},
  linked(){note('连上了','等房主选关')},
  lobby(i){phase='menu';run=false;$('hud').hidden=$('foot').hidden=true;clearO();build(i);C.start(5,i);crackReset();const L=LV[i];sheet(`<h1>等房主开工</h1><h2>第 ${i+1} 关 ${L.n}</h2><p>${L.tip}</p><p>你管细佬，戴白帽子的那个</p><button class="lk" id="mn">离开房间</button>`,{mn:leave});fit()},
  start(i){setup(i)},
  lost(t,was){run=false;phase='menu';hum();const cd=NET.code;sheet(`<h1>断开了</h1><p>${t}</p>${was=='guest'&&cd?'<button class="go" id="ag">再连一次</button>':'<button class="go" id="ag">再试一次</button>'}<button class="lk" id="mn">回首页</button>`,{mn:leave,ag:()=>lobby2(was=='guest'?cd:'')})}});
function result(){run=false;phase='end';hum();const G=C.G,n=C.stars(),o=save.lv[G.lv]||{b:0,s:0},nb=G.coin>o.b;save.lv[G.lv]={b:Math.max(o.b,G.coin),s:Math.max(o.s,n)};save.money+=G.coin;keep();
  const say=G.why=='crack'?'蛋壳碎了，蛋还是一脸淡定。':G.stolen>1?'最大的赢家是猫。':G.fires?'厨房着过火，蛋说问题不大。':G.burnt?'糊了几锅，蛋假装没看见。':n>2?'一锅没糊，蛋想提早下班。':'蛋不急，客人有点急。',nx=G.L.star[n],more=G.lv<LV.length-1&&n>0;
  const gs=NET.role=='guest';sheet(`<h1>${G.why=='crack'?'碎了，收工':'收工'}</h1><div class="st">${stars3(n)}</div><p>${say}</p><dl><div><dt>收入</dt><dd>${G.coin}</dd></div><div><dt>出菜</dt><dd>${G.served}</dd></div><div><dt>漏单</dt><dd>${G.missed}</dd></div><div><dt>糊锅</dt><dd>${G.burnt}</dd></div></dl><p>${nb?'新的最佳成绩':'最佳 '+o.b+' 元'}${G.why!='crack'&&nx?`，再多 ${nx-G.coin} 元多一颗星`:''}<br>钱箱里有 ${save.money} 元</p>${gs?'<p>等房主开下一局</p><button class="lk" id="mn">离开房间</button>':`<button class="go" id="go">${more?'下一关':'再来一局'}</button>${more?'<button class="lk" id="re">再来一局</button>':''}<button class="lk" id="mn">选关</button>`}`,{go:more?()=>{save.cur=G.lv+1;menu()}:begin,re:begin,mn:gs?leave:menu})}
$('pause').onclick=()=>pause();$('snd').onclick=()=>{wake();save.mute=save.mute?0:1;keep();sndIcon();hum()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)pause()});
/* ---- 点哪去哪；电脑可以用方向键、空格、Tab ---- */
const goSt=(c,s)=>NET.role=='guest'?NET.send({t:'st',i:s.id}):C.goStation(c,s);
const ray=new V.Raycaster(),hitAt=(px,py,y)=>{ray.setFromCamera({x:px/W*2-1,y:1-py/HH*2},cam);const o=ray.ray.origin,d=ray.ray.direction,t=(y-o.y)/d.y;return[Math.round(o.x+d.x*t+3),Math.round(o.z+d.z*t+(ROWS-1)/2)]};
function tap(px,py){if(!run)return;const G=C.G,c=G.ch[G.act];if(G.cat){const[kx,ky]=scr(cat.position.x,H+.35,cat.position.z);if(Math.hypot(px-kx,py-ky)<34)return NET.role=='guest'?NET.send({t:'cat'}):C.shoo()}const o=eggs[1-G.act].g.position,[ex,ey]=scr(o.x,.65,o.z),[tx,tz]=hitAt(px,py,H+.12);let s=C.at(tx,tz);const oc=G.ch[1-G.act];if(Math.hypot(px-ex,py-ey)<(s||oc.work?17:30))return pickEgg(1-G.act);
  if(!s){const[x,z]=hitAt(px,py,0);if(C.floor(x,z))return NET.role=='guest'?NET.send({t:'fl',x,z}):C.goFloor(c,x,z);s=C.at(x,z);if(!s&&z>=ROWS)s=C.at(x,ROWS-1)}if(s){goSt(c,s);hintAt=0}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();tap(e.clientX,e.clientY)});
const kd={},KM={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
const steer=()=>{let x=0,z=0;for(const k in kd)if(kd[k]&&KM[k]){x+=KM[k][0];z+=KM[k][1]}if(NET.role=='guest')return NET.send({t:'mv',x,z});if(C.G)C.G.ch.forEach((c,i)=>{if(NET.on&&i)return;c.vx=i==C.G.act?x:0;c.vz=i==C.G.act?z:0})};
addEventListener('keydown',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;if(!run)return;if(KM[k]){e.preventDefault();kd[k]=1;steer()}else if(k==' '&&!e.repeat){e.preventDefault();const c=C.G.ch[C.G.act],x=Math.round(c.x),z=Math.round(c.z),dx=Math.sin(c.dir),dz=Math.cos(c.dir),l=[[0,1],[0,-1],[1,0],[-1,0]].map(([a,b])=>[C.at(x+a,z+b),a*dx+b*dz]).filter(v=>v[0]).sort((a,b)=>b[1]-a[1]);if(l[0])goSt(c,l[0][0])}else if(k=='Tab'){e.preventDefault();pickEgg(1-C.G.act);steer()}else if(k=='Escape')pause()});
addEventListener('keyup',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;if(kd[k]){kd[k]=0;steer()}});addEventListener('blur',()=>{for(const k in kd)kd[k]=0;if(C.G)steer()});
/* ---- 主循环 ---- */
function draw(t){if(phase=='hall')return hallDraw(t);now+=t;const G=C.G;if(run&&NET.role!='guest')C.adv(t);NET.tick(t,!run);for(const s of G.st){sync(s,t);gauge(s)}G.ch.forEach((c,i)=>poseEgg(eggs[i],c,t));mist(phase=='play'&&!run&&!G.over?0:t);critters(phase=='play'&&!run?0:t);
  for(let i=out.length;i--;){const m=out[i];m.age+=t;m.position.x+=m.dir*t*2.4;if(!m.dir)m.position.y+=t*1.6;m.scale.setScalar(1.15*Math.max(.01,1-m.age*(m.dir?.4:1.1)));if(m.age>(m.dir?1.6:.85)){sc.remove(m);out.splice(i,1)}}
  const a=eggs[G.act].g.position,pl=phase=='play';sel.visible=pl;sel.position.set(a.x,.02,a.z);G.ch.forEach((c,i)=>{const m=goalR[i];m.visible=pl&&!!c.goal;if(c.goal){m.position.set(X(c.goal.x),H+.03,Z(c.goal.z));m.material.opacity=i==G.act?.9:.35}});
  if(pl){hud();hint()}hintR.visible=pl&&run&&!!hintS;if(hintS){hintR.position.set(X(hintS.x),H+.04,Z(hintS.z));const k=1+Math.sin(now*6)*.06;hintR.scale.set(k,k,1)}
  hum();rd.render(sc,cam)}
let last=0,slow=0,nf=0,was=0;
function frame(ts){requestAnimationFrame(frame);const d=(ts-last)/1000;last=ts;if(document.hidden||d<=0)return;if(soon&&!--soon)fit();
  /* 手机跟不上（每秒不到 24 帧）才降清晰度，最低 1.5 倍；省电模式固定 30 帧，不算跟不上。降了没变快就调回来 */
  if(d<.2){slow+=d;if(++nf==50){const a=slow/nf;if(was>0){if(a>was*.88){dpr=DMAX;was=-1;fit()}else was=0}else if(!was&&a>.042&&dpr>DMIN){was=a;dpr=Math.max(DMIN,dpr-.5);fit()}slow=nf=0}}draw(Math.min(d,.05))}
addEventListener('resize',fit);sndIcon();C.start(5);build(save.cur);shoot();wb.forEach((b,i)=>b.querySelector('img').src=pic['e'+i]);home();if(!inApp&&/^#\d{6}$/.test(location.hash))lobby2(location.hash.slice(1));requestAnimationFrame(frame);
if(document.fonts?.load)document.fonts.load('40px Hand','蛋定茶楼').then(redraw).catch(()=>{});
window.kitchen={build,menu,pickLv,critters,C,draw,tap,scr,fit,begin,eggs,bot:n=>{for(let i=0;i<n;i++){for(const c of C.G.ch)if(!c.path.length&&!c.work&&!c.goal){const p=C.plan(c);if(p)C.goStation(c,p.s)}C.adv(.1)}},stop:()=>run=false,get run(){return run}};
}
