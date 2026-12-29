/* 懒懒的蛋脸，沿用《剥蛋壳》里的画法。画布 420×260。fr：0 平常 1 眨眼 2 打哈欠 3 说话 */
const face=(g,t,ink='#4a352a',fr=0)=>{const k=t.f,L=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);if(p.length==4)g.lineTo(p[2],p[3]);else for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.stroke()},E=f=>[-1,1].forEach(s=>f(210+s*56,120,s)),
 /* 半垂的眼：一条眼皮，底下露半颗眼珠 */
 lid=(x,y,s,d=5,r=9,o=0)=>{g.beginPath();g.ellipse(x+o,y+1,r,r+2,0,0,Math.PI);g.fill();L(5,x-17,y+(s<0?d:-1),x,y-4,x+17,y+(s<0?-1:d))},
 /* 松开的嘴：歪歪的小椭圆，里面一点舌头 */
 mouth=(w=13,h=9,r=0,y=150)=>{g.save();g.translate(210,y);g.rotate(r);g.beginPath();g.ellipse(0,0,w,h,0,0,7);g.fillStyle='#9c4a3c';g.lineWidth=9;g.stroke();g.fill();g.save();g.clip();g.beginPath();g.ellipse(2,h*.9,w*.75,h*.7,0,0,7);g.fillStyle='#f0998a';g.fill();g.restore();g.restore();g.fillStyle=ink},
 drool=(x,y)=>{g.fillStyle='#cfe6f3';g.strokeStyle='#8fb9d2';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y+15,x,y+18);g.quadraticCurveTo(x-8,y+15,x,y);g.fill();g.stroke();g.strokeStyle=g.fillStyle=ink};
 g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=ink;
 /* 每种性格 [眼睛, 嘴巴]。fr：0 平常 1 眨眼（本来闭着的就偷看一眼） 2 打哈欠 3 说话 */
 const shut=()=>E((x,y)=>L(5,x-17,y+1,x,y+7,x+17,y+1)),peek=()=>{L(5,137,123,154,130,171,123);lid(266,120,1,3,8)},
 F={soc:[()=>E((x,y,s)=>lid(x,y,s,3)),()=>mouth(16,11)],
 zen:[()=>E((x,y)=>L(5,x-16,y,x,y+9,x+16,y)),()=>L(4.5,200,148,210,154,220,148)],
 fast:[()=>E((x,y,s)=>lid(x,y,-s,8,8)),()=>L(4.5,196,154,203,145,210,152,217,159,224,149)],
 glass:[()=>E((x,y,s)=>lid(x,y,s,9,10)),()=>L(4.5,197,155,203,147,210,151,217,155,223,149),()=>drool(276,fr==1?142:134)],
 perf:[()=>E((x,y,s)=>lid(x,y,s,-1,7,6)),()=>L(4.5,200,151,221,149)],
 late:[()=>E((x,y)=>L(5.5,x-17,y+2,x+17,y+3)),()=>mouth(12,8,.12),()=>drool(222,fr==1?161:157)],
 clingy:[()=>E((x,y,s)=>lid(x,y,s,6,11)),()=>L(4.5,194,147,202,158,210,148,218,158,226,147)],
 smooth:[()=>{lid(154,120,-1,3,9,4);L(5,249,121,266,130,283,121)},()=>L(4.5,200,150,214,157,226,146)],
 shy:[()=>E((x,y)=>{const o=fr==3?-8:8;g.fillStyle='#fffdf8';g.beginPath();g.ellipse(x,y+10,19,17,0,0,7);g.fill();g.lineWidth=4.5;g.stroke();g.fillStyle=ink;g.beginPath();g.ellipse(x+o,y+13,6,7,0,0,7);g.fill();L(5,x-20,y+2,x,y-6,x+20,y+2)}),()=>{}],
 flop:[()=>E((x,y)=>L(5.5,x-16,y+6,x,y-2,x+16,y+6)),()=>mouth(15,8,-.1),()=>drool(196,fr==1?159:155)],
 grind:[()=>E((x,y,s)=>{lid(x,y,-s,5,7);L(3,x-12,y+17,x,y+22,x+12,y+17)}),()=>L(4.5,196,152,224,152)]}[k],asleep=k=='zen'||k=='late'||k=='flop';
 if(fr==1)asleep?peek():shut();else if(fr==2)E((x,y)=>L(5,x-16,y+7,x,y-3,x+16,y+7));else F[0]();
 if(k!='shy'){if(fr==2)mouth(13,16,0,157);else if(fr==3)k=='soc'?mouth(11,6):mouth(10,8);else F[1]()}if(fr!=2)F[2]?.()};
