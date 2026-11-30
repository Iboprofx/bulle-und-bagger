#!/usr/bin/env bash
# Usage: prep_audio.sh <orig.mp3> <out.mp3>  – Stille am Anfang/Ende entfernen, 12 % schneller
set -e
ffmpeg -v error -y -i "$1" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.12" -b:a 192k "$2"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$2"
