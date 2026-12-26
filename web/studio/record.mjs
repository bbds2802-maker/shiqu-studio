// The preview and recording use the same centre crop. Only camera pixels and
// microphone audio enter the file. No teleprompter text or mascot is baked in.
export function recorder(dialog, { begin, done }) {
  const q = (s) => dialog.querySelector(s);
  const canvas = q("#qcamera"),
    camera = q("#qenable"),
    toggle = q("#qcapture"),
    message = q("#qmessage");
  const source = document.createElement("video");
  source.playsInline = true;
  source.muted = true;
  let stream,
    record,
    frame,
    clock,
    epoch = 0,
    output,
    disposed = false;
  const stopTracks = (s) => s?.getTracks().forEach((track) => track.stop());
  function cleanup() {
    epoch++;
    cancelAnimationFrame(frame);
    clearInterval(clock);
    stopTracks(output);
    stopTracks(stream);
    output = stream = source.srcObject = null;
    canvas.hidden = toggle.hidden = true;
    camera.hidden = false;
    toggle.textContent = "开始录制";
    camera.disabled = false;
    toggle.disabled = false;
    dialog.classList.remove("qonair");
  }
  function stop() {
    if (record && record.state !== "inactive") {
      toggle.disabled = true;
      record.stop();
    }
    cleanup();
  }
  function error(text) {
    cleanup();
    message.textContent = text;
  }
  function draw() {
    const { videoWidth: w, videoHeight: h } = source;
    if (w && h) {
      const ratio = Math.max(canvas.width / w, canvas.height / h);
      canvas
        .getContext("2d", { alpha: false })
        .drawImage(
          source,
          (canvas.width - w * ratio) / 2,
          (canvas.height - h * ratio) / 2,
          w * ratio,
          h * ratio,
        );
    }
    frame = requestAnimationFrame(draw);
  }
  camera.onclick = async () => {
    if (
      !navigator.mediaDevices?.getUserMedia ||
      !window.MediaRecorder ||
      !canvas.captureStream
    ) {
      message.textContent = "浏览器不支持直接录制，可以在手机上录好再导入。";
      return;
    }
    const key = ++epoch;
    camera.disabled = true;
    message.textContent = "正在请求摄像头和麦克风权限…";
    try {
      const input = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 1280 },
          frameRate: { ideal: 24 },
        },
      });
      if (key !== epoch || disposed || !dialog.open) {
        stopTracks(input);
        return;
      }
      stream = input;
      source.srcObject = stream;
      await source.play();
      if (key !== epoch) return;
      canvas.hidden = toggle.hidden = false;
      camera.hidden = true;
      message.textContent = "预览中 · 只录人像和声音，开始录制时提词从头播放。";
      draw();
    } catch {
      if (key === epoch)
        error("无法打开摄像头或麦克风。请检查浏览器权限，或录好后导入。");
    }
  };
  toggle.onclick = () => {
    if (record?.state === "recording") {
      stop();
      return;
    }
    if (!stream || record) return;
    try {
      output = canvas.captureStream(24);
      stream.getAudioTracks().forEach((a) => output.addTrack(a));
      const mimeType = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/webm;codecs=vp8,opus",
        "video/mp4",
        "video/webm",
      ].find((t) => MediaRecorder.isTypeSupported(t));
      const local = (record = new MediaRecorder(output, {
        ...(mimeType ? { mimeType } : {}),
        videoBitsPerSecond: 4200000,
      }));
      const pieces = [];
      let failed = false;
      local.ondataavailable = (e) => {
        if (e.data.size) pieces.push(e.data);
      };
      local.onerror = () => {
        failed = true;
        error("录制已中断。请检查设备后重新录制。");
      };
      const start = performance.now();
      local.onstop = () => {
        const elapsed = (performance.now() - start) / 1000;
        cleanup();
        record = null;
        if (disposed || failed) return;
        if (elapsed < 2.1 || !pieces.length) {
          message.textContent = "录制太短，请至少录 3 秒。";
          return;
        }
        const type = pieces[0].type || local.mimeType;
        const ext = type.startsWith("video/mp4") ? "mp4" : "webm";
        done(
          new File(pieces, "拾趣口播-" + Date.now() + "." + ext, { type }),
          elapsed,
        );
      };
      local.start(1000);
      dialog.classList.add("qonair");
      toggle.textContent = "停止并使用";
      begin();
      const tick = () => {
        const seconds = (performance.now() - start) / 1000;
        message.textContent =
          "● 录制中 " + Math.floor(seconds) + " 秒 · 暂停提词不影响录制";
        if (seconds >= 178) stop();
      };
      tick();
      clock = setInterval(tick, 200);
    } catch {
      record = null;
      error("当前浏览器无法录制此格式，可以使用手机拍摄后导入。");
    }
  };
  function hidden() {
    if (document.hidden) stop();
  }
  document.addEventListener("visibilitychange", hidden);
  window.addEventListener("pagehide", stop);
  dialog.addEventListener("close", stop);
  dialog.oncancel = (e) => {
    if (record) {
      e.preventDefault();
      stop();
    }
  };
  return () => {
    disposed = true;
    document.removeEventListener("visibilitychange", hidden);
    window.removeEventListener("pagehide", stop);
    stop();
  };
}
