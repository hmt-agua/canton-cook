/* 背景画：每个世界、每种关卡后面的街景。一张静态的矢量图，铺在最底下，不占显卡。
   画布 400×860，左右可以接着铺。p 是颜色：far 远处，mid 中间，near 近处，win 窗，acc 点缀，gr 地面 */
const BG=(()=>{
const R=(x,y,w,h,c,r=0,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${o}"/>`,P=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`,C=(x,y,r,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`,S=(d,c,w=2,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
const rnd=s=>()=>(s=s*48271%2147483647)/2147483647;
/* 骑楼：一排两三层的楼，底下是拱廊，顶上是山花 */
const street=(p,y,K=1)=>{let o='',x=0,q=rnd(7);[[84,190,0],[70,230,1],[92,205,2],[66,250,1],[88,180,0]].forEach(([w,h0,t],i)=>{const h=h0*K,c=[p.mid,p.near,p.mid2||p.mid,p.near,p.mid][i],Y=y-h;
  o+=R(x,Y,w,h,c);o+=t==0?P(`M${x} ${Y}V${Y-10}H${x+w*.25}Q${x+w/2} ${Y-44} ${x+w*.75} ${Y-10}H${x+w}V${Y}Z`,c):t==1?P(`M${x} ${Y}V${Y-12}H${x+w*.2}V${Y-24}H${x+w*.36}V${Y-36}H${x+w*.64}V${Y-24}H${x+w*.8}V${Y-12}H${x+w}V${Y}Z`,c):P(`M${x} ${Y}V${Y-10}L${x+w/2} ${Y-38}L${x+w} ${Y-10}V${Y}Z`,c);
  o+=C(x+w/2,Y-9,6,p.win,.75);o+=R(x-1,Y+4,w+2,5,p.line)+R(x-1,y-74,w+2,6,p.line);
  const n=w>80?3:2,g=w/n,rows=Math.floor((h-88)/46);for(let r=0;r<rows;r++)for(let k=0;k<n;k++){const X=x+g*k+g/2-8,yy=Y+18+r*46,l=q()<(p.lit??1);o+=P(`M${X} ${yy+30}V${yy+8}Q${X+8} ${yy-4} ${X+16} ${yy+8}V${yy+30}Z`,l?p.win:p.line,l?.9:.7)+S(`M${X+8} ${yy+4}V${yy+30}M${X} ${yy+16}H${X+16}`,c,1.6)}
  o+=P(`M${x+9} ${y}V${y-38}Q${x+w/2} ${y-78} ${x+w-9} ${y-38}V${y}Z`,p.dark);o+=R(x+16,y-34,w-32,34,p.win,0,p.lit?.55:.25);
  if(i%2){const cc=[p.acc,p.acc2][i>>1];o+=R(x+w-9,Y+40,17,66,cc,4,p.sg||.9)+S(`M${x+w-4} ${Y+52}h7M${x+w-4} ${Y+64}h7M${x+w-4} ${Y+76}h7M${x+w-4} ${Y+90}h7`,'#fff6dc',2.4,p.sg||.9)}
  x+=w});return o};
/* 西关老屋：镬耳山墙、花塔、大榕树 */
const roofs=(p,y,px=288)=>{let o='';for(let i=0;i<7;i++){const w=54-i*5,Y=y-70-i*30;o+=R(px-w/2+4,Y-24,w-8,26,p.far)+P(`M${px-w/2-6} ${Y-20}Q${px} ${Y-34} ${px+w/2+6} ${Y-20}L${px+w/2-3} ${Y-28}H${px-w/2+3}Z`,p.line)+R(px-5,Y-17,10,14,p.win,4,.8)}o+=S(`M${px} ${y-292}V${y-330}`,p.line,3);
  const ear=(x,w,h,c)=>P(`M${x} ${y}V${y-h}H${x+w*.18}Q${x+w*.2} ${y-h-w*.5} ${x+w/2} ${y-h-w*.52}Q${x+w*.8} ${y-h-w*.5} ${x+w*.82} ${y-h}H${x+w}V${y}Z`,c)+S(`M${x+w*.18} ${y-h}Q${x+w*.2} ${y-h-w*.5} ${x+w/2} ${y-h-w*.52}Q${x+w*.8} ${y-h-w*.5} ${x+w*.82} ${y-h}`,p.line,5);
  o+=ear(-6,96,92,p.mid)+ear(92,120,70,p.near)+ear(206,92,104,p.mid)+ear(306,100,78,p.near);
  for(const[x,Y,w]of[[26,62,30],[138,44,34],[236,70,30],[338,48,32]])o+=R(x,y-Y-14,w,32,p.win,2,.85)+S(`M${x+w/2} ${y-Y-14}v32M${x} ${y-Y+2}h${w}`,p.line,2);
  for(const[a,b,r]of[[176,70,34],[206,86,38],[238,64,32],[4,54,30],[396,54,30]])o+=C(a,y-b,r,p.leaf,.95);return o};
/* 珠江：小蛮腰、大桥 */
const river=(p,y)=>{let o='';for(const[x,w,h]of[[0,34,60],[36,26,92],[66,40,50],[150,30,74],[184,44,48],[232,24,100],[330,36,66],[370,30,84]])o+=R(x,y-h,w,h,p.far,2);o+=P(`M112 ${y}Q132 ${y-90} 117 ${y-176}H135Q120 ${y-90} 140 ${y}Z`,p.mid)+S(`M126 ${y-176}V${y-214}`,p.mid,3);for(let i=0;i<8;i++)o+=S(`M${117+i%2*2} ${y-20-i*20}l16 -12`,p.win,1.4,.8);
  o+=S(`M210 ${y-22}H400M0 ${y-22}H60`,p.near,6);o+=R(300,y-130,8,130,p.near);for(let i=1;i<6;i++)o+=S(`M304 ${y-128+i*6}L${304-i*18} ${y-24}M304 ${y-128+i*6}L${304+i*18} ${y-24}`,p.near,1.6);return o};
const waves=(p,a,b)=>{let o='';for(let y=a,i=0;y<b;y+=26,i++)o+=S(`M${i%2?-25:0} ${y}`+'q12.5 -10 25 0t25 0'.repeat(9),p.wave,2.4,.55);return o};
/* 花市：灯串、花档、桃花枝 */
const flower=(p,y)=>{let o='';for(let i=0;i<4;i++){const x=i*100;o+=R(x+6,y-78,88,78,p.mid)+R(x+14,y-62,72,30,p.win,3,.55);for(let k=0;k<6;k++)o+=P(`M${x+2+k*16} ${y-100}h16v18q-8 9 -16 0z`,k%2?p.near:p.line);for(let k=0;k<9;k++)o+=C(x+14+k*9,y-32-(k%3)*7,8,[p.pink,p.acc2,p.leaf][(k+i)%3],.95);o+=R(x+6,y-24,88,24,p.near)}
  for(const[x,h,d]of[[30,230,1],[372,250,-1],[210,200,1]]){o+=S(`M${x} ${y-70}Q${x+d*6} ${y-h*.6} ${x+d*26} ${y-h}M${x+d*5} ${y-h*.55}q${-d*18} -24 ${-d*26} -58M${x+d*12} ${y-h*.72}q${d*24} -10 ${d*42} -40`,p.line,5);for(let i=0;i<16;i++){const a=i*2.4,r=8+i*3.1;o+=C(x+d*12+Math.cos(a)*r,y-h*.82+Math.sin(a)*r*.9,5.5,i%3?p.pink:p.pink2,.95)}}return o};
const lamps=(p,y)=>{let o=S(`M0 ${y}Q100 ${y+46} 200 ${y}T400 ${y}`,p.line,2),k=[[34,24],[100,24],[166,24]];for(const[x,d]of k)o+=P(`M${x-11} ${y+d}q11 -9 22 0q5 11 0 20q-11 9 -22 0q-5 -9 0 -20z`,p.acc,.9)+S(`M${x} ${y+d+25}v9`,p.acc2,2);return o};
const hills=(p,y)=>P(`M0 ${y}V${y-70}Q60 ${y-150} 120 ${y-80}Q170 ${y-40} 220 ${y-110}Q290 ${y-190} 340 ${y-90}Q370 ${y-60} 400 ${y-70}V${y}Z`,p.far);
const clouds=(p,l)=>l.map(([x,y,s])=>P(`M${x} ${y}h${70*s}q${10*s} ${-16*s} ${-10*s} ${-18*s}q${-4*s} ${-18*s} ${-24*s} ${-12*s}q${-16*s} ${-12*s} ${-24*s} ${6*s}q${-20*s} 0 ${-12*s} ${24*s}z`,p.cloud,.8)).join('');
/* 浅色关卡只比底色深一点点，字才看得清 */
const soft=n=>n?{far:'#ffffff0d',mid:'#ffffff12',mid2:'#ffffff16',near:'#ffffff1b',line:'#ffffff14',win:'#ffd98a55',dark:'#0000002e',acc:'#e8604a88',acc2:'#efb93a88',leaf:'#7fb08a44',pink:'#f093ab99',pink2:'#f8c2cf99',wave:'#ffffff30',cloud:'#ffffff10',gr:'#00000024',lit:.55}:{far:'#2f4a4012',mid:'#2f4a401c',mid2:'#2f4a4016',near:'#2f4a4024',line:'#2f4a401c',win:'#fffdf273',dark:'#2f4a4022',acc:'#c9402f3d',acc2:'#d9a4414d',leaf:'#3f7d4530',pink:'#e77a9466',pink2:'#f8c2cf88',wave:'#ffffff99',cloud:'#ffffff80',gr:'#2f4a4014',lit:0};
const full=(w,n)=>w?(n?{far:'#39405e',mid:'#6a4f5e',mid2:'#4a5f70',near:'#7a5648',line:'#2f2f48',win:'#ffcf73',dark:'#241f30',acc:'#ff6a55',acc2:'#3fc4ae',sg:1,cloud:'#3f466a',gr:'#332f45',lit:.6}:{far:'#d8e4e2',mid:'#f0cfa8',mid2:'#b9d6cb',near:'#eab9a0',line:'#fff3df',win:'#8fb3b5',dark:'#a98268',acc:'#d8432f',acc2:'#3f8f86',cloud:'#ffffff',gr:'#dcc7a8',lit:0}):(n?{far:'#4a5570',mid:'#4c5a66',near:'#56626a',line:'#2f3a4a',win:'#ffd27a',leaf:'#34504a',cloud:'#4a5468',gr:'#323b4a',acc:'#e8604a',acc2:'#efb93a'}:{far:'#e8c9a0',mid:'#c9cdbd',near:'#dcd5c0',line:'#8f9c8e',win:'#8fb8b0',leaf:'#8fb58f',cloud:'#fff8ea',gr:'#dcc49c',acc:'#d8432f',acc2:'#efb93a'});
const pave=(p,y)=>{let o=R(0,y,400,860-y,p.gr);for(let i=0,Y=y+16;Y<860;i++,Y+=26+i*5)o+=S(`M0 ${Y}H400`,p.line,2,.8);return o};
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 860" width="400" height="860">${s}</svg>`)}")`,memo={},once=(k,f)=>memo[k]||(memo[k]=url(f()));
const KIND={roofs:p=>clouds(p,[[250,60,1],[20,90,.8]])+roofs(p,330)+pave(p,740),street:p=>clouds(p,[[40,56,.9],[280,84,1]])+street(p,330)+pave(p,740),river:p=>clouds(p,[[30,60,1],[260,90,.9]])+river(p,280)+waves(p,300,860),dragon:p=>hills(p,280)+lamps({...p,acc:'#d2624ecc',acc2:'#e3b04bcc'},64)+waves(p,300,860),flower:p=>lamps(p,60)+flower(p,330)+pave(p,740)};
return{level:(k,n)=>once(k+(n?1:0),()=>KIND[k](soft(n))),hall:(w,n)=>once('h'+w+(n?1:0),()=>{const p=full(w,n);return(n?C(330,58,20,'#fff0c8',.95)+[...Array(16)].map((v,i)=>C((i*97+23)%400,14+(i*53)%120,1.3,'#fff',.7)).join(''):C(330,64,26,'#fff3cf',.95))+clouds(p,[[w?40:130,w?64:40,w?1:.7],[210,120,.8]])+(w?street(p,400,1.42):`<g transform="translate(0 392) scale(1 1.12) translate(0 -392)">${roofs(p,392,44)}</g>`)+pave(p,390)})}})();
