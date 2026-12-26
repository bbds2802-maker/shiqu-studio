#!/bin/zsh
set -eu
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")"
if (( $# )); then
  host="$1"
else
  host=$(osascript -e 'POSIX path of (choose file with prompt "选择一条至少 13 秒、带原声的竖屏出镜视频，使用前 13 秒")')
fi
clipduration=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$host" | head -1)
if ! awk -v clipduration="$clipduration" 'BEGIN{exit !(clipduration+0>=12.97)}'; then
  echo "素材需满 13 秒。请从第一句开始，连续拍完三个反应。"
  exit 1
fi
if [[ -z "$(ffprobe -v error -select_streams a:0 -show_entries stream=index -of csv=p=0 "$host")" ]]; then
  echo "没有读到口播声音，请选择带有原声的视频。"
  exit 1
fi
result="半岛环线-真人试剪-$(date +%Y%m%d-%H%M%S).mp4"
ffmpeg -nostdin -v error -n -i "半岛环线-出镜预演.mp4" -t 13 -i "$host" -filter_complex "
[1:v]setpts=PTS-STARTPTS,fps=30,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1,split=3[small][half][full];
[small]trim=start=1.5:end=3.7,crop=720:720:0:210,scale=208:208,format=yuva444p,geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*clip(104-hypot(X-104,Y-104),0,1)'[bubble];
[half]crop=720:640:0:248[lower];
[0:v][bubble]overlay=460:81:enable='between(n,45,110)':eof_action=pass[o1];
[o1][lower]overlay=0:640:enable='between(n,111,164)'[o2];
[o2][full]overlay=0:0:enable='between(n,255,308)',format=yuv420p[v];
[1:a]asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000[voice];
[0:a]volume='if(between(t,5.5,8.48),0.92,0.27)':eval=frame[bed];
[bed][voice]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94:latency=1[a]" \
-map '[v]' -map '[a]' -t 13 -c:v libx264 -preset fast -crf 17 -c:a aac -b:a 192k -movflags +faststart "$result"
echo "已生成 $result"
