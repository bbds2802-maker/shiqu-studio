# 拾趣动效来源

本目录保留动效源文件、上游示例选集和许可。预览及导出使用本地代码，无需运行第三方模板的构建脚本。上游代码各自适用所附许可。Higgsfield 的在线参考不在开源素材范围内。

| 来源 | 版本或上游提交 | 本地内容 |
| --- | --- | --- |
| [Animate.css](https://github.com/animate-css/animate.css/tree/3.7.2) | npm animate.css 3.7.2 | animate.css 与 animate.LICENSE |
| [Magic CSS](https://github.com/miniMAC/magic) | npm magic.css 1.4.8 | magic.css 与 magic.LICENSE |
| [Vivify](https://github.com/Martz90/vivify) | a919e54b1fc542ddf3b7dc55667df4c92d7bef05 | vivify.css 与 vivify.LICENSE |
| [Magic UI](https://github.com/magicuidesign/magicui) | 6a1257243bc6eb2e571df203307da8a5a3ce8722 | magicui.zip，渐变字、模糊、波纹及跑马灯 |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | 120f64f6ca60348e251f929e9c81f11ccbe45eda | motion-primitives.zip，文字动画 |
| [Remotion Scenes](https://github.com/lifeprompt-team/remotion-scenes) | 02c7a84241da7010b5f59c420b0110aafd1d6f0d | scenes.zip，背景和粒子 |
| [Remotion Video Templates](https://github.com/AleBrito124356/remotion-video-templates) | 90149464d51a43fcb90e15491bf0d681c1b0fa49 | titles.zip，跳字与人物名条 |
| [HyperFrames Motion](https://github.com/2boysfromtown/hyperframes-motion) | 9cafc71ceb82db7d2c669ca02f14fb5ade254ac8 | hyperframes.zip，快闪等 HTML 模板 |
| [useAnimations](https://github.com/useAnimations/react-useanimations) | 010844fbac6f91b378b29615a860a2112eabf265 | motion-assets.mjs 中的图标与 icons.LICENSE |
| [SVG Spinners](https://github.com/n3r4zzurr0/svg-spinners) | abfa05c49acf005b8b1e0ef8eb25a67a7057eb20 | motion-assets.mjs 中的 SVG 与 spinners.LICENSE |
| [lottie-web](https://github.com/airbnb/lottie-web) | npm lottie-web 5.13.0 | lottie.min.js 为 light canvas 播放器与 lottie.LICENSE |

每个 ZIP 内附对应的 LICENSE 或 LICENCE。源码选集用于核对出处，部分 React 组件依赖原项目，拾趣使用 artwork.mjs 的本地 Canvas 改编版。文字、颜色、构图和时长已针对短视频调整。使用图标时仅在浏览器中调整颜色和进度，保留原 JSON。动效预设的 32 组 CSS 关键帧可在安装 web 依赖后，用 node motion-vendor/build.mjs 从本目录的 CSS 和 selection.json 重建。另有 8 个自制转场。

[Higgsfield](https://higgsfield.ai/) 的素材名称和公开预览地址由 MCP 的运镜及营销视频目录选取。hf-examples.mjs 保存 2026-12-27 的固定选集及原创拍摄建议。在线预览地址可能改变，接入没有使用账户密钥、上传素材、复制官方视频或发起生成。
