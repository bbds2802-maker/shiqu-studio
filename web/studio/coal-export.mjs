import "./coal-vendor/actor.js";
import { copyFile } from "node:fs/promises";
import { join } from "node:path";
import { studio } from "./analysis.mjs";
import { coalTimeline, coalFrame } from "./coal.mjs";
export async function withCoal(html, d, shots, work) {
  const events = coalTimeline(d, shots);
  if (!events.length) return html;
  await copyFile(
    join(studio, "coal-vendor/actor.js"),
    join(work, "vendor/actor.js"),
  );
  const data = JSON.stringify(events).replaceAll("<", "\\u003c");
  const duration = Number(shots.at(-1).end);
  const code = `<script src="vendor/actor.js"></script><script>{
 const surface=document.createElement("canvas");surface.width=surface.height=640;
 surface.style.cssText="position:absolute;bottom:25%;visibility:hidden;pointer-events:none;filter:drop-shadow(0 5px 6px #0003)";
 surface.dataset.omId="coal";
 document.querySelector("#film").append(surface);
 const pose=(${coalFrame.toString()}),events=${data},timer={t:0};
 window.__timelines.film.fromTo(timer,{t:0},{t:${duration},duration:${duration},ease:"none",onUpdate:()=>pose(surface,events,timer.t)},0);
 pose(surface,events,0)
 }</script>`;
  return html.replace("</html>", () => code + "</html>");
}
