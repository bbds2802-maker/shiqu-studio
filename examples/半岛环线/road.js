function coastalRun(){
const T=THREE,PI=Math.PI,{sin,cos,exp,pow}=Math, V=(...p)=>new T.Vector3(...p)
let seed=345; const R=()=> (seed=seed*16807%2147483647)/2147483647
const scene=new T.Scene,cam=new T.PerspectiveCamera(60,9/16,.06,440)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false})
renderer.setSize(720,1280);scene.background=new T.Color('#ffe7bd');scene.fog=new T.FogExp2(0xffeed4,.0095)
scene.add(new T.HemisphereLight(0xd9f6ff,0xffddce,1.88))
let sun=new T.DirectionalLight(0xffedce,2.25);sun.position.set(30,45,-10);scene.add(sun)
const sky=new T.Mesh(new T.SphereGeometry(365,32,24),new T.ShaderMaterial({
side:T.BackSide,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 v; void main(){vec3 d=normalize(v);float h=smoothstep(-.06,.39,d.y);vec3 c=mix(vec3(1.,.88,.59),vec3(.055,.52,.92),pow(h,.55));float a=distance(d,normalize(vec3(-.36,.18,-.91)));c+=vec3(1.,.76,.48)*(.32*exp(-a*5.)+1.-smoothstep(.064,.066,a));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky)
let pos=[],col=[]
function flush(parent=scene,lit=true){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 let m=new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({side:T.DoubleSide,vertexColors:true})
 const ob=new T.Mesh(g,m);parent.add(ob);pos=[];col=[];return ob
}
const cube=new T.BoxGeometry().toNonIndexed(),rock=new T.DodecahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,16).toNonIndexed(),cone=new T.ConeGeometry(1,1,7).toNonIndexed()
function obj(p,w,h,d,c,ry=0,g=cube,rx=0,rz=0){
 let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(V(w,h,d)).setPosition(p),a=g.attributes.position,r=V(),co=new T.Color(c)
 for(let i=0;i<a.count;i++){r.fromBufferAttribute(a,i).applyMatrix4(m);pos.push(r.x,r.y,r.z);col.push(co.r,co.g,co.b)}
}
function quad(a,b,c,d,k){let color=new T.Color(k);for(let p of [a,b,c,a,c,d]){pos.push(p.x,p.y,p.z);col.push(color.r,color.g,color.b)}}
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v))
const A=s=>.50-.98*smooth((s-4)/37)+1.03*smooth((s-54)/51)-1.45*smooth((s-127)/42)+.78*smooth((s-190)/53)
let path=[],x=0,z=0
for(let i=-20;i<=300;i++){path[i]=V(x,0,z);x+=sin(A(i+.5));z-=cos(A(i+.5))}
function P(s,u=0,y=0){let j=Math.floor(s),a=A(s);return path[j].clone().lerp(path[j+1],s-j).add(V(u*cos(a),y,u*sin(a)))}
function strip(s,t,u,v,y,k,b=y){quad(P(s,u,y),P(s,v,b),P(t,v,b),P(t,u,y),k)}
const choice=list=>list[Math.floor(R()*list.length)]
for(let s=-16;s<266;s++){
 strip(s,s+1,-6.6,6.6,-.02,0x999181)
 strip(s,s+1,-5,5,0,0x525665)
 strip(s,s+1,5.6,7,-2,0x967459,-12)
 strip(s,s+1,-.073,.073,.006,0xffce53)
 for(let sign of [1,-1]){
 strip(s,s+1,sign*4.32,sign*4.44,.012,0xfffce6)
 strip(s,s+1,sign*4.57,sign*5.18,.02,Math.floor(s/2)%2?0xff4232:0xfff6e1,.075)
 if(s%6===0)strip(s,s+2,sign*2.1,sign*2.18,.009,0xeee3bd)
 }
 strip(s,s+1,5.29,5.29,0,0x897e75,.53);strip(s,s+1,5.29,5.67,.53,0xffefcb)
 strip(s,s+1,5.28,5.28,.77,0xfff8df,.94);strip(s,s+1,5.28,5.47,.94,0xfffffd)
 if(s%3===0){
 obj(P(s,5.4,.65),.15,.7,.15,0x635f66,-A(s));obj(P(s,5.26,.39),.04,.14,.54,0xffc730,-A(s))
 }
 if(s%4===0){
 obj(P(s,-10.8,1),4.9+R(),5+R()*6,5,choice([0xe69866,0xe7b584,0xd4986c,0xbb775b]),R(),rock,.22)
 obj(P(s,-7,.55),1.5,1.3,3.4,0x65804d,R(),rock)
 }
 if(s%9===0||s===152){
 let side=s%27===0?-1:1
 if(side===-1||s<109||s>176){
 let d=side*6.45,y=side===1?-1:0,h=4+R()*4
 obj(P(s,d,y+h/2-1),.26,h+2,.26,0x704137,-A(s))
 for(let j=0;j<3;j++)obj(P(s+j-1,d+R()*2-1,y+h-.2+R()),1.9,1.5,2.1,choice([0x356843,0x407544,0x829e43]),R(),rock)
 }}
 if((s>=13&&s<=40||s>=132&&s<=170)&&s%6===0){
 const q=P(s,5.49,1.93),r=-A(s)-.28
 obj(P(s,5.48,1.32),.1,1.15,.1,0x414054)
 obj(q,1.27,1.44,.12,0xffd72f,r)
 for(let j of [-1,1])obj(q.clone().add(V(.11*sin(r),j*.25,.11*cos(r))),.8,.27,.08,0x101826,r,cube,0,j*.78)
 }
}
flush()
obj(V(0,-8,0),640,1,640,0x00a4ba)
for(let i=0;i<700;i++)obj(V(3+R()*140,-7.43,-R()*270),.4+R()*8,.02,.06+R()*.29,choice([0x87ffed,0x2bd9d3,0x4cbabd]))
for(let i=0;i<24;i++)obj(V(89+R()*70,-9,-R()*300),10+R()*26,12+R()*28,17,0x42878e,R(),rock)
for(let i=0;i<40;i++)obj(V(-96+R()*200,19+R()*17,-R()*240),12,2+R()*2,4,0xfffcf0,0,rock)
for(let j of [50,115,180,207]){
 let p=P(j,24,-7)
 obj(p,3,.6,1,0xef7658)
 let top=p.clone().add(V(0,6,0))
 quad(p,p.clone().add(V(2,0,0)),top,top,0xffffea)
 quad(p,p.clone().add(V(-2.3,0,0)),top,top,0xffbd32)
}
for(let s of [62,191]){
 obj(P(s,20,-6),9,8,10,0x898671,0,rock)
 for(let j=0;j<6;j++)obj(P(s,20,j*2+2),2.25-j*.12,2,2.25-j*.12,j%2?0xff522f:0xfffada,0,cyl)
 obj(P(s,20,13.2),1.5,2.4,1.5,0x283847,0,cyl);obj(P(s,20,15),2.1,1.9,2.1,0xf0492d,0,cone)
}
flush()
const car=new T.Group;scene.add(car)
const red=0xf52716,dark=0x101624
function box(x,y,z,w,h,d,k,rx=0,rz=0){obj(V(x,y,z),w,h,d,k,0,cube,rx,rz)}
// hand lofted body and greenhouse
function shell(rows,paint){
 function ring([z,w,a,b,c]){return [[-w*.89,a],[-w,b],[-w*.82,c],[w*.82,c],[w,b],[w*.89,a]].map(([x,y])=>V(x,y,z))}
 let r=rows.map(ring)
 for(let j=0;j<r.length-1;j++)for(let i=0;i<6;i++){let n=(i+1)%6;quad(r[j][i],r[j][n],r[j+1][n],r[j+1][i],paint[i]||red)}
 for(let a of [r[0],r.at(-1)]){quad(a[0],a[1],a[4],a[5],red);quad(a[1],a[2],a[3],a[4],red)}
}
shell([[-2.14,.98,.21,.39,.53],[-1.38,1.07,.19,.68,.76],[-.25,1,.16,.65,.77],[1.3,1.12,.18,.8,.9],[2.03,1.04,.21,.69,.82]],[0xcf1217,red,0xfc3d19,red,0xc3171c,dark])
shell([[-1.17,.91,.67,.71,.76],[-.42,.8,.69,1.17,1.26],[.38,.78,.69,1.2,1.26],[1.4,.9,.7,.86,.9]],[0x13212e,0x172235,0x274459,0x142339,0x162433,dark])
box(0,1.26,0,1.32,.055,.87,red)
box(0,.51,2.034,1.94,.38,.06,0x260f1d);box(0,.22,2.05,1.88,.19,.1,dark)
box(0,1.075,1.83,2.25,.065,.32,dark,.085)
for(let i=-3;i<=3;i++)box(i*.15,.2,2.1,.038,.19,.14,0x24252e)
for(let j of [-1,1]){
 box(j*.49,.949,1.84,.049,.28,.15,dark,.28)
 box(j*1.1,1.08,1.83,.052,.18,.38,red)
 box(j*.82,1.042,.89,.09,.08,1.16,red,.36)
 box(j*1.039,.195,0,.11,.12,2.12,dark)
 box(j*1.04,.885,-.65,.25,.117,.22,red)
 box(j*.157,1.295,0,.2,.008,.87,0xffefc4)
 box(j*.157,.875,1.68,.2,.02,.69,0xffefc4,.113)
 for(let z of [-1.37,1.35]){
 obj(V(j*.978,.369,z),.381,.33,.381,0x101018,0,cyl,0,PI/2)
 obj(V(j*1.15,.369,z),.252,.032,.252,0x646064,0,cyl,0,PI/2)
 obj(V(j*1.173,.369,z),.178,.032,.178,0x171521,0,cyl,0,PI/2)
 }
 obj(V(j*.69,.27,2.1),.115,.21,.115,0x7b787b,0,cyl,PI/2)
 obj(V(j*.69,.27,2.116),.091,.21,.091,dark,0,cyl,PI/2)
}
flush(car)
box(0,.61,2.078,1.88,.094,.022,0xff2126)
for(let j of [-1,1])box(j*.68,.62,2.095,.48,.051,.017,0xffefc0)
box(0,.426,2.082,.39,.106,.04,0xffc52a)
flush(car,false)
let tex=document.createElement('canvas');tex.width=tex.height=96
let c=tex.getContext('2d'),gr=c.createRadialGradient(48,48,4,48,48,48);gr.addColorStop(0,'#fff');gr.addColorStop(.64,'#ffffffbd');gr.addColorStop(1,'#fff0');c.fillStyle=gr;c.fillRect(0,0,96,96)
let map=new T.CanvasTexture(tex)
let shadow=new T.Mesh(new T.PlaneGeometry(3.7,6.7),new T.MeshBasicMaterial({map,color:0x100e18,transparent:true,opacity:.83,depthWrite:false}));shadow.rotation.x=-PI/2;shadow.position.set(-.2,.042,.19);car.add(shadow)
let smoke=Array.from({length:15},()=>{let spr=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));scene.add(spr);return spr})
let bump=(s,m,w)=>exp(-(((s-m)/w)**2)),lat=s=>1.48+2.3*bump(s,150,13)+1.48*bump(s,22,16)-2.55*bump(s,171,15)
return function drive(t){
 const replay=t>=10.3,opening=t<1.5
 let s=opening?10+t*20:t<3.7?40+(t-1.5)*18:replay?136+Math.min(1.08,t-10.3)*13:150+(t-7.05)*21
 let a=A(s),drift=bump(s,148,9),h=opening?2.14+t*.89:replay?2.46:t<5.5?3.2:3.15-.53*cos((t-5.5)*2)
 car.position.copy(P(s,lat(s)));car.rotation.set(0,-a+.205*drift-.07*bump(s,163,6)+.12*bump(s,23,8),-.035*drift,'YXZ')
 let dist=opening?6.51+t*.59:replay?7.72:t<5.5?8.24:7.58
 let behind=V(-sin(a),0,cos(a)),right=V(cos(a),0,sin(a))
 let delta=opening?-1.16+1.46*t:replay?-1.92:t<3.7?-.8:-.38-1.15*drift
 cam.position.copy(car.position).addScaledVector(behind,dist).addScaledVector(right,delta);cam.position.y=h
 const focus=car.position.clone().addScaledVector(behind,-3.58).addScaledVector(right,delta*-.63);focus.y=.78
 cam.lookAt(focus);cam.rotateZ(.04*sin(s*.087)-.033*drift)
 sky.position.copy(cam.position)
 smoke.forEach((o,i)=>{let d=(i/15+s*.096)%1,q=s-d*8;o.position.copy(P(q-1.47,lat(q)+.87*(i%2?1:-1)+.42*d,.24+d*.63));o.scale.setScalar(.33+d*1.77);o.material.opacity=bump(q,149,6)*.49*(1-d)})
 renderer.render(scene,cam);return renderer.domElement
}
}
