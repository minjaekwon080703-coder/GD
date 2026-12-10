#!/bin/bash
# proc IN OUT START END FILTERS(optional) -- trims, mono, peak-normalises to -2 dB, mp3 96k
set -e
S=/tmp/dl/sfx; O=/home/user/GD/darkroom/art/audio/sfx
one() { in=$S/$1.mp3; out=$O/$2.mp3; ss=$3; to=$4; extra=${5:-anull}
  ffmpeg -v error -y -ss $ss -to $to -i $in -ac 1 -ar 44100 -af "$extra" /tmp/p.wav
  mx=$(ffmpeg -i /tmp/p.wav -af volumedetect -f null - 2>&1 | grep -o 'max_volume: [-0-9.]*' | awk '{print $2}')
  g=$(python3 -c "print(-2-($mx))")
  ffmpeg -v error -y -i /tmp/p.wav -af "volume=${g}dB" -c:a libmp3lame -b:a 96k $out
  echo "$2 gain ${g}dB $(stat -c%s $out)"; }
one stamp stamp 0.46 0.98 "afade=t=out:st=0.42:d=0.1"
one draw draw 0.05 0.76 "afade=t=out:st=0.6:d=0.1"
one slide slide 0.05 1.40 "afade=t=out:st=1.15:d=0.2"
one tear tear 0.44 1.12 "afade=t=out:st=0.55:d=0.12"
one pin pin 0 0.55
one string string 0.47 0.86 "afade=t=out:st=0.3:d=0.08"
one lighter lighter 0.07 0.60
one burn burn 0 3.6 "afade=t=in:d=0.15,afade=t=out:st=2.6:d=1.0"
one tick tick 1.1565 5.1208
one bell bell 0 7.9 "afade=t=out:st=7.0:d=0.9"
one reel reel 5 15 "afade=t=in:d=0.3,afade=t=out:st=9.4:d=0.6"
one phone phone 0.05 3.2 "afade=t=out:st=3.0:d=0.15"
one door door 0 1.0
