import { domestic } from "./domestic.mjs";
export { domestic };
// Static editorial snapshot. Only the first ranked Short for each creator.
export const snapshot = "2026-12-26";
export const leaders = [
  {
    handle: "futurepedia_io",
    creator: "Futurepedia",
    id: "D3tFS26uxQ0",
    day: "2024-05-15",
    seconds: 49,
    views: 6808578,
    likes: 191836,
    subject: "两个 GPT-4o 对话",
    method: "把 AI 放进意想不到的场景",
    seen: "0–4 秒，上方两台手机并排放在桌上，下方真人用客服工作抛出问题。约第 5 秒让出画面，出现对话字幕。",
    why: "两台手机为什么要面对面？场景本身就让人等下一句。客服这个熟悉的场景又给了观众判断是否靠谱的标准。",
    transfer:
      "给两件熟悉的事物一个意外关系。首帧摆出实验，真人只交代挑战，接着让观众听或看真实结果。",
    example:
      "把一页旅行笔记放在两个播客话筒之间。『他俩在聊我的日记？』立刻播放实际生成的第一句。",
    test: "只换开场画面，对比产品首页和两支话筒加笔记的 3 秒留存。",
  },
  {
    handle: "learnaiwithritika",
    creator: "Learn AI with Ritika",
    id: "Yhl3J1L1yFE",
    day: "2024-09-10",
    seconds: 34,
    views: 3057061,
    likes: 24652,
    subject: "文字生成视频",
    method: "给观众一个看得见的限制",
    seen: "0–1 秒，真人胸前打出两分钟做视频的目标。约第 2 秒改成上半屏样例、下半屏真人，第 7 秒出现操作界面。",
    why: "先说观众要花多少时间，再展示值得花时间的结果。计时能让观众有一个具体标准来判断演示。",
    transfer:
      "把限制换成观众能验证的一次操作或一张照片。先闪结果，保留触发动作。没有连续实测就别承诺时长或免费。",
    example:
      "手里只举一张旧照片。『只靠这一张，能动吗？』下一拍就放实测前后对照。",
    test: "保持样例相同，只换首句，对比明确限制和泛泛介绍的 3 秒留存。",
  },
  {
    handle: "aiforhumansshow",
    creator: "AI For Humans",
    id: "t-gBmFABbWM",
    day: "2023-10-27",
    seconds: 59,
    views: 1110965,
    likes: 79736,
    subject: "Nightshade 与创作者的图片",
    method: "用反常识给熟悉的东西换个解释",
    seen: "约第 1 秒出现药丸符号和 Nightshade 字样。约第 5 秒切到普通猫照片，真人还在下方讲解。",
    why: "强烈的比喻和普通猫照放在一起，观众会问一张看似普通的图究竟有什么特殊之处。预览没有证明工具效果。",
    transfer:
      "找一个熟悉的生活物件配一句意外判断。立刻让观众看到验证过程，避免吓人的空话。",
    example:
      "拍窗外空树枝。『没见到鸟，怎么点名？』接上现场鸟叫和手机出现的候选鸟名。",
    test: "只换第一句，用反问和直接解释做对照，看观众是否留到识别结果。",
  },
  {
    handle: "theaisearch",
    creator: "AI Search",
    id: "dnQotnbHax4",
    day: "2023-07-14",
    seconds: 59,
    views: 496375,
    likes: 23862,
    subject: "实时 AI 变声",
    method: "把技术说成能想象的体验",
    seen: "0–3 秒是人物素材和 AI 字样。约第 4 秒出现频道示例和变声字幕，第 8 秒切换到另一种风格。",
    why: "标题给了具体的声音想象，能激起模仿欲。前几秒通用素材没有直接证明效果，值得把试听提前。",
    transfer:
      "保留同一句话，让人直接听前后差别。先让观众选，再展示工具，用自己的录音和授权音色。",
    example:
      "开头用两种音色说同一句『外卖到了』。『哪句是我说的？』揭晓时再展示变声操作。",
    test: "只改原声和变声的出场顺序，比较听完第二句的人数占比。",
  },
  {
    handle: "theaiandy",
    creator: "AI Andy",
    id: "S95UlUBQEPU",
    day: "2025-04-07",
    seconds: 75,
    views: 247081,
    likes: 3595,
    subject: "Perso AI 多语言配音",
    method: "固定人脸，只改一个变量",
    seen: "0–2 秒是真人面部近景和口型提示。约第 4 秒角标切到西班牙，约第 6 秒又换语言标识，人物构图保持一致。",
    why: "观众能盯着嘴唇找变化。一个对比看懂了，第二次变化又给了继续看的理由。角标本身不能证明翻译准确。",
    transfer:
      "同一个人、同一句话、相近构图，只换语言。开头先展示变化，连续两次，再亮出工具名。保留原声核对。",
    example:
      "你对镜头问『要不要加辣？』紧跟同一画面的两种配音版本。『嘴型对上了吗？』",
    test: "固定画面和口播，只改是否有语言标识，看 3 秒留存和回看差异。",
  },
  {
    handle: "aitrepreneur",
    creator: "Aitrepreneur",
    id: "c8TGgKrr7s8",
    day: "2023-02-02",
    seconds: 37,
    views: 185580,
    likes: 12085,
    subject: "Stable Diffusion 局部重绘",
    method: "给观众一个找不同任务",
    seen: "0–2 秒画面标出修改前，约第 3 秒换成修改后，第 4 秒进入编辑器。约第 7–8 秒同一张图上出现两种标记。",
    why: "同一幅构图里只有局部变化，观众知道该看哪里，接下来容易好奇究竟改了哪一步。",
    transfer:
      "用自己有权使用的照片做前后对照。固定背景，先让观众猜一处变化，再展示选区和结果。",
    example:
      "同一张旅游照切换两次。『后面那个人去哪了？』回到原图，圈出路人，展示处理过程。",
    test: "只改变先放处理前还是处理后，看第一次对照结束时的留存。",
  },
];
export const allLeaders = [...domestic, ...leaders];
export const sourceLinks = (r) =>
  r.platform
    ? [r.video, r.rank]
    : [
        "https://www.youtube.com/shorts/" + r.id,
        "https://vidiq.com/youtube-stats/channel/%40" + r.handle + "/",
      ];
export function tactic(id) {
  const r = allLeaders.find((item) => item.id === id);
  if (!r) return null;
  return {
    creator: r.creator,
    method: r.method,
    observed: r.seen,
    transfer: r.transfer,
    ...(r.platform ? { platform: r.platform } : {}),
    test: r.test,
  };
}
