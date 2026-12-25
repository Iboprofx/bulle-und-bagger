#!/bin/sh
# Mischt die lizenzfreie Slowed-Lofi-Musik unter ein Video ohne Musik.
# Aufruf: sh pipeline/add_music.sh out/DU-NNN_ig.mp4 out/DU-NNN.mp4 [musik.mp3]
# DU-NNN_ig.mp4 = Render mit "music": 0 (für Instagram, dort kommt der Song aus der Instagram-Bibliothek)
IN="$1"; OUT="$2"; MUSIC="${3:-public/music_slowed_lofi.mp3}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
ffmpeg -y -loglevel error -i "$IN" -stream_loop -1 -i "$MUSIC" -filter_complex \
 "[1:a]loudnorm=I=-27:TP=-8,afade=t=in:d=0.6,afade=t=out:st=$(echo "$DUR - 1.2" | bc):d=1.2[m];[0:a][m]amix=inputs=2:duration=first:normalize=0[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t "$DUR" "$OUT"
echo "ok $OUT"
