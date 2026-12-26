import { normalizeMotion, openingText, hookStyle } from "./motion.mjs";
export const layouts = {
  screen: "产品全屏",
  full: "真人全屏",
  split: "上产品 · 下真人",
  pip: "真人小窗",
};
export function layoutOf(d, i) {
  const mode = d.shots[i].layout;
  return i === d.reveal || !Object.hasOwn(layouts, mode) ? "screen" : mode;
}
export function hasHost(d) {
  return d.shots.some((s, i) => layoutOf(d, i) !== "screen");
}
export function shootingPlan(d, shots = d.shots) {
  const rows = shots.map((s, i) => {
    const key = layoutOf(d, i);
    return [
      `${+s.start.toFixed(2)}–${+s.end.toFixed(2)} 秒  ${layouts[key]}${i === d.reveal ? " · 关键揭晓" : ""}`,
      (s.delay ? "等 " + s.delay + " 秒开口　" : "你说　") +
        (s.voice || "留白，给观众看结果"),
      "动作　" +
        (s.direction ||
          (key === "screen" ? "保持画外，给产品留足空间" : "看镜头自然讲述")),
      (key === "full" ? "镜头　" : "录屏　") + s.visual,
    ].join("\n");
  });
  return [
    d.name,
    d.promise && "观众看完能懂什么　" + d.promise,
    d.payoff && "用哪个画面证明　" + d.payoff,
    hasHost(d) &&
      "录一条完整竖屏口播。脸居中，眼睛略高于画面中央。产品全屏时可继续画外讲解。按下列时间点切换动作，关键结果前停顿。",
    ...rows,
  ]
    .filter(Boolean)
    .join("\n\n");
}
export function presenterComposition(
  d,
  shots,
  duration,
  cues,
  escape,
  options,
) {
  const hook = !!normalizeMotion(d.motion).hook;
  const has = hasHost(d),
    guide = has && !options.host;
  const data = JSON.stringify({
    duration,
    frames: shots.map((s, i) => [
      s.start,
      layoutOf(d, i),
      i === d.reveal,
      !!s.zoom,
      s.x,
      s.y,
    ]),
    lines: cues.map((c) => [c.start, c.end]),
  });
  const movie = (id, file) =>
    `<video id="${id}" src="assets/${file}.mp4" data-start="0" data-duration="${duration}" data-media-start="0" data-track-index="${id === "screen" ? 1 : 2}" playsinline muted></video>`;
  const slate = `<div class="slate"><div class="mark">你的出镜位</div>
 <svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="112" r="62"/><path d="M31 306v-23c0-125 258-125 258 0v23"/></svg>
 <div id="guideName">真人镜头</div></div>`;
  return `<!doctype html><html lang="zh" data-om-signature="off"><meta charset="utf-8"><script src="vendor/gsap.min.js"></script>
 <style>
 *{box-sizing:border-box}body{margin:0}#film{position:relative;overflow:hidden;background:#102231;width:720px;height:1280px;font-family:"PingFang SC",sans-serif;color:white}
 #product,#person{position:absolute;overflow:hidden;left:0;top:0;width:720px;height:1280px}
 #product{background:#102231}#screen{object-fit:fill}video,#zoom{display:block;width:100%;height:100%;object-fit:contain}
 #person{background:#1b453c;visibility:hidden}#person video{object-fit:cover;object-position:50% 36%}
 .slate{width:100%;height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:22px;background:radial-gradient(ellipse at center,#336756,#153f36)}
 .slate svg{width:80%;height:52%;fill:#95c4a8;stroke:#d9ffcc;stroke-width:3}
 .mark{color:#c6fa83;font-size:27px;letter-spacing:3px}
 #guideName{font-size:34px;font-weight:600}
 #person.half .slate{justify-content:flex-start;padding-top:42px;gap:10px}#person.half .slate svg{height:36%}#person.half #guideName{font-size:26px}#person.mini .slate svg{height:63%;width:77%}#person.mini #guideName{display:none}#person.mini .slate{gap:0}#person.mini .mark{font-size:19px;letter-spacing:0}
 .caption{visibility:hidden;position:absolute;bottom:117px;left:24px;width:672px;display:flex;justify-content:center}
 .caption span{font-size:39px;font-weight:650;line-height:1.4;padding:9px 17px;border-radius:14px;background:rgba(8,22,27,.87);text-align:center;overflow-wrap:anywhere}
 .badge{position:absolute;top:38px;left:30px;font-size:23px;font-weight:650;border-radius:12px;padding:9px 16px;background:#c6fa83;color:#11342e;max-width:640px}
 .proof{position:absolute;bottom:54px;left:30px;height:5px;width:660px;transform-origin:left;background:#baf17f}
 </style>
 <div id="film" data-composition-id="film" data-om-signature="off" data-duration="${duration}" data-width="720" data-height="1280">
 <div id="product" data-om-id="product"><div id="zoom">${movie("screen", "base")}</div></div>
 <div id="person" data-om-id="presenter">${has ? (guide ? slate : movie("speaker", "speaker")) : ""}</div>
 <div class="badge" ${hook ? 'style="' + hookStyle + "font-size:" + (Array.from(openingText(d)).length > 15 ? 52 : 76) + "px;" + (layoutOf(d, 0) === "pip" ? "top:260px;" : "") + '"' : ""}>${escape(
   hook
     ? openingText(d)
     : Array.from(d.product?.name || d.cover || d.name)
         .slice(0, 22)
         .join(""),
 )}</div>
 ${cues.map((q, i) => `<div class="caption" id="q${i}" data-om-id="caption${i}"><span>${escape(q.line)}</span></div>`).join("")}
 <div class="proof"></div></div>
 <script>
 const tl=gsap.timeline({paused:true}), {frames,lines,duration}=${data};window.__timelines={film:tl};
 const person=document.getElementById("person"),guideName=document.getElementById("guideName");
 const clock={t:0};
 function pose(t){
 let i=frames.length-1;while(i>0&&frames[i][0]>t+0.00001)i--;
 const [start,key,proof,z,x,y]=frames[i],end=frames[i+1]?.[0]||duration;
 const mini=key==="pip",half=key==="split";
 person.classList.toggle("mini",mini);person.classList.toggle("half",half);
 if(guideName)guideName.textContent=half?"下半屏 · 讲解":"真人全屏 · 看镜头";
 Object.assign(person.style,{visibility:key==="screen"?"hidden":"visible",width:mini?"176px":"720px",height:mini?"176px":half?"640px":"1280px",top:mini?"55px":half?"640px":"0",left:mini?"512px":"0",border:mini?"5px solid #fff":"0",borderRadius:mini?"50%":"0"});
 Object.assign(document.querySelector("#product").style,{height:half?"640px":"1280px",visibility:key==="full"?"hidden":"visible"});
 const scale=proof||!z?1:1+.10*(.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(t-start)/(end-start))*1.45)));
 Object.assign(document.querySelector("#zoom").style,{transform:"scale("+scale+")",transformOrigin:x*100+"% "+y*100+"%"});
 document.querySelector(".badge").style.visibility=(proof||(${hook} ? i>0||t>3.1 : half||t>3.1))?"hidden":"visible";
 }
 tl.fromTo(clock,{t:0},{t:duration,duration,ease:"none",onUpdate:()=>pose(clock.t)},0);pose(0);
 tl.fromTo(".proof",{scaleX:0},{scaleX:1,duration,ease:"none"},0);
 frames.forEach(([start,key],i)=>tl.addLabel("scene:"+key+i,start));
 lines.forEach(([a,b],i)=>tl.set("#q"+i,{autoAlpha:1},a).set("#q"+i,{autoAlpha:0},b));
 </script></html>`;
}
