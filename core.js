/* 蛋定茶楼：玩法规则。这里不碰画面，可以单独在 node 里跑（见 test.js） */
const CORE=(()=>{
/* [名字, 要不要切] */
const ING={cai:['菜心',1],xia:['鲜虾',1],pi:['饺皮',0],niu:['牛肉',1],fen:['河粉',0],mi:['大米',0],la:['腊肠',1],jiang:['姜',1],nai:['牛奶',0],mang:['芒果',1],xi:['西米',0],rou:['猪肉',1],bo:['菠萝',1],mian:['蛋面',0],er:['光鹅',0],tang:['蜜糖',0],mij:['米浆',0],hong:['红茶',0],ta:['挞皮',0],dan:['蛋浆',0],tuan:['面团',0],you:['牛油',1],gao:['年糕',1],yu:['鲜鱼',1],xie:['花蟹',1],suan:['炸蒜',0],hey:['荷叶',0],dong:['冬菇',1],fu:['豆腐',0],lai:['荔枝',1],lo:['山坑螺',0],su:['紫苏',1]};
const CRATE={a:'cai',b:'xia',c:'pi',d:'niu',e:'fen',f:'mi',g:'la',h:'jiang',i:'nai',j:'mang',l:'xi',m:'rou',n:'bo',o:'mian',p:'er',q:'tang',r:'mij',s:'hong',t:'ta',u:'dan',v:'tuan',w:'you',x:'gao',y:'xie',z:'suan',1:'hey',2:'dong',3:'fu',4:'lai',5:'lo',6:'su'};
/* need 材料，at 在哪做，cook 要多久，keep 熟了能放多久 */
const DISH={
  cai:{n:'白灼菜心',need:['cai'],at:'P',v:'灼',price:12,cook:5,keep:12},
  mian:{n:'鲜虾捞面',need:['xia','mian'],at:'P',v:'煮',price:24,cook:7,keep:12},
  jiao:{n:'虾饺',need:['xia','pi'],at:'S',v:'蒸',price:22,cook:10,keep:18},
  nai:{n:'姜撞奶',need:['jiang','nai'],at:'S',v:'炖',price:20,cook:8,keep:15},
  he:{n:'干炒牛河',need:['niu','fen'],at:'W',v:'炒',price:28,cook:8,keep:11},
  gu:{n:'菠萝咕噜肉',need:['rou','bo'],at:'W',v:'炒',price:32,cook:9,keep:11},
  bao:{n:'腊味煲仔饭',need:['mi','la'],at:'C',v:'煲',price:34,cook:15,keep:11},
  yang:{n:'杨枝甘露',need:['mang','xi'],at:'F',v:'冰',price:20,cook:7,keep:1e9},
  zhou:{n:'艇仔粥',need:['mi','xia'],at:'P',v:'煲',price:26,cook:11,keep:15},
  pun:{n:'盆菜',need:['xia','rou','cai'],at:'C',v:'炖',price:48,cook:14,keep:14},
  gao:{n:'香煎年糕',need:['gao'],at:'W',v:'煎',price:18,cook:7,keep:12},
  siu:{n:'蜜汁叉烧',need:['rou','tang'],at:'G',v:'烤',price:30,cook:13,keep:16},
  ngo:{n:'烧鹅',need:['er','tang'],at:'G',v:'烤',price:36,cook:18,keep:16},
  cheong:{n:'鲜虾肠粉',need:['xia','mij'],at:'R',v:'蒸',price:22,cook:5,keep:10},
  cha:{n:'丝袜奶茶',need:['hong','nai'],at:'M',v:'拉',price:20,cook:9,keep:16},
  tat:{n:'蛋挞',need:['ta','dan'],at:'O',v:'焗',price:24,cook:10,keep:13},
  boyau:{n:'菠萝油',need:['tuan','you'],at:'O',v:'焗',price:28,cook:11,keep:13},
  ching:{n:'清蒸鱼',need:['yu','jiang'],at:'S',v:'蒸',price:36,cook:9,keep:12},
  hai:{n:'避风塘炒蟹',need:['xie','suan'],at:'W',v:'炒',price:36,cook:9,keep:11},
  hefan:{n:'荷叶饭',need:['mi','dong','hey'],at:'S',v:'蒸',price:54,cook:12,keep:15},
  nong:{n:'煎酿豆腐',need:['fu','rou'],at:'W',v:'煎',price:40,cook:9,keep:10},
  luo:{n:'紫苏炒螺',need:['lo','su'],at:'W',v:'炒',price:42,cook:8,keep:10},
  laib:{n:'荔枝冰',need:['lai','tang'],at:'F',v:'冰',price:32,cook:7,keep:1e9}};
/* 每种锅：名字、煮坏了叫什么 */
const POT={P:['汤锅','煮老了'],S:['蒸笼','蒸烂了'],W:['炒锅','糊了'],C:['砂锅','饭焦了'],F:['冰柜',''],G:['挂炉','烤焦了'],R:['肠粉炉','蒸烂了'],M:['茶炉','茶涩了'],O:['焗炉','焗焦了']};
/* 地图：K 台面 S 蒸笼 P 汤锅 W 炒锅 C 砂锅 F 冰柜 D 干净碟 V 出菜口 N 洗碗池 B 砧板 X 垃圾桶 E 电闸 Q 钓鱼位 J 缆车站（上下或左右成对），小写字母和数字是食材筐，< > 传送带，= 马路，~ 舞狮的红毯，空格是外面，A T Z Y k 是装饰。
   mon：马骝隔多久来一次，rock：落石隔多久一次，cab：哪两个缆车站一对、隔多久开一趟（停电就停）。
   slide：会滑的跳板在第几行、哪几格、滑几格、隔多久 */
const LV=[
 {n:'早茶开市',sign:'蛋定茶楼',tip:'先认认路，三道菜慢慢做',dish:['cai','jiao','he'],gap:27,wait:125,star:[110,250,380],at:[[2,3],[4,5]],map:['ASPWWDT','V.....K','V.....N','K.....K','K.BKB.K','K.....K','X.....K','ZabcdeY']},
 {n:'传送带',sign:'蛋记煲仔',tip:'下面备料，放上传送带，上面负责煮',dish:['cai','bao','jiao'],gap:29,wait:140,star:[90,190,290],at:[[2,5],[3,2]],map:[' ASPCT ',' V...C ',' V...D ',' N...X ','kK>>KKk','K.....K','B.....B','ZagfbcY']},
 {n:'绕圈糖水铺',sign:'蛋甜糖水',tip:'绕着中间跑，地上有水会滑倒，面向水按一下拖干',dish:['yang','nai','jiao'],wet:16,gap:25,wait:125,star:[110,240,370],at:[[1,3],[5,3]],map:[' AVVDT ','h.....b','i.SFS.c','K.BAB.X','j.FNK.K','l.....K',' ZKKKY ']},
 {n:'夜市过马路',sign:'蛋香排档',tip:'听到车铃别站马路上，猫来了走过去赶',dish:['he','gu','mian'],cat:26,cart:13,gap:26,wait:130,star:[120,260,400],at:[[2,1],[4,6]],map:['APWWWkT','N.....V','K.KK..V','=======','=======','o.BB..K','D.....X','ZdemnbY']},
 {n:'珠江船停电',sign:'蛋定茶楼',tip:'两条船靠一块跳板连着，跳板会滑；停电去推电闸',dish:['bao','mian','jiao'],dark:50,slide:{z:4,x:[1,2],d:3,every:15},gap:26,wait:130,star:[120,260,410],at:[[3,2],[3,6]],map:['  KSD  ',' P...C ','V.....C','V.....N',' ..    ','K.....E','B.....B','X.....K',' fgobc ']},
 {n:'包租婆饮茶',sign:'蛋定茶楼',tip:'路窄别挤。包租婆没耐心，但付双倍',dish:['jiao','he','gu','nai'],vip:3,cat:32,gap:24,wait:120,star:[180,390,590],at:[[3,2],[3,6]],map:['  VVX  ',' S...W ',' S...W ','h.....D','i.B.B.N',' c...K ',' K...K ',' b...m ','  den  ']},
 {n:'新张舞狮',sign:'蛋定茶楼',tip:'狮子会停在红毯上挡路，拿棵菜心喂它，有红包',dish:['cai','jiao','he'],lion:30,gap:25,wait:125,star:[160,350,540],at:[[2,1],[3,5]],map:['ASPWWDT','V.....N','V.KKK.X','~~~~~~~','b.....c','B.....B','KK...KK',' ZadeY ']},
 {n:'烧腊店',sign:'蛋记烧腊',tip:'挂炉慢，早点挂上去。阿婆推点心车过来要让路',dish:['siu','cheong','ngo'],cart:22,po:1,gap:26,wait:130,star:[150,320,500],at:[[2,3],[4,5]],map:['AGGDNXT','V.....p','V.KKK.K','B.....q','=======','B..K..R','m..K..R','K.....b',' ZrKKY ']},
 {n:'冰室搭台',sign:'蛋冰室',tip:'街坊会坐上台面搭台，走过去请他让一让',dish:['cha','tat','boyau'],sit:17,gap:25,wait:130,star:[120,250,390],at:[[2,3],[4,5]],map:['AVVKDNT','s.....t','KKKK..O','M.....O','M..KKKK','i.....X','KKKK..u','B.....B',' vKwKK ']},
 {n:'骑楼回南天',sign:'蛋记骑楼',tip:'回南天，墙都出水。屏幕起雾就用手指擦，地滑要拖',dish:['cha','cheong','gu'],fog:26,wet:15,gap:26,wait:135,star:[110,240,360],at:[[2,3],[4,5]],map:['AVVDNXT','B.....r','R.I.I.b','R.....K','K.KKK.s','M.....i','M.I.I.K','K.....B',' mnWWK ']},
 {n:'行花街',sign:'蛋香花档',tip:'两条花街都是人，看准空档再过，会被挤开',dish:['gao','he','mian'],walk:5.5,gap:26,wait:135,star:[110,230,350],at:[[2,1],[4,5]],map:['AWWPPDT','X.....N','=======','K.KKK.K','B.....V','B.....V','=======','K.....K',' xdebo ']},
 {n:'赛龙舟',sign:'蛋龙号',tip:'浪大会收起跳板，趁还连着快点过。收起来就先备料',dish:['cai','zhou','jiao'],dock:{x:3,z:[2,3,4],on:17,off:8},gap:27,wait:140,star:[90,190,290],at:[[1,3],[5,3]],map:['KVV KDK','K.. ..N','B.....P','B.....P','a.....S','f.. ..X','b.. ..K','KKc KKK']},
 {n:'半夜的雪柜',odd:1,sign:'蛋定雪柜',tip:'柜门一开就装死，谁还在走就被拎走',dish:['yang','nai','cai'],door:17,gap:20,wait:100,star:[110,240,370],at:[[2,3],[4,5]],map:['AVVDNXT','F.....S','F.KKK.S','B.....P','K.KKK.K','B.....B','i.KKK.a','h.....K',' KjlKK ']},
 {n:'两船一狮',sign:'蛋定花艇',tip:'狮子上了船，跳板还会滑，过船看准时机',dish:['cai','mian','jiao'],lion:34,slide:{z:4,x:[1,2],d:3,every:16},gap:26,wait:135,star:[130,280,440],at:[[3,1],[3,6]],map:['APPDVVT','X.....N','~~~~~~~','K.KKK.K',' ..    ','S.....S','B.....B','a.....b',' KcKoK ']},
 {n:'十号风球',sign:'蛋定茶楼',tip:'大风会把没在干活的蛋吹走，响哨就找活干，或者靠边站',dish:['bao','zhou','nai'],wind:18,wet:19,dark:60,gap:26,wait:140,star:[100,220,340],at:[[1,3],[5,3]],map:['APPDVVT','f.....N','g.KKK.X','b.....E','K.I.I.K','C.....S','C.KKK.S','B.....B',' hKiKK ']},
 {n:'村口盆菜',sign:'蛋家村宴',tip:'盆菜要三样材料，贵但费工。阿婆推车、街坊搭台都来凑热闹',dish:['pun','gao','siu'],cart:24,po:1,sit:20,gap:28,wait:145,star:[130,290,440],at:[[2,4],[4,6]],map:['AGGDVVT','q.....N','m.KKK.X','C.KKK.W','C.....W','=======','B.....B','a.....x',' KKbKK ']},
 {n:'花街塞车',sign:'蛋香花档',tip:'上面过车，下面过人，两边都要看',dish:['gao','he','mian'],cart:14,walk:6.5,walkZ:[5],gap:26,wait:135,star:[100,220,330],at:[[2,1],[4,6]],map:['AWWDNXT','K.....V','=======','=======','B.KKK.B','=======','P.....P','x.....o',' bdeKK ']},
 {n:'麻雀馆',odd:1,sign:'蛋记麻雀',tip:'出一碟摸一只牌，三只一样叫碰，再加一对就胡',dish:['siu','cha','cheong'],mj:1,sit:24,gap:18,wait:118,star:[180,400,640],at:[[2,3],[4,5]],map:['AVVDNXT','G.....M','G.KKK.M','R.....K','R.KKK.B','m.....B','q.KKK.b','r.....s',' KKiKK ']},
 {n:'渔港收网',sign:'蛋家渔港',tip:'空手站到码头边，按一下就钓鱼。海鸥会偷吃，走过去赶',dish:['zhou','ching','hai'],cat:24,gull:1,gap:27,wait:145,star:[130,280,430],at:[[2,1],[4,2]],map:['APPSSWT','V.....X','V.....N','D.K B.K','K.K K.y','f.K K.z','b.Q Q.h','B.K K.K',' K   K ']},
 {n:'潮涨潮退',sign:'蛋家棚屋',tip:'中间两排会水浸，过不去。水退了会留下水洼，小心滑倒',dish:['cai','jiao','hai'],tide:{z:[4,5],on:19,off:8},gap:26,wait:140,star:[90,200,310],at:[[2,2],[4,6]],map:['AWWSSPT','V.....D','V.....N','K.KKK.X','.......','.......','B..K..B','a.....y',' bcKzK ']},
 {n:'水中倒影',odd:1,sign:'蛋定海鲜舫',tip:'你向左，倒影就向右。让它忙着，它就不跟',dish:['jiao','ching','hai'],mir:1,cat:38,gull:1,gap:22,wait:120,star:[120,270,420],at:[[2,2],[4,6]],map:['AVVDNXT','W.....S','W.....S','K.....K','KKKKKKK','B.....B','y.....b','z.....c',' hQKKB ']},
 {n:'山脚荔枝园',sign:'蛋家竹楼',tip:'马骝会抢手里的东西。追上去碰到它就抢回来',dish:['laib','nong','cai'],mon:19,gap:25,wait:130,star:[150,310,470],at:[[2,3],[4,5]],map:['AFFWWDT','V.....N','V.K.K.X','P.....B','4.I.I.B','q.....m','a.....3',' KKKKK ']},
 {n:'缆车送菜',sign:'蛋家竹楼',tip:'两个山头不相通，东西放进缆车，等它自己过去。没人拿就又会载回来',dish:['nong','cai','laib'],cab:{p:[[2,3,2,5],[4,3,4,5]],every:6},gap:27,wait:140,star:[130,280,420],at:[[3,1],[3,6]],map:['AWWPFDT','V.....N','V.....X',' KJKJK ','       ',' KJKJK ','B.....B','3.....4',' mqaKK ']},
 {n:'山石滚落',sign:'蛋家竹楼',tip:'地上有黑影就是石头要掉下来，它会一路往下滚，快闪开',dish:['cai','luo','hefan'],rock:7,gap:27,wait:140,star:[150,320,480],at:[[2,3],[4,5]],map:['ASSWWDT','V.....N','V.KK..X','P.....B','K..KK.B','a.....f','5.KK..1','6.....2',' KKKKK ']},
 {n:'竹林夜雾',sign:'蛋家竹楼',tip:'又黑又起雾，马骝最喜欢这种天。闸在左边',dish:['nong','luo','hefan'],fog:30,dark:48,mon:24,gap:27,wait:140,star:[150,320,480],at:[[3,3],[3,5]],map:['AVVDNXT','K.....W','W.I.I.K','B.....S','B.I.I.S','E.....K','K.I.I.5','1.....6',' 2f3mK ']},
 {n:'山雨落石',sign:'蛋家竹楼',tip:'风一吹、雨一落，石头就松。绕着跑，别停在两条直路上',dish:['laib','luo','bao'],wind:20,wet:17,rock:9,gap:27,wait:140,star:[140,300,460],at:[[1,3],[5,3]],map:['AWDVVNT','W.....X','C.KBK.4','C.K K.q','F.KBK.5','K.....6',' fKKKg ']},
 {n:'缆车停摆',sign:'蛋家竹楼',tip:'一停电缆车就停在半空，左边的蛋记得推闸。石头也会来',dish:['nong','laib','hefan'],cab:{p:[[2,3,4,3],[2,5,4,5]],every:5},dark:46,rock:15,gap:28,wait:150,star:[120,270,410],at:[[1,4],[5,4]],map:[' VV WW ','X.. ..D','K.. ..S','K.J J.2','E.. ..F','1.J J.B','f.. ..B','q.. ..N',' 3K 4m ']},
 {n:'倒流茶楼',odd:1,sign:'蛋定云顶',tip:'客人退菜，放回锅里拆开，拼好再还给菜筐',dish:['nong','laib','hefan'],rev:1,rock:15,gap:23,wait:124,star:[150,320,500],at:[[2,3],[4,5]],map:['AVVVDXT','W.....S','W.K.K.S','F.....B','F.K.K.B','3.....B','m.K.K.f','q.....2',' 4K1KK ']},
 {n:'阿嫲的饭桌',odd:1,sign:'阿嫲屋企',tip:'筷子会夹菜，也会夹你。阿嫲望过来就别动',dish:['jiao','cai','siu','pun'],ama:1,cs:9,door:34,gap:25,wait:155,star:[140,320,520],at:[[2,3],[4,5]],map:['AGGVVDT','S.....N','S.KKK.X','C.....P','C.KKK.P','B.....B','m.KKK.a','q.....b',' KKcKK ']}];
/* 四个世界各有哪些关，按这个顺序一关接一关打。存档用的是 LV 里的位置，所以新关加在 LV 最后，顺序在这里排 */
const WORLD=[{n:'蛋定茶楼',l:[0,1,2,3,5,6,12]},{n:'老广一条街',l:[7,8,9,10,15,16,17]},{n:'珠江水上人家',l:[4,11,18,13,19,14,20]},{n:'云山农庄',l:[21,22,23,24,25,26,27,28]}],ORD=WORLD.flatMap(w=>w.l),no=i=>ORD.indexOf(i)+1,after=i=>ORD[ORD.indexOf(i)+1],worldOf=i=>WORLD.findIndex(w=>w.l.includes(i));
/* 一个世界比一个难：越往后客人来得越密、越没耐心，能漏的单也越少 */
const HARD=[{gap:1,wait:1,lives:5},{gap:.95,wait:.93,lives:5},{gap:.91,wait:.86,lives:4},{gap:.86,wait:.78,lives:4}],hard=(l,w)=>({...l,gap:l.gap*w.gap,wait:l.wait*w.wait});
/* 加辣：客人更急更密，麻烦来得更勤，菜熟了更快坏，钱也更多 */
const spicy=l=>{const o={...l,gap:l.gap*.76,wait:l.wait*.74};for(const k of['wet','cat','cart','dark','lion','sit','fog','wind','mon','rock','door','cs'])if(o[k])o[k]=o[k]/1.4;if(o.walk)o.walk/=1.25;if(o.tide)o.tide={...o.tide,on:o.tide.on/1.3};o.star=l.star.map(v=>Math.round(v*1.35/10)*10);return o};
const T={shift:240,cut:2.2,wash:2.4,fish:2.6,out:1.8,mop:.9,slip:1.3,fire:9,spread:10,plates:4,hotLives:4,speed:3.9,belt:.8,ride:.8,lionStay:15,lionSpeed:2.2,gift:30,carSpeed:4.6,poSpeed:1.3,walkSpeed:1.25,guest:16,catStay:8,darkMax:25,cabT:1.5,monSpeed:2.7,monRun:2.4,monGloat:1.2,monT:6.5,rockWarn:1.5,rockSpeed:4,doorWarn:1.5,csWarn:1.5,pung:40,hu:130,ama:100};
let G,L=LV[0],MAP=L.map.map(r=>[...r]),comp={},on=()=>{};
const cell=(x,z)=>MAP[z]?.[x],floor=(x,z)=>{const c=cell(x,z);return c=='.'||c=='='||c=='~'},isK=s=>s.ch=='K'||s.ch=='>'||s.ch=='<'||(s.ch=='J'&&!G.cabT);
const at=(x,z)=>G.st.find(s=>s.x==x&&s.z==z);
const N4=[[0,1],[0,-1],[1,0],[-1,0]];
function start(seed,li=0,charm=0,hot=0){const W=HARD[Math.max(0,worldOf(li))];L=hard(LV[li],W);if(hot)L=spicy(L);MAP=L.map.map(r=>[...r]);comp={};let n=0;
  for(let z=0;z<MAP.length;z++)for(let x=0;x<7;x++)if(floor(x,z)&&!comp[x+','+z]){n++;const q=[[x,z]];while(q.length){const[a,b]=q.pop();if(!floor(a,b)||comp[a+','+b])continue;comp[a+','+b]=n;for(const[i,j]of N4)q.push([a+i,b+j])}}
  if(L.slide)for(const x of L.slide.x)comp[(x+L.slide.d)+','+L.slide.z]=comp[x+','+L.slide.z];
  G={lv:li,L,hot:hot?1:0,dr:null,drNext:L.door?L.door*.8:1e9,cs:null,csNext:L.cs||1e9,tray:[],hu:0,ama:0,amaO:0,lives:hot?T.hotLives:W.lives,mon:null,monNext:L.mon?L.mon*.7:1e9,rock:[],rockNext:L.rock?L.rock*.9:1e9,cabNext:L.cab?L.cab.every:1e9,cabT:0,keep:hot?.75:1,windNext:L.wind?L.wind*.8:1e9,windD:1,rooms:n,t:0,left:T.shift,coin:0,served:0,missed:0,burnt:0,fires:0,over:0,why:'',orders:[],oid:0,next:1,rack:T.plates,dirty:0,back:[],act:0,seed:seed||Date.now()%99991,st:[],
    cat:null,catNext:L.cat?L.cat*1.4:1e9,wet:[],wetNext:L.wet?L.wet*.8:1e9,dark:0,darkNext:L.dark?L.dark*.8:1e9,stolen:0,charm,fed:0,sitNext:L.sit?L.sit*.8:1e9,fogNext:L.fog?L.fog*.6:1e9,walk:[],wkNext:1.5,wkN:0,dk:1,dkNext:L.dock?L.dock.on:1e9,td:0,tdNext:L.tide?L.tide.on:1e9,lion:null,lionNext:L.lion?L.lion*.7:1e9,mv:0,mvA:0,mvNext:L.slide?L.slide.every:1e9,cart:null,cartNext:L.cart?L.cart*.8:1e9,cartN:0,
    ch:[0,1].map(i=>({i,x:L.at[i][0],z:L.at[i][1],dir:0,h:null,path:[],goal:null,work:null,slip:0}))};
  MAP.forEach((r,z)=>r.forEach((c,x)=>{if(!'.=~ kATZYI'.includes(c)){const s={id:G.st.length,ch:c,x,z,it:null,p:0,rm:new Set(N4.map(([a,b])=>comp[(x+a)+','+(z+b)]).filter(Boolean))};if(POT[c])s.c={in:[],s:'idle',t:0,d:null};G.st.push(s)}}));
  if(L.lion)for(const x of[2,3,4])G.st.push({id:G.st.length,ch:'L',x:-9,z:-9,lx:x,it:null,p:0,rm:new Set([1])});
  return G}
/* 狮子停下来的时候占住红毯中间三格 */
function lionSit(on){const z=L.map.findIndex(r=>r[0]=='~');for(const s of G.st)if(s.ch=='L'){s.x=on?s.lx:-9;s.z=on?z:-9;MAP[z][s.lx]=on?'L':'~'}}
const rnd=()=>(G.seed=(G.seed*48271)%2147483647)/2147483647;
const room=c=>comp[Math.round(c.x)+','+Math.round(c.z)],side=(c,s)=>L.dock?!!G.dk||(s.x<L.dock.x)==(c.x<L.dock.x):!G.td||(!L.tide.z.includes(s.z)&&(s.z<L.tide.z[0])==(c.z<L.tide.z[0])),can=(c,s)=>s.rm.has(room(c))&&side(c,s);
const wetAt=(x,z)=>G.wet.find(w=>w.x==x&&w.z==z);
/* 从蛋现在的位置走到某个台子旁边，或者走到某块地；会绕开积水 */
function route(c,ok){
  const sx=Math.round(c.x),sz=Math.round(c.z),o=G.ch[1-c.i],key=(x,z)=>z*7+x,from={[key(sx,sz)]:-1},d={[key(sx,sz)]:0},q=[[sx,sz]];let best=null,bd=1e9;
  while(q.length){const[x,z]=q.shift(),k=key(x,z);if(ok(x,z)){const v=d[k]+(Math.hypot(o.x-x,o.z-z)<.5&&!o.path.length?1.5:0);if(v<bd){bd=v;best=k}}
    for(const[a,b]of[...N4,[1,1],[1,-1],[-1,1],[-1,-1]]){const n=key(x+a,z+b);if(!floor(x+a,z+b)||(a&&b&&(!floor(x+a,z)||!floor(x,z+b)||wetAt(x+a,z)||wetAt(x,z+b))))continue;const v=d[k]+(a&&b?1.414:1)+(wetAt(x+a,z+b)?5:0);if(d[n]===undefined||v<d[n]-1e-6){d[n]=v;from[n]=k;q.push([x+a,z+b])}}}
  if(best===null)return null;const p=[];for(let k=best;k!=-1;k=from[k])p.unshift([k%7,k/7|0]);if(p.length>1)p.shift();return p}
function goStation(c,s){if(c.slip>0)return;if(c.ride){c.ride.g=s;return}const p=route(c,(x,z)=>Math.abs(x-s.x)+Math.abs(z-s.z)==1);if(!p)return say(c,L.dock&&!G.dk?'跳板收起来了，等一下':G.td?'水浸，等潮退':'过不去，叫另一个蛋');c.work=null;c.path=p;c.goal=s}
function goFloor(c,x,z){if(c.slip>0||c.ride)return;const p=route(c,(a,b)=>a==x&&b==z);if(!p)return say(c,L.dock&&!G.dk?'跳板收起来了，等一下':G.td?'水浸，等潮退':'过不去，叫另一个蛋');c.work=null;c.path=p;c.goal=null;c.mop=wetAt(x,z)||null}
const say=(c,t)=>on('say',{c,t});
const drop=(s,c)=>{s.it=c.h;c.h=null;on('put',{s,k:s.it.k})};
const take=(c,it,s)=>{c.h=it;on('take',{s,k:it.k})};
/* 这口锅还能做的菜：已经放进去的材料都用得上 */
const opts=s=>L.dish.filter(d=>DISH[d].at==s.ch&&s.c.in.every(k=>DISH[d].need.includes(k)));
const miss=(s,d)=>DISH[d].need.filter(k=>!s.c.in.includes(k));
const fits=(s,k)=>opts(s).some(d=>miss(s,d).includes(k));
const ready=h=>h&&ING[h.k]&&(!ING[h.k][1]||h.cut);
const empty=q=>{q.in=[];q.s='idle';q.t=0;q.d=null};
/* 蛋走到台子前，做当下最合理的那件事 */
function use(c,s){const h=c.h,k=s.ch;c.dir=Math.atan2(s.x-c.x,s.z-c.z);if(L.rev)return useR(c,s);
  if(k=='L'){if(!G.lion||G.lion.s!='sit')return;if(!h||h.k!='cai')return say(c,'狮子想食菜心');c.h=null;G.fed++;G.coin+=T.gift;on('feed',{s,v:T.gift,c});lionGo();return}
  if(k=='E'){if(!G.dark)return say(c,'现在有电');lightsOn();return}
  if(s.c){const q=s.c;
    if(q.s=='fire'){if(h)return say(c,'先放下手里的东西');c.work=s;return}
    if(!h){
      if(q.s=='bad'){take(c,{k:'burnt'},s);empty(q);return}
      if(q.s=='done')return say(c,'拿个碟来装');
      if(q.s=='cook'){if('WM'.includes(k)&&!G.dark){c.work=s;return}return say(c,G.dark?'没电，锅是凉的':'还没好')}
      if(q.in.length){const i=q.in.pop();return take(c,{k:i,cut:!!ING[i][1]},s)}
      const d=opts(s);return say(c,'这里做'+d.map(d=>DISH[d].n).join('和'))}
    if(h.k=='plate'){if(h.d)return say(c,'碟里已经有菜了');if(q.s=='done'){h.d=q.d;empty(q);on('dish',{s,d:h.d});return}return say(c,q.s=='bad'?'不能要了，空手来清':'还没好')}
    if(h.k=='burnt')return say(c,'丢垃圾桶吧');
    if(q.s!='idle'||q.in.includes(h.k))return say(c,'这口锅占着');
    if(!fits(s,h.k))return say(c,q.in.length?'和里面的不搭':POT[k][0]+'不做'+ING[h.k][0]);
    if(!ready(h))return say(c,ING[h.k][0]+'要先切');
    q.in.push(h.k);c.h=null;on('put',{s,k:'in'});const d=opts(s).find(d=>!miss(s,d).length);if(d){q.s='cook';q.d=d;q.t=0;on('cook',{s})}return}
  if(s.it?.k=='guest'){s.it=null;on('up',{s,c});if(h)drop(s,c);return}
  if(CRATE[k]){if(!h)return take(c,{k:CRATE[k],cut:false},s);if(h.k==CRATE[k]&&!h.cut){c.h=null;on('put',{s,k:h.k});return}return say(c,'手里满了')}
  if(k=='B'){
    if(s.it){if(h)return say(c,h.k=='plate'?'生的不能装碟':'砧板上有东西');if(!s.it.cut){c.work=s;return}take(c,s.it,s);s.it=null;s.p=0;return}
    if(!h)return say(c,'拿食材来切');
    if(!ING[h.k]||!ING[h.k][1]||h.cut)return say(c,ING[h.k]?(h.cut?'已经切好了':ING[h.k][0]+'不用切'):'这个不能切');
    drop(s,c);s.p=0;c.work=s;return}
  if(isK(s)){if(h&&!s.it)return drop(s,c);if(!h&&s.it){take(c,s.it,s);s.it=null;return}if(h)return say(c,'这里有东西了');return}
  if(k=='J')return say(c,'缆车还在半路');
  if(k=='D'){if(!h){if(!G.rack)return say(c,G.dirty?'没干净碟了，去洗':'碟都用着呢');G.rack--;return take(c,{k:'plate',d:null},s)}if(h.k=='plate'&&!h.d){G.rack++;c.h=null;on('put',{s,k:'plate'});return}return say(c,'这里只放干净碟')}
  if(k=='N'){if(h)return say(c,'空手才能洗碗');if(!G.dirty)return say(c,'没有脏碟');c.work=s;return}
  if(k=='Q'){if(h)return say(c,'空手才能钓鱼');c.work=s;return}
  if(k=='X'){if(!h)return;if(h.k=='plate'){if(!h.d)return say(c,'碟别丢');h.d=null}else c.h=null;on('trash',{s});return}
  if(k=='V'){if(!h||h.k!='plate'||!h.d)return say(c,'装好碟再出菜');
    const o=G.orders.find(o=>o.d==h.d&&(o.vip||o.ama))||G.orders.find(o=>o.d==h.d);if(!o)return say(c,'没人点'+DISH[h.d].n);
    c.h=null;G.back.push(5);pay(o,s,c)}}
function order(){const vs=L.rev&&G.st.find(s=>s.ch=='V'&&!s.it);if(L.rev&&!vs){G.next=1;return}const n=G.oid++,m=L.dish.length,d=L.dish[n<m?n:Math.floor(rnd()*m)],vip=!!L.vip&&n%L.vip==L.vip-1,max=(n<3?L.wait+10:Math.max(L.wait*.7,L.wait-G.t/6))*(vip?.72:1)*(1+G.charm);G.orders.push({id:n,d,left:max,max,vip,...(L.rev?{need:[...DISH[d].need],got:0}:{})});if(vs)vs.it={k:'plate',d,o:n};on('order',{d,vip});G.next=Math.max(L.gap*.5,L.gap-G.t/12)}
function lightsOn(){G.dark=0;G.darkNext=L.dark;on('light',{})}
/* 站在台子前按“干活”：面向谁就对谁动手。猫、积水也算 */
function near(c){if(c.slip>0||c.ride)return null;const x=Math.round(c.x),z=Math.round(c.z),fx=Math.sin(c.dir),fz=Math.cos(c.dir),l=[],dot=(a,b)=>{const p=a-c.x,q=b-c.z,n=Math.hypot(p,q)||1;return(p*fx+q*fz)/n};
  for(const[a,b]of N4){const s=at(x+a,z+b);if(s&&can(c,s))l.push({s,v:dot(s.x,s.z)})}
  for(const w of G.wet)if(Math.hypot(w.x-c.x,w.z-c.z)<1.45){const v=dot(w.x,w.z);if(v>.55)l.push({w,v})}
  return l.sort((p,q)=>q.v-p.v)[0]||null}
function act(c,n=near(c)){if(!n||c.slip>0||c.ride||lit())return;c.path=[];c.goal=c.work=null;if(n.w){c.dir=Math.atan2(n.w.x-c.x,n.w.z-c.z);c.mop=n.w;c.mopT=T.mop;return}if(G.cat&&G.cat.s==n.s){c.dir=Math.atan2(n.s.x-c.x,n.s.z-c.z);return shoo()}use(c,n.s)}
/* 朋友那边发来的：离得够近才算数 */
function actOn(c,s,w){if(w){const m=wetAt(w.x,w.z);if(m&&Math.hypot(m.x-c.x,m.z-c.z)<1.9)act(c,{w:m})}else if(s&&can(c,s)&&Math.abs(s.x-c.x)+Math.abs(s.z-c.z)<2.1)act(c,{s})}
/* 摇杆走路：贴着台面会滑过去，快对准窄口时帮忙扶正 */
const fit4=(x,z)=>[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].every(([a,b])=>floor(Math.round(x+a),Math.round(z+b)));
/* 跳板滑走、收起，或者狮子坐下时，蛋可能半个身子踩空，四个方向都推不动：把它带回最近的落脚点 */
function settle(c,dt){if(fit4(c.x,c.z))return false;let b=null,m=1e9;for(let z=Math.round(c.z)-2;z<=Math.round(c.z)+2;z++)for(let x=Math.round(c.x)-2;x<=Math.round(c.x)+2;x++){if(!floor(x,z))continue;const X=Math.max(x-.19,Math.min(x+.19,c.x)),Z=Math.max(z-.19,Math.min(z+.19,c.z)),d=Math.hypot(X-c.x,Z-c.z);if(d<m){m=d;b=[X,Z]}}if(!b)return false;const k=Math.min(1,T.speed*1.3*dt/(m||1));c.x+=(b[0]-c.x)*k;c.z+=(b[1]-c.z)*k;return true}
function walk(c,dt){const n=Math.hypot(c.vx,c.vz);if(!n)return;const f=fit4,v=T.speed*dt,ux=c.vx/n,uz=c.vz/n,X=Math.round(c.x),Z=Math.round(c.z);let ox=0,oz=0;
  if(f(c.x+ux*v,c.z)){c.x+=ux*v;ox=1}if(f(c.x,c.z+uz*v)){c.z+=uz*v;oz=1}
  const to=(p,q)=>Math.max(-v,Math.min(v,q-p));
  if(!ox&&Math.abs(ux)>.6&&floor(X+Math.sign(ux),Z)){const d=to(c.z,Z);if(f(c.x,c.z+d))c.z+=d}
  if(!oz&&Math.abs(uz)>.6&&floor(X,Z+Math.sign(uz))){const d=to(c.x,X);if(f(c.x+d,c.z))c.x+=d}
  c.dir=Math.atan2(c.vx,c.vz)}
/* 马骝：盯上手里有东西的蛋，翻过台面直追。碰到就抢走；大家都空手它就没趣走了；空手的蛋冲过去也能吓跑它。
   抢到手会先原地得戚一下，再慢慢走，追上去碰到它就能抢回来 */
const prey=c=>c.h&&!(c.h.k=='plate'&&!c.h.d)&&!c.ride;
function monkeys(dt){if(!L.mon)return;let k=G.mon;if(!k){const w=G.monNext;G.monNext-=dt;if(w>1.6&&G.monNext<=1.6)on('monw',{});if(G.monNext>0)return;if(!G.ch.some(prey)||G.left<8){G.monNext=.5;return}const l=rnd()<.5;G.mon={x:l?-1.2:7.2,z:1+Math.floor(rnd()*(MAP.length-2)),s:'on',t:T.monT,idle:0,it:null};return}
  const go=(x,z,v)=>{const p=x-k.x,q=z-k.z,n=Math.hypot(p,q);if(n>.01){k.x+=p/n*Math.min(n,v*dt);k.z+=q/n*Math.min(n,v*dt)}return n};
  if(k.s=='off'){if(k.it){k.n=(k.n||0)+dt;const w=k.n>.45&&G.ch.find(c=>!c.h&&!c.work&&(c.vx||c.vz||c.mv)&&!(c.slip>0)&&Math.hypot(c.x-k.x,c.z-k.z)<1.1);if(w){w.h=k.it;w.path=[];w.goal=null;k.it=null;G.stolen--;on('monb',{c:w});return}if(k.n<T.monGloat)return}
    if(go(k.ex,k.z-.3,k.it?T.monRun:5)<.3){if(k.it?.k=='plate')G.dirty++;G.mon=null;G.monNext=L.mon*(.8+rnd()*.4)}return}
  const off=(e,d)=>{k.s='off';k.ex=k.x<3?-2.5:8.500;on(e,d)};k.t-=dt;
  const w=G.ch.find(c=>!c.h&&!c.work&&c.mv&&!(c.slip>0)&&Math.hypot(c.x-k.x,c.z-k.z)<.85);if(w)return off('monk',{c:w,v:1});
  const c=G.ch.filter(prey).sort((a,b)=>Math.hypot(a.x-k.x,a.z-k.z)-Math.hypot(b.x-k.x,b.z-k.z))[0];if(!c){if((k.idle+=dt)>1.3)off('monk',{});return}k.idle=0;if(k.t<=0)return off('monk',{});
  if(go(c.x,c.z,T.monSpeed)<.55){k.it=c.h;c.h=null;c.path=[];c.goal=null;G.stolen++;off('mons',{c,k:k.it.k,d:k.it.d||''})}}
/* 落石：先在地上投一块影子，掉下来以后沿着这一列往下滚，碰到台面才碎 */
function rocks(dt){if(!L.rock)return;for(const r of G.rock){r.t-=dt;if(r.s=='up'){if(r.t<=0){r.s='roll';on('rock',{w:{x:r.x,z:Math.round(r.z)}})}continue}r.z+=T.rockSpeed*dt;
    for(const c of G.ch)if(!(c.slip>0)&&!c.ride&&!r.hit.includes(c.i)&&Math.abs(c.x-r.x)<.62&&Math.abs(c.z-r.z)<.62){r.hit.push(c.i);c.slip=T.slip;c.path=[];c.goal=c.work=null;c.mopT=0;on('rockh',{c})}
    if(!floor(r.x,Math.round(r.z+.35))){r.s='end';on('rockx',{w:{x:r.x,z:Math.max(0,Math.min(8,Math.round(r.z)))}})}}
  G.rock=G.rock.filter(r=>r.s!='end');if((G.rockNext-=dt)>0)return;G.rockNext=L.rock*(.75+rnd()*.5);
  const l=[];for(let x=1;x<6;x++)for(let z=0;z<MAP.length;z++)if(floor(x,z)&&!floor(x,z-1)){let n=0;while(floor(x,z+n))n++;if(n>1)l.push({x,z,n})}
  const e=G.ch[Math.floor(rnd()*2)],q=l.filter(r=>Math.abs(e.x-r.x)<.6&&e.z>r.z-.6&&e.z<r.z+r.n);const r=q.length&&rnd()<.6?q[0]:l[Math.floor(rnd()*l.length)];if(r)G.rock.push({x:r.x,z:r.z,s:'up',t:T.rockWarn,hit:[]}),on('rockw',{w:{x:r.x,z:r.z}})}
/* 缆车：每隔一阵两边对开，车里的东西跟着换边。停电就停着不动 */
const cabS=()=>L.cab.p.map(p=>[at(p[0],p[1]),at(p[2],p[3])]);
function cables(dt){if(!L.cab||G.dark)return;if(G.cabT>0){if((G.cabT-=dt)<=0){G.cabT=0;for(const[a,b]of cabS())[a.it,b.it]=[b.it,a.it];on('cab',{})}return}if((G.cabNext-=dt)>0)return;if(cabS().flat().some(s=>G.ch.some(c=>c.goal==s&&c.path.length<2)))return;G.cabNext=L.cab.every;G.cabT=T.cabT;on('cabw',{})}
/* 十号风球：先响哨，再吹一阵，没在干活的蛋被吹出两格 */
function winds(dt){if(!L.wind)return;const w=G.windNext;G.windNext-=dt;if(w>2.2&&G.windNext<=2.2){G.windD=rnd()<.5?-1:1;on('windw',{v:G.windD>0?1:0})}if(G.windNext>0)return;G.windNext=L.wind*(.8+rnd()*.4);const d=G.windD;on('wind',{v:d>0?1:0});
  for(const c of G.ch){if(c.work||c.mopT||c.slip>0||c.ride)continue;const z0=Math.round(c.z-.3),z1=Math.round(c.z+.3);let x=Math.round(c.x),n=0;while(n<2&&floor(x+d,z0)&&floor(x+d,z1)){x+=d;n++}if(!n)continue;c.path=[];c.goal=null;c.ride={d:(x-c.x)/.45,t:.45,g:null,x}}}
/* 雪柜门：先有脚步声，门一开灯就亮。亮着的时候还想走、还想动手的蛋会被拎走；自己在切菜的蛋会停下来装死 */
const lit=()=>G.dr?.s=='open';
function caught(c){if(G.dr.hit.includes(c.i)||c.slip>0)return;G.dr.hit.push(c.i);if(c.h){if(c.h.k=='plate')G.dirty++;c.h=null}c.path=[];c.goal=c.work=null;c.mopT=0;c.slip=2.4;c.up=1;on('caught',{c})}
function doors(dt){if(!L.door)return;const d=G.dr;if(!d){if((G.drNext-=dt)<=0&&G.left>8){G.dr={s:'warn',t:T.doorWarn,hit:[]};on('doorw',{})}return}d.t-=dt;
  if(d.s=='warn'){if(d.t<=0){d.s='open';d.t=d.n=2.6+rnd()*1.7;on('door',{v:1})}return}
  if(d.n-d.t>.3)for(const c of G.ch)if(c.vx||c.vz||c.path.length)caught(c);
  if(d.t<=0){G.dr=null;G.drNext=L.door*(.75+rnd()*.5);on('door',{v:0})}}
/* 点一下就全部停住装死（点击操作用） */
function freeze(i){for(const c of G.ch)if(i===undefined||c.i==i){c.path=[];c.goal=null;c.vx=c.vz=0;c.mop=null}}
/* 大筷子：先有影子，再夹下来。台面上的东西、站在影子里的蛋都会被夹走 */
function sticks(dt){if(!L.cs)return;const k=G.cs;if(!k){if((G.csNext-=dt)>0)return;const l=G.st.filter(s=>s.it&&(s.ch=='K'||s.ch=='B')&&s.it.k!='guest'),e=G.ch[Math.floor(rnd()*2)],s=l.length&&rnd()<.6?l[Math.floor(rnd()*l.length)]:null;G.cs=s?{x:s.x,z:s.z,s:'up',t:T.csWarn}:{x:Math.round(e.x),z:Math.round(e.z),s:'up',t:T.csWarn};on('csw',{w:{x:G.cs.x,z:G.cs.z}});return}
  if((k.t-=dt)>0)return;if(k.s=='down'){G.cs=null;G.csNext=L.cs*(.75+rnd()*.5);return}k.s='down';k.t=.6;const s=at(k.x,k.z);let v=0;
  if(s&&s.it&&s.it.k!='guest'&&(s.ch=='K'||s.ch=='B')){if(s.it.k=='plate')G.dirty++;k.it=s.it;s.it=null;s.p=0;G.stolen++;v=1;for(const c of G.ch)if(c.work==s)c.work=null}
  for(const c of G.ch)if(!(c.slip>0)&&Math.hypot(c.x-k.x,c.z-k.z)<.62){if(c.h){if(c.h.k=='plate')G.dirty++;c.h=null}c.path=[];c.goal=c.work=null;c.mopT=0;c.slip=1.9;c.up=1;v=2;on('csh',{c})}
  on('cs',{w:{x:k.x,z:k.z},v})}
/* 麻雀：出一碟摸一只牌，三只一样是碰，碰加一对就胡 */
function tile(d){const n=k=>G.tray.filter(t=>t==k).length,m=G.hot?1.5:1;G.tray.push(d);if(n(d)==3){G.coin+=T.pung*m|0;on('pung',{d,v:T.pung*m|0})}
  const a=L.dish.find(k=>n(k)>2);if(a&&L.dish.some(k=>k!=a&&n(k)>1)){G.coin+=T.hu*m|0;G.hu++;G.tray=[];on('hu',{v:T.hu*m|0});return}
  if(G.tray.length>5){const w=Math.min(...G.tray.map(n));G.tray.splice(G.tray.findIndex(t=>n(t)==w),1)}}
/* 倒流：碟 → 锅 → 砧板 → 菜筐，每一步都是反过来做 */
function useR(c,s){const h=c.h,k=s.ch;
  if(s.c){const q=s.c;if(!h){if(q.s=='done'){const i=q.in.pop();take(c,{k:i,cut:!!ING[i][1]},s);if(!q.in.length)empty(q);return}if(q.s=='cook'){if(k=='W'){c.work=s;return}return say(c,'还在倒着煮')}return say(c,'等退菜')}
    if(h.k!='plate'||!h.d)return say(c,'这里只收做好的菜');if(q.s!='idle')return say(c,'这口锅占着');if(DISH[h.d].at!=k)return say(c,DISH[h.d].n+'不是在这里做的');
    q.s='cook';q.d=h.d;q.t=DISH[h.d].cook*.45;q.in=[...DISH[h.d].need];h.d=null;on('cook',{s});return}
  if(k=='V'){if(h)return say(c,'空手来接退菜');if(!s.it)return say(c,'还没有人退菜');const o=G.orders.find(o=>o.id==s.it.o);if(o)o.got=1;take(c,{k:'plate',d:s.it.d},s);s.it=null;return}
  if(CRATE[k]){if(!h)return say(c,'倒流喇，食材要还返去');if(h.k!=CRATE[k])return say(c,'这筐是'+ING[CRATE[k]][0]);if(h.cut)return say(c,'要先在砧板拼好');
    c.h=null;on('put',{s,k:h.k});const o=G.orders.find(o=>o.got&&o.need.includes(h.k));if(!o)return;o.need.splice(o.need.indexOf(h.k),1);if(!o.need.length)pay(o,s,c);return}
  if(k=='B'){if(s.it){if(h)return say(c,'砧板上有东西');if(s.it.cut){c.work=s;return}take(c,s.it,s);s.it=null;s.p=0;return}
    if(!h||!h.cut)return say(c,h&&ING[h.k]?'不用拼，直接还去菜筐':'拿切过的来拼');drop(s,c);s.p=0;c.work=s;return}
  if(k=='D'){if(h?.k=='plate'&&!h.d){G.rack=Math.min(6,G.rack+1);c.h=null;on('put',{s,k:'plate'});return}return say(c,h?'这里只放空碟':'倒流用不着干净碟')}
  if(k=='X'){if(!h)return;if(h.k=='plate'){if(!h.d)return say(c,'碟别丢');h.d=null}else c.h=null;on('trash',{s});return}
  if(isK(s)){if(h&&!s.it)return drop(s,c);if(!h&&s.it){take(c,s.it,s);s.it=null;return}if(h)return say(c,'这里有东西了')}}
function pay(o,s,c){const v=(DISH[o.d].price+Math.round(DISH[o.d].price*.6*Math.max(0,o.left/o.max)))*(o.vip?2:1)*(G.hot?1.5:1)+(o.ama?T.ama:0)|0;G.coin+=v;G.served++;G.orders.splice(G.orders.indexOf(o),1);G.next=Math.min(G.next,G.orders.length?9:2);on('serve',{s,v,d:o.d,c});if(o.ama){G.ama=1;on('ama',{})}if(L.mj)tile(o.d)}
function planR(c,P,R,busy){const h=c.h,f=()=>P(s=>isK(s)&&!s.it&&!busy(s));if(h){
    if(h.k=='plate'){if(!h.d)return R(P(s=>s.ch=='D'),'空碟放回碟架');return R(P(s=>s.c?.s=='idle'&&s.ch==DISH[h.d].at&&!busy(s))||f(),'放回'+POT[DISH[h.d].at][0]+'拆开')}
    if(h.cut)return R(P(s=>s.ch=='B'&&!s.it&&!busy(s))||f(),'放到砧板上拼好');return R(P(s=>CRATE[s.ch]==h.k),'还给'+ING[h.k][0]+'筐')}
  const d=P(s=>s.c?.s=='done'&&!busy(s));const b=P(s=>s.ch=='B'&&s.it&&!s.it.cut&&!busy(s));if(b)return R(b,'拼好了，拿去还');const e=P(s=>s.ch=='B'&&s.it&&s.it.cut&&!busy(s));if(e)return R(e,'继续拼');if(d)return R(d,'拆好了，拿一样出来');
  const t=P(s=>isK(s)&&s.it&&s.it.k!='guest'&&!busy(s)&&(s.it.d?G.st.some(p=>p.c?.s=='idle'&&p.ch==DISH[s.it.d].at):!s.it.cut||G.st.some(p=>p.ch=='B'&&!p.it)));if(t)return R(t,'拿起来');
  const o=G.orders.find(o=>!o.got&&G.st.some(p=>p.c?.s=='idle'&&p.ch==DISH[o.d].at)),v=o&&P(s=>s.ch=='V'&&s.it?.o==o.id&&!busy(s));if(v)return R(v,'有人退菜，去接');const w=P(s=>s.ch=='W'&&s.c.s=='cook'&&!busy(s));return w?R(w,'站在炒锅前倒着颠，快一点'):null}
function shoo(){if(!G.cat)return;on('shoo',{s:G.cat.s});G.cat=null;G.catNext=L.cat*(.8+rnd()*.5)}
const usedBy=s=>G.ch.some(c=>c.work==s||c.goal==s);
/* 船一晃：跳板滑到另一边，站在上面的蛋一起被带走，其他正要过去的重新找路 */
function slide(){const S=L.slide,a=S.x.map(x=>x+(G.mv?S.d:0)),d=G.mv?-S.d:S.d;for(const x of a)MAP[S.z][x]=' ';for(const x of a)MAP[S.z][x+d]='.';G.mv=1-G.mv;return d}
function sway(){const z=L.slide.z,was=G.ch.map(c=>[c.goal,c.path.length&&!c.goal?c.path[c.path.length-1]:null,Math.round(c.z)==z]),d=slide();G.mvA=T.ride;on('sway',{});
  G.ch.forEach((c,i)=>{const[g,p,on]=was[i];if(on){c.z=z;c.path=[];c.goal=c.work=null;c.x=Math.round(c.x);c.ride={d:d/T.ride,t:T.ride,g,x:c.x+d}}else if(g||p){c.path=[];c.goal=null;if(g)goStation(c,g);else if(floor(p[0],p[1]))goFloor(c,p[0],p[1])}})}
/* 传送带：把东西推到下一格，正要去拿的蛋会跟着走 */
function belts(dt){for(const s of G.st){if(s.sd>0)s.sd=Math.max(0,s.sd-dt/.45);if(s.ch!='>'&&s.ch!='<')continue;if(!s.it){s.bt=0;continue}s.bt=(s.bt||0)+dt;if(s.bt<T.belt)continue;const n=at(s.x+(s.ch=='>'?1:-1),s.z);if(!n||!isK(n)||n.it||G.ch.some(c=>c.goal==n&&c.h))continue;n.it=s.it;s.it=null;s.bt=n.bt=0;n.sd=1;n.sv=s.ch=='>'?1:-1;for(const c of G.ch)if(c.goal==s&&!c.h)goStation(c,n)}}
function lionGo(){lionSit(false);G.lion.s='out';for(const c of G.ch)if(c.goal&&c.goal.ch=='L'){c.goal=null;c.path=[]}}
function lions(dt){const k=G.lion;if(!k){const w=G.lionNext;G.lionNext-=dt;if(w>2&&G.lionNext<=2)on('drum',{});if(G.lionNext<=0&&G.left>10)G.lion={s:'in',x:-2.5,t:0};return}
  const z=L.map.findIndex(r=>r[0]=='~');
  if(k.s=='sit'){if((k.t-=dt)<=0)lionGo();return}
  k.x+=T.lionSpeed*(k.s=='out'?1.4:1)*dt;
  /* 走过来时把红毯上的蛋顶到旁边 */
  shove(z,k.x,1.5);
  if(k.s=='in'&&k.x>=3){k.x=3;k.s='sit';k.t=T.lionStay;lionSit(true);on('lion',{});G.ch.forEach(c=>{const g=c.goal,p=c.path[c.path.length-1];if(!c.path.length)return;c.path=[];c.goal=null;if(g)goStation(c,g);else if(p&&floor(p[0],p[1]))goFloor(c,p[0],p[1])})}
  if(k.x>9.5){G.lion=null;G.lionNext=L.lion*(.8+rnd()*.4)}}
/* 有东西沿着第 z 行推过来，把挡路的蛋挤到旁边 */
function shove(z,kx,w){for(const c of G.ch)if(!(c.slip>0)&&Math.round(c.z)==z&&Math.abs(c.x-kx)<w){const x=Math.max(1,Math.min(5,Math.round(c.x))),f=[[x,z+1],[x,z-1],[1,z+1],[5,z+1]].find(([a,b])=>floor(a,b));c.x=f[0];c.z=f[1];c.path=[];c.goal=c.work=null;c.slip=.7;on('push',{c})}}
/* 街坊搭台：找一格空台面坐下，过一阵自己走 */
function guests(dt){for(const s of G.st)if(s.it?.k=='guest'&&(s.it.t-=dt)<=0){s.it=null;on('up',{s})}
  if((G.sitNext-=dt)<=0){G.sitNext=L.sit*(.8+rnd()*.4);const l=G.st.filter(s=>s.ch=='K'&&!s.it&&!usedBy(s)&&s.x>0&&s.x<6&&s.z<8);if(l.length&&G.st.filter(s=>s.it?.k=='guest').length<3){const s=l[Math.floor(rnd()*l.length)];s.it={k:'guest',t:T.guest};on('sit',{s})}}}
function carts(dt){if(G.cart){const k=G.cart;k.x+=k.d*(L.po?T.poSpeed:T.carSpeed)*dt;if(L.po)shove(k.z,k.x,1.35);else for(const c of G.ch)if(!(c.slip>0)&&!k.hit.includes(c.i)&&Math.abs(c.z-k.z)<.6&&Math.abs(c.x-k.x)<.75){k.hit.push(c.i);c.slip=T.slip;c.path=[];c.goal=c.work=null;on('bump',{c})}if(k.x<-3||k.x>9){G.cart=null;G.cartNext=L.cart*(.75+rnd()*.5)}return}
  const w=G.cartNext;G.cartNext-=dt;if(w>1.4&&G.cartNext<=1.4){G.cartN++;on('ring',{})}if(G.cartNext<=0){const l=G.cartN%2;G.cart={z:MAP.findIndex((r,z)=>r[0]=='='&&!L.walkZ?.includes(z))+(L.po?0:l),x:l?-2.5:8.5,d:l?1:-1,hit:[]}}}
/* 行花街：两条街上一直有人走过，挤到就让开 */
function crowd(dt){if(!L.walk)return;if((G.wkNext-=dt)<=0){const zs=L.walkZ||MAP.map((r,z)=>r[0]=='='?z:-1).filter(z=>z>=0),i=G.wkN++,l=i%zs.length;G.walk.push({id:i,z:zs[l],d:l%2?-1:1,x:l%2?8:-2,k:Math.floor(rnd()*4)});G.wkNext=L.walk*(.35+rnd()*.35)}
  for(const w of G.walk){w.x+=w.d*T.walkSpeed*dt;shove(w.z,w.x,.6)}G.walk=G.walk.filter(w=>w.x>-3&&w.x<9)}
/* 龙舟之间的跳板：放下来是路，收起来是水 */
function setDock(v){const D=L.dock;G.dk=v?1:0;for(const z of D.z)MAP[z][D.x]=v?'.':' '}
function docks(dt){if(!L.dock)return;const w=G.dkNext;G.dkNext-=dt;if(G.dk&&w>2.5&&G.dkNext<=2.5)on('dockw',{});if(G.dkNext>0)return;const D=L.dock,v=!G.dk;
  if(!v)for(const c of G.ch)if(Math.round(c.x)==D.x&&!(Math.abs(c.x-D.x)>.499)){c.x=D.x+(c.x<D.x||(c.x==D.x&&c.i==0)?-1:1);c.z=Math.round(c.z)}
  setDock(v);G.dkNext=v?D.on:D.off;on('dock',{v:G.dk});
  for(const c of G.ch){const g=c.goal,p=c.path[c.path.length-1];if(!c.path.length)continue;c.path=[];c.goal=null;if(g)goStation(c,g);else if(p&&floor(p[0],p[1]))goFloor(c,p[0],p[1])}}
/* 潮水：中间几排定时水浸，站在里面的蛋被推到岸边；退潮留下水洼 */
function setTide(v){G.td=v?1:0;for(const z of L.tide.z)for(let x=0;x<7;x++)if(L.map[z][x]=='.')MAP[z][x]=v?'^':'.'}
function tides(dt){if(!L.tide)return;const w=G.tdNext,D=L.tide;G.tdNext-=dt;if(!G.td&&w>2.6&&G.tdNext<=2.6)on('tidew',{});if(G.tdNext>0)return;const v=!G.td,a=D.z[0],b=D.z[D.z.length-1];
  if(v)for(const c of G.ch)if(c.z>a-.7&&c.z<b+.7){const up=c.z<(a+b)/2||(c.z==(a+b)/2&&c.i==0),z=up?a-1:b+1,x0=Math.round(c.x);let x=x0;for(let i=0;i<7&&!floor(x,z);i++)x=x0+(i%2?1:-1)*((i>>1)+1);c.x=x;c.z=z;c.ride=null;c.mopT=0;c.path=[];c.goal=c.work=null;on('push',{c})}
  if(v)G.wet=G.wet.filter(w=>!D.z.includes(w.z));setTide(v);G.tdNext=v?D.off:D.on;on('tide',{v:G.td});
  if(!v)for(let i=0;i<2&&G.wet.length<3;i++){const x=1+Math.floor(rnd()*5),z=D.z[i%D.z.length];if(!wetAt(x,z))G.wet.push({x,z})}
  for(const c of G.ch){const g=c.goal,p=c.path[c.path.length-1];if(!c.path.length)continue;c.path=[];c.goal=null;if(g)goStation(c,g);else if(p&&floor(p[0],p[1]))goFloor(c,p[0],p[1])}}
function trouble(dt){doors(dt);sticks(dt);monkeys(dt);rocks(dt);cables(dt);crowd(dt);tides(dt);winds(dt);docks(dt);if((G.fogNext-=dt)<=0){G.fogNext=L.fog*(.8+rnd()*.4);on('fog',{})}belts(dt);carts(dt);lions(dt);guests(dt);G.mvA=Math.max(0,G.mvA-dt);if((G.mvNext-=dt)<=0){G.mvNext=L.slide.every;sway()}
  if(G.cat){const s=G.cat.s;if(!s.it||usedBy(s)){on('shoo',{s});G.cat=null;G.catNext=L.cat*.6}else if((G.cat.t-=dt)<=0){if(s.it.k=='plate')G.dirty++;on('steal',{s,k:s.it.k});s.it=null;s.p=0;G.stolen++;G.cat=null;G.catNext=L.cat}}
  else if((G.catNext-=dt)<=0){const l=G.st.filter(s=>s.it&&s.ch!='>'&&s.ch!='<'&&s.ch!='J'&&s.it.k!='burnt'&&s.it.k!='guest'&&!(s.it.k=='plate'&&!s.it.d)&&!usedBy(s));if(l.length){G.cat={s:l[Math.floor(rnd()*l.length)],t:T.catStay};on('cat',{s:G.cat.s})}else G.catNext=1.5}
  if((G.wetNext-=dt)<=0){G.wetNext=L.wet;if(G.wet.length<3){const l=[];for(let z=1;z<MAP.length-1;z++)for(let x=1;x<6;x++)if(floor(x,z)&&floor(x,z+1)&&!wetAt(x,z)&&G.ch.every(c=>Math.hypot(c.x-x,c.z-z)>1.2))l.push({x,z});if(l.length){const w=l[Math.floor(rnd()*l.length)];G.wet.push(w);on('wet',{w})}}}
  if(G.dark){if((G.dark-=dt)<=0)lightsOn()}else if((G.darkNext-=dt)<=0&&G.left>15){G.dark=T.darkMax;for(const c of G.ch)if(c.work?.ch=='W'&&c.work.c.s=='cook')c.work=null;on('dark',{})}
  for(const c of G.ch){const x=Math.round(c.x),z=Math.round(c.z),w=wetAt(x,z);if(!w||c.slip>0||Math.hypot(c.x-x,c.z-z)>.35)continue;
    if(c.mop==w){if(!c.path.length&&!c.mopT)c.mopT=T.mop}else{c.slip=T.slip;G.wet.splice(G.wet.indexOf(w),1);on('slip',{c})}}}
function step(dt){if(G.over)return;G.t+=dt;G.left-=dt;trouble(dt);
  for(const c of G.ch){const p=c.path[0];c.mi=c.slip>0||c.ride?null:c.vx||c.vz?[c.vx,c.vz]:p&&Math.hypot(p[0]-c.x,p[1]-c.z)>.02?[p[0]-c.x,p[1]-c.z]:null}
  for(const c of G.ch){
    if(c.ride){const q=c.ride;c.mv=0;c.x+=q.d*Math.min(dt,q.t);q.t-=dt;if(q.t<=0){c.x=q.x;c.ride=null;if(q.g)goStation(c,q.g)}continue}
    if(c.slip>0){c.slip-=dt;if(c.slip<=0)c.up=0;c.mv=0;continue}
    if(c.mopT){if(c.path.length||c.goal||c.vx||c.vz||!G.wet.includes(c.mop))c.mopT=0;else{c.mopT-=dt;if(c.mopT<=0){c.mopT=0;G.wet.splice(G.wet.indexOf(c.mop),1);c.mop=null;on('mopped',{c})}c.mv=0;continue}}
    if(!c.path.length&&settle(c,dt)){c.mv=1;continue}
    if(c.vx||c.vz){c.path=[];c.goal=c.work=c.mop=null;walk(c,dt);c.mv=1;continue}
    let go=T.speed*dt;c.mv=0;
    while(c.path.length&&go>0){const[x,z]=c.path[0],dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz);if(l>.01){c.dir=Math.atan2(dx,dz);c.mv=1}if(l<=go){c.x=x;c.z=z;go-=l;c.path.shift()}else{c.x+=dx/l*go;c.z+=dz/l*go;go=0}}
    if(!c.path.length&&c.goal){const s=c.goal;c.goal=null;use(c,s)}
    const s=c.work;if(s&&!lit()){
      if(s.ch=='B'){if(!s.it||!!s.it.cut!=!!L.rev)c.work=null;else{const a=Math.floor(s.p*8);s.p+=dt/T.cut;if(Math.floor(s.p*8)>a)on('chop',{s,k:s.it.k});if(s.p>=1){s.it.cut=!L.rev;if(L.rev)s.p=0;c.work=null;on('cut',{s})}}}
      else if(s.ch=='N'){if(!G.dirty)c.work=null;else{s.p+=dt/T.wash;if(s.p>=1){s.p=0;G.dirty--;G.rack++;on('washed',{s});if(!G.dirty)c.work=null}}}
      else if(s.ch=='Q'){if(c.h)c.work=null;else{s.p+=dt/T.fish;if(s.p>=1){s.p=0;c.work=null;c.h={k:'yu',cut:false};on('fish',{s,c})}}}
      else if(s.c){if(s.c.s=='fire'){s.p+=dt/T.out;if(s.p>=1){s.p=0;s.c.s='bad';s.c.t=-99;c.work=null;on('out',{s})}}else if(s.c.s=='cook')s.c.t+=dt*.8;else c.work=null}}}
  /* 倒影：自己没事做的那只，跟着另一只左右相反地走 */
  if(L.mir)for(const c of G.ch){const o=G.ch[1-c.i];if(!o.mi||c.mi||c.work||c.goal||c.slip>0||c.ride||c.mopT)continue;c.vx=-o.mi[0];c.vz=o.mi[1];walk(c,dt);c.vx=c.vz=0;c.mv=1}
  for(const s of G.st)if(s.c){const q=s.c;if(q.s=='idle'||(G.dark&&q.s!='fire'))continue;q.t+=dt;
    if(q.s=='cook'&&q.t>=DISH[q.d].cook){q.s='done';q.t=0;on('done',{s})}
    else if(q.s=='done'&&!L.rev&&q.t>=DISH[q.d].keep*G.keep){q.s='bad';q.t=0;G.burnt++;on('bad',{s,t:POT[s.ch][1]})}
    else if(q.s=='bad'&&s.ch=='W'&&q.t>=T.fire)ignite(s);
    else if(q.s=='fire'&&q.t>=T.spread){q.t=0;const n=G.st.find(o=>o.c&&o.ch!='F'&&Math.abs(o.z-s.z)+Math.abs(o.x-s.x)==1&&o.c.s!='fire');if(n)ignite(n)}}
  G.back=G.back.map(t=>t-dt).filter(t=>{if(t<=0){G.dirty++;on('dirty',{});return false}return true});
  for(const o of[...G.orders]){if(lit())break;o.left-=dt;if(o.left<=0){if(L.rev)for(const s of G.st)if(s.ch=='V'&&s.it?.o==o.id)s.it=null;G.orders.splice(G.orders.indexOf(o),1);G.missed++;on('miss',{o});if(G.missed>=G.lives)return end('crack')}}
  G.next-=dt;if(G.left>12&&G.next<=0&&G.orders.length<(L.mj?(G.t<40?4:5):G.t<100?3:4))order();if(L.ama&&!G.amaO&&G.left<85){G.amaO=1;G.orders.unshift({id:G.oid++,d:'pun',left:80,max:80,vip:false,ama:1});on('order',{d:'pun',vip:true})}
  if(G.left<=0){G.left=0;end('time')}}
function ignite(s){s.c.s='fire';s.c.t=0;s.c.in=['x'];s.c.d=null;s.p=0;G.fires++;on('fire',{s})}
const stars=()=>G.over&&G.why=='crack'?0:L.star.filter(v=>G.coin>=v).length;
function end(w){G.over=1;G.why=w;on('end',{why:w})}
function adv(t){while(t>0&&!G.over){step(Math.min(t,1/30));t-=1/30}}
/* 下一步该干嘛：给新手提示用，自动试玩也用它 */
function plan(c){const h=c.h,o=G.ch[1-c.i],busy=s=>o.goal==s||o.work==s,P=f=>G.st.filter(s=>can(c,s)&&f(s)).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0],R=(s,t)=>s&&{s,t};
  const both=s=>s.rm.size>1||s.ch=='J',split=G.rooms>1,free=()=>P(s=>isK(s)&&!s.it&&!busy(s)&&!(split&&both(s)))||P(s=>isK(s)&&!s.it&&!busy(s)),pass=()=>split&&!P(s=>isK(s)&&both(s)&&!s.it&&!busy(s))?null:P(s=>isK(s)&&both(s)&&!s.it&&!busy(s));
  if(L.rev)return planR(c,P,R,busy);const mine=f=>G.st.some(s=>can(c,s)&&f(s));
  if(G.dark){const e=P(s=>s.ch=='E');if(e&&!busy(e))return R(e,'停电了，去推电闸')}
  const fire=P(s=>s.c?.s=='fire'&&!busy(s));if(fire)return h?R(free(),'着火了，先把东西放下'):R(fire,'着火了，快去扑');
  const lion=G.lion?.s=='sit'&&P(s=>s.ch=='L'&&s.lx==3)||null;if(lion&&h?.k=='cai')return R(lion,'喂狮子食菜心');
  const has=d=>G.orders.some(o=>o.d==d),idle=(s,k)=>s.c?.s=='idle'&&fits(s,k)&&!busy(s);
  if(h){
    if(h.k=='burnt')return R(P(s=>s.ch=='X'),'把坏掉的丢进垃圾桶');if(L.dock&&!G.dk&&(h.k=='plate'?h.d&&!P(s=>s.ch=='V'):ready(h)&&!P(s=>s.c)))return null;
    if(h.k=='plate'){if(h.d)return has(h.d)?R(P(s=>s.ch=='V')||pass(),'端去出菜口'):R(free(),'先放在台面上');const s=P(s=>s.c?.s=='done'&&!busy(s));if(s)return R(s,'装碟');if(P(s=>s.c?.s=='cook'))return null;return R(P(s=>s.ch=='D')||free(),'碟先放回去')}
    if(!ready(h))return R(P(s=>s.ch=='B'&&!s.it&&!busy(s))||(mine(s=>s.ch=='B')?free():pass()),'放到砧板上切');
    const at=L.dish.filter(d=>DISH[d].need.includes(h.k)&&has(d)).map(d=>DISH[d].at),t=P(s=>idle(s,h.k)&&s.c.in.length)||P(s=>idle(s,h.k)&&at.includes(s.ch))||P(s=>idle(s,h.k));
    if(t)return R(t,'放进'+POT[t.ch][0]);
    if(split&&!mine(s=>s.c&&L.dish.some(d=>DISH[d].at==s.ch&&DISH[d].need.includes(h.k))))return R(pass()||free(),'放中间台面，递过去');
    return R(free()||P(s=>s.ch=='X'),'先放在台面上')}
  if(lion&&G.lion.t>4&&o.h?.k!='cai'&&o.goal?.ch!='a'){const a=P(s=>s.ch=='a');if(a)return R(a,'狮子要采青，拿棵菜心')}
  const bad=P(s=>s.c?.s=='bad'&&!busy(s));if(bad)return R(bad,'把坏掉的清出来');
  const done=G.st.filter(s=>can(c,s)&&s.c?.s=='done').length,D=P(s=>s.ch=='D'),N=P(s=>s.ch=='N');if(done>(o.h?.k=='plate'&&!o.h.d?1:0)&&!(o.goal?.ch=='D')){const pl=P(s=>s.it?.k=='plate'&&!s.it.d&&!busy(s));if(pl)return R(pl,'拿起空碟');if(G.rack&&D)return R(D,'好了，拿个干净碟');if(G.dirty&&N&&!busy(N))return R(N,'没干净碟了，去洗碗')}
  const used=[],un=f=>{const s=G.st.find(s=>!used.includes(s)&&f(s));if(s)used.push(s);return s};let held=o.h?.k=='plate'&&o.h.d;const taken={};if(o.h&&ING[o.h.k])taken[o.h.k]=1;if(o.goal&&CRATE[o.goal.ch])taken[CRATE[o.goal.ch]]=1;
  const os=[...G.orders].sort((a,b)=>(b.vip&&b.left<60?1:0)-(a.vip&&a.left<60?1:0));
  for(const r of os){if(held==r.d){held=0;continue}const D0=DISH[r.d];
    const pl=un(s=>s.it?.k=='plate'&&s.it.d==r.d);if(pl){if(!busy(pl)&&can(c,pl)&&mine(s=>s.ch=='V'))return R(pl,'端起这碟菜');continue}
    if(un(s=>s.c&&s.c.d==r.d&&(s.c.s=='cook'||s.c.s=='done')))continue;
    const ok=s=>s.c&&s.ch==D0.at&&s.c.s=='idle'&&s.c.in.every(k=>D0.need.includes(k)),s=un(s=>ok(s)&&s.c.in.length)||un(ok);if(!s)continue;
    for(const k of miss(s,r.d)){if(taken[k]){taken[k]--;continue}
      const b=un(s=>s.it?.k==k);if(b){if(busy(b)||!can(c,b))continue;if(b.it.cut||!ING[k][1]){if(!can(c,s)&&both(b))continue}else if(b.ch!='B'&&!mine(s=>s.ch=='B'))continue;return R(b,b.ch=='B'&&!b.it.cut?'继续切':'拿起'+(b.it.cut?'切好的':'')+ING[k][0])}
      const cr=P(s=>k=='yu'?s.ch=='Q'&&!busy(s):CRATE[s.ch]==k);if(cr)return R(cr,(k=='yu'?'钓条':'拿')+ING[k][0]+'，做'+D0.n)}}
  if(G.dirty&&N&&!busy(N))return R(N,'有空，把脏碟洗了');
  const w=!G.dark&&P(s=>'WM'.includes(s.ch)&&s.c.s=='cook'&&!busy(s));if(w)return R(w,w.ch=='M'?'站在茶炉前拉茶，快一点':'站在炒锅前颠锅，熟得更快');const g=P(s=>s.it?.k=='guest'&&!busy(s));return g?R(g,'请街坊让一让'):null}
return{lit,freeze,HARD,fits,WORLD,ORD,no,after,worldOf,setTide,near,act,actOn,walk,spicy,setDock,lionSit,slide,isK,get MAP(){return MAP},LV,ING,CRATE,DISH,POT,T,start,step,adv,use,goStation,goFloor,plan,at,floor,wetAt,shoo,stars,get G(){return G},listen:f=>on=f}})();
if(typeof module!='undefined')module.exports=CORE;
