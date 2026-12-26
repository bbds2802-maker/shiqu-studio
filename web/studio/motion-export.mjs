import { getArt, mountArt, sites } from "./artwork.mjs";
import { copyFile } from "node:fs/promises";
import { join } from "node:path";
import { studio } from "./analysis.mjs";
export function artNote(d) {
  const art = getArt(d.art);
  return art
    ? "第 " +
        (art.shot + 1) +
        " 镜 · " +
        sites[art.source][0] +
        " · " +
        art.name +
        (art.hf ? "（参考拍法） " + art.hf.tip : "")
    : "";
}
export async function withArt(html, d, shots, work) {
  const art = getArt(d.art);
  if (!art || art.hf || !shots[art.shot] || art.shot === d.reveal) return html;
  const shot = shots[art.shot];
  if (shot.layout === "full") return html;
  let head = "";
  if (art.source === "lottie") {
    await copyFile(
      join(studio, "motion-vendor/lottie.min.js"),
      join(work, "vendor/lottie.min.js"),
    );
    head = '<script src="vendor/lottie.min.js"></script>';
  }
  const json = JSON.stringify(art).replaceAll("<", "\\u003c");
  const script = `<script>{
 const art=${json},from=${Number(shot.start)},end=${Number(shot.end)};
 const frame=document.querySelector("#product,#stage");
 const layer=document.createElement("div")
 const icon=art.kind==="图标"||art.kind==="加载",band=art.id==="lower";
 layer.style.cssText="position:absolute;pointer-events:none;overflow:hidden;visibility:hidden;"+
 (icon?"width:185px;height:185px;left:26px;bottom:21%;border-radius:50%;background:#071620cf":
 art.kind==="粒子"?"inset:0;":band?"bottom:16%;left:0;width:75%;aspect-ratio:16/9;":
 art.kind==="背景"?"inset:0;mask-image:linear-gradient(black,transparent 26%,transparent 71%,black);":
 "width:82%;left:9%;aspect-ratio:16/9;border-radius:22px;top:"+(frame.id==="stage"?"6%":${JSON.stringify(shot.layout === "pip" ? "23%" : "12%")})+";");
 frame.append(layer)
 const renderer=(${mountArt.toString()})(layer,art)
 const timer={n:0};
 const badge=document.querySelector(".badge")
 const hides=art.kind==="文字"||(art.kind==="模板"&&!band);
 function tick(t){
 const yes=t>=from&&t<end;layer.style.visibility=yes?"visible":"hidden";
 if(badge&&hides)badge.style.display=yes?"none":"";
 if(yes){
 const f=(t-from)/(end-from)
 const mult=art.kind==="模板"||art.kind==="文字"?4/(end-from):1;
 renderer.draw((t-from)*mult);
 layer.style.opacity=String(Math.min(1, f*19,(1-f)*14));
 }
 }
 window.__timelines.film.fromTo(timer,{n:0},{n:${Number(shots.at(-1).end)},duration:${Number(shots.at(-1).end)},ease:"none",onUpdate:()=>tick(timer.n)},0);
 tick(0)
 }</script>`;
  return html.replace("</html>", () => head + script + "</html>");
}
