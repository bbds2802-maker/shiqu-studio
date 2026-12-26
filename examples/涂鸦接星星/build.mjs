import{readFileSync,writeFileSync}from 'node:fs';
const engine=readFileSync("game.js","utf8");
const head='<!doctype html><html lang="zh" data-om-signature="off"><meta charset="utf-8"><title>涂鸦接星星</title>';
const view='<canvas width="720" height="1000"></canvas>';
writeFileSync('index.html',head+'<style>body{margin:0}canvas{display:block}</style><script src="vendor/gsap.min.js"></script><div id="film" data-om-id="game" data-composition-id="demo" data-om-signature="off" data-duration="24" data-width="720" data-height="1000">'+view+'</div><script>'+engine+`
const state={t:0},tl=gsap.timeline({paused:true});
window.__timelines={demo:tl};demo(0);
tl.fromTo(state,{t:0},{t:24,duration:24,ease:'none',onUpdate(){demo(state.t)}},0);
[0,3,6,10,11.5,15,18,21].forEach((s,i)=>tl.addLabel('scene:shot'+i,s));
</script></html>`)
writeFileSync('涂鸦接星星.html',head+`<meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{display:grid;justify-items:center;background:#142e34;margin:0;min-height:100dvh;align-content:center;font:15px "PingFang SC",sans-serif}canvas{width:min(95vw,61vh,510px);touch-action:none;display:block;border-radius:23px;cursor:crosshair}
nav{display:flex;gap:6px;margin:15px 0}button{background:#fff8e6;border:0;color:#142e34;cursor:pointer;border-radius:24px;font:inherit;padding:9px 13px}button:last-child{background:#c6fb74}
</style>${view}<nav><button>小鸟</button><button>饺子</button><button>撤销</button><button>自己画</button></nav><script>${engine}
let paths=chick,playing=false,stroke,x=360,hit=0,score=0,start=0,step=0,impact=-10;
const pos=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*1000/r.height]};
const draw=()=>sketch(paths);
const reset=p=>{playing=false;step=0;paths=p;stroke=null;draw()};
const [a,b,u,v]=document.querySelectorAll('button');
a.onclick=()=>reset(chick);b.onclick=()=>reset(bao);u.onclick=()=>reset(paths.slice(0,-1));v.onclick=()=>reset([]);
function tick(now){
 if(!playing)return;
 const sec=(now-start)/1000,period=2.55,cycle=Math.floor(sec/period),ph=sec-cycle*period;
 const target=[550,160,408,224,485,240][cycle%6];
 if(sec<.65){const p=smooth(sec/.65);sketch(paths);c.globalAlpha=p;night(sec);c.globalAlpha=1;sprite(paths,355,485+246*p,1.52-.84*p,1,-.25*Math.sin(p*Math.PI),true);requestAnimationFrame(tick);return}if(cycle!==step){step=cycle;hit=0}
 if(ph>1.95&&!hit&&ph<2.14&&Math.abs(target-x)<106){hit=1;score++;impact=sec}
 play(paths,clamp((ph-.45)/1.5),x,target,score,hit||ph>2.14,sec-impact);
 if(cycle>=6){playing=false;round(60,308,600,342,31,cream);label('接到了 '+score+' 颗星',360,410,60);label('点一下，换个主角',360,550,35);stroke=null;return}
 requestAnimationFrame(tick)
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);let [px,py]=pos(e);
 if(playing){x=clamp(px,105,615);return}
 if(step>=6){step=0;reset([]);return}
 if(py>747&&py<862){if(px<212){reset([]);return}
 if(!paths.length)return;playing=true;step=score=hit=0;impact=-10;x=360;start=performance.now();requestAnimationFrame(tick);return}
 if(py<201||py>690)return;
 if(paths===chick||paths===bao)paths=[];
 stroke=[ink,[[(px-355)/1.52,(py-485)/1.52]]];paths.push(stroke);draw()
}
canvas.onpointermove=e=>{
 let [px,py]=pos(e);
 if(playing){x=clamp(px,105,615);return}
 if(!stroke)return;
 stroke[1].push([(clamp(px,55,658)-355)/1.52,(clamp(py,215,684)-485)/1.52]);draw()
};
canvas.onpointerup=canvas.onpointercancel=()=>stroke=null;
addEventListener('keydown',e=>{if(playing&&e.key.startsWith("Arrow"))x=clamp(x+(e.key==="ArrowLeft"?-50:50),105,615)});
draw();
</script></html>`)

