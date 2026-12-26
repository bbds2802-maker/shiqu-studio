// 小煤球 | Canvas 2D · relative time in seconds
(function(root){
const list=[
 ['工牌糊脸','“这个锅，就交给你了。”',1.05],
 ['白眼升天','“很快，五分钟就好。”',1.35],
 ['弹射起飞','“今天提前下班！”',.73],
 ['笑到劈叉','“我一般不会笑场。”',1.03],
 ['泪崩决堤','“刚才没开麦。”',1.26],
 ['红温冒烟','“还是第一版好。”',1.2],
 ['歪头问号','“听懂了吗？”',1.18],
 ['见钱眼开','“有加班费。”',1.14],
 ['拔腿就跑','“谁来演示一下？”',1.104],
 ['倒地装死','“有人自愿吗？”',1.28],
 ['当场石化','“素材全没了。”',1.20],
 ['疯狂点头','“说得对不对？”',1.07],
 ['眼球出走','“你再说一遍？！”',1.12],
 ['原地转疯','“今晚再改十版。”',1.24],
 ['灵魂旷工','“明天继续开会。”',1.5],
 ['待机偷瞄','“我先听听你怎么说。”',1.25],
 ['贴脸审问','“你确定？”',1.27],
 ['各看各的','“意见非常统一。”',1.20],
 ['眼珠掉了','“这个插件，一年八万。”',2.84,5,'等会儿，我捡一下。',1.52,3.35,'把“八万”落在 0.55 秒，低头看它捡。到 3.7 秒装回去再接下一句。'],
 ['替我举手','“好了，都会了吧？”',1.55,3.5,'中间那步呢？',1.04,2.84,'讲完故意停一下，让它举起眼睛。你再回头补步骤。'],
 ['伸眼查小字','“这功能永久免费。”',1.8,3.5,'仅限前三天？',1.28,2.82,'把它放在条款右下角，等眼睛伸过去再放大那行小字。'],
 ['指缝偷看','“胆小的把眼睛捂上。”',1.95,3.5,'就看一眼。',1.48,2.78,'先让它捂眼，1.5 秒左右再揭晓画面。'],
 ['转头拆台','“我真没熬夜。”',2.13,3.5,'你们信吗？',1.43,2.87,'你看它，它再看镜头。等它指回来的时候别解释。'],
 ['笔记跟不上','“很简单，就这十七步。”',2.38,3.5,'我才写完标题！',1.75,2.94,'前半段加快一点，等它把本子举给观众看，再放慢速度。'],
 ['别戳我眼睛','“点一下这里。”',1.13,3.5,'点按钮，别点我！',1.35,2.85,'手指从上方落下，0.85 秒碰到大眼上沿，1.24 秒松手。'],
 ['隔空击掌','“这次真跑通了！”',1.17,3.5,'这把算咱俩的。',1.56,2.93,'在它左上方伸掌，1.17 秒击掌，碰到后手稍稍弹开。'],
 ['弹飞又爬回','“借过一下。”',5.55,7,'你再弹一下试试。',5.34,6.57,'肩膀留在画面左下。1.60 秒从左往右弹，手随即收回。3 秒别急着看，4.9 秒再低头，跟它对视一秒。'],
 ['拎走显眼包','“这段你别出镜。”',1.94,4.5,'我签了合同的！',3.15,4.12,'0.80 秒捏住头顶那根毛，往上提一个拳头，左右晃两下。2.60 秒松手，等它坐地抗议。'],
 ['吹到只剩眼','“眼里进灰了？”',1.86,4.5,'灰就是我。',3.02,4.18,'朝右下方轻吹一口，气流从 0.90 秒开始。1.6 秒停，跟两颗眼珠对视，看它从右边跑回来。'],
 ['一掌拍扁','“你先冷静一下。”',1.36,4.5,'情绪很稳定。',2.95,4.13,'手掌向下，1.00 秒拍到桌面，停住。1.75 秒抬手，别补第二掌，等它的眼睛先弹起来。'],
 ['指尖引体向上','“重点在这里。”',1.76,4.5,'这重点有点重。',2.84,4.13,'从左边平伸食指，0.90 秒停在它头顶。1.60 秒和 2.35 秒手指轻轻往下沉，3.15 秒把手抽走。'],
 ['眼泪养鱼','我一点儿都没哭。',1.37,2.5,'水温刚好。',1.2,2.17,'说完“没哭”停一拍，切大特写。左眼水位上升，鱼游过来，眼珠追着鱼跑。'],
 ['多出来的零头','整个团队，就我一个半人。',1.55,2.5,'那半个也得干活？',1.25,2.19,'念到“半”时摊开手。工牌里蹦出小号同事，落到掌心，跟大煤球面面相觑。'],
 ['眼珠计数器','五天，跑了二十二家。',1.47,2.5,'脚还好吗？',1.39,2.15,'两个数字分开念，左眼先锁定，右眼再停。可改成自己的数据。'],
 ['拍成独眼','照着我，轻轻拍两下。',1.37,2.5,'轻轻？',1.29,2.03,'你先拍脸，留几帧给它模仿。第一下把眼睛拍近，第二下直接合成一只。'],
 ['钱包放生','这个价格，大家都能接受吧？',1.48,2.5,'只剩活物了。',1.44,2.15,'报价后留出半拍。它把钱包朝下抖两次，飞出一只蛾子，眼神跟着走。'],
 ['一口喷了','我把原文件删了。',1.12,2.5,'你再说一遍？',1.26,2.11,'先让它喝一口。把反转落在 0.83 秒，给左侧留出喷水的位置。'],
 ['前排吃瓜','这事我只跟你说。',1.17,2.5,'你继续。',1.03,2.12,'说完“只跟你说”停一拍，它已经啃了三口。适合放在八卦开头。'],
 ['嘴上拉链','这段千万别播。',1.41,2.5,'我可没说。',1.19,2.07,'你比一个嘘，拉链从左拉到右。它闭上嘴，眼珠还在来回通风报信。'],
 ['卡在百分之九十九','我再从头讲一遍。',1.31,2.5,'差一点就懂了。',1.39,2.16,'故意加快语速。读条卡住后，等它敲两下脑袋再继续。'],
 ['地铁看手机','评论区有人说……',1.48,2.5,'我没看错吧？',1.27,2.12,'把离谱评论放在上方。小煤球先凑近，再把手机推到最远，最后看你。'],
 ['帅不过一秒','这把稳了。',1.49,2.5,'当我没说。',1.51,2.24,'墨镜落下时说“稳了”，1.15 秒揭晓翻车现场。镜片会掉一边。'],
 ['敷衍式鼓掌','我只迟到了两小时。',1.22,2.5,'真有你的。',1.14,2.19,'说完别急着解释。它半睁眼，慢慢拍三下，最后瞥一眼镜头。'],
 ['眼泪雨刮器','我真的替你高兴。',1.28,2.5,'视线有点模糊。',1.05,2.15,'眼泪快淹到瞳孔时开雨刮，适合羡慕、感动和强颜欢笑。'],
 ['拉灯下班','今天就讲到这儿。',1.27,2.5,'明天再说。',1.32,2.02,'说完最后一个字，它拉掉自己的灯，剩一双眼睛看你，眨一下彻底收场。']
];
const cues=list.map(([name,quote,peak,duration=2.5,reply='',start=0,stop=0,tip=''],i)=>[i,name,quote,peak,duration,reply,start,stop,tip]);
const {PI:pi,sin:S,cos:C,abs:A,max,min}=Math;
const clamp=x=>max(0,min(1,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,v)=>a+(b-a)*v;
function draw(canvas,id,t,options={}){
 const g=canvas.getContext('2d'),I='#171519',W='#fffdf4',R='#ff3c21',B='#50ccff',Y='#ffda20',P='#ff7798',pale='#f7c4a7';
 g.setTransform(canvas.width/640,0,0,canvas.height/640,0,0);g.clearRect(0,0,640,640);
 if(options.flip){g.translate(640,0);g.scale(-1,1)}
 g.lineJoin='round';g.lineCap='round';
 function at(x=0,y=0,a=0,s=1,h=s){g.save();g.translate(x,y);g.rotate(a);g.scale(s,h)}
 const end=()=>g.restore();
 function paint(d,f,l=5,c=I){if(f){g.fillStyle=f;g.fill(d)}if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke(d)}}
 function path(d,f,l,c){paint(new Path2D(d),f,l,c)}
 function stroke(d,l=5,c=I){path(d,null,l,c)}
 function dot(x,y,w,h=w,f=I,l=0,a=0,c=I){let d=new Path2D();d.ellipse(x,y,max(.1,w),max(.1,h),a,0,2*pi);paint(d,f,l,c)}
 const seg=(x,y,X,Z,l,c)=>stroke('M'+x+' '+y+'L'+X+' '+Z,l,c);
 function rope(d,w,c,l=5){stroke(d,w+2*l);stroke(d,w,c)}
 function star(x,y,r,c=Y,a=0){at(x,y,a,r/20);path('M0 -27Q3 -2 20 0Q2 3 0 27Q-3 3 -20 0Q-2 -2 0 -27Z',c,3);end()}
 function sweat(x,y,r,a=0){at(x,y,a,r);path('M0 -16 C2 -5 16 8 5 14Q-4 19 -9 10Q-11 4 0 -16Z',B,3);end()}
 function shoe(x,y,a,s){
  at(x,y,a,s,1);path('M-14 -18H12L17 -8 Q49 -8 49 10Q32 16 -15 12Z',I,4);
  stroke('M21 -3l-5 4m14 -3l-5 4',2.7,W);stroke('M-12 9H43',2.5,'#88838c');end()
 }
 function ticks(x,y,a=0,s=1){
  at(x,y,a,s);stroke('M0 0l-24 -35M21 -5l-5 -43M43 -3l13 -33',6);end()
 }
 function throb(x,y,a=0,z=1){at(x,y,a,z);for(let n=0;n<4;n++){g.rotate(pi/2);path('M3 5L28 1Q12 7 7 28Z',R,2.5)}end()}
 const smooth=(a,b)=>ease((t-a)/(b-a)),on=(a,b,d,e)=>smooth(a,b)*(1-smooth(d,e));
 const a=id%3===0?1:0,b=id%3===1?1:0,c=id%3===2?1:0;
 const dt=max(0,t-.38), k=id===15?0:on(.285,.475,1.86,2.224),pre=id===15?0:on(.07,.259,.26,.374),over=k*S(dt*24)*Math.exp(-6*dt),tail=id===15?0:on(2.01,2.18,2.31,2.49)*S((t-2.22)*22);
 const h=on(.44,.74,1.7,2.06),j=on(.72,.93,1.64,1.93),q=k+.18*over-.052*tail,breath=S(2*pi*t/2.5),sh=S(t*62),pulse=S(t*19),blink=id===15?on(1.68,1.753,1.79,1.87):on(.17,.225,.265,.32),signs=[-1,1];
 function shadow(w){if(options.shadow!==false)dot(320,571,w,10,'rgba(32,21,22,.15)')}
 const extra=max(0,min(1.25,options.eyes??1));
 // Loose loops of ink under the body fill. The boil is held on twos and threes.
 function coat(frozen=0,anger=0,slim=0){
  const phase=2*pi*(Math.floor((t%2.5)*10)%25)/25*(id===15?.0:1);
  const fur=frozen>.5?'#69686a':I;
  for(let n=0;n<23;n++){
    const u=n*2*pi/23+S(3*n+phase*2)*.043;
    const r=101+9*C(n*41+phase*2);
    const span=40+24*S(343*n)+15*S(phase*3+n);
    const l=31+27*S(3*n+phase*2)+anger*13;
    at(r*C(u),r*S(u),u+.26*C(n+phase*2),1,1);
    stroke('M-31 -41 Q'+(l+23)+' '+(-span)+' '+l+' 1 Q'+(l+5)+' '+(span-8)+' -22 42',3.7+1.4*C(n*18),fur);
    if(n%3===0)stroke('M-14 -21Q'+l+' 21 '+(l+23)+' -17 Q'+(l+14)+' 34 -2 27',3,fur);
    end()
  }
  const pts=[];
  for(let n=0;n<52;n++){
    let z=pi*2*n/52,r=(n%2?1:.75)+.093*S(14*n+phase*2)+.05*S(n*5)+anger*.08*S(n*6+23*t);
    pts.push((124*r*C(z)+13*S(z))+' '+(125*r*S(z)))
  }
  let hull='M'+pts.join('L')+'Z';
  path(hull,frozen>.5?'#999897':I,5);
  dot(0,0,106,107,frozen>.5?'#999897':I);
  return hull
 }
 function wink(s){
   let delay=s>0?.066:0;
   return id===15?on(1.66+delay,1.745+delay,1.79+delay,1.88+delay):on(.137+delay,.207+delay,.247+delay,.313+delay)
 }
 // Each bulging eye has its own skewed outline, iris, lid and twitch.
 function eye(s,mode,lid,px,py,energy,frozen=0){
   const left=s<0,iris='#bdff26',vasc=frozen>.5?'#777476':'#ff4535';
   const white=frozen>.5?'#d9d8cf':'#fffff8';
   const shell=left?'M-46 -5C-47 -35 -30 -51 -1 -52C30 -55 49 -32 47 0C47 33 28 50 0 51C-30 52 -49 30 -46 -5Z':'M-46 1C-47 -24 -28 -54 1 -51C33 -50 50 -29 47 5C45 37 19 53 -4 50C-35 48 -48 28 -46 1Z';
   const edge=new Path2D(shell);
   if(mode!=='dead'&&mode!=='joy'){
    path('M-35 22Q-8 65 41 17 Q39 48 6 55 Q-29 58 -35 22Z','#948193',2.5);
    stroke('M-24 50Q-3 63 21 52',1.65);
   }
   path(shell,white,3.45);
   g.save();g.clip(edge);
   if(!['cash','lol','joy'].includes(mode)){
    for(let z=0;z<6;z++){
     at(0,0,z*1.047+(left?.12:.43),1,(z%2?.9:1.08));
     stroke(z%2?'M-54 -2L-41 -4L-37 -11L-31 -8L-26 -13 M-41 -4L-35 0':'M-51 6L-40 3L-35 8L-29 3 M-40 3L-39 -3L-35 -5',1.6,vasc);end()
    }
   }
   if(mode==='cash'){
    dot(0,0,41,45,'#ffbf20',3);dot(-2,-3,36,39,Y,2.5);
    at(0,0,.13*S(t*26),options.flip?-1:1,1);stroke('M-17 -24L1 -4L16 -24 M0 -6V24M-17 -1H16M-17 10H16',6);end()
   }else if(mode==='joy')star(-2,-2,31,Y,.16*S(t*19+s));
   else if(mode==='cry')stroke('M-27 2Q1 16 29 -1 M-27 -8L-6 -14',6);
   else if(mode==='lol'){at(0,0,0,s,1);stroke('M27 -21L-23 5L25 16',7);end()}
   else if(mode==='dead')stroke('M-23 -23L20 24M22 -26L-18 22',7);
   else if(mode==='spiral'){
    at(0,0,t*s*13);let d='M0 0';for(let n=0;n<100;n++){let u=n/5;d+='L'+(C(u)*1.89*u)+' '+(S(u)*1.89*u)}stroke(d,3.7);dot(0,0,7,7,iris,2);end()
   }else{
     const r=mode==='zoom'?16:mode==='hot'?11:11-4*energy;
     at(px,py,.08*S(11*t+s));
     dot(0,0,r,r*1.12,frozen>.5?'#aaa79f':mode==='hot'?R:iris,2.6);
     dot(0,0,r*.48,r*.74);
     if(mode==='zoom')dot(3,-6,2.6,2.6,W);
     end()
   }
   if(lid>.001){
    at(0,mix(-68,left?-4:4,lid),mode==='hot'?-s*.54:-s*(left?.04:.19));
    path('M-79 -88H79V-2 Q-8 4 -79 -3Z',mode==='hot'?'#ee4b38':frozen>.5?'#a29f98':'#937d94',3);
    stroke('M-41 -8Q-10 -5 41 -9M-21 -14Q-5 -12 27 -13',1.8);
    for(let j=0;j<5;j++)seg(-31+j*4,-17,-25+j*4,-25,1.1);
    end()
   }
   g.restore();paint(edge,null,3.5);
 }
 function worker(){
  shadow(157);
  let gone=c*on(.66,1.468,1.775,2.14),whirl=b*on(.53,.93,1.52,2.02),exit=on(.36,.56,1.78,2.04);
  let x=320+13*breath+sh*k*4,y=344+pre*64-39*q+195*gone+24*S(22*t)*b*k;
  for(let s of signs){
    let X=320+s*(53+50*k+gone*21);
    const fy=552-b*k*(1+s*S(32*t))*37;
    stroke('M'+(x+s*45)+' '+(y+42)+' Q'+(X+s*38)+' '+(fy-86)+' '+X+' '+fy,18);
    shoe(X,fy,.07*s+s*whirl*.47,s);
    let handX=x+s*(139+k*55),handY=y+105-k*154+gone*75+38*k*S(t*11*s);
    stroke('M'+(x+s*79)+' '+(y+17)+'Q'+(x+s*(121+65*q))+' '+(handY+15)+' '+handX+' '+handY,14);
    at(handX,handY,s*(2.36-2.1*q),s,1);path('M-10 13C-29 -8 -25 -25 -12 -9Q-19 -47 -4 -19Q-2 -56 6 -17Q25 -51 17 -6Q37 -27 22 1Q19 17 -10 13Z',I,5);end()
  }
  // ragged, ink-black coat; a late-swinging ID card follows the torso
  at(x,y,-.045+S(t*19)*whirl*.17,1+.43*gone,1-.79*gone);
  coat();
  for(let s of signs){dot(s*46,-35,42,48,'#3b3841');dot(s*46,-39,37,44,'#09080a')}
  if(k>.45){dot(0,23,27,12+23*k, '#08070c',3,0,W);dot(1,41,16,11,R)}
  else stroke('M-17 39Q6 33 27 37',5,W);
  at(-1,65,.1+over*.74+S(20*t)*whirl*1.17+.14*k);
  stroke('M-48 1L0 39L45 0',7,'#9ffa3e');
  path('M-28 35L29 35L32 111H-29Z',W,5);seg(-7,44,8,44,4);dot(0,65,12,11);seg(-15,86,16,86,5);seg(-9,95,7,95,3);end();end();
  for(const s of [1,-1]){
    const big=s<0,delay=big?0:.093;
    const eject=on(.29+delay,.52+delay,1.77+delay,2.02+delay);
    const theta=whirl*2*pi*2+S(t*13)*k*.06;
    const anchorX=x+(big?-46-extra*14:46+extra*40),anchorY=y-39-extra*(big?39:12)+gone*26;
    let X=mix(anchorX,x+s*(142+16*over+S(t*16+s)*12),eject);
    let Y=mix(anchorY,y-(big?100:145)+S(t*15+s)*16,eject)-gone*172;
    if(b){X=mix(X,x+s*151*C(theta+t*9),whirl);Y=mix(Y,y-4+s*139*S(theta+t*9),whirl)}
    if(c){X-=gone*(8+s*43);Y+=gone*8}
    const stretch=eject*(1-gone);
    if(stretch>.01)rope('M'+anchorX+' '+anchorY+' C'+(anchorX+s*134)+' '+(anchorY-42+sh*14)+' '+(X-s*120)+' '+(Y+127)+' '+X+' '+Y,13*stretch,P,4*stretch);
    const amp=1+extra*(big?1.02:.46)+eject*(big?.27:.47)+.086*over-.49*gone-.17*whirl;
    at(X,Y,-.12*s+.16*k*pulse,amp,amp*(1-.94*wink(s)));
    if(gone>.05){
     for(let z of signs){at(35*z,-26,S(t*39)*.52*gone*z,z*gone*.76,gone*.76);path('M0 3Q23 -50 56 -41Q63 -32 43 -18Q64 -21 52 -7Q44 11 8 16Z',W,3);end()}
    }
    eye(s,whirl>.45?'spiral':'active',clamp(1-eject*1.5),-7+eject*19*C(t*13+s),4+eject*18*S(t*12+s),eject);
    end()
  }
  if(a&&h>.5)ticks(297,95,-.12);
  if(b&&whirl>.32)for(let s of signs){at(x,y,0,s,s);stroke('M-175 -89Q-90 -277 144 -145M-116 -179Q-50 -221 19 -213',5);end()}
 }
 function act(){
  const [slap,roll,joy,lol,cry,hot,ask,cash,run,dead,rock,nod]=list.map((_,n)=>+(n===id));
  const idle=+(id===15);
  const squeeze=slap*on(.54,.62,.65,.84),flip=slap*on(.33,.588,1.58,2.01);
  const turn=roll*on(.37,.68,1.66,2.08);
  const jump=joy*(max(0,1-((t-.728)/.434)**2)+.44*max(0,1-((t-1.46)/.296)**2));
  const split=lol*on(.36,.59,1.73,2.08),wave=S(t*26),stride=S(t*27);
  const shock=joy*(on(1.09,1.16,1.19,1.29)+.5*on(1.67,1.76,1.78,1.93));
  const thump=nod*on(.28,.49,1.74,2.1)*(.5+.5*C((t-.61)*pi*2/.46));
  const collapse=dead*on(.343,.656,1.88,2.145);
  const twitch=dead*on(1.09,1.21,1.27,1.42);
  const slide=run*k*S(6*t), tilt=ask*(.75*q+.66*j+.10*S(t*13)*h);
  const freeze=rock*on(.27,.4,1.93,2.245);
  const breakage=rock*on(1.29,1.63,1.97,2.19);
  const charge=hot*k;
  let X=320+13*breath*(1-k)+q*(-17*slap+17*lol+9*cash-13*roll)+charge*sh*7+ask*(83*k-37*j)+slide*87+collapse*91+12*thump;
  let Z=344+idle*5*breath+pre*51+over*14-jump*78+shock*68+split*(56+22*wave)+q*(-28*cash+8*roll-39*joy+8*ask-25*slap-20*cry-46*nod)-charge*27*A(wave)-27*run*k*A(stride)+collapse*96+squeeze*27+thump*111+breakage*67;
  let sx=1+.13*pre+.2*shock+.18*squeeze+split*.17+.15*charge+.22*thump-.1*jump+.13*cash*k+.12*turn+.05*over;
  let sy=1-.19*pre-.24*shock-.17*squeeze-.09*split+.17*split*wave+.13*jump-.12*turn+.09*cash*k-.27*thump+.13*nod*k-.24*breakage+.07*tail;
  let ang=-.045+tilt-.18*jump+.16*split*wave-.09*turn+.044*sh*charge+1.53*collapse+.14*twitch+run*k*(-.37+.06*stride)-.14*thump+.06*cry*wave*k+.08*cash*S(t*15)*k+.24*breakage;
  const body=freeze>.5?'#999897':I;
  shadow(157+split*78+collapse*63-jump*61);
  function hand(x,y,rot,s,pose){
   at(x,y,rot,s,1);
   if(pose==='fist'){
    path('M-21 15 Q-38 -6 -24 -14Q-27 -27 -12 -25 Q-7 -38 4 -30 Q15 -34 19 -23 Q35 -21 27 -6L23 11 Q7 29 -21 15Z',body,4);
    stroke('M-22 -9 Q-13 -16 -2 -7 L-10 -1M-7 -24L-4 -20M8 -25L10 -21',2.7,W)
   }else if(pose==='thumb'){
    path('M-17 13 Q-38 4 -26 -9L-10 -14Q-13 -43 -1 -46Q11 -43 10 -18 Q37 -20 26 -7 Q35 1 23 7 Q21 23 -17 13Z',I,5);
    stroke('M22 -7L13 -6 M21 3L13 4',2.5,W)
   }else path('M-10 13C-29 -8 -25 -25 -12 -9Q-19 -47 -4 -19Q-2 -56 6 -17Q25 -51 17 -6Q37 -27 22 1Q19 17 -10 13Z',body,5);
   end()
  }
  // Props that sit behind the character
  if(joy&&jump>.07)for(let s of signs)for(let n=0;n<3;n++){
    let u=148+31*n;seg(X+s*u,410+18*n,X+s*(u+6),410+18*n+77*jump,4-n*.7)
  }
  if(cash&&k>.06)for(let n=0;n<13;n++){
    const v=(t*1.41+n*.391)%1,m=k*(.4+.6*S(v*pi));
    at(91+((n*71)%467),48+v*463,.51*S(n+9*t),m*(.2+.8*A(C(n+11*t))),m);
    dot(0,0,22,24,'#ffa914',4);dot(-3,-1,18,21,Y,3);seg(-8,-8,3,8,4,W);end()
  }
  if(run&&k>.25)for(let n=0;n<5;n++){
   let f=(t*3+n*.2)%1;
   seg(425+113*f,268+n*41,458+122*f,268+n*41,3+n%3);
   dot(415+129*f,520-39*f,29*(1-f),26*(1-f),W,3*(1-f))
  }
  if(hot&&k>.1)for(const s of signs){
   at(320+s*133,251,0,s*k,k);
   for(let z=0;z<3;z++){
    let m=(t*1.65+z*.333)%1,r=9+27*S(m*pi);
    dot(37+55*m+11*S(m*10),-47-131*m,r,r*1.1,W,4)
   }
   path('M0 25Q56 8 12 -37C-11 -61 14 -101 36 -83Q64 -120 86 -84Q120 -80 96 -45 Q78 -28 60 -41Q85 -3 0 25Z',W,5);
   stroke('M33 -80Q30 -69 43 -66',3);end()
  }
  for(const s of signs){
   let fx=320+s*(53+split*168+jump*103+k*(hot*36+cash*33+cry*34+nod*38))+slide*63;
   let fy=552-jump*(144+s*38)-39*joy*k+39*joy*k*(1-jump)-16*split+9*split*wave;
   let knee=fx+s*(38+24*pre+shock*26+jump*27+thump*40), ky=fy-86+split*54;
   let foot=.07*s+s*(jump*1.12-split*1.37);
   if(run){
    let v=s*stride,w=s*C(t*27);
    fx=mix(fx,X+v*145+42,k);fy-=k*(90*(1+w)*.55+14);
    knee=mix(knee,X-31+v*69,k);ky=mix(ky,411-64*w,k);foot+=k*(v*.83+w*.42);
   }
   if(dead){
    fx=mix(fx,133+s*43,collapse);fy=mix(fy,s<0?420:535,collapse)-(s<0?85:22)*twitch;
    knee=mix(knee,243,collapse);ky=mix(ky,s<0?380:509,collapse);foot+=collapse*(s<0?.94:2.89)+twitch*.67
   }
   let hipX=X+45*s,hipY=Z+42;
   stroke('M'+hipX+' '+hipY+' Q'+knee+' '+ky+' '+fx+' '+fy,18,body);
   shoe(fx,fy,foot,s);
   let hx=X+s*(139+split*59+charge*64+jump*49+thump*38+cash*k*59+cry*k*66+slap*k*55);
   let hy=Z+105-k*(joy*195+hot*141+ask*(s<0?157:65)+cash*172+cry*77+slap*98+lol*214+roll*59+nod*108)+s*k*wave*(joy*19+hot*26+cry*32+lol*29)-thump*34;
   let rot=s*(2.36-k*(joy*2+hot*2.54+cash*2.42+lol*1.99+ask*1.63+cry*1.44+slap*1.4+nod*2.1));
   if(dead){hx=mix(hx,395+s*136,collapse);hy=mix(hy,517+s*19,collapse)}
   if(run){hx=mix(hx,X-156*s*stride-17*s,k);hy=mix(hy,Z-65*s*C(27*t)+14,k);rot+=s*k*1.8}
   if(ask&&s<0){hx-=56*h;hy-=57*h}
   if(id===16||id===17){hx+=s*57*k;hy-=k*(id===16?50:119+43*s*wave);rot-=s*k*1.91}
   let elbowX=hx-(s*18)+k*s*(ask*28+run*59+cash*21+hot*10),elbowY=hy+15+k*(joy*14+ask*65+cash*65+hot*36+run*46);
   stroke('M'+(X+s*79)+' '+(Z+17)+'Q'+elbowX+' '+elbowY+' '+hx+' '+hy,14,body);
   hand(hx,hy,rot,s,k>.47&&(hot||run)?'fist':k>.47&&nod?'thumb':'open')
  }
  // Recoiling badge, drawn in body space.
  function badge(x,y,theta){
   at(x,y,theta);
   stroke('M-48 1L0 39L45 0',7,freeze>.6?'#57545d':'#9ffa3e');
   path('M-28 35L29 35L32 111H-29Z',freeze>.5?'#cccbcc':W,5);
   seg(-7,44,8,44,4);dot(0,65,12,11);seg(-15,86,16,86,5);seg(-9,95,7,95,3);end()
  }
  function faceEye(s){
   const L=s<0,lag=L?0:.097,ek=idle?0:on(.275+lag,.46+lag,1.77+lag,2.17+lag);
   const rest=idle?on(.48+lag,.57+lag,1.36+lag,1.52+lag):0;
   const investigate=+(id===16),argue=+(id===17);
   const close=investigate*on(.49,.65,1.59,1.922);
   const out=argue*on(.30+lag,.57+lag,1.592+lag,1.936+lag);
   const step=max(0,t-.46-lag);
   const wob=ek*S(24*step)*Math.exp(-5*step);
   let mode=ek<.54?'quiet':cry?'cry':lol?'lol':dead?'dead':cash?'cash':joy?'joy':hot?'hot':investigate&&L?'zoom':'active';
   let lid=clamp(1-ek*(1.31-.61*ask*(L?0:1)-.78*investigate*(!L)+.15*hot)+.31*thump);
   if(mode==='hot')lid=.9; if(investigate&&!L)lid=max(lid,.9*ek);
   if(idle)lid-=rest*(L?.09:.31);
   const stretch=turn*(L?78:153)*ek;
   const spread=out*(80+19*S(12*t+s));
   let mag=1+extra*(L?1.02:.46)+ek*(L?.09:.16)+.20*wob+ask*ek*(L?.56:-.53)+close*(L?1.92:-.27);
   mag*=1-.09*jump-.1*split-.07*charge-.23*turn*(!L);
   let X0=L?-46-extra*14:46+extra*40;
   let ex=X0+s*(ask*ek*7+spread+15*turn)+close*(L?-12:92);
   let ey=-39-extra*(L?39:12)+ek*3+6*wob-stretch+out*(L?-61:73)+close*(L?-1:-56)+ask*(L?-13:0)*ek;
   if(ex!==X0&&stretch+out>0){
     dot(X0,-32,35,41,'#0b080d');
     const neck='M'+X0+' -32Q'+(ex+s*51)+' '+(ey+72)+' '+ex+' '+ey;
     rope(neck,14,P,4);
   }
   if(slap)ex+=s*flip*30;
   if(joy)ey+=16*jump;
   const px=-7+rest*(L?28:20)-14*run*k+ask*(L?14:-15)*j+charge*(-s*4)+out*(s*21+4*S(24*t))+close*(L?11*S(7*t):-9)+ek*sh*(1.75+nod);
   const py=4-34*turn+5*charge+4*thump+out*(s*11+6*C(16*t))+rest*(L?0:-10)+ask*(L?-8:10)*j+close*(L?7*C(9*t):0);
   at(ex,ey,-.12*s+charge*s*.33+ek*S(21*t+s)*.06,mag,mag*(1-.94*wink(s))*(1+.079*wob));
   eye(s,mode,lid,px,py,ek,freeze);
   end()
  }
  at(X,Z,ang,sx,sy);
  const hull=coat(freeze,charge);
  if(charge>.1){
   g.save();g.clip(new Path2D(hull));
   const heat=g.createLinearGradient(0,-130,0,96);heat.addColorStop(0,'#ff8d13');heat.addColorStop(.45,'#fe321d');heat.addColorStop(1,'#211018');g.globalAlpha=charge;path(hull,heat,0);g.restore()
  }
  if(k<.4)stroke('M-17 39Q6 33 27 37',5,W);
  else if(lol||joy||cry){
   const size=lol?1.22:1;
   at(0,33,0,size,.83+.11*wave);
   const m=cry?'M-52 38Q-35 -36 0 -23Q39 -34 52 38Q12 22 -52 38Z':'M-57 -17Q-1 -4 57 -17Q48 58 -4 55 Q-50 55 -57 -17Z';
   path(m,'#100814',4,W);g.save();g.clip(new Path2D(m));
   path('M-53 -23H52V-2Q4 15 -54 -3Z',W,0);dot(-2,cry?40:54,36,21,'#ff625c');g.restore();end()
  }else if(run||hot||nod){
   path('M-40 20Q0 4 40 16L38 46Q0 36 -37 48Z',W,3);stroke('M-35 32Q1 24 39 31 M-21 20L-19 41M2 15V38M23 19L24 41',3)
  }else if(dead){path('M-29 18L29 18L25 66Q7 79 1 64L0 22Z',P,3,W);seg(12,23,13,44,3)}
  else if(roll){stroke('M-28 21L20 28',5,W)}
  else{dot(0,31,ask?12:25,ask?16:22,'#0b080d',3,W);dot(0,42,ask?5:12,6,freeze>.5?'#adafac':R)}
  for(const s of [1,-1])faceEye(s);
  if(freeze>.38){
   g.save();g.clip(new Path2D(hull));stroke('M-51 -134L-16 -102L-35 -85L-10 -53L-18 -30L5 -10 M-34 -86L-73 -79L-100 -51M136 33L93 24L74 38L53 23L41 45L26 60M-112 50L-81 48L-88 71L-44 80L-49 113',5);
   if(breakage>.1)stroke('M-146 17L-77 -8L-48 23L-11 3L30 16L61 -9L101 11L147 -21',5+11*breakage);
   g.restore()
  }
  if(flip<.01)badge(-1,65+21*k*(cry+joy)+4*lol*k,.1+over*.68+split*.87*S(26*t-.8)+run*k*1.18+tilt*(-.84)+joy*k*S(t*10)*.8+charge*.36*pulse+collapse*.22+cash*.48*k*pulse+.5*thump);
  else{
   const big=1+1.39*flip;at(0,65,.1*(1-flip)+flip*(pi+.13+.072*wave),big);
   stroke('M'+(-46/big)+' 0 L0 24L'+(46/big)+' 0',5,'#9ffa3e');
   at(0,-12);path('M-28 35L29 35L32 111H-29Z',W,3);seg(-7,44,8,44,3);
   dot(0,66,12,11);dot(-4,64,3,3,W);dot(5,64,3,3,W);seg(-15,86,16,86,4);seg(-9,95,7,95,2);end();end()
  }
  end();
  if(id===16&&h>.42){ticks(93,136,-.81,.9);ticks(409,100,.77,.78)}
  if(id===17&&h>.47){ticks(87,112,-.51,.82);ticks(523,249,.53)}
  if(slap&&flip>.7){
   for(let s of signs){at(X+s*141,Z-55,0,s,1);stroke('M0 -4L44 -38M8 9L66 3M-1 27L30 48',6);end()}
   if(squeeze>.12)star(X+93,Z-111,33*squeeze,Y,.35)
  }
  if(cry&&k>.14)for(let s of signs){
   at(X+sx*(46+extra*15)*s,Z-33-extra*(s<0?30:9)+s*ang*46,.05*wave,s*on(.32,.59,1.82,2.13),on(.32,.59,1.82,2.13));
   const y=-121+17*S(t*16+s);
   path('M-16 4C31 '+y+' 217 -211 213 160Q193 198 174 157 C155 -119 70 -40 18 16Q-6 26 -16 4Z',B,5);
   stroke('M6 1Q120 -142 168 -2 M173 11L177 26',5,W);
   for(let n=0;n<5;n++){let z=(t*3+n*.2)%1;dot(181+n*8+z*9,162+z*93,8*(1-z)+3,19*(1-z)+2,B,3,-.16)}
   end()
  }
  if(lol&&k>.3)for(let s of signs)for(let n=0;n<4;n++){
    let z=(t*2.2+n*.25)%1;sweat(X+s*(91+z*162),Z-47-85*S(z*pi)+37*z,.96*(1-z)+.26,-s*1.4)
  }
  if(joy&&k>.42)for(let n=0;n<7;n++){
   const u=(t*1.44+n/7)%1;star(n%2?532+n*6:110-n*7,113+54*n-u*58,9+13*S(u*pi),n%2?Y:'#bded50',t+n)
  }
  if(hot&&k>.36)throb(X+97,Z-107,.16*wave,k*1.2);
  if(ask&&k>.35){
    at(154,154+17*pulse*k,-.31+over*.36,k*1.34);
    path('M-47 -30 C-49 -94 62 -91 47 -25Q44 -5 13 4L8 23L-15 20L-14 -8Q-6 -14 11 -27Q26 -48 2 -49Q-14 -48 -14 -28Z',Y,5);dot(-6,50,15,14,Y,5);end()
  }
  if(cash&&h>.6)for(let s of signs)star(X+105*s,Z-79,16+8*S(t*23+s),W,.27);
  if(dead&&collapse>.62){
   const u=t*10;at(424+83*C(u),226+34*S(u*2),.15*S(17*t));
   dot(-8,-5,13,7,W,3,.7+sh*.24);dot(8,-6,13,7,W,3,-.7-sh*.24);dot(0,4,11,8);end();
   for(let n=1;n<7;n++)dot(424+83*C(u-n*.14),226+34*S(u*2-n*.28),3-n*.37)
  }
  if(rock&&freeze>.5){
   for(let n=0;n<15;n++){
    const v=clamp((t-.79-.055*n)*1.73);
    if(v>0&&v<1){
     at(X+(n%2?1:-1)*(108+v*(47+7*(n%7))),Z-89+n*8+206*v*v-89*S(pi*v),t*(6+n%5),(.5+.57*(n%3))*S(pi*v));
     path('M-12 -4L-5 -16L10 -8L14 2L5 14L-11 9Z','#aba79e',3);end()
    }
   }
  }
  if(nod&&k>.5){
   for(const s of signs){seg(320+s*149,138+91*thump,320+s*154,228+91*thump,6);seg(320+s*170,170+91*thump,320+s*174,209+91*thump,4)}
   if(thump>.64){star(X+115,501,23*thump,Y,.33);star(X-126,493,15*thump,Y,-.22)}
  }
 }
  // Reactions can be exported as clean overlays or timed, editable speech.
 function speak(){
   if(!options.speech||id<18)return;
   const [,,,,,reply,begin,finish]=cues[id],u=on(begin,begin+.105,finish-.11,finish);
   const words=String(options.words??reply).trim();if(!words||u<=.001)return;
   const pos=[445,432,454,354,307,337,468,427,370,315,375,320,365,378,387,320,334,388,410,370,342,356,315,310,324,365,345][id-18];
   const size=38;
   g.save();g.font='900 '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';
   const w=min(434,max(138,g.measureText(words).width+48)),x=min(611-w/2,max(29+w/2,options.flip?640-pos:pos));
   g.translate(x,69-13*(1-u));g.globalAlpha=u;
   const gain=.8+.2*u+.065*oscillate(t-begin);g.scale(gain,gain);
   function oscillate(z){return z>0?S(25*z)*Math.exp(-9*z):0}
   const r=w/2,focus=clamp((320-x+w*.5)/w),tip=(focus-.5)*w*.72;
   const d='M'+(-r+21)+' -36H'+(r-21)+'Q'+r+' -36 '+r+' -15V15Q'+r+' 36 '+(r-21)+' 36H'+(tip+15)+'L'+(tip+(x>320?-20:20))+' 56L'+(tip-11)+' 36H'+(-r+21)+'Q'+(-r)+' 36 '+(-r)+' 15V-15Q'+(-r)+' -36 '+(-r+21)+' -36Z';
   g.translate(2,5);path(d,I,4);g.translate(-2,-5);path(d,'#d8ff54',4);
   g.fillStyle=I;g.textAlign='center';g.textBaseline='middle';g.fillText(words,0,3,w-30);g.restore()
 }

  function audience(){
  const [drop,raise,lens,peek,doubt,notes,poke,high]=Array.from({length:8},(_,i)=>+(id===18+i));
  const duration=cues[id][4],L=-1,H=1,A1=1+extra*1.02,A2=1+extra*.46;
  const hit=(time,w=.12)=>on(time-w,time,time,time+w), oscill=(time,hz)=>S(max(0,t-time)*hz)*Math.exp(-5*max(0,t-time));
  const tilt=on(.04,.32,duration-.43,duration-.08), bodyReact=on(.32,.54,duration-.64,duration-.18);
  const fall=smooth(.55,1.17),separate=on(.51,.65,3.56,3.71),bend=on(1.73,2.29,2.42,2.96),grab=on(1.85,2.34,3.74,4.19),lift=smooth(2.36,2.96),fit=smooth(3.26,3.69),snap=oscill(3.69,32);
  const ask=on(.52,.91,2.45,2.94),inspect=on(.56,.94,2.34,2.93),reveal=on(1.3,1.71,2.61,2.86);
  const swivel=on(.94,1.21,2.78,3.09),write=on(.58,.78,1.91,2.1),display=on(1.94,2.19,2.67,3.04);
  const press=on(.84,1.03,1.23,1.34),launch=on(1.24,1.44,1.64,1.89)+.12*oscill(1.51,30);
  const air=max(0,1-((t-1.17)/.524)**2),prep=hit(.63,.27),land=hit(1.70,.14),rec=oscill(1.7,20);
  const stiff=drop*(hit(.49,.13)+hit(3.68,.09))+.45*high*land;
  let X=320+3*S(6*t)*tilt+drop*(72*on(.45,.86,2.97,3.61)-52*bend+11*snap)+raise*50*ask+lens*107*inspect+doubt*(20*tilt+44*swivel)+notes*48*bodyReact+poke*17*press+high*(-51*air+27*prep);
  let Z=344+drop*(84*bend-29*hit(.65,.23)+17*snap)+raise*(-30*ask+6*S(18*t)*ask)+lens*(8*inspect)+peek*22*bodyReact+doubt*13*swivel+notes*(13*write*S(18*t)-32*display)+poke*(76*press-24*launch)+high*(51*prep-104*air+43*land-11*rec);
  let a0=-.045+drop*(-.28*bend+.12*stiff)+lens*(-.12*inspect)+peek*(.09*reveal)+raise*(.11*ask)+doubt*(-.17*tilt+.32*swivel)+notes*(.12*write*S(13*t))+high*(-.14*air+.1*prep)+poke*.11*oscill(1.29,24);
  let sy=1-drop*.20*bend-poke*.33*press-high*(.16*prep+.19*land)+.08*high*air,sx=1+(1-sy)*.68;
  const world=(x,y)=>[X+C(a0)*x*sx-S(a0)*y*sy,Z+S(a0)*x*sx+C(a0)*y*sy];
  const left=world(-46-extra*14,-39-extra*39),right=world(46+extra*40,-39-extra*12);
  let [ex,ey]=left,[rx,ry]=right,er=.12+a0,ratio=A1,rY=1,rr=A2,rrY=1,glance=-17*tilt,gaze=-12*tilt;
  let lx=mix(-7,glance,tilt),ly=mix(4,gaze,tilt),px=lx,py=ly;
  const awake=on(.13,.32,duration-.52,duration-.13);
  let lid=1-.72*awake,lid2=lid,lmode='quiet',rmode='quiet',mood='line',arm1=[X-139,Z+105],arm2=[X+139,Z+105],grip=0, palm=0,focus=0,faceLift=0;
  const hand=(x,y,a,s,shape='open',zoom=1)=>{
   at(x,y,a,s*zoom,zoom);
   let d='M-14 14Q-33 -3 -28 -11Q-24 -15 -14 -6Q-25 -35 -15 -28L-7 -16Q-11 -43 -1 -36L3 -15Q10 -40 16 -30L13 -10Q32 -25 27 -11L17 11Q5 23 -14 14Z';
   if(shape==='grab')d='M-22 7C-41 -16 -18 -44 -12 -27L-15 -8Q-5 -30 5 -24L3 -9Q24 -27 20 -12Q36 -13 21 8Q-4 28 -22 7Z';
   if(shape==='point')d='M-16 14Q-39 -11 -22 -20L-12 -11 Q-10 -70 0 -66Q9 -66 6 -21Q18 -28 20 -14Q32 -13 27 4L16 18Z';
   if(shape==='thumb')d='M-19 11Q-33 -7 -19 -12L-10 -15Q-13 -45 0 -43Q8 -34 7 -19Q39 -22 27 -7Q32 4 24 7Q21 23 -19 11Z';
   path(d,I,3.2,W);end();
  };
  const point=(from,to,u)=>[mix(from[0],to[0],u),mix(from[1],to[1],u)];
  function glanceAt(x,y,from,radius=22){
   const dx=x-from[0],dy=y-from[1],d=max(1,Math.hypot(dx,dy));return [radius*dx/d,radius*dy/d]
  }
  function reactionMark(x,y,type='?'){
    at(x,y,-.17+.06*S(t*12));
    if(options.flip)g.scale(-1,1);
    g.font='900 83px Arial';g.lineWidth=9;g.textAlign='center';g.strokeStyle=I;g.fillStyle=Y;g.strokeText(type,0,0);g.fillText(type,0,0);end()
  }
  const show=on(.37,.75,2.78,3.18);
  if(drop){
   const fly=clamp((t-.55)/.62), hang=on(.39,.54,.55,.94);
   const ground=565-54*A1, landing=hit(1.17,.09)+.46*hit(1.59,.06)+.19*hit(1.87,.05);
   const arc=(s,e,height)=>{let u=clamp((t-s)/(e-s));return 4*u*(1-u)*height};
   const bounce=arc(1.17,1.59,94)+arc(1.59,1.87,32);
   const home=left.slice();
   if(t>=.55){
    const travel=clamp((t-.55)/.62);
    ex=285-113*travel-28*smooth(1.17,1.86);
    ey=233+(ground-233)*travel*travel-arc(.55,1.17,38)-bounce;
    ex=mix(ex,162,lift);ey=mix(ey,277,lift);
    ey-=lift*(1-fit)*8*S((t-2.9)*14);
    ex=mix(ex,home[0],fit)-13*S(fit*pi);ey=mix(ey,home[1],fit)-41*S(fit*pi);
    er=.12+a0-2*pi*(.65*fly+.35*smooth(1.17,1.90))+.27*lift*(1-fit)+snap*.27;
   }
   ratio*=1+.087*hang+.14*landing+.12*snap;rY=1-.31*landing-.07*snap;
   ex=mix(home[0],ex,smooth(.55,.71));ey=mix(home[1],ey,smooth(.55,.71));
   ey+=landing*11;
   if(t>1.17&&t<2.36)ey=ground-bounce+landing*13;
   lid=1-.99*awake;lid2=1-.99*awake;
   if(t>.54&&t<3.75){
    [px,py]=glanceAt(ex,ey,right,24);
    const eyeContact=on(1.88,2.15,3.18,3.39);
    lx=mix(2,23,eyeContact);ly=mix(6,-3,eyeContact);
   }
   if(t>3.75){lx=px=-6-12*on(3.98,4.11,4.53,4.7);ly=py=4;lid=lid2=.99}
   focus=separate;
   arm1=point(arm1,[X-81,Z+61],on(.47,.73,2.05,2.34));
   arm1=point(arm1,[ex-22*ratio,ey+39*ratio],grab);
   arm2=point(arm2,[X+158,Z-85+18*S(25*t)],on(.46,.64,1.24,1.55));
   arm2=point(arm2,[X+118,Z+79],bend);
   grip=grab;
   mood=separate>.2?'oh':t>3.79&&t<4.64?'grin':'line';
   if(t>=.55&&t<2.9&&options.shadow!==false)dot(ex,569,ratio*34*(1-.42*lift),8,'rgba(16,12,20,'+(.24*(1-lift))+')')
  }
  if(raise){
   const wave=ask*S((t-.7)*10);
   ex=mix(ex,169+46*wave,ask);ey=mix(ey,158+16*C(t*20),ask);
   er-=.46*wave;focus=ask;grip=on(.37,.57,2.92,3.16);
   arm1=point(arm1,[ex-20*ratio,ey+38*ratio],grip);
   arm2=point(arm2,[X+133,Z+37],ask);
   if(ask>.12){[px,py]=glanceAt(ex,ey,right);lx=-19;ly=-10;mood='talk';lid=0}
  }
  if(lens){
   ex=mix(ex,143+12*S(t*10),inspect);ey=mix(ey,206+24*S(t*5),inspect);
   ratio*=1+.16*inspect;er-=inspect*.22;focus=inspect;
   lx-=inspect*8;ly+=inspect*9;lid+=.28*inspect;lid2+=.5*inspect;
   arm1=point(arm1,[ex+12,ey+ratio*55],inspect);arm2=point(arm2,[X+133,Z+37],inspect);
   if(inspect>.3)mood='teeth'
  }
  if(peek){
   arm1=point(arm1,[ex-10,ey+53+68*reveal],show);
   arm2=point(arm2,[rx+6,ry+42-3*reveal],show);
   lx=-22*reveal;ly=-14*reveal;lid=clamp(lid-.26*reveal);
   if(reveal>.4)mood='oh'
  }
  if(doubt){
   const test=on(.52,.75,1.02,1.18);lid+=.62*tilt;lid2+=.62*tilt;
   lx=px=mix(-7,-25,awake)+25*swivel;ly=py=6;
   lid2-=.4*swivel;lid-=.32*test;
   arm1=point(arm1,[X-212,Z-82+S(t*11)*9],swivel);
   arm2=point(arm2,[X+146,Z+15],swivel);
   if(swivel>.66)mood='talk'
  }
  const book=[X-46+45*display,Z+99-21*display];
  if(notes){
   lx=px=mix(lx,-4+17*S(27*t)*write,show);ly=py=mix(ly,23-22*display,show);lid=lid2=1-show;
   arm1=point(arm1,[book[0]-100,book[1]+9],show);
   arm2=point(arm2,[book[0]+106+52*S(27*t)*write,book[1]-24+22*C(33*t)*write],show);
   if(show>.3)mood='teeth'
  }
  if(poke){
   const prod=press;
   ey+=43*prod;ratio*=1+.19*prod;rY=1-.72*prod;
   ex-=102*launch;ey-=81*launch;er-=.42*launch;focus=launch;
   if(t>.91&&t<2.94){lx=px=-12;ly=py=-12;mood='teeth';lid2=.57}
   if(t>1.39&&t<2.91)lmode='hot';
   arm1=point(arm1,[109,252+20*S(20*t)],on(1.75,2.05,2.68,2.97));
   arm2=point(arm2,[X+165,Z-63],on(.92,1.19,1.77,2.2))
  }
  if(high){
   const reach=on(.54,1.155,1.225,1.66);
   arm1=point(arm1,[99,138],reach);
   arm2=point(arm2,[X+169,Z-34],air);
   arm2=point(arm2,[X+182,Z-57],on(1.83,2.11,2.71,3.09));
   if(t>.72&&t<2.89){mood='grin';if(t>1.11)lmode=rmode='joy'}
   if(options.shadow!==false&&air>.2)for(let s of signs)seg(320+150*s,490-air*90,320+148*s,511,4)
  }
  shadow(145-63*air*high);
  for(const s of signs){
    const footX=320+s*53+drop*(54+s*20)*on(.45,1,2.91,3.63)+34*lens*inspect+69*s*air*high;
    let footY=552-high*air*(146+41*s)-drop*38*(s===1?hit(.71,.24):hit(.89,.22));
    const [hipX,hipY]=world(44*s,52);
    stroke('M'+hipX+' '+hipY+' Q'+(footX+s*(39+35*bend*drop+55*high*prep))+' '+(footY-87)+' '+footX+' '+footY,18);
    shoe(footX,footY,s*(.07+air*high*.89),s)
  }
  const arms=[arm1,arm2];
  for(let n=0;n<2;n++){
   const s=n*2-1,[hx,hy]=arms[n],[ox,oy]=world(72*s,24);
   let elbowX=hx-s*16+s*24*tilt,elbowY=hy+15+tilt*27;
   if(n===0&&(raise||drop)){elbowX=mix(elbowX,X-119,grip);elbowY=mix(elbowY,hy+41,grip)}
   if(peek||notes){elbowX=mix(elbowX,X+s*201,show);elbowY=mix(elbowY,Z+124,show)}
   if(high&&s<0)elbowX-=air*36;
   stroke('M'+ox+' '+oy+' Q'+elbowX+' '+elbowY+' '+hx+' '+hy,16);
  }
  at(X,Z,a0,sx,sy);coat();
  for(let s of signs){
    dot(48*s,-38,40,46,'#393442',3);dot(48*s,-37,33,40,'#0b0a0d');
    if(s<0&&focus>.35)stroke('M-76 -15Q-47 11 -23 -18',3,'#746678')
  }
  if(mood==='grin'){
   path('M-43 31Q-2 44 43 26Q38 78 -1 73Q-34 74 -43 31Z',W,4,W);path('M-36 43Q0 51 36 40Q22 74 -2 71Q-28 70 -36 43Z','#3c1421',1);dot(-4,62,18,7,R)
  }else if(mood==='talk'||mood==='oh'){
   const r=mood==='talk'?15+9*S(t*25):19;
   dot(0,43,17,r,'#100b10',3,0,W);dot(1,43+r*.51,8,r*.28,R)
  }else if(mood==='teeth'){path('M-35 29Q-4 21 37 29L33 47Q-6 42 -34 49Z',W,2);stroke('M-15 29V45 M3 26V44 M21 29V43',2.8)}
  else stroke('M-17 39Q6 33 27 37',5,W);
  at(0,mood==='grin'?82:68,.12-.8*drop*bend+.38*raise*ask*S(t*10)+high*(air*.98+rec*.38)+.26*poke*launch+.21*drop*snap);
  stroke('M-48 1L0 39L45 0',7,'#9ffa3e');path('M-28 35L29 35L32 111H-29Z',W,5);
  seg(-7,44,8,44,4);dot(0,65,12,11);seg(-15,86,16,86,5);seg(-9,95,7,95,3);end();end();
  if(lens&&focus>.02){
    const d='M'+left.join(' ')+' L'+ex+' '+ey;rope(d,54*focus,'#938a9b',4*focus);
    for(let n=0;n<6;n++){
     const u=n/6,loc=point(left,[ex,ey],u);
     at(...loc,Math.atan2(ey-left[1],ex-left[0]));seg(0,-26*focus,0,26*focus,6*focus);end()
    }
  }
  if(poke&&launch>.01){
   const d='M'+left.join(' ')+'Q'+(ex-60)+' '+(ey+168)+' '+ex+' '+ey;rope(d,13*launch,P,3*launch)
  }
  for(let s of [1,-1]){
   const big=s<0,r=big?ratio:rr;
   let blink=hit(.125+(big?.01:.069),.079);
   if(drop)blink+=hit(3.87+(big?0:.061),.076);
   if(doubt)blink+=hit(1.03+(big?0:.05),.082);
   if(peek&&big)blink+=hit(2.26,.08);
   if(poke&&!big)blink+=hit(1.12,.09);
   at(big?ex:rx,big?ey:ry,big?er:a0-.12,r,r*(big?rY:rrY)*(1-.925*blink));
   eye(s,big?lmode:rmode,clamp(big?lid:lid2),big?lx:px,big?ly:py,awake*.82);
   end()
  }
  if(lens&&focus>.02){
   at(ex,ey,-.23,ratio/2.1);
   dot(0,0,105,112,null,12*focus,0,I);dot(0,0,105,112,null,5*focus,0,Y);
   stroke('M-79 -40Q-60 -82 -23 -86',8*focus,'#aed9f7');end()
  }
  if(notes&&show>.03){
   at(...book,-.13+.17*display,show);
   path('M-106 -60H108V76H-106Z','#a5de38',6);
   path('M-107 -75H98V61H-107Z',W,5);
   for(let j=0;j<7;j++)stroke('M'+(j*29-91)+' -83v18',6);
   if(display<.52){
    for(let n=0;n<4;n++){
     let r=clamp((t-.62)*2.45-.58*n);if(!r)continue;
     at(-83,-42+n*23,0,r,1);stroke('M0 0l12 -6l7 10l16 -10l10 13l12 -11l13 9l24 -6l13 5l19 -6l11 7l12 -5',4);end()
    }
   }else{
    if(options.flip)g.scale(-1,1);
    g.fillStyle=I;g.font='900 99px Arial';g.textAlign='center';g.fillText('?',-2,33)
   }
   end();
   at(...arm2,.79+.15*S(26*t),show);path('M-10 -70H10V69L0 97L-10 69Z',Y,4);seg(-9,-46,9,-46);seg(-9,69,9,69);end()
  }
  for(let n=0;n<2;n++){
   const [hx,hy]=arms[n],s=n?1:-1;
   if(peek){
    const u=show*(n?1:1-.71*reveal);
    const cx=n?rx:ex,cy=n?ry:ey;
    at(...point([hx,hy],[cx,cy+19],u),s*mix(2.36,.27,u),s*(1+u*(n?1.53:2.1)),1+u*(n?1.63:2.17));
    path('M-20 16C-40 -13 -26 -22 -20 -9Q-30 -45 -15 -39L-8 -17Q-13 -54 0 -51L5 -25Q11 -50 18 -37L16 -12Q33 -28 31 -14Q30 8 13 16Q0 30 -20 16Z',I,2.1,W);end();continue
   }
   let rot=s*2.36,shape='open',size=1;
   if(!n&&(drop||raise)){rot=mix(rot,-.51,grip);size+=.45*grip;if(grip>.5)shape='grab'}
   if(!n&&lens){rot=mix(rot,-.6,inspect);if(inspect>.5)shape='grab'}
   if(n&&drop)rot-=2.13*on(.46,.64,1.22,1.55);
   if(doubt){rot=mix(rot,n?.82:-1.13,swivel);if(!n&&swivel>.3)shape='point'}
   if(poke&&!n&&t>1.68){let m=on(1.75,2.05,2.68,2.97);rot=mix(rot,-.54+.28*S(19*t),m);if(m>.35)shape='point'}
   if(high){rot=mix(rot,!n?-.47:.22,bodyReact);size+=.57*bodyReact;if(n&&t>1.86&&t<2.85)shape='thumb'}
   if(notes){rot=mix(rot,n?.46:-.6,show);if(show>.32)shape='grab'}
   hand(hx,hy,rot,s,shape,size)
  }
  if(drop){
   if(t>.57&&t<1.03)ticks(219,182,-.58,.93);
   if(t>1.17&&t<1.47){star(ex-97,524,19,Y,.21);star(ex+93,542,14,Y,-.18)}
   if(t>1.49&&t<2.44)reactionMark(532,226);
   if(t>3.68&&t<4.03)for(let s of signs)star(X+s*148,Z-153,23*(1-smooth(3.84,4.03)),Y,.4)
  }
  if(raise&&ask>.56)ticks(ex-70,ey-ratio*45,-.43,.72);
  if(doubt&&swivel>.66)for(let n=0;n<3;n++)if(t>1.21+n*.18)dot(395+n*27,129,8,8);
  if(lens&&inspect>.64)star(ex+74,ey-74,22+6*S(27*t),Y,.48);
  if(notes&&write>.21)for(let n=0;n<3;n++)sweat(X+109+n*26,Z-166+S(t*23+n)*14,.88,.83);
  if(poke&&press>.34)for(let s of signs)star(ex+s*142,ey-13,16,Y,.1);
  if(poke&&t>1.7&&t<2.8)throb(440,179,.24,1.12);
  if(high&&A(t-1.17)<.24){
   const v=hit(1.17,.24);
   for(let n=0;n<6;n++){let a=n*pi/3;star(98+C(a)*76,125+S(a)*77,17*v,Y,t*4+n)}
  }
 }

 // The actor and camera rehearsal drawings share stage coordinates. Guides are opt-in.
 function stageAct(){
  const demo=!!options.guide,skin='#ffca9c',shade='#ed926e',ink='#25212c',tee='#6582ef';
  const bump=(a,w=.12)=>on(a-w,a,a,a+w),decay=(a,n=25)=>S(n*max(0,t-a))*Math.exp(-5*max(0,t-a));
  const arc=(a,b)=>max(0,1-((2*t-a-b)/(b-a))**2);
  function grip(x,y,r=0,s=1,reach=false){
   at(x,y,r,s,A(s));
   path(reach?'M-15 13Q-39 -21 -15 -7Q-26 -47 -6 -19Q-5 -60 6 -18Q28 -50 17 -9Q38 -26 19 8Q8 19 -15 13Z':'M-24 6Q-36 -17 -19 -18Q-11 -32 0 -23Q17 -29 21 -14Q34 -8 24 7Q23 21 10 17Q3 25 -6 18Q-21 22 -24 6Z',I,4);
   if(!reach)stroke('M-15 -4L-12 6M-2 -6L0 6M11 -6L13 4',3,W);end()
  }
  function impact(x,y,r,v){
   if(v<=0)return;
   at(x,y,.22,r*v);
   path('M-53 -12L-20 -19L-27 -59L5 -27L38 -45L28 -9L58 5L24 14L25 45L-2 23L-37 47L-26 13L-61 8L-22 0Z',Y,3);end()
  }
  function body(o){
   const {x,y,s=.68,r=0,sx=1,sy=1,anger=0,lid=.22,dx=-9,dy=-8,mode='',mouth='',flail=0,eyes=true,legs=true,arms=true,sw=0,tuft=0,stretch=0}=o;
   at(x,y,r,s*sx,s*sy);
   for(let l of signs){
    const cycle=S(t*26+l*pi/2),foot=l*56+flail*l*(38+cycle*32),z=204-flail*(42+45*cycle);
    if(legs){stroke('M'+(l*50)+' 80Q'+(l*(40+flail*90))+' 138 '+foot+' '+z,11);shoe(foot,z,.13*l+flail*(.5*l+cycle),l)}
    if(arms){
     const X=l*(151+flail*39),Z=94-flail*(113+75*cycle);
     stroke('M'+(l*89)+' 4Q'+(l*173)+' 12 '+X+' '+Z,11);
     grip(X,Z,.29*l+cycle*flail,l,flail>.4)
    }
   }
   coat(0,anger);
   if(tuft>0){path('M-32 -96Q-2 -155 -2 '+(-140-tuft)+'Q5 -156 34 -86Z',I,4);stroke('M-19 -120Q-32 -147 -2 '+(-140-tuft)+' Q32 -155 12 -100',3)}
   at(0,65,sw+.075*S(t*7));stroke('M-48 1L0 39L45 0',7,'#9ffa3e');path('M-28 35L29 35L32 111H-29Z',W,5);seg(-7,44,8,44,4);dot(0,65,12,11);seg(-15,86,16,86,5);seg(-9,95,7,95,3);end();
   if(eyes)for(let l of [1,-1]){
    const L=l<0,e=L?1+extra*1.02:1+extra*.46;
    at(L?-46-extra*14:46+extra*40,(L?-39-extra*39:-39-extra*12)-stretch*(L?106:78),-l*.10,e,e*(1+.21*stretch));
    eye(l,anger>.54?'hot':mode,lid-(l>0?.14*anger:0),dx+l*2,dy+(l>0?8*anger:0),mode==='zoom'?0:.46);end()
   }
   at(4,47);
   if(mouth==='o'){dot(0,0,18,24,'#58102b',4,0,W);dot(0,12,12,6,P)}
   else if(mouth==='teeth'){path('M-39 -6Q-33 -16 33 -9L37 12Q-19 8 -38 16Z',W,3);stroke('M-34 3H33M-16 -9V11M0 -8V7M19 -7V9',2.6)}
   else if(mouth==='smile')stroke('M-26 -4Q-1 27 22 -9',6,W);
   else stroke(anger>.2?'M-26 8Q-10 -8 27 5':'M-17 2L14 -1',6,W);
   end();end()
  }
  // A cropped presenter and a hand drawn in separate depth planes for rehearsal only.
  function presenter(blow=false){
   if(!demo)return;
   const glance=blow?on(.3,.65,3.81,4.15):on(.48,.9,1.71,2.1)+on(4.69,5.03,6.78,7);
   const puff=blow?on(.6,.9,1.54,1.78):0;
   at(-15,blow?110:0,.052*glance,blow?.96:.84);
   path('M-100 -25L101 -28L120 147Q137 168 154 189Q160 202 128 204L122 239Q121 302 64 296L65 384L-200 505Z',skin,5);
   path('M-20 263Q9 294 65 293L64 339Q10 322 -20 263Z',shade,0);
   path('M-88 -45L153 -42Q166 15 125 42L144 78Q94 81 62 49Q78 78 74 84Q43 73 11 36L-70 78Z',ink,5);
   at(76,148,.09,1,1-.91*bump(blow?2:4.81,.098));
   path('M-40 0Q-12 -28 26 -14Q43 11 9 21Q-29 23 -40 0Z',W,4);
   dot(10+7*glance,3+8*glance,10,12);stroke('M-43 -34Q-13 -48 23 -37',9);end();
   dot(34,206,24,11,shade,0,-.24);
   if(puff){dot(119+6*puff,237,11,9,ink,4);stroke('M115 225L133 229M116 249L130 246',4,shade)}
   else stroke('M122 237Q100 '+(236+12*glance)+' 86 232',5);
   end()
  }
  const ridge=x=>333+.13*x+.0007*x*x+.0065*max(0,x-265)**2;
  function shoulder(){
   presenter();
   let edge='M-20 '+ridge(-20);
   for(let u=-16;u<=448;u+=4)edge+='L'+u+' '+ridge(u);
   if(demo){
    path(edge+'L460 740H-25Z',tee,5);
    path('M-15 302L64 294Q44 362 -15 382Z',skin,4);
    path('M-15 377Q43 360 61 290L95 339Q50 414 -14 423Z','#3849af',5);
    stroke('M-15 405Q53 394 83 327',3,'#9dafff');
    path('M133 642Q175 504 289 451Q211 522 196 658Z','#4561c5',0);
    stroke('M167 658Q191 536 290 452M280 509Q297 549 365 573',4,ink);
    stroke('M186 656Q205 547 300 463',2,'#baceff');
   }
   return new Path2D(edge+'L700 750V-100H-20Z')
  }
  function flickFinger(){
   if(!demo)return;
   const v=on(.76,1.32,1.83,2.29),zap=smooth(1.5,1.63),a=mix(-225,77,v)+zap*10,b=mix(550,359,v);
   at(a,b,-.25, .94);
   path('M-224 54L-84 -59Q-10 -163 33 -96L59 -57Q91 -22 53 -1Q85 32 46 44Q69 66 35 86Q20 112 -21 116L-150 217Z',skin,5);
   stroke('M-15 57Q13 24 46 44M1 88Q25 62 41 73M-16 23Q19 -15 53 -1',4);
   at(-5,-24,.22+zap*.65);
   if(zap<.36){path('M-49 10Q-31 -109 9 -108Q35 -111 65 -72Q81 -44 44 -44L13 -63L-7 9',skin,5)}
   else path('M-47 3Q-24 -58 36 -120Q61 -141 80 -119Q90 -99 68 -79L-8 15',skin,5);
   end();
   path('M-98 41Q-102 -1 -49 -33L31 -79Q82 -92 66 -50L11 -11Q0 32 -28 37',skin,5);
   path('M33 -66Q52 -79 60 -67Q64 -54 41 -47Z','#ffe9d7',2,ink);
   end()
  }
  function flick(){
   const mask=shoulder(),peek=smooth(.26,.77),hit=bump(1.59,.115),fly=clamp((t-1.60)/.57),v=1-(1-fly)**1.55;
   const back=t>=2.52;
   const angry=on(4.67,4.91,6.67,6.97),sink=smooth(6.58,7);
   // Each purchase on the seam holds while the opposite hand goes looking for another.
   let climb=.28*smooth(2.96,3.33)+.29*smooth(3.39,3.78)+.28*smooth(3.97,4.31)+.15*smooth(4.41,4.7);
   const x=back?393-163*climb-9*angry+2*sh*bump(4.97,.24):239+15*hit+398*v;
   const y=back?ridge(x)+66-153*climb+15*bump(4.54,.2)-15*decay(4.79)+330*sink+190*(1-smooth(2.78,3.18)):636-320*peek+29*bump(.54,.2)-13*decay(.73)+11*hit-171*arc(1.6,2.17)-90*fly;
   const u=back?.62:.62*(1-.98*v);
   const shock=on(1.19,1.34,1.63,1.76);
   if(!back&&fly>0&&fly<1)for(let l of [-1,0,1]){
    let tail='';
    for(let j=0;j<=15;j++){const d=clamp(fly-(.06+.15*(1-A(l)*.5))*j/15),a=1-(1-d)**1.55;
     tail+=(j?'L':'M')+(239+398*a)+' '+(316-171*4*d*(1-d)-90*d+13*l)}
    stroke(tail,l?3:6,l?I:R)
   }
   at();g.clip(mask);
   if(back||fly<1)body({x,y,s:u,r:back?.44*(1-climb)-.16*angry-.08*decay(4.89):-.09+fly*9.7,sx:1-.26*hit,sy:1+.14*hit,flail:1,legs:false,arms:!back&&fly>.01,
     lid:back?(.74+.13*bump(5.13,.09)+.11*bump(6.18,.085))*angry+.38*(1-angry):.34*(1-shock),anger:angry,dx:back?-17+14*on(3.25,3.42,4.58,4.83):mix(-16,-25,shock),dy:back?-11+9*angry:mix(-12,8,shock),mouth:shock||fly>0&&!back?'o':back?'':'smile',mode:!back&&fly>.07?'spiral':''});
   end();
   if(fly===0||back)for(let l of signs){
    let X=239+l*64;
    let p=on(l<0?.02:.17,l<0?.23:.41,1.58,1.69);
    let h=0;
    if(back){
     const steps=l<0?[[3.06,3.41,76],[3.73,4.04,66],[4.28,4.59,38]]:[[3.34,3.72,42],[4.01,4.38,55],[4.51,4.8,22]];
     X=l<0?339:405;
     for(let [a,b,d] of steps){X-=d*smooth(a,b);h+=23*arc(a,b)}
     p=on(l<0?2.53:2.86,l<0?2.83:3.1,l<0?6.72:6.82,l<0?6.88:6.95)
    }
    if(p>.01){
     let z=ridge(X)-h;
     at();g.clip(mask);
     if(p>.25&&((back&&climb>.08)||(!back&&peek>.15))){
      const ax=x+l*38,ay=y+22,bend=back?21:13;
      stroke('M'+ax+' '+ay+'Q'+(X+bend)+' '+(z-17)+' '+X+' '+z,7);
     }
     end();
     grip(X,z+(1-p)*12,Math.atan(.13+.0014*X+.013*max(0,X-265)),.73*l*p)
    }
   }
   if(t>3.2&&t<4.62)sweat(x+83,y-91+19*S(t*18),.85,.62);
   if(angry>.2){throb(x+93,y-101,.32,.95*angry*(1+.14*pulse));if(t>5.22)throb(x-73,y-134,-.16,.54*angry)}
   if(t>1.28&&t<1.54)ticks(282,201,.4,.72);
   flickFinger();
   impact(160,270,1.03,bump(1.65,.143));
   if(t>2.07&&t<2.45)star(607,194,25*bump(2.22,.2),Y,t*6);
  }
  function floor(x,y,w){
   if(options.shadow!==false)dot(x,y,w,8,'rgba(40,27,31,.17)')
  }
  function pinch(){
   const down=on(.02,.68,2.6,3.15),hold=on(.64,.8,2.6,2.74),lift=smooth(.83,1.25),drop=clamp((t-2.6)/.42)**2;
   let v=lift-drop,shake=on(1.2,1.38,2.25,2.57),u=shake*S((t-1.25)*9),swing=shake*S((t-1.36)*9);
   const bot=bump(3.04,.15),hot=on(3.03,3.27,4.05,4.48),stretch=hold*(1+.48*bump(.98,.17));
   const x=320+68*u,y=400-121*v+27*bot-14*decay(3.06),r=.34*swing;
   let X=x+S(r)*142,Y0=y-146*C(r)-320*(1-down)-121*drop-12*bump(.98,.17);
   floor(320,549,126-78*v);
   if(demo){
    at(X,Y0);path('M-170 -360L-137 -139Q-128 -85 -83 -41L-52 -31L2 -62Q88 -36 137 -93L159 -351Z',skin,5);
    path('M-97 -88Q-92 -29 -65 -28Q-29 -29 -42 -85Q-39 -21 -7 -27Q19 -33 10 -78Q31 -29 54 -58L67 -94',skin,4);end()
   }
   body({x,y,s:.68,r,sx:1+.26*bot,sy:1-.28*bot,flail:v,sw:.52*u,tuft:48+28*stretch,anger:hot,lid:.8*hot,mode:drop>0&&drop<1?'spiral':'',dy:-22+23*hot,dx:4*u-6*hot,mouth:v>.1?'o':hot?'teeth':''});
   if(demo){
    at(X,Y0);for(let l of signs){
     at(l*(1+42*(1-hold)),0,0,l,1);
     path(l<0?'M108 -130Q90 28 24 21Q-8 19 1 -12L48 -103':'M64 -111L2 -16C-8 11 17 34 39 12Q93 -37 99 -82L108 -164',skin,5);
     path('M10 -6Q14 -21 28 -12L37 -4Q29 15 16 11Z','#ffebd9',2);
     stroke('M41 -43L60 -32',3,shade);end()
    }end()
   }
   if(shake>.3)for(let l of signs)stroke('M'+(x+l*138)+' 227q'+(l*33)+' 41 0 78',4);
   if(hot>.4)throb(x+107,y-123,.24,hot);
   for(let l of signs)if(bot>.1)star(x+131*l,515,20*bot)
  }
  function blow(){
   presenter(true);
   if(demo){path('M-45 445L74 397Q158 440 169 679H-45Z',tee,5);path('M-19 342L46 368L47 395L74 397Q77 459 -19 478Z',skin,5)}
   const wind=on(.78,1,1.48,1.85),off=smooth(.95,1.54),chase=smooth(2.02,2.85),miss=off-chase;
   let x=345+425*miss,stop=bump(2.86,.19),y=393-118*arc(.97,1.58)-26*miss*A(S(t*22))+25*stop;
   const loose=on(.93,1.03,2.79,2.93),annoy=on(2.87,3.18,4.1,4.43);
   if(wind>.01)for(let j=0;j<5;j++){
    const v=(t*2+j*.31)%1;
    at(118+v*221,328+j*27-52,0,wind*(.53+v),wind);
    stroke('M0 0Q52 -21 91 0T151 0Q165 -25 145 -20Q135 -14 146 -11',4,'#3485c4');end()
   }
   floor(x,542,114);
   body({x,y,s:.68,r:off*6.28-.16*miss,sx:1+.23*stop,sy:1-.22*stop,eyes:false,flail:miss,sw:-miss,mouth:miss>.12?'o':''});
   for(let l of [1,-1]){
    const L=l<0,e=(L?1+extra*1.02:1+extra*.46)*.68;
    let a=.99+(L?.15:0),v=clamp((t-a)/.47),land=(v*v-.17*arc(a+.47,a+.74)-.049*arc(a+.74,a+.89))*(1-smooth(2.47,2.88));
    const X=345+(L?-46-extra*14:46+extra*40)*.68+loose*(L?-12:20);
    const Z=mix(393+(L?-39-extra*39:-39-extra*12)*.68,538-52*e,land)+21*stop;
    if(land>.01)floor(X,540,39*land);
    at(X,Z,-l*.1+land*l*.17,e);
    eye(l,'',.23+.59*annoy,19*on(1.05,1.21,2.41,2.56)-13*annoy-13*on(1.74,1.83,2.04,2.13)*2,-7+17*annoy,.32);end()
   }
   if(t>1.66&&t<2.24)for(let n=0;n<3;n++)if(t>1.66+n*.13)dot(305+n*29,351,6);
   if(stop>.1)for(let l of signs)star(345+l*116,333,22*stop)
  }
  function slap(){
   const press=on(.83,1.05,1.82,2.39),entry=on(.01,.57,1.78,2.34),flat=on(.83,1.05,2.21,2.57),boing=decay(2.56);
   const h=on(.78,1.01,1.74,2.21),exasperated=on(2.7,2.93,4.02,4.44),bounce=arc(2.32,2.82);
   let sy=1-.812*flat+.21*boing,sx=1+.71*flat-.08*boing;
   const y=545-151*sy-bounce*90;
   floor(320,551,125+83*flat);
   body({x:320,y,s:.69,sx,sy,lid:.92*exasperated,dx:-5,dy:-23+34*exasperated,flail:.8*flat,eyes:false,mouth:press||bounce?'o':''});
   for(let l of [1,-1]){
    const L=l<0,e=(L?1+extra*1.02:1+extra*.46)*.69;
    let a=L?1.83:1.97,b=a+.65,u=on(a,a+.17,b,b+.12),j=arc(a,b);
    const Z=y+(L?-39-extra*39:-39-extra*12)*.69*sy-j*(L?205:136);
    at(320+(L?-46-extra*14:46+extra*40)*.69*sx,Z,-l*.1+j*l*.53,e*sx*(1-.31*u),e*(sy+.71*u*flat));
    eye(l,flat>.46?'spiral':'',.91*exasperated,-13*exasperated,-17+28*exasperated,.4);end()
   }
   if(demo){
    at(-41-570*(1-entry),187+291*h,-.016);
    path('M-160 -181L151 -137Q206 -173 327 -112L476 -89Q515 -85 492 -62L532 -57Q566 -49 545 -24Q579 -11 554 9L355 9L233 7Q183 8 124 -21L-176 -24Z',skin,5);
    stroke('M545 -24L357 -35M492 -62L390 -75M326 -114L292 -97',4);
    stroke('M123 -31Q187 -9 219 -24M353 -19L456 -16',5,shade);
    path('M509 -16L539 -14Q558 -9 548 3L507 2Z','#ffe8cf',2);end()
   }
   if(t>.95&&t<1.32)for(let l of signs)impact(320+228*l,503,.68,bump(1.09,.2));
   if(t>2.5&&t<2.78)ticks(411,173,.62,.72);
   if(exasperated>.3)sweat(430,305+27*exasperated,.81,.16)
  }
  function pull(){
   const reach=on(.06,.77,3.12,3.55),grab=on(.61,.91,3.14,3.42),up=on(1.27,1.71,1.85,2.03)+on(2.07,2.44,2.66,2.82),sag=on(1.5,1.72,1.83,2.02)+on(2.22,2.43,2.65,2.81);
   const release=smooth(3.14,3.56),air=on(.48,.94,3.16,3.53),land=bump(3.56,.18),struggle=on(1.05,1.34,3.07,3.22);
   const x=343+8*struggle*S(16*t),z=177+19*sag,y=412-air*67-62*up+25*land-16*decay(3.59),s=.59;
   floor(343,544,99-44*air);
   const tips=[];
   for(let l of signs){
    const X=mix(x+l*96,343+l*65,grab),Y=mix(y+39,z-18,grab)+release*arc(3.15,3.5)*-73;
    stroke('M'+(x+l*51)+' '+y+'Q'+(x+l*(110+30*up))+' '+(y-27*grab)+' '+X+' '+Y,8);
    tips.push([X,Y,l])
   }
   body({x,y,s,sy:1-.16*land,sx:1+.13*land,r:.063*struggle*S(16*t),arms:false,flail:air*(.49+.44*up),dx:-7,dy:-17+19*up,lid:.14+.6*up,anger:up,mouth:up>.32?'teeth':struggle?'o':''});
   if(demo){
    at(-508*(1-reach),z,-.014);
    path('M-85 -171L92 -111Q156 -65 229 -54L417 -42Q483 -39 469 1Q461 20 415 18L207 11Q232 54 198 74Q208 101 181 108Q164 147 104 119L-78 96Z',skin,5);
    stroke('M197 73L140 53M183 107L122 85M205 11L123 -14M368 -29L364 -10',4);
    path('M414 -31Q461 -32 457 -10Q455 -1 410 -5Z','#ffedd8',2);end()
   }
   for(let [X,Y,l] of tips)grip(X,Y,0,.72*l,grab<.8&&air>.2);
   if(struggle>.1)for(let l of signs)sweat(x+l*105,y-68+19*S(t*17+l),.61,l*.64);
   if(land>.2)for(let l of signs)star(x+l*89,516,19*land);
  }
  // Cues 32–36. All timing comes from local seconds, so seeking and batch rendering match.
  function eachEye(fn){
   for(let l of [1,-1]){
    let big=l<0,e=big?1+extra*1.02:1+extra*.46;
    at(big?-46-extra*14:46+extra*40,big?-39-extra*39:-39-extra*12,-l*.1,e);fn(l,big);end()
   }
  }
  function tank(){
   const water=on(.32,.99,1.93,2.31),gulp=bump(2.15,.18),follow=on(.92,1.14,1.83,2.04);
   const xx=316+4*water*sh,yy=355+15*water+30*gulp,rot=-.06-.15*follow;
   body({x:xx,y:yy,r:rot,s:1.02,eyes:false,sw:-.23*follow,mouth:gulp>.1?'o':''});
   at(xx,yy,rot,1.02);eachEye((l,big)=>{
    const fishX=-48+90*clamp((t-.84)/1.22);
    eye(l,'',.48*(1-water),-11+follow*(fishX*.66+11),-6-14*water,.42);
    if(water>.005){
     at();g.clip(new Path2D('M-44 -5C-45 -31 -30 -49 -1 -50C27 -53 45 -27 45 0C45 31 26 49 0 49C-30 50 -45 27 -44 -5Z'));
     const h=56-(big?65:54)*water+3*S(12*t+l);
     path('M-55 '+h+'q15 -9 32 0t30 0t36 0t28 0V60H-55Z','#6febffdf',1.8,'#1467a3');
     stroke('M-36 '+(h+3)+'q8 5 17 2m11 -3l4 -1',2.6,W);
     for(let j=0;j<4;j++){const v=((t*.8+j*.25)%1);dot(26-j*11+4*C(t*7+j),49-41*v,1.5+j*.37,1.5+j*.37,null,1,0,W)}
     if(big){
      at(fishX,20+5*S(t*10),.15*S(15*t));
      path('M-9 0L-23 -9Q-18 1 -23 10Z','#ff6323',1.7);path('M-6 -5L-2 -14L5 -6','#ff702c',1.7);
      dot(0,0,14,9,'#ff992c',1.8);stroke('M-4 -7Q-8 1 -3 7',3.6,W);dot(7,-2,4,4,W,1.1);dot(8,-2,1.9);end()
     }end()
    }
   });end();
   if(gulp>.03)for(let l of signs)sweat(xx+l*(161+23*gulp),yy-27-37*gulp,1.13*gulp,l*.86)
  }
  function spare(){
   const palm=on(.09,.59,1.97,2.37),jump=clamp((t-.51)/.56),back=clamp((t-1.94)/.39),amount=jump-back;
   const j=arc(.51,1.07)+arc(1.94,2.33),squish=bump(1.085,.11),look=on(.52,.81,1.94,2.34),r=.18*look;
   const x=303-79*palm,y=354+15*bump(.49,.15),handX=x+155+108*palm,handY=y+86-87*palm+14*squish;
   body({x,y,s:.96,r,arms:false,dx:21*look-8*(1-look)-19*on(1.51,1.6,1.9,2),dy:10*look,lid:.34+.36*look,mouth:look>.4?'o':''});
   stroke('M'+(x-91)+' '+(y+8)+'q-70 54 -32 98',11);grip(x-123,y+106,0,-1);
   stroke('M'+(x+72)+' '+(y+31)+'Q'+(x+190)+' '+(y+151)+' '+handX+' '+handY,12);
   grip(handX,handY,1.51,1.26,true);
   const scale=.386*(on(.49,.72,2.18,2.34)+.13*decay(1.07));
   if(t>.49&&t<2.34){
    const px=mix(x-15,handX,1-(1-amount)**2.6),py=mix(y+109,handY-92,amount)-130*j;
    at(x-18,y+123,-.1);dot(0,0,28,17,'#c0fa35',4);dot(0,0,19,9);end();
    if(scale>.01)body({x:px,y:py,r:-6.283*jump+6.283*back-.21*amount,s:scale,sy:1-.25*squish,flail:j,lid:.26,dx:-20+20*smooth(1.52,1.62),dy:-8+8*smooth(1.52,1.62),mouth:'teeth'});
    if(squish>.05)for(let l of signs)star(handX+l*64,handY-34,18*squish);
    if(t>1.24&&t<1.9)for(let n=0;n<3;n++)if(t>1.24+.13*n)dot(351+n*21,182,6)
   }
  }
  function counter(){
   const a=bump(.56),b=bump(1.16),pop=a+b,up=on(.18,.38,1.86,2.23);
   const y=364-26*pop,x=320+pop*3*sh;
   body({x,y,s:1,eyes:false,flail:up*.68,mouth:up>.5?'teeth':''});
   at(x,y);eachEye((l,big)=>{
    const lock=big?.56:1.16,u=on(big?.11:.33,big?.29:.56,big?1.94:2.03,big?2.15:2.29);
    eye(l,'',.31*(1-u),-8,0,.47);
    if(u>.01){
     const label=String((options.numbers||[])[big?0:1]??(big?5:22)).slice(0,3);
     at(0,0,l*.1,(options.flip?-1:1)*u,u);
     let win=new Path2D();win.roundRect(-37,-30,74,60,10);paint(win,I,3);g.clip(win);
     const off=clamp((lock-t)/.54),num=off**1.4*11,slide=num%1;
     g.fillStyle=big?'#caff30':'#ffdf28';g.font='1000 52px "Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';
     for(let k=0;k<2;k++){let digit=Math.floor(num)+k;g.fillText(digit?String((digit*17)%99):label,0,3+60*(slide-k),64)}
     seg(-37,0,37,0,1.8);end()
    }
   });end();
   if(pop>.03)star(x+(a>b?-1:1)*162,y-169,29*pop,Y,t*4);
   if(t>1.17&&t<1.47)ticks(427,155,.57,.8)
  }
  function clap(){
   const a=bump(.51,.18),b=bump(1.04,.17),merged=on(1,1.085,1.74,1.95),hit=a+b;
   const r=on(.08,.37,1.37,1.76),x=320+4*hit*sh,y=358+20*hit+9*decay(1.91);
   body({x,y,s:.98,arms:false,eyes:false,sw:hit*.32,mouth:merged>.1?'o':'teeth'});
   at(x,y);
   if(merged<.99)for(let l of [1,-1]){
    let e=(l<0?2:1.52)*(1-.63*merged);
    at(l*(75-38*hit)*(1-merged),-61-15*hit,-l*.13,e*(1-.38*hit),e*(1+.18*hit));
    eye(l,hit>.47?'lol':'',.27,l*-12,-3,.5);end()
   }
   if(merged>.01){
    const zoom=merged*(2.42+.64*decay(1.085));at(0,-76-7*decay(1.09),-.035,zoom);
    eye(-1,'zoom',.05,-12+30*on(1.28,1.37,1.56,1.67),-2,.1);end()
   }
   for(let l of signs){
    const X=l*(154+62*r-126*hit),Z=86-131*r;
    stroke('M'+l*80+' 45Q'+l*243+' 153 '+X+' '+Z,13);grip(X,Z,-.34*l,1.65*l,true);
    if(hit>.05)impact(l*178,-65,hit*.84,hit)
   }
   end();if(merged>.4&&t<1.41)ticks(346,123,.38,.83);
   if(t>1.83&&t<2.18)for(let l of signs)star(x+l*164,232,23*bump(1.97,.2))
  }
  function empty(){
   const turn=on(.05,.47,1.93,2.38),shake=(bump(.68,.16)+bump(1.02,.16)),fly=clamp((t-1.06)/1.06);
   const x=320-108*turn,y=357+shake*9,X=x+142+90*turn,Y0=y+69-131*turn+41*shake;
   body({x,y,s:.92,arms:false,lid:.35+.35*turn,dx:20*turn,dy:(7+14*S(fly*5))*turn,mouth:shake>.2?'teeth':''});
   stroke('M'+(x-86)+' '+(y+5)+'q-86 32 -41 102',12);grip(x-127,y+107,0,-1);
   stroke('M'+(x+69)+' '+(y+39)+'Q'+(x+179)+' '+(y+119)+' '+(X-52)+' '+Y0,12);
   at(X,Y0,.17+turn*2.98-.33*shake);
   path('M-73 -35Q-77 -49 -63 -51L62 -55Q74 -53 73 -41V36Q72 48 57 48H-61Q-75 48 -73 35Z','#b14b30',6);
   path('M-72 -41Q-4 -82 72 -44Q0 -21 -72 -41Z','#39232b',5);
   g.setLineDash([6,6]);stroke('M-63 -25V37H60V-27',2.5,'#ffcb76');g.setLineDash([]);
   path('M74 -19H34Q14 -2 34 14H74Z','#ee854c',4);dot(42,-2,7,7,'#ffcf35',3);end();
   grip(X-59,Y0,.34,1);
   if(fly>0&&fly<1){
    const v=fly*(1-fly)*4,ex=414+128*fly+47*S(fly*9),ey=358+114*S(fly*5);
    at(ex,ey,-.33+.4*S(t*18),min(1.23,8*v));for(let l of signs){
     at(0,0,l*(.38+.59*S(t*48)),l,1);path('M0 0Q19 -43 33 -18Q42 2 15 3Q32 14 18 21Q6 24 0 0Z','#f2dbaf',3);end()
    }dot(0,1,5,15);stroke('M0 -9l-10 -13M0 -9l9 -15',2.6);end();
    if(fly>.17&&fly<.77)for(let n=0;n<3;n++)dot(413+n*14,361+n*25+69*fly,3)
   }
   if(t>1.66&&t<2.15)sweat(x-127,y-115,.95,-.22)
  }

  // Nine stand-alone reaction beats. Coordinates refer to the same 640 square as stageAct.
  function limb(x,y,u,v,ex,ey,w=12){
    stroke('M'+x+' '+y+'Q'+ex+' '+ey+' '+u+' '+v,w)
  }
  function spit(){
    const sip=on(.03,.49,.79,.98),splash=on(.82,.96,1.23,1.67),jet=on(.88,.99,1.16,1.39),surprise=on(.75,.84,1.72,2.29);
    const x=355+55*splash+11*decay(.9),y=354+10*sip-19*splash,r=.14*sip+.23*splash;
    const cx=x-126+100*sip-32*splash,cy=y+115+25*sip+18*splash;
    body({x,y,r,s:.94,sw:.38*splash,arms:false,lid:.64*sip*(1-surprise)+.18*(1-surprise),dx:-15,dy:-2-7*surprise,mouth:sip+surprise>.35?'o':''});
    limb(x-85,y+36,cx-35,cy+14,x-191,y+159);
    const handY=y+95-156*splash;
    limb(x+89,y+24,x+158,handY,x+165,y+72);grip(x+158,handY,.24,.89,splash>.25);
    at(cx,cy,.21-.54*sip+.42*splash);
    path('M-37 -42H38L28 55Q0 65 -29 55Z','#96dfee',6);path('M-39 -42H41V-29H-39Z',W,5);
    stroke('M8 -44L17 -84L56 -84',12);stroke('M8 -44L17 -84L56 -84',5,R);
    dot(1,7,19,20,W,3);path('M8 -9L-9 9H0L-4 21L12 1H4Z',Y,3);grip(-34,21,0,-.89);end();
    if(jet>.005){
     at(x-8,y+40,.22,jet,.72+.28*jet);
     path('M0 -4Q-166 -54 -263 -48Q-324 -55 -295 -29Q-353 -6 -280 1Q-311 40 -256 31Q-140 17 -5 8Z','#60daff',4);
     stroke('M-20 -1Q-144 -30 -226 -30M-113 4L-261 12',5,W);end()
    }
    if(t>.88&&t<1.69)for(let n=0;n<14;n++){
     const v=clamp((t-.89-(n%5)*.053)/.58);
     if(v>0&&v<1)sweat(x-13-(251+72*S(n*43))*v,y+35+(-246+173*C(n*3.9))*v+188*v*v,.92*S(pi*v),-1.43+.5*v)
    }
    if(t>.83&&t<1.19)ticks(x+50,168,.28,.69)
  }
  function melon(){
    const out=on(.05,.47,1.94,2.35),eat=bump(.58,.17)+bump(1.01,.17)+bump(1.44,.17),chew=on(.54,.69,1.79,2.15);
    const x=320+4*S(t*17)*chew,y=341+19*eat,look=on(1.53,1.64,1.88,2.17);
    body({x,y,s:.97,arms:false,dx:-18+18*look,dy:-9+12*eat,lid:.14+.53*look,r:-.06+.07*eat,mouth:eat>.28?'o':'smile'});
    const gx=320+out*(46-46*smooth(.68,.9)-46*smooth(1.13,1.33)),gy=479-49*out-28*eat;
    for(let l of signs){
     const q=mix(x+l*151,gx+l*106,out),z=mix(y+97,gy+42,out);
     limb(x+l*85,y+32,q,z,x+l*196,y+136);
    }
    if(out>.01){
      at(gx,gy,-.08+.10*S(t*6),out);
      path('M-132 0A132 119 0 0 0 132 0L103 0A103 87 0 0 1 -103 0Z','#329051',6);
      path('M-118 0A118 103 0 0 0 118 0L103 0A103 87 0 0 1 -103 0Z','#dbff9a',2);
      let edge='M-106 0';for(let n=0;n<3;n++){
       const u=-47+47*n;
       edge+='L'+(u-23)+' 0'+(t>.57+n*.43?'q23 44 46 0':'h46')
      }
      path(edge+'H106A106 90 0 0 1 -106 0Z','#ff494c',3.8);
      for(let z of [-1,1])for(let n=0;n<3;n++)dot(z*(24+n*26),61-n*13,3.2,6,I,0,z*.53);
      for(let l of signs)grip(l*106,42,l*.8,l*.88);end()
    }
    for(let l of signs){
     if(out<.99)grip(mix(x+l*151,gx+l*106,out),mix(y+97,gy+42,out),0,l*.94*(1-out));
     if(chew>.01)dot(x+l*43,y+43,chew*(13+4*S(t*33)),10,'#ee745e',3)
    }
    for(let n=0;n<3;n++){
     const u=(t-.61-n*.43)/.61;
     if(u>0&&u<1)dot(x+42+u*201,y+42-235*u+353*u*u,5,9,I,0,u*13)
    }
  }
  function zipper(){
   const show=on(.05,.29,2.02,2.34),z=on(.34,.81,1.71,2.1),x=320+9*decay(.83),y=343+11*show;
   const look=-19+38*on(.85,.95,1.14,1.25)+18*on(1.36,1.49,1.74,1.88);
   body({x,y,s:1,lid:.14+.34*z,dx:look,dy:-5+12*show,arms:false,sw:.17*z});
   limb(x-80,y+29,x-159,y+98,x-166,y+4);grip(x-159,y+98,0,-1);
   const pull=-81+162*z,hold=on(.06,.32,.82,1.07)+on(1.49,1.7,2.03,2.36),hx=mix(151,pull+14,hold),hy=mix(95,76,hold);
   limb(x+80,y+39,x+hx,y+hy,x+181,y+147);
   if(show>.01){
    at(x,y+52,0,show);stroke('M-87 0H87',35);stroke('M-81 0H81',22,'#7c7282');
    for(let n=-78;n<=78;n+=9){let h=n<pull?0:7*(n-pull)/165;seg(n,-10-h,n,-h,6,W);seg(n+4,h,n+4,10+h,6,'#e1d7bf')}
    at(pull,0,.23-.65*bump(.68,.24)+.33*decay(.85));path('M-10 -14H10L15 10L0 17L-14 10Z',Y,4);path('M-5 3H5L10 35H-11Z',Y,4);dot(0,26,4);end();end()
   }
   grip(x+hx,y+hy,.4,.88);
   if(t>.8&&t<1.16)star(x+98,y+34,20*bump(.95,.21),Y,.22);
   if(t>1.12&&t<1.81)sweat(487,258+53*smooth(1.1,1.82),1.1,.29)
  }
  function buffer(){
   const u=on(.06,.34,1.88,2.32),hit=bump(1.31,.115)+bump(1.68,.115),x=320-22*hit,y=346+6*hit;
   body({x,y,s:1,arms:false,eyes:false,mouth:u>.12?'o':''});
   at(x,y);eachEye((l,big)=>{
    eye(l,'',.19,-6,-2,.55);
    if(u>.01){
     at(0,0,l*.1,u);dot(0,0,39,40,'#29232c',2);
     if(big){
      for(let j=0;j<10;j++){at(0,0,j*pi/5);g.globalAlpha=.22+.078*((j-Math.floor(t*14)+60)%10);seg(0,-17,0,-30,6,'#caff33');end()}
     }else{
      at(0,0,0,options.flip?-1:1,1);g.fillStyle=hit>.2?R:Y;g.font='900 32px Arial';g.textAlign='center';g.fillText(Math.min(99,Math.floor(100*smooth(.14,.93)))+'%',0,10,67);end()
     }end()
    }
   });end();
   limb(x-90,y+36,x-153,y+99,x-167,y+1);grip(x-153,y+99,0,-1);
   const reach=on(.89,1.16,1.82,2.14),X=x+155+65*reach-64*hit,Z=y+93-168*reach;
   limb(x+97,y+20,X,Z,x+248,y+99);grip(X,Z,.35,1.19);
   if(hit>.05)impact(X-5,Z-30,.72,hit);
   if(t>1.69&&t<2.15)sweat(151,216+51*smooth(1.69,2.15),1,-.6)
  }
  function phone(){
   const u=on(.05,.4,2.01,2.36),close=on(.26,.66,.75,.97),far=on(.8,1.09,1.72,2.13),glance=on(1.48,1.56,1.96,2.15);
   const x=340+107*far-26*close,y=351+15*close-14*far,r=.19*far-.20*close;
   const X=x-151-167*far+75*close,Y0=y+120-130*u+50*close;
   body({x,y,r,s:.9,arms:false,lid:.21+.91*far-.18*glance,dx:-19+20*glance,dy:10+10*far-7*glance,mouth:close>.3?'o':''});
   limb(x+69,y+20,x+112,y+114,x+157,y+75);grip(x+112,y+114,.22,1);
   limb(x-70,y+41,X+21,Y0+48,(X+x)*.5-45,y+148,14);
   if(u>.01){
    at(X,Y0,-.23+.41*close-.14*far,u);
    path('M-44 -73Q-44 -82 -31 -82H33Q43 -82 43 -71V71Q43 82 32 82H-33Q-44 82 -44 71Z','#8973ea',6);
    path('M-36 -74H4V-34H-36Z','#c6baff',3);
    for(let [a,b] of [[-25,-63],[-25,-45],[-7,-55]])dot(a,b,7,7,I,1);
    dot(0,6,14,13,'#c8fd45',3);seg(1,-7,1,3,3);grip(-1,62,0,-.97);end()
   }
   if(u<.98)grip(X+21,Y0+48,0,-1+u);
   if(far>.5)for(let j=0;j<3;j++)if(t>1.08+j*.13)dot(197+j*23,176,6)
  }
  function shades(){
   const u=on(.13,.44,1.99,2.34),snap=decay(.41),fail=on(1.08,1.38,1.77,2.04),x=320+6*decay(1.29),y=355+15*snap;
   body({x,y,s:.97,arms:false,lid:.27+fail*.21,dx:14*fail-8,dy:19*fail,mouth:fail>.15?'o':'smile'});
   for(let l of signs){
    const lift=l>0?on(.06,.33,.61,.96):0;
    limb(x+l*88,y+10,x+l*145,y+99-177*lift,x+l*202,y+59);grip(x+l*145,y+99-177*lift,0,l)
   }
   if(u>.01){
    at(x,y-322+245*u+22*snap,-.12+.16*u,u);
    stroke('M-10 -9Q24 -45 53 -14',14);stroke('M-157 -38L-179 -58M149 -36L172 -46',10);
    for(let l of signs){
     const b=l<0?0:fail;
     at(l<0?-74:92,0,0,l<0?1:.89);
     if(b){g.translate(68,-42);g.rotate(-b*2.05-.28*decay(1.38));g.translate(-68,42)}
     let shape='M-82 -46Q-8 -59 78 -43Q77 46 14 55Q-72 65 -82 -46Z';
     path(shape,'#22202b',10);
     at();g.clip(new Path2D(shape));stroke('M-60 33L4 -63M-41 54L26 -52',10,'#5c5873');stroke('M-13 60L48 -46',4,'#b1b0c5');end();
     stroke('M-69 -36Q-34 -44 30 -36',3,W);end()
    }end();
    if(t>.48&&t<.95)star(x-108,y-127,29*bump(.71,.23),W,.2);
    if(t>1.25&&t<1.91)sweat(x+141,y-137+34*fail,.86,.3)
   }
  }
  function applause(){
    const u=on(.04,.36,1.92,2.34),beat=bump(.61,.21)+bump(1.2,.22)+bump(1.81,.23),look=on(1.34,1.47,1.95,2.11);
    let x=320,y=338+5*beat;
    body({x,y,s:.98,r:-.06*u,arms:false,lid:.26+.82*u,dy:16*u,dx:-18+18*look,sw:.07*beat});
    for(let l of signs){
     const hx=x+l*(146-53*u-73*beat),hy=y+103-26*u;
     limb(x+92*l,y+24,hx,hy,x+l*179,y+168);
     at(hx,hy,-l*(.25-.22*beat),l*1.19,1.28);
     path('M-15 21Q-28 8 -24 -12L-21 -48Q-16 -58 -12 -45L-10 -22L-6 -57Q1 -69 3 -54L4 -22L10 -51Q20 -58 19 -45L16 -15Q34 -53 30 -23L21 10Q17 35 -15 21Z','#ffce50',4);
     stroke('M-19 1Q-3 -10 14 3M-6 10L2 16',2.8);end()
    }
    if(beat>.4)for(let l of signs){
     at(x+l*51,y+37,0,l,1);seg(0,0,19,-18,5,R);seg(7,15,36,12,5,R);end()
    }
  }
  function wash(){
   const u=on(.11,.45,1.94,2.34),x=320+4*u*S(17*t),y=359+6*u*S(14*t);
   body({x,y,s:1,eyes:false,mouth:'smile',sw:.13*S(12*t)});
   at(x,y);eachEye((l,big)=>{
    eye(l,'',.36-.28*u,-9+u*15*S(10*t),-14,.55);
    if(u>.005){
     const angle=1.14*S(10*t+.34*l),wave=21-17*u+3*S(12*t+l);
     at();g.clip(new Path2D('M-44 -4C-46 -34 -24 -50 0 -50C26 -51 46 -27 45 0C45 33 25 50 0 49C-30 50 -46 25 -44 -4Z'));
     g.globalAlpha=u;path('M-54 '+wave+'q15 8 30 0t32 0t30 0t25 0V66H-54Z','#65d5ffdf',1.4,'#3076b0');
     for(let n=0;n<9;n++){const px=-33+n*8,py=-33+((t*63+31*n)%71);if(px*px+py*py<1640)dot(px,py,1.9,3.6,'#74dcff',.7)}
     at(0,42,angle);
     g.globalAlpha=.70*u;path('M0 0L0 -92Q'+(-40*C(10*t+.34*l))+' -86 '+(-58*C(10*t+.34*l))+' -73Z',W,0);end();end();
     at(0,42,angle,u);seg(0,0,0,-51,4);seg(0,-21,0,-80,8);seg(-1,-29,-1,-76,2,'#e8ff40');dot(0,0,6,6,'#9996a3',2);end()
    }
   });end();
   if(u>.1)for(let l of signs)for(let n=0;n<3;n++){
    const v=(t*3+n/3)%1;sweat(x+l*(145+88*v),y-75-74*4*v*(1-v)+102*v,n===1?u*.78:u*.58,l*(1.14+v))
   }
  }
  function switchOff(){
    const lift=on(.12,.5,.91,1.17),pull=on(.51,.8,.83,1.12),blink1=bump(1.48,.11),blink2=bump(1.71,.11);
    const off=smooth(.79,.86),fade=1-smooth(2.06,2.33),x=292+17*lift,y=354+28*pull;
    const tip=239+132*pull;
    if(off<1){
     at();g.globalAlpha=1-off;
     body({x,y,s:.96,arms:false,eyes:false,r:.03*lift});
     limb(x-80,y+11,x-144,y+94,x-193,y+36);grip(x-144,y+94,0,-1);
     stroke('M503 68V'+tip,9);stroke('M503 68V'+tip,4,W);
     dot(503,65,17,10,'#716996',4);dot(503,tip,25,25,Y,5);
     const hx=mix(x+153,500,lift),hy=mix(y+91,tip,lift);
     limb(x+79,y+36,hx,hy,534,y+103);
     grip(hx,hy,.2,1.04);end()
    }
    if(fade>.001){
     at(x,y+off*13,0,.96);g.globalAlpha=fade;
     eachEye((l,big)=>{
      const squish=(1-.97*(big?blink1:blink2))*fade;
      at(0,0,0,1,squish);eye(l,'',.29*(1-off),mix(20,-17,smooth(1.02,1.13))+16*smooth(1.8,1.93),-14+15*off,.3);end()
     });end()
    }
    if(t>.67&&t<1.02)impact(504,360,.87,bump(.82,.17));
  }

  ;[flick,pinch,blow,slap,pull,tank,spare,counter,clap,empty,spit,melon,zipper,buffer,phone,shades,applause,wash,switchOff][id-26]()
 }

 if(id>=26){stageAct();g.setTransform(canvas.width/640,0,0,canvas.height/640,0,0);speak();g.setTransform(1,0,0,1,0,0);return}
 at(320,320,0,.965);g.translate(-320,-320);
 if(id>=18)audience();else if(id>=12&&id<15)worker();else act();
 end();g.setTransform(canvas.width/640,0,0,canvas.height/640,0,0);speak();g.setTransform(1,0,0,1,0,0)
}
root.Coal={draw,cues,duration:2.5,durationOf:id=>cues[id][4]}
})(globalThis)
