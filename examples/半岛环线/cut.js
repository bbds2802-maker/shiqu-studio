const drive=coastalRun(),ctx=document.querySelector('#screen').getContext('2d')
const ink='#0c2029',ivory='#fffbe9',lime='#e3ff39',red='#ff4238',c=ctx
const clamp=q=>Math.min(1,Math.max(0,q)),ease=q=>1-(1-clamp(q))**4
function rect(x,y,w,h,color,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function label(txt,x,y,size,co=ivory,align='center',stroke=0,w=900){
 c.font=w+' '+size+'px SC, "PingFang SC", sans-serif';c.textBaseline='middle';c.textAlign=align
 if(stroke){c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=stroke;c.strokeText(txt,x,y)}
 c.fillStyle=co;c.fillText(txt,x,y)
}
function skew(x,y,rot,sc,fn){c.save();c.translate(x,y);c.rotate(rot);c.transform(sc,0,-.14*sc,sc,0,0);fn();c.restore()}
function flag(x,y,n,s,color,off=0){
 c.save();c.translate(x,y);c.transform(1,0,-.17,1,0,0)
 for(let i=0;i<n;i++)for(let j=0;j<2;j++)if((i+j+off)%2===0)rect(i*s,j*s,s+.5,s+.5,color)
 c.restore()
}
function tag(x,y,str,w,color=ink,fg=ivory){
 rect(x,y,w,45,color,9);label(str,x+w/2,y+21,23,fg)
}
function badge(y=54){tag(32,y,'原创动画预演',178,'#0c2029dd')}
function headline(text,x,y,size,color,t){
 let k=ease(t/.165)
 skew(x,y+20*(1-k),-.054,1+.18*(1-k),()=>{
 label(text,0,8,size,ink,'center',size*.14)
 label(text,0,0,size,color,'center',size*.115)
 })
}
function matteHost(t,y,h,kind){
 c.save();c.translate(0,y);c.beginPath();c.rect(0,0,720,h);c.clip()
 let bg=c.createLinearGradient(0,0,630,h)
 bg.addColorStop(0,'#143747');bg.addColorStop(1,'#09161f')
 rect(0,0,720,h,bg)
 skew(0,0,0,1,()=>{for(let i=-2;i<9;i++)rect(i*180+(t*85%180),0,56,h,'#ffffff07')})
 const full=h>800
 let centerY=full?492:250,r=full?157:101
 c.save();c.translate(360+10*Math.sin(t*5),centerY+7*Math.sin(t*7));c.rotate(full?Math.sin(t*5)*.06:-.12)
 c.beginPath();c.moveTo(-2.35*r,4.8*r);c.bezierCurveTo(-2.4*r,1.95*r,-2.1*r,1.72*r,-.61*r,1.31*r);c.lineTo(-.54*r,.86*r)
 c.bezierCurveTo(-1.01*r,.49*r,-1.1*r,-1.16*r,0,-1.16*r);c.bezierCurveTo(1.1*r,-1.16*r,1.01*r,.49*r,.54*r,.86*r)
 c.lineTo(.61*r,1.31*r);c.bezierCurveTo(2.1*r,1.72*r,2.4*r,1.95*r,2.35*r,4.8*r)
 c.fillStyle='#234957';c.fill();c.strokeStyle='#9cc9cd';c.lineWidth=4;c.setLineDash([14,13]);c.stroke()
 c.restore()
 for(let i of [-1,1])for(let j of [-1,1]){
 let x=360+i*311,b=h/2+j*(h/2-49)
 rect(x,b,-i*44,4,ivory);rect(x,b,4,-j*44,ivory)
 }
 rect(79,77,15,15,red,10);label(kind,108,83,26,ivory,'left')
 if(!full)label('看弯道，身体跟着转',360,469,32,ivory)
 else label('对镜头，接真实反应',360,759,32,ivory)
 c.restore()
}
function circle(t){
 c.save();c.translate(564,185)
 for(let [r,co] of [[111,ivory],[103,ink]])rect(-r,-r,r*2,r*2,co,r)
 c.beginPath();c.arc(0,0,101,0,7);c.clip()
 let p=4*Math.sin(t*7)
 rect(-36+p,-70,72,86,'#42707b',36)
 rect(-82+p,21,164,129,'#42707b',61)
 label('真人小窗',0,42,26,lime,'center',6)
 c.restore()
}
function streaks(t,alpha){
 c.save();c.translate(360,538)
 for(let i=0;i<65;i++){
 let a=i*2.4,ratio=(t*3+i*.271)%1
 c.save();c.rotate(a);c.globalAlpha=alpha*(1-ratio)*.37
 rect(315+ratio*420,0,100+110*(i%2),2+i%3,ivory);c.restore()
 }
 c.restore()
}
function draw(t){
 c.save()
 rect(0,0,720,1280,ink)
 const im=t<8.5||t>=10.3?drive(t):null
 if(t<1.5){
 c.drawImage(im,0,0)
 streaks(t,1-clamp(t*1.9))
 badge()
 headline('这是',331,219,89,ivory,t)
 headline('小红书？',365,355,132,lime,t-.22)
 if(t>.24)flag(528,159,6,14,ink)
 }else if(t<3.7){
 const k=ease((t-1.5)/.22)
 rect(0,0,720,1280,ivory)
 flag(57,84,12,14,red)
 label('小红书笔记里',46,190,60,ink,'left')
 label('能开赛车！',42,280,77,red,'left')
 let x=34*k,y=371*k,w=720-68*k,h=1280-695*k
 rect(34,382,652,585,ink,27)
 c.save();c.beginPath();c.roundRect(x,y,w,h,26*k);c.clip()
 let sy=(1280-h/w*720)*.685
 c.drawImage(im,0,sy,720,h/w*720,x,y,w,h)
 c.restore()
 if(k>.82){
 tag(53,391,'原创动画预演',178,'#0c2029de')
 label('半岛环线',51,1053,76,ink,'left')
 label('作者   Way的AI创造社',55,1143,34,ink,'left')
 skew(555,1054,-.04,1,()=>{rect(-93,-29,186,58,lime,5);label('AI 小游戏',0,-2,31,ink)})
 }
 circle(t)
 }else if(t<5.5){
 c.drawImage(im,0,402,720,640,0,0,720,640)
 matteHost(t,640,640,'真人半屏')
 rect(0,635,720,10,lime)
 badge(36)
 headline('这弯，能不撞吗？',366,591,68,lime,t-3.7)
 }else if(t<8.5){
 c.drawImage(im,0,0)
 streaks(t,.6*bumpTime(t,7.16,.4))
 badge()
 }else if(t<10.3){
 matteHost(t,0,1280,'真人全屏')
 headline('你看这一下！',358,970,87,lime,t-8.5)
 }else{
 c.drawImage(im,0,0);badge()
 tag(498,54,'弯道回放',181,lime,ink)
 headline('换你开，能过吗？',360,242,76,lime,t-10.32)
 let k=ease((t-11.16)/.28)
 c.save();c.translate(0,(1-k)*327)
 rect(0,986,720,315,ink)
 rect(0,986,720,7,lime)
 flag(542,1051,7,17,lime)
 label('半岛环线',54,1068,66,ivory,'left')
 label('小红书搜',58,1163,31,lime,'left')
 label('Way的AI创造社',218,1158,42,ivory,'left')
 c.restore()
 }
 c.restore()
}
function bumpTime(t,center,w){return Math.exp(-(((t-center)/w)**2))}
