/* 两人联机：房主的手机算全部规则，每秒发约 12 次厨房现状；朋友的手机只发“我往哪边走、点了哪里、按了什么”。
   牵线用 PeerJS 的免费公共服务，连上以后两台手机直接通话。 */
const NET=(()=>{
const VER=10,PRE='egg-teahouse-hmt-',C=CORE;
let peer=null,conn=null,role='',code='',q=[],acc=0,heard=0,beat=0,seenT=0,ui={},closing=false,wait=0;
const num=(v,a=-1e6,b=1e6)=>{v=+v;return v>=a&&v<=b?v:0},int=(v,a,b)=>Math.round(num(v,a,b)),up=()=>!!(conn&&conn.open);
const load=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'))};document.head.append(s)});
const send=m=>{if(up())try{conn.send(m)}catch(e){}};
/* ---- 把厨房现状压成一小包，再还原。还原时每个值都检查，不直接相信对方发来的内容 ---- */
const r2=v=>Math.round(v*100)/100,itm=i=>i?[i.k,i.cut?1:0,i.d||'',i.o??-1]:0;
const pack=()=>{const G=C.G;return{lv:G.lv,t:r2(G.t),left:r2(G.left),n:[G.coin,G.served,G.missed,G.burnt,G.fires,G.stolen,G.rack,G.dirty,G.over?1:0,G.why=='crack'?1:0],dark:r2(G.dark),wet:G.wet.map(w=>[w.x,w.z]),cat:G.cat?[G.cat.s.id,r2(G.cat.t)]:0,mv:G.mv,ma:r2(G.mvA),wk:G.walk.length?G.walk.map(w=>[w.id,r2(w.x),w.z,w.d,w.k]):0,dk:C.G.L.dock?[G.dk,r2(G.dkNext)]:0,td:C.G.L.tide?[G.td,r2(G.tdNext)]:0,li:G.lion?[G.lion.s,r2(G.lion.x),r2(G.lion.t)]:0,mo:G.mon?[r2(G.mon.x),r2(G.mon.z),G.mon.s=='off'?1:0,itm(G.mon.it)]:0,rk:G.rock.length?G.rock.map(q=>[q.x,r2(q.z),q.s=='up'?1:0,r2(q.t)]):0,cb:C.G.L.cab?[r2(G.cabT),r2(G.cabNext)]:0,k:G.cart?[G.cart.z,r2(G.cart.x),G.cart.d]:0,
  dr:G.dr?[G.dr.s=='open'?1:0,r2(G.dr.t)]:0,cs:G.cs?[G.cs.x,G.cs.z,G.cs.s=='down'?1:0,r2(G.cs.t),itm(G.cs.it)]:0,tr:G.tray,am:G.ama,
  o:G.orders.map(o=>[o.id,o.d,r2(o.left),r2(o.max),o.vip?1:0,o.ama?1:0,o.need||0,o.got||0]),
  c:G.ch.map(c=>[r2(c.x),r2(c.z),r2(c.dir),itm(c.h),c.path.length,c.goal?c.goal.id:-1,c.work?c.work.id:-1,r2(Math.max(0,c.slip)),r2(c.mopT||0),c.mv?1:0,c.up?1:0]),
  s:G.st.map(s=>[itm(s.it),r2(s.p),s.c?[s.c.in,s.c.s,r2(s.c.t),s.c.d||'']:0,s.sd?r2(s.sd):0,s.sv||1])}};
const own=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k);
const unit=i=>{if(!Array.isArray(i))return null;const k=i[0];if(k=='plate')return{k,d:own(C.DISH,i[2])?i[2]:null,...(i[3]>=0?{o:int(i[3],0,9999)}:{})};if(k=='burnt')return{k};if(k=='guest')return{k,t:99};return own(C.ING,k)?{k,cut:!!i[1]}:null};
const ST=['idle','cook','done','bad','fire'];
const unpack=m=>{const G=C.G,n=m.n,S=i=>G.st[int(i,-1,99)]||null;
  G.t=num(m.t);G.left=num(m.left,0,999);['coin','served','missed','burnt','fires','stolen','rack','dirty','over'].forEach((k,i)=>G[k]=int(n[i],0,99999));G.missed=Math.min(G.missed,G.lives);G.rack=Math.min(G.rack,9);G.dirty=Math.min(G.dirty,9);G.why=G.over?(n[9]?'crack':'time'):'';G.dark=num(m.dark,0,99);
  G.wet=m.wet.slice(0,3).map(w=>({x:int(w[0],0,6),z:int(w[1],0,9)}));if(C.G.L.slide&&!!m.mv!=!!G.mv)C.slide();G.mvA=num(m.ma,0,2);if(C.G.L.walk){const was=G.walk;G.walk=(Array.isArray(m.wk)?m.wk:[]).slice(0,12).map(w=>{const id=int(w[0],0,99999);return{id,x:num(w[1],-9,19),z:int(w[2],0,9),d:w[3]>0?1:-1,k:int(w[4],0,3),vx:was.find(o=>o.id==id)?.vx}})}if(C.G.L.dock&&Array.isArray(m.dk)){if(!!m.dk[0]!=!!G.dk)C.setDock(m.dk[0]);G.dkNext=num(m.dk[1],0,99)}if(C.G.L.tide&&Array.isArray(m.td)){if(!!m.td[0]!=!!G.td)C.setTide(m.td[0]);G.tdNext=num(m.td[1],0,99)}if(C.G.L.lion){const l=m.li&&['in','sit','out'].includes(m.li[0])?{s:m.li[0],x:num(m.li[1],-9,19),t:num(m.li[2],0,99),vx:G.lion?.vx}:null,on=l?.s=='sit';if(on!=(G.lion?.s=='sit'))C.lionSit(on);G.lion=l}{const o=G.mon,q=Array.isArray(m.mo)?m.mo:0;G.mon=q?{x:num(q[0],-9,19),z:num(q[1],-9,19),s:q[2]?'off':'on',it:unit(q[3]),vx:o?.vx,vz:o?.vz}:null;const R=G.rock;G.rock=(Array.isArray(m.rk)?m.rk:[]).slice(0,4).map(v=>{const x=int(v[0],0,6);return{x,z:num(v[1],-1,10),s:v[2]?'up':'roll',t:num(v[3],-99,9),hit:[],vz:R.find(e=>e.x==x)?.vz}});if(C.G.L.cab&&Array.isArray(m.cb)){G.cabT=num(m.cb[0],0,9);G.cabNext=num(m.cb[1],-9,99)}}
  G.cart=m.k?{z:int(m.k[0],0,9),x:num(m.k[1],-9,19),d:m.k[2]>0?1:-1,hit:[],vx:G.cart?.vx}:null;G.cat=m.cat&&S(m.cat[0])&&m.cat[0]>=0?{s:S(m.cat[0]),t:num(m.cat[1],0,99)}:null;
  G.dr=Array.isArray(m.dr)?{s:m.dr[0]?'open':'warn',t:num(m.dr[1],-9,9),hit:[]}:null;G.cs=Array.isArray(m.cs)?{x:int(m.cs[0],0,6),z:int(m.cs[1],0,9),s:m.cs[2]?'down':'up',t:num(m.cs[3],-9,9),it:unit(m.cs[4])}:null;G.tray=(Array.isArray(m.tr)?m.tr:[]).filter(d=>own(C.DISH,d)).slice(0,6);G.ama=m.am?1:0;
  G.orders=m.o.slice(0,5).filter(o=>own(C.DISH,o[1])).map(o=>({id:int(o[0],0,9999),d:o[1],left:num(o[2],0,999),max:num(o[3],1,999)||1,vip:!!o[4],ama:o[5]?1:0,...(Array.isArray(o[6])?{need:o[6].filter(k=>own(C.ING,k)).slice(0,4),got:o[7]?1:0}:{})}));
  m.c.slice(0,2).forEach((v,i)=>{const c=G.ch[i];c.tx=num(v[0],0,6);c.tz=num(v[1],0,9);if(c.fresh===undefined||Math.hypot(c.tx-c.x,c.tz-c.z)>2.5){c.x=c.tx;c.z=c.tz;c.fresh=1}const me=i==1&&(c.vx||c.vz);if(!me)c.dir=num(v[2],-9,9);c.h=unit(v[3]);c.path=Array(int(v[4],0,60)).fill(0);c.goal=v[5]>=0?S(v[5]):null;c.work=v[6]>=0?S(v[6]):null;c.slip=num(v[7],0,9);c.mopT=num(v[8],0,9);c.mv=!!v[9];c.up=v[10]?1:0});
  m.s.slice(0,G.st.length).forEach((v,i)=>{const s=G.st[i];s.it=unit(v[0]);s.p=num(v[1],0,2);s.sd=num(v[3],0,1);s.sv=v[4]<0?-1:1;if(s.c&&v[2]){const z=v[2],c=s.c;c.in=z[0].filter(k=>k=='x'||own(C.ING,k)).slice(0,3);c.s=ST.includes(z[1])?z[1]:'idle';c.t=num(z[2],-999,999);c.d=own(C.DISH,z[3])?z[3]:null;if((c.s=='cook'||c.s=='done')&&!c.d)c.s='idle'}})};
/* 事件里的台子和蛋只发编号 */
const ev=(e,d)=>{if(role=='host'&&up()&&(q.length<59||e=='end'))q.push([e,d.s?d.s.id:-1,d.c?d.c.i:-1,d.w?[d.w.x,d.w.z]:0,d.k||'',d.d||'',d.v||0,d.t||'',d.vip?1:0])};
const unev=a=>{const G=C.G,s=G.st[int(a[1],-1,99)],d={s:a[1]>=0?s:undefined,c:a[2]>=0?G.ch[int(a[2],0,1)]:undefined,w:a[3]?{x:int(a[3][0],0,6),z:int(a[3][1],0,9)}:undefined,k:String(a[4]),d:own(C.DISH,a[5])?a[5]:undefined,v:int(a[6],0,9999),t:String(a[7]).slice(0,20),vip:!!a[8]};
  const need={say:'c',slip:'c',bump:'c',push:'c',mopped:'c',wet:'w',mons:'c',monb:'c',rockh:'c',rockw:'w',rock:'w',rockx:'w',caught:'c',csw:'w',cs:'w',csh:'c'}[a[0]]||(['order','miss','ring','sway','drum','lion','fog','dock','dockw','tide','tidew','end','dark','light','washed','dirty','wind','windw','monw','monk','cab','cabw','doorw','door','pung','hu','ama'].includes(a[0])?'':'s');if((need&&!d[need])||(a[0]=='serve'&&!d.d)||(a[0]=='order'&&!d.d))return;ui.fx(String(a[0]),d)};
/* ---- 收到消息 ---- */
function hostGot(m){const G=C.G,c=G&&G.ch[1];if(m.t=='hi'){if(m.v!==VER){send({t:'old'});return}ui.joined()}
  else if(m.t=='pause')ui.pause(1);else if(m.t=='go')ui.resume(1);
  else if(m.t=='mv'){if(c){c.vx=num(m.x,-1,1);c.vz=num(m.z,-1,1)}}
  else if(!c||!ui.running())return;
  else if(m.t=='st'){const s=G.st[int(m.i,0,99)];if(s)C.goStation(c,s)}
  else if(m.t=='fl'){const x=int(m.x,0,6),z=int(m.z,0,9);if(C.floor(x,z))C.goFloor(c,x,z)}
  else if(m.t=='cat')C.shoo();
  else if(m.t=='act')C.actOn(c,Array.isArray(m.w)?null:G.st[int(m.i,0,99)],Array.isArray(m.w)?{x:int(m.w[0],0,6),z:int(m.w[1],0,9)}:null)}
function guestGot(m){if(m.t=='old')return fail('你们俩的版本不一样，两边都刷新一下');if(m.t=='full')return fail('这个房间已经有两个人了');
  if(m.t=='lv')ui.lobby(int(m.i,0,C.LV.length-1),m.h?1:0);
  else if(m.t=='start')ui.start(int(m.i,0,C.LV.length-1),m.h?1:0);
  else if(m.t=='s'){if(C.G.lv!==m.g.lv||!ui.playing())return;unpack(m.g);for(const a of m.e.slice(-60))unev(a)}
  else if(m.t=='pause')ui.pause(1);else if(m.t=='go')ui.resume(1)}
const safe=f=>m=>{heard=performance.now();if(m&&m.t=='bye'){const k=conn;drop();try{k.close()}catch(e){}return}if(m&&typeof m=='object'&&m.t!='beat')try{f(m)}catch(e){console.warn('联机消息看不懂',e)}};
function fail(t){const was=role;stop();ui.lost(t,was)}
function drop(){if(closing)return;if(role=='host'){conn=null;q=[];if(C.G)C.G.ch[1].vx=C.G.ch[1].vz=0;ui.left()}else if(role=='guest')fail('和房主断开了')}
function wire(k,f){conn=k;heard=performance.now();k.on('data',safe(m=>{if(conn===k)f(m)}));const bye=()=>{if(conn===k)drop()};k.on('close',bye);k.on('error',bye)}
const WHY={'peer-unavailable':'找不到这个房号，看看有没有输错','browser-incompatible':'这个浏览器不支持联机，换 Chrome 或 Safari 试试'};
const opt=()=>window.PEER_OPT||{};
async function host(ok){stop();role='host';const my=++wait;try{await load()}catch(e){return fail('联机的文件没载入，检查 peerjs.min.js 有没有上传')}if(my!=wait)return;
  const open=n=>{code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);const p=peer=new Peer(PRE+code,opt());p.on('open',()=>peer===p&&ok(code));
    p.on('connection',k=>{if(up()||(conn&&!conn.dead)){k.on('open',()=>{k.send({t:'full'});setTimeout(()=>k.close(),800)});return}wire(k,hostGot)});
    p.on('disconnected',()=>{if(peer===p&&!p.destroyed)setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)p.reconnect()},2000)});
    p.on('error',e=>{if(peer!==p)return;if(e.type=='unavailable-id'&&n<4){p.destroy();open(n+1)}else if(!p.open&&!up()&&!p.was)fail('开不了房，牵线服务暂时没反应，等一会再试')});p.on('open',()=>p.was=1)};open(0)}
