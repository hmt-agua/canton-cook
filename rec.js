/* 存档和个人记录。不碰画面，可以单独在 node 里跑。
   整份存档是一个 JSON 对象：网页放 localStorage，微信小游戏放 wx 的本地存储，
   登录 claude.ai 时另外存一份到自己的账号里（只有本人能读）。以后搬平台只换 disk 这一段。 */
const REC=(()=>{
const KEY='egg-teahouse',C=typeof CORE!='undefined'?CORE:require('./core.js'),{LV,DISH}=C;
const hasWx=typeof wx!='undefined'&&!!wx.setStorageSync;
const disk={get:()=>hasWx?wx.getStorageSync(KEY)||'':localStorage.getItem(KEY)||'',set:t=>hasWx?wx.setStorageSync(KEY,t):localStorage.setItem(KEY,t)};
const obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{},num=v=>Number.isFinite(v)?Math.max(0,v):0;
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const SUM=['runs','served','coin','missed','burnt','fires','shoo','fed','up','mon','zero','clean','crack','two','secs','days','top'];
/* 旧存档补齐，坏的数据丢掉 */
function fix(s){s=obj(s);const o={...s,v:2,rev:num(s.rev),lv:{},hot:{},own:{},pos:obj(s.pos),dish:{},med:{},rec:{},hist:[],mute:s.mute?1:0,night:s.night?1:0,tip:s.tip?1:0,hint:s.hint===0||s.hint===1?s.hint:null};
  const L=obj(s.lv),H=obj(s.hot);for(let i=0;i<LV.length;i++)if(H[i])o.hot[i]={b:num(H[i].b),s:Math.min(3,num(H[i].s)),n:num(H[i].n)||1};if(s.best&&!L[0])L[0]={b:s.best,s:s.star||0};for(let i=0;i<LV.length;i++)if(L[i])o.lv[i]={b:num(L[i].b),s:Math.min(3,num(L[i].s)),n:num(L[i].n)||1};
  if(s.done!==undefined)o.hint=null;delete o.done;delete o.best;delete o.star;o.cur=s.cur<LV.length?s.cur|0:0;/* 关卡按顺序打：旧存档从第一个还没拿到星的关接着打 */if(!s.seq){o.seq=1;const f=C.ORD.find(i=>!(o.lv[i]?.s||o.hot[i]?.s));o.cur=f===undefined?C.ORD[0]:f}o.spicy=s.spicy?1:0;/* 操作：0 摇杆，1 点击，null 还没选过 */o.tap=s.tap===0||s.tap===1?s.tap:null;/* 怪客人：来过几次；vis 是正在店里等着的那位 */o.gs={};for(const k in obj(s.gs))if(/^[a-z]{2,8}$/.test(k)&&num(s.gs[k]))o.gs[k]=num(s.gs[k]);o.vis=typeof s.vis=='string'&&/^[a-z]{2,8}$/.test(s.vis)?s.vis:'';o.hin=s.hin?1:0;/* 八卦：go 每条听到第几句，gq 还能听几句新的；hat 两只蛋戴着什么 */o.go={};for(const k in obj(s.go))if(/^[a-z]{2,8}$/.test(k)&&num(s.go[k]))o.go[k]=Math.min(3,num(s.go[k]));o.gq=s.gq==null?3:Math.min(6,num(s.gq));o.hat=[0,1].map(i=>{const h=Array.isArray(s.hat)?s.hat[i]:'';return typeof h=='string'&&o.go[h]>2?h:''});/* 买下来的关 */o.open={};for(const i in obj(s.open))if(LV[i])o.open[i]=1;if(!s.open)o.open[o.cur]=1;o.money=typeof s.money=='number'?num(s.money):Object.values(o.lv).reduce((a,v)=>a+v.b,0);
  for(const k in obj(s.own))o.own[k]=num(s.own[k]);for(const k in obj(s.dish))if(DISH[k])o.dish[k]=num(s.dish[k]);for(const m of MED)if(obj(s.med)[m.k])o.med[m.k]=num(s.med[m.k]);
  const r=obj(s.rec);for(const k of SUM)o.rec[k]=num(r[k]);o.rec.runs=Math.max(o.rec.runs,Object.values(o.lv).reduce((a,v)=>a+v.n,0));o.rec.top=Math.max(o.rec.top,...Object.values(o.lv).map(v=>v.b),0);
  o.rec.coin=Math.max(o.rec.coin,Object.values(o.lv).reduce((a,v)=>a+v.b,0));o.rec.streak=num(r.streak);o.rec.max=num(r.max);o.rec.last=/^\d{4}-\d\d-\d\d$/.test(r.last)?r.last:'';o.rec.since=num(r.since)||Date.now();
  o.hist=(Array.isArray(s.hist)?s.hist:[]).filter(h=>h&&LV[h.l]&&Number.isFinite(h.t)).slice(-30).map(h=>({t:h.t,l:h.l|0,c:num(h.c),s:Math.min(3,num(h.s)),v:num(h.v)}));
  o.name=typeof s.name=='string'?s.name.slice(0,8):'';const d=obj(s.daily);o.daily=Array.isArray(d.p)&&/^\d{4}-\d\d-\d\d$/.test(d.d)?{d:d.d,p:[0,1,2].map(i=>num(d.p[i]))}:{d:'',p:[0,0,0]};return o}
/* 两份存档合起来：新的为准，成绩、摆设、奖章两边都留 */
function merge(a,b){const[n,o]=a.rev>=b.rev?[a,b]:[b,a],m=fix(JSON.parse(JSON.stringify(n)));for(const q of['lv','hot'])for(const i in o[q]){const x=m[q][i]||{b:0,s:0,n:0},y=o[q][i];m[q][i]={b:Math.max(x.b,y.b),s:Math.max(x.s,y.s),n:Math.max(x.n,y.n)}}
  for(const k in o.own)if(!(k in m.own))m.own[k]=o.own[k];for(const k in o.open)m.open[k]=1;for(const k in o.go)m.go[k]=Math.max(m.go[k]||0,o.go[k]);for(const k in o.gs)m.gs[k]=Math.max(m.gs[k]||0,o.gs[k]);for(const k in o.dish)m.dish[k]=Math.max(m.dish[k]||0,o.dish[k]);for(const k in o.med)m.med[k]=m.med[k]||o.med[k];for(const k of[...SUM,'max'])m.rec[k]=Math.max(m.rec[k],o.rec[k]);m.rec.since=Math.min(m.rec.since,o.rec.since);
  const seen=new Set(m.hist.map(h=>h.t));m.hist=[...m.hist,...o.hist.filter(h=>!seen.has(h.t))].sort((x,y)=>x.t-y.t).slice(-30);m.name=m.name||o.name;m.rev=Math.max(a.rev,b.rev);return m}
/* 每关的地价：每个世界头两关送，第一个世界头三关。玩过的关都算开了 */
const PRICE=C.WORLD.flatMap((w,k)=>w.l.map((i,n)=>[i,n<(k?2:3)?0:[[0,0,0,150,200,250,350],[0,0,250,300,350,400,500],[0,0,350,400,450,500,700],[0,0,450,500,600,700,900,0]][k][n]])).reduce((o,[i,p])=>(o[i]=p,o),{});
/* 最后一关不卖：其他关全部有星才开门 */
const LAST=28,left=s=>C.ORD.filter(j=>j!=LAST&&!(s.lv[j]?.s||s.hot[j]?.s)).length;
const isOpen=(s,i)=>i==LAST?!left(s):!PRICE[i]||!!(s.open[i]||s.lv[i]||s.hot[i]),buyLv=(s,i)=>{if(isOpen(s,i)||s.money<PRICE[i])return false;s.money-=PRICE[i];s.open[i]=1;return true};
const all=s=>C.ORD.every(j=>s.lv[j]?.s||s.hot[j]?.s);
/* ---- 称号、菜式熟练度、奖章 ---- */
const RANK=[[0,'学徒'],[30,'帮厨'],[100,'二厨'],[250,'头厨'],[500,'镬王'],[1000,'蛋厨神']],GRADE=[[1,'学会了'],[15,'熟手'],[50,'招牌菜']];
const step=(T,n)=>{let i=0;while(T[i+1]&&n>=T[i+1][0])i++;return{i,name:T[i][1],from:T[i][0],next:T[i+1]||null}};
const stars=s=>Object.values(s.lv).reduce((a,v)=>a+v.s,0),kinds=s=>Object.keys(s.dish).filter(k=>s.dish[k]>0).length;
/* c 是印章上的字，g 返回现在的进度，n 是目标 */
const MED=[{k:'first',c:'开',n:1,t:'开张大吉',d:'完成第一局',g:s=>s.rec.runs},{k:'s100',c:'百',n:100,t:'百碟纪念',d:'一共出菜 100 碟',g:s=>s.rec.served},{k:'s500',c:'碟',n:500,t:'五百碟',d:'一共出菜 500 碟',g:s=>s.rec.served},{k:'s1000',c:'千',n:1000,t:'千碟不倒',d:'一共出菜 1000 碟',g:s=>s.rec.served},
 {k:'c1',c:'金',n:2000,t:'第一桶金',d:'一共赚到 2000 元',g:s=>s.rec.coin},{k:'c2',c:'万',n:20000,t:'发达喇',d:'一共赚到 20000 元',g:s=>s.rec.coin},{k:'top',c:'旺',n:500,t:'旺到爆',d:'一局赚到 500 元',g:s=>s.rec.top},{k:'zero',c:'满',n:1,t:'滴水不漏',d:'一局出 8 碟以上，没漏单',g:s=>s.rec.zero},
 {k:'clean',c:'净',n:5,t:'干干净净',d:'5 局一锅没糊',g:s=>s.rec.clean},{k:'st1',c:'星',n:12,t:'摘星',d:'拿到 12 颗星',g:stars},{k:'st2',c:'全',n:LV.length*3,t:'全星茶楼',d:'每关都拿 3 颗星',g:stars},{k:'dish',c:'谱',n:Object.keys(DISH).length,t:'识晒全部菜',d:'每道菜都做过',g:kinds},
 {k:'cat',c:'猫',n:15,t:'猫见愁',d:'赶走猫 15 次',g:s=>s.rec.shoo},{k:'lion',c:'狮',n:8,t:'狮子老友',d:'喂狮子 8 次',g:s=>s.rec.fed},{k:'mon',c:'猴',n:10,t:'马骝都惊你',d:'赶走马骝 10 次',g:s=>s.rec.mon||0},{k:'up',c:'让',n:10,t:'唔该让让',d:'请街坊让位 10 次',g:s=>s.rec.up},{k:'fire',c:'火',n:3,t:'火烛小心',d:'厨房着火 3 次',g:s=>s.rec.fires},
 {k:'hot',c:'辣',n:6,t:'无辣不欢',d:'6 关加辣拿到星',g:s=>Object.values(s.hot||{}).filter(v=>v.s>0).length},{k:'crack',c:'碎',n:3,t:'碎碎平安',d:'蛋壳碎到收工 3 次',g:s=>s.rec.crack},{k:'two',c:'双',n:3,t:'老友鬼鬼',d:'两人联机完成 3 局',g:s=>s.rec.two},{k:'hall',c:'楼',n:20,t:'米芝莲都嚟',d:'茶楼摆设买够 20 件',g:s=>Object.keys(s.own).filter(k=>k[1]!='_').length},{k:'hall2',c:'夜',n:20,t:'全城都嚟宵夜',d:'夜茶档摆设买够 20 件',g:s=>Object.keys(s.own).filter(k=>k.startsWith('n_')).length},{k:'hall3',c:'船',n:20,t:'成条珠江都闻到香',d:'海鲜舫摆设买够 20 件',g:s=>Object.keys(s.own).filter(k=>k.startsWith('w_')).length},{k:'hall4',c:'山',n:20,t:'神仙都落嚟等位',d:'竹楼茶居摆设买够 20 件',g:s=>Object.keys(s.own).filter(k=>k.startsWith('m_')).length},{k:'g1',c:'怪',n:6,t:'怪客聚会',d:'认识 6 位怪客人',g:s=>Object.keys(s.gs).length},{k:'g2',c:'友',n:24,t:'怪人之友',d:'认识全部 24 位怪客人',g:s=>Object.keys(s.gs).length},{k:'go',c:'八',n:12,t:'八卦社长',d:'听齐 12 条街坊八卦',g:s=>Object.values(s.go).filter(v=>v>2).length},{k:'day',c:'日',n:7,t:'日日开工',d:'连续 7 天开工',g:s=>s.rec.max}];
const PRIZE=50,TASK=60;
/* ---- 每天三件小事：同一天里固定，换一天就换一批 ---- */
function tasks(s,d=day()){let q=0;for(const c of d)q=(q*31+c.charCodeAt(0))%2147483647;const r=n=>{q=(q*48271+11)%2147483647;return q%n};
  const A=[{n:2,t:'开工 2 局',f:x=>1},{n:500,t:'一共赚 500 元',f:x=>x.coin},{n:15,t:'一共出菜 15 碟',f:x=>x.served}],B=[{n:1,t:'拿一次 3 颗星',f:x=>x.stars>2?1:0},{n:1,t:'一局不漏单',f:x=>!x.missed&&x.served>4?1:0},{n:1,t:'一局不糊锅',f:x=>!x.burnt&&x.served>4?1:0}];
  const D=[{n:1,t:'一局做齐 3 种菜',f:x=>Object.keys(x.dish).length>2?1:0},{n:1,t:'一局出菜 8 碟',f:x=>x.served>7?1:0},{n:1,t:'过一关',f:x=>x.stars>0?1:0}];return[D[r(3)],A[r(3)],B[r(3)]]}
/* 今天的题目当天第一次看到就定下来，过关开了新菜也不会变 */
function today(s){const d=day();if(s.daily.d!=d)s.daily={d,p:[0,0,0]};return tasks(s,d).map((t,i)=>({...t,p:Math.min(t.n,s.daily.p[i]),ok:s.daily.p[i]>=t.n}))}
/* 记一局。x: {l,coin,served,missed,burnt,fires,stars,crack,two,secs,dish,shoo,fed,up}，返回这局有什么新鲜事 */
function add(s,x,t=Date.now()){const r=s.rec,K=x.hot?s.hot:s.lv,o=K[x.l]||{b:0,s:0,n:0},out={old:o.b,was:o.s,best:x.coin>o.b,news:[],med:[],task:[],rank:null},k0=step(RANK,r.served).i;
  const T0=today(s);K[x.l]={b:Math.max(o.b,x.coin),s:Math.max(o.s,x.stars),n:o.n+1};if(x.hot&&x.stars>0){const v=s.lv[x.l]||{b:0,s:0,n:0};s.lv[x.l]={b:v.b,s:Math.max(v.s,x.stars),n:v.n||1}}r.runs++;s.gq=Math.min(6,(s.gq|0)+2);for(const k of['served','coin','missed','burnt','fires','shoo','fed','up','mon','secs'])r[k]+=Math.round(x[k]||0);r.top=Math.max(r.top,x.coin);if(!x.missed&&x.served>=8)r.zero++;if(!x.burnt&&x.served>=5)r.clean++;if(x.crack)r.crack++;if(x.two)r.two++;
  const d=day(t);if(r.last!=d){const[Y,M,D]=d.split('-'),y=day(new Date(+Y,M-1,+D-1,12).getTime());r.streak=r.last==y?r.streak+1:1;r.last=d;r.days++;r.max=Math.max(r.max,r.streak)}
  for(const k in x.dish){if(!s.dish[k])out.news.push(k);s.dish[k]=(s.dish[k]||0)+x.dish[k]}
  s.hist.push({t,l:x.l,c:x.coin,s:x.stars,v:x.served});s.hist=s.hist.slice(-30);/* 全程用摇杆多赚三成，只进钱箱，不影响星星和纪录 */out.bonus=x.joy?Math.round(x.coin*.3):0;s.money+=x.coin+out.bonus;
  T0.forEach((q,i)=>{s.daily.p[i]+=q.f(x);if(!q.ok&&s.daily.p[i]>=q.n){out.task.push(q.t);s.money+=TASK}});
  const k1=step(RANK,r.served);if(k1.i>k0)out.rank=k1.name;out.med=check(s,t);return out}
function check(s,t=Date.now()){const l=[];for(const m of MED)if(!s.med[m.k]&&m.g(s)>=m.n){s.med[m.k]=t;s.money+=PRIZE;l.push(m)}return l}
const streak=s=>{const[Y,M,D]=day().split('-'),y=day(new Date(+Y,M-1,+D-1,12).getTime());return s.rec.last==day()||s.rec.last==y?s.rec.streak:0};
/* ---- 备份码：换手机、换网址、以后搬去微信都用它 ---- */
const b64=t=>{const u=new TextEncoder().encode(t);let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)},un64=t=>new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
const code=s=>'DAN2.'+b64(JSON.stringify(s)),decode=t=>{const m=/DAN2\.([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s/g,''));if(!m||m[1].length>60000)return null;try{const o=JSON.parse(un64(m[1]));return o&&o.v===2&&o.rec?fix(o):null}catch(e){return null}};
let bad=false;function load(){try{return fix(JSON.parse(disk.get()||'{}'))}catch(e){return fix({})}}
let doc=null,wait=0,sent='';
const body=s=>{const{rev,...r}=s;return JSON.stringify(r)};
function put(s){s.rev++;try{disk.set(JSON.stringify(s))}catch(e){bad=true}push(s)}
function push(s){if(!doc)return;clearTimeout(wait);wait=setTimeout(async()=>{const b=body(s);if(b==sent)return;try{await doc.set(JSON.parse(JSON.stringify(s)));sent=b}catch(e){}},1200)}
/* take 收到账号里的存档时调用。没读到真正的结果之前绝不往上写，免得盖掉旧的 */
async function cloud(get,take){try{const c=typeof window!='undefined'&&window.claude;if(!c?.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const d=db.doc('data/users/'+id+'/teahouse');
  const pull=async()=>{const s=await d.get();if(s.metadata?.fromCache)return false;if(s.exists){const o=fix(JSON.parse(JSON.stringify(s.data())));sent=body(o);if(o.rev!=get().rev||body(get())!=sent)await take(o)}return true};
  for(let i=0;i<4;i++){if(await pull()){doc=d;push(get());document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull().catch(()=>{})});return}await new Promise(r=>setTimeout(r,3000*(i+1)))}}catch(e){}}
return{LAST,left,PRICE,isOpen,buyLv,all,fix,merge,load,put,cloud,add,check,today,tasks,streak,step,stars,kinds,code,decode,day,RANK,GRADE,MED,PRIZE,TASK,get bad(){return bad},get online(){return !!doc}}})();
if(typeof module!='undefined')module.exports=REC;
