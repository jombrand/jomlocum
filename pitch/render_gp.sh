#!/bin/bash
# renders + muxes the GP video set. usage: bash render_gp.sh
export NODE_PATH=/opt/node-tools/node_modules
cd "$(dirname "$0")"; mkdir -p out/s
L="doctors-find-locum-jobs clinics-fill-your-chair event-organisers-fill-your-seats suppliers-reach-clinics investors-the-short-story trust-and-fairness"
for p in $L; do node render.cjs gp-$p.html out/s/$p.mp4 30 30 >/dev/null 2>&1 & done
node render.cjs gp-doctor-journey.html out/s/doctor-journey.mp4 30 44 >/dev/null 2>&1 &
wait
for p in $L; do ffmpeg -y -v error -i out/s/$p.mp4 -i audio/bed.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/locumjom-gp-$p.mp4; done
ffmpeg -y -v error -i out/s/doctor-journey.mp4 -i audio/bed.wav -af apad=pad_dur=15 -c:v copy -c:a aac -b:a 192k -t 44 -movflags +faststart out/locumjom-gp-doctor-journey.mp4
rm -rf out/s; echo DONE
