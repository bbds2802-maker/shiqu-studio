const canvas=document.querySelector("canvas"),c=canvas.getContext("2d"),ink="#142e34",orange="#ff7845",lime="#c6fb74",cream="#fff8e6",navy="#10293c",gold="#ffdb50";
const TAU=2*Math.PI,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=p=>(1-Math.cos(Math.PI*clamp(p)))/2;
function round(x,y,w,h,r,color,border){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();if(border){c.lineWidth=4;c.strokeStyle=ink;c.stroke()}}
function label(t,x,y,n,col=ink,weight=700){c.font=weight+' '+n+'px "PingFang SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)}
function dot(x,y,r,color){c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,TAU);c.fill()}
function star(x,y,r,a=0){
c.save();c.translate(x,y);c.rotate(a);c.beginPath();for(let i=0;i<10;i++){let angle=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.52:r;c.lineTo(rad*Math.cos(angle),rad*Math.sin(angle))}c.closePath();c.lineJoin="round";c.lineWidth=r*.14;c.fillStyle=gold;c.strokeStyle="#ffe97d";c.stroke();c.fill();dot(-r*.18,0,r*.074,ink);dot(r*.18,0,r*.074,ink);c.restore()
}
function curve(...points){
 let a=[points[0],points[1]],list=[a];for(let i=2;i<points.length;i+=4){
 const [x,y,u,v]=points.slice(i,i+4);
 for(let j=1;j<=18;j++){const t=j/18;list.push([(1-t)**2*a[0]+2*(1-t)*t*x+t*t*u,(1-t)**2*a[1]+2*(1-t)*t*y+t*t*v])}a=[u,v];
 }return list
}
const chick=[
[ink,curve(-48,74,-47,91,-48,108,-63,109,-70,108)],
[ink,curve(40,76,43,88,44,108,31,109,22,108)],
[ink,curve(109,-52,125,-42,147,-32,130,-25,108,-21),gold],
[ink,curve(-135,-5,-73,5,-50,-45,-32,-104,43,-98,122,-96,118,-12,118,88,8,88,-99,91,-135,-5),orange],
[ink,curve(-105,-3,-56,22,-11,-10,26,24,-11,44,-86,60,-105,-3),"#ffca65"],
[ink,curve(71,-46,72,-44,72,-41),null,17],
["#ffe2be",curve(79,-11,72,-8,58,-12),null,13],
[ink,curve(14,-97,10,-151,-25,-153,-53,-153,-40,-132,-12,-111,1,-149,12,-183,40,-171),null,9]
];
const bao=[
[ink,curve(-142,48,-109,-1,-96,-50,-14,-120,78,-65,105,-53,142,48,1,125,-142,48),"#fff8dd"],
[ink,curve(-88,-52,-63,-37,-72,-23,-46,-91,-26,-50,3,-113,27,-50,54,-87,74,-39)],
[ink,curve(-51,9,-51,10,-51,13),null,14],[ink,curve(51,9,51,10,51,13),null,14],
[orange,curve(-21,23,0,51,21,23),null,9]
];
function sprite(paths,x,y,scale,progress=1,a=0,halo=false){
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(a);c.lineCap="round";c.lineJoin="round";
 let cursor,total=paths.reduce((n,s)=>n+s[1].length,0),done=Math.floor(total*clamp(progress));
 function pass(outline){
 let remaining=done;
 for(const [color,points,fill,width=8] of paths){
 const n=Math.min(remaining,points.length);if(!n)break;
 c.beginPath();for(let i=0;i<n;i++)c.lineTo(...points[i]);if(n===1)c.lineTo(points[0][0]+.2,points[0][1]);
 if(fill&&n===points.length){c.fillStyle=outline?cream:fill;c.fill()}
 c.strokeStyle=outline?cream:color;c.lineWidth=width+(outline?12:0);c.stroke();
 cursor=points[n-1];remaining-=n;
 }}
 if(halo)pass(true);pass(false);c.restore();
 return cursor&&[x+scale*cursor[0],y+scale*cursor[1]]
}
function finger(x,y,press=0){
 c.save();c.translate(x,y);c.rotate(-.24);
 dot(0,0,30+press*18,"#ffd66366");c.beginPath();c.moveTo(0,0);c.lineTo(51,41);c.lineTo(27,42);c.lineTo(21,70);c.closePath();c.lineWidth=5;c.strokeStyle=ink;c.stroke();c.fillStyle='white';c.fill();c.restore()
}
function sketch(paths,progress=1,cursor=false){
 round(0,0,720,1000,0,cream);
 label("涂鸦接星星",360,76,55);label("画个主角，待会儿用它接星星",360,145,27,"#446459",500);
 round(38,204,644,509,31,ink);round(33,195,644,509,31,"#fffefa",true);
 for(let i=0;i<17;i++)for(let j=0;j<13;j++)dot(65+i*37,227+j*37,2.4,"#d2e0d8");
 const tip=sprite(paths,355,485,1.52,progress);
 round(38,756,165,92,46,"#ffebd8",true);label("重画",120,803,31);
 round(222,756,460,92,46,lime,true);label("开玩   →",451,803,38);
 label("画一笔就行   /   也可以试试小鸟和饺子",360,928,24,"#4f675e",500);
 if(cursor&&tip&&progress<1)finger(...tip);
}
function night(t){
 const bg=c.createLinearGradient(0,0,0,1000);bg.addColorStop(0,"#0f203e");bg.addColorStop(1,"#275887");round(0,0,720,1000,0,bg);
 for(let i=0;i<94;i++){c.globalAlpha=.42+.35*Math.sin(i+3*t);dot(i*311%720,(i*i*51+37*i)%960,1.4+i%3,"#fffbea")}c.globalAlpha=1;
 for(let j=0;j<2;j++)for(let i=-2;i<11;i++){let x=((i+2)*101-t*10*(1+j))%1150-120;dot(x,1010+j*46,92+Math.sin(i*5)*37,j?"#527ead":"#416b9c")}
}
function play(paths,t,x,target,score,caught,hitAge=100){
 night(t);label("涂鸦接星星",165,80,37,cream);round(506,42,164,73,35,"#0f213e");star(549,78,23);label("× "+score,618,80,32,cream);
 const y=731,sy=152+528*t*t;
 if(!caught){star(target,sy,46,.17*Math.sin(6*t));for(let i=1;i<7;i++)dot(target-6*Math.sin(i),sy-50-i*14,7-i,"#ffecac80")}
 const jump=hitAge>=0&&hitAge<.48?Math.sin(hitAge/.48*Math.PI)*35:0;
 sprite(paths,x,y-jump,.68,1,Math.sin(t*6)*.065,true);
 if(hitAge>=0&&hitAge<.9){let k=hitAge/.9;c.globalAlpha=1-k*k;for(let j=0;j<13;j++){let a=j*TAU/13,dist=47+145*Math.sqrt(k);dot(x+Math.cos(a)*dist,y-52+Math.sin(a)*dist,8*(1-k),[gold,lime,orange][j%3])}
 label("+1",x,555-k*92,94,cream,900);c.globalAlpha=1}
 label("左右滑动接星星",360,930,31,cream)
}
function demo(t){
 const paths=t<15?chick:bao;
 if(t<3||t>=11.5&&t<15||t>=18){
 let a=t<3?t:t<15?t-11.5:t-18;
 const target=t<3?190:t<15?550:171;
 const x=359+(target-359)*smooth((a-.9)/.93);
 const hit=a>=1.95;
 if(a<.65&&t>=3){
 const p=smooth(a/.65);
 sketch(paths);c.globalAlpha=p;night(a);c.globalAlpha=1;sprite(paths,355,485+246*p,1.52-.84*p,1,-.25*Math.sin(p*Math.PI),true)
 }else{play(paths,clamp((a-.65)/1.3),x,target,hit?1:0,hit,a-1.95);if(a>.75&&a<1.99)finger(x,820,.5)}
 }else{
 const p=t<6?1:t<15?clamp((t-6)/3.68):clamp((t-15)/1.85);
 sketch(paths,p,true);if(t>=9.7&&t<11.5||t>=17&&t<18)finger(482,800,.5+.5*Math.sin(12*t))
 }
}
