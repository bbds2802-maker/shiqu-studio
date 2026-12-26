import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
const cards=[
['操作跟焦','录屏教学','OpenScreen','https://github.com/getopenscreen/openscreen','MIT · 桌面录屏工具','让观众一眼看到你点了哪里。','Merlin Bird ID · 在公园录一段鸟叫','先留半秒全景，再跟着指针靠近录音键。点下去，波形开始动，随后回到全景。','选中录屏里真正触发结果的按钮，按实际位置推近到 128%。指针在 0.7 秒内停到按钮上，点击后出单圈涟漪。停留一秒让观众看反馈，再慢慢拉回。不要遮挡状态栏和结果。'],
['前后对比','效果实测','Aceternity Compare','https://ui.aceternity.com/components/compare','交互参考 · 复用前核对授权','同一张图，只改变一个条件。','NextGenUp · 给一张旧照片上色','让同一块屋顶从灰色变成红色。两幅画面完全对齐，观众才看得清哪里变了。','先对齐处理前后的构图与比例。开头露出一小块结果，白色分界线从左向右平滑划过，2 秒扫完，停留完整结果 1 秒。照片用本人有权使用的素材，标注为 AI 推测色彩。'],
['手绘圈注','信息指引','Rough Notation','https://roughnotation.com/','MIT · 手绘标注库','把一长串信息变成一个观察点。','Merlin Bird ID · 哪只鸟刚刚在叫','口播说到候选鸟名时，用橙线圈一下。其他行轻轻变淡，保留原始上下文。','录屏先保持静止 0.5 秒。在口播说到的那一项外侧，用略不规则的橙色线条在 0.55 秒内画完一圈。线条不要压字，其他行降到 55% 不透明度。只圈一处并保留一秒。'],
['标题接力','开头提问','Hyperframes Motion','https://github.com/2boysfromtown/hyperframes-motion','MIT · HTML 模板项目','把第一句口播拆成三个节拍。','Animated Drawings · 随手画，也能跳舞？','先出现「随手画」，接着补上「也能」，最后用大字落下「跳舞？」。画里的小鸟一起动。','首帧保留主体和问题前半句，把短问题拆成三个词组。后两组按口播从各自的裁切框中向上滑出，错开约 0.2 秒。最后的动词用亮色，主体同步轻跳，随即切到真实演示。'],
['词组高亮','口播字幕','Remotion Captions','https://www.remotion.dev/docs/captions/create-tiktok-style-captions','字幕分组参考 · Remotion 独立许可','听到哪里，就看到哪里。','NotebookLM · 把笔记变成一段播客','「把笔记 / 变成 / 一段播客」保持在同一行，只移动底色。静音看也能跟上。','按录音里的意群分段，每屏最多两行，整句位置固定。给当前词组加一块浅绿底色，随口播切换，避免单字弹跳。有时间戳就按实测时间对齐，缺少时标出待人工核对。'],
['数字揭晓','合集与实验','Magic UI · Number Ticker','https://magicui.design/docs/components/number-ticker','MIT · React 组件','让数字成为观众等待的答案。','观鸟挑战 · 一分钟听到了几种','数字每增加一次，就出现一只鸟。最后停住，给观众时间数一数。这里的 3 是演示值。','使用实测并去重的最终数字，未提供数据时保留占位提示。以遮罩滚动数字，每到一个整数出现一枚对应图标。结尾静止至少 1 秒，旁边标清单位，不能把候选个数说成确认结果。'],
['路径传递','原理解释','Magic UI · Animated Beam','https://magicui.design/docs/components/animated-beam','MIT · React 组件','一句话说清输入和输出。','NotebookLM · 笔记怎么变成能听的内容','起点是一页笔记，终点是一副耳机。线条抵达终点后，再点亮耳机。','用简洁图标画出输入与输出，各加四到六字标签。在两个节点之间沿折线绘制一条橙色路径，约 1.1 秒抵达，终点随即放大至 106% 再回落。流程图只说明用户看见的过程，不虚构后台机制。'],
['完成反馈','小游戏结尾','Canvas Confetti','https://catdad.github.io/canvas-confetti/','ISC · 粒子动效库','只在真正完成时庆祝一次。','观鸟小游戏 · 解锁第一只小鸟','在解锁那一瞬间弹出徽章，彩纸从后方散开。等彩纸落下，留一个干净的结果画面。','等操作成功的真实反馈出现，再做一次小幅回弹，向两侧发射约 25 片低密度彩纸，受重力落下并在 1.4 秒内淡出。不遮住口播和关键结果，不要循环撒花。']
];
const gallery=`<style>
body{background:#f2f4ef;color:#17382e;font:15px/1.62 "PingFang SC","Microsoft YaHei",sans-serif}
main{max-width:1180px;margin:auto;padding:24px 32px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:18px;border-bottom:1px solid #cdd8cf}
.brand{display:flex;gap:12px;align-items:center;font-size:23px;font-weight:750;letter-spacing:-1px}
.brand b{display:grid;place-items:center;background:#163a2e;color:#bef979;border-radius:11px;width:40px;height:40px;font-size:26px}
.mini{font:600 11px ui-monospace,monospace;letter-spacing:1.5px;color:#65776d}
.layout{display:grid;grid-template-columns:minmax(224px,.86fr) minmax(269px,1fr) minmax(310px,1.2fr);gap:34px;align-items:center;margin-top:26px}
#glass{position:relative;width:100%;aspect-ratio:9/16;overflow:hidden;border-radius:25px;background:#15362e;box-shadow:0 16px 35px #2447341c}
#film{transform-origin:0 0;position:absolute;top:0;left:0}
nav{display:grid;gap:7px}
button{font:inherit;cursor:pointer;background:none;border:0;color:inherit}
button:focus-visible,a:focus-visible{outline:3px solid #e85b35;outline-offset:3px}
nav button{text-align:left;display:grid;grid-template-columns:25px 1fr auto;align-items:center;gap:5px;padding:14px;border-radius:13px;font-weight:650;white-space:nowrap}
nav button i{font:500 12px monospace;color:#73887a}
nav button span{font-size:12px;font-weight:450;color:#708477}
nav button:hover{background:#e0e9de}
nav button[aria-pressed=true]{background:#143d34;color:#fff}
nav button[aria-pressed=true] i,nav button[aria-pressed=true] span{color:#bef979}
h2{font-size:31px;line-height:1.24;margin:12px 0 16px;letter-spacing:-1px}
h3{font-size:16px;margin:0 0 8px}p{margin:0 0 16px;color:#51675b}
.label{font-size:12px;font-weight:650;color:#457352}
#kind{display:inline-block;border-radius:9px;background:#d9edca;padding:4px 10px}
.info{background:white;border:1px solid #dce5db;border-radius:19px;padding:20px 22px;margin:19px 0}
.info p{margin-bottom:10px;font-size:14px}
a{color:#19654d;text-decoration:none;font-weight:600}a:hover{text-decoration:underline}
#license{font-size:12px;color:#687e70;margin-top:6px}
#prompt{font-size:14px;margin:10px 0;line-height:1.75;color:#455c51}
#copy{background:#153d33;color:#f4ffe9;border-radius:12px;padding:12px 20px;font-weight:600;width:100%;margin-top:10px}
#copy:hover{background:#28634e}
.player{display:flex;gap:10px;align-items:center;margin:12px 0;font-size:13px}
.player input{flex:1;min-width:0;accent-color:#205743}
.player button{padding:5px 0;font-weight:600}
.foot{font-size:12px;color:#607667;border-top:1px solid #d6dfd6;margin-top:18px;padding:16px 0}
@media(max-width:940px){main{padding:20px}.layout{grid-template-columns:minmax(235px,1fr) 1.2fr;gap:20px}.menu{grid-column:1/-1}.intro{display:none}nav{grid-template-columns:repeat(4,1fr);gap:4px}nav button{padding:10px;font-size:14px}nav button span{display:none}.example{max-width:325px;width:100%;margin:auto}h2{font-size:26px}}
@media(max-width:610px){.layout{display:flex;flex-direction:column;margin-top:12px;gap:6px}.menu{width:100%}nav{display:flex;overflow:auto;scrollbar-width:thin}nav button{display:flex;gap:6px}.example{max-width:265px}.top .mini{display:none}.brand{font-size:21px}h2{font-size:24px}.info{margin:8px 0}main{padding:13px 16px}.top{padding-bottom:10px}}
</style>
<main><div class="top"><div class="brand"><b>✳</b>拾趣　动效试映室</div><div class="mini">08 MOTION STUDIES　 /　 9:16　 /　 3.5 S</div></div>
<div class="layout"><div class="menu"><div class="intro"><h2>这条怎么动？</h2><p>选一个镜头，看看动效如何配合口播。左右方向键切换。</p></div><nav id="menu" aria-label="动效选择"></nav></div>
<div class="example"><div id="glass"></div><div class="player"><button id="play">暂停</button><input aria-label="片段进度" id="seek" type="range" min="0" max="3499" value="0"><button id="repeat">重播 ↻</button></div></div>
<div id="read"><div class="label" id="kind"></div><h2 id="headline"></h2>
<div class="info"><h3 id="topic"></h3><p id="why"></p><a id="url" target="_blank" rel="noreferrer noopener"></a><div id="license"></div></div><div class="label">给 Huashu Motion 的制作指令</div><p id="prompt"></p><button id="copy">复制这条指令</button></div></div>
<div class="foot">原创无声示意 · 画面与数字仅用于比较动效。参考链接为原项目，示意图不代表实际产品界面。复制指令后，可配合自己的素材制作。　<a href="https://github.com/alchaincyf/huashu-motion" target="_blank" rel="noreferrer">Huashu Motion ↗</a></div></main>
<script>
const cards=${JSON.stringify(cards)}, el=id=>document.getElementById(id);
el('glass').append(frame);new ResizeObserver(()=>frame.style.transform='scale('+el('glass').clientWidth/540+')').observe(el('glass'));
let current=0,ms=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,previous=performance.now();
function display(){tl.seek(current*3.5+ms/1000);el('seek').value=ms;el('play').textContent=playing?'暂停':'播放'}
function pick(n){
current=(n+8)%8;const [name,kind,project,link,license,headline,topic,why,prompt]=cards[current];
for(const [key,value] of Object.entries({kind:kind+' · '+name,headline,topic,why,license,prompt,url:project+' ↗'}))el(key).textContent=value;
el('url').href=link;ms=playing?0:1700;display();Array.from(el('menu').children).forEach((b,i)=>b.setAttribute('aria-pressed',current===i));el('copy').textContent='复制这条指令';
}
cards.forEach(([name,kind],i)=>{let b=document.createElement('button');b.innerHTML='<i>0'+(i+1)+'</i>'+name+'<span>'+kind+'</span>';b.onclick=()=>pick(i);el('menu').append(b)});
el('seek').oninput=e=>{playing=false;ms=Number(e.target.value);display()};
el('repeat').onclick=()=>{playing=true;ms=0;display()};
el('play').onclick=()=>{playing=!playing;display()};
el('copy').onclick=async()=>{const message='请使用 Huashu Motion，按 9:16 竖屏制作「'+cards[current][0]+'」。'+cards[current][8]+' 关闭工具片尾署名。';
let ok=false;try{await navigator.clipboard.writeText(message);ok=true}catch{const area=document.createElement('textarea');area.value=message;document.body.append(area);area.select();ok=document.execCommand('copy');area.remove()}
el('copy').textContent=ok?'已复制 ✓':'请手动选中上方指令';};
window.onkeydown=e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(current+(e.key==='ArrowRight'?1:-1));el('menu').children[current].scrollIntoView({block:'nearest',inline:'nearest'})}};
pick(0);function clock(now){if(playing&&!document.hidden){ms=(ms+Math.min(64,now-previous))%3500;display()}previous=now;requestAnimationFrame(clock)}requestAnimationFrame(clock);
</script></html>`;
writeFileSync('动效试映室.html',source.replace('data-composition-id','data-sample-id').replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">').replace('<script src="vendor/gsap.min.js"></script>',()=>'<script>'+readFileSync('vendor/gsap.min.js','utf8')+'</script>').replace('</html>',()=>gallery));