async function join(cd){stop();role='guest';code=cd;const my=++wait;try{await load()}catch(e){return fail('联机的文件没载入，检查 peerjs.min.js 有没有上传')}if(my!=wait)return;
  const p=peer=new Peer(opt());const tm=setTimeout(()=>{if(peer===p&&!up())fail('连不上，换个网络再试，比如都用手机流量')},20000);
  p.on('open',()=>{if(peer!==p||conn)return;const k=p.connect(PRE+cd,{reliable:true,serialization:'json'});wire(k,guestGot);k.on('open',()=>{clearTimeout(tm);k.send({t:'hi',v:VER});ui.linked()})});
  p.on('error',e=>{if(peer!==p||up())return;clearTimeout(tm);fail(WHY[e.type]||'连不上，换个网络再试，比如都用手机流量')})}
function stop(){closing=true;send({t:'bye'});wait++;const p=peer;peer=conn=null;role='';q=[];if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},150);closing=false}
/* 每帧叫一次：房主发现状，两边都留意对方还在不在 */
function tick(t,quiet){if(!role)return;acc+=t;const now=performance.now();if(now-seenT>2000)heard=now;seenT=now;if(now-beat>1500){beat=now;send({t:'beat'})}
  if(up()&&now-heard>(quiet?60000:9000)){const k=conn;drop();try{k.close()}catch(e){}return}
  if(role=='host'&&up()&&ui.playing()&&(acc>.08||q.some(a=>a[0]=='end'))){acc=0;send({t:'s',g:pack(),e:q.splice(0)})}
  if(role=='guest'&&C.G&&ui.playing())for(const c of C.G.ch){if(c.tx===undefined)continue;let k=Math.min(1,t*14);/* 自己的蛋先在本机走，不用等房主回话 */if(c.i==1&&!quiet){const far=Math.hypot(c.tx-c.x,c.tz-c.z);if((c.vx||c.vz)&&!(c.slip>0)){C.walk(c,t);c.mv=1;k=far>1.5?k:far>.9?Math.min(1,t*3):0}else k=Math.min(1,t*8)}c.x+=(c.tx-c.x)*k;c.z+=(c.tz-c.z)*k}}
addEventListener('pagehide',()=>send({t:'bye'}));
return{host,join,stop,send,tick,ev,bind:o=>ui=o,get role(){return role},get code(){return code},get on(){return up()},get me(){return role=='guest'?1:0}}})();
