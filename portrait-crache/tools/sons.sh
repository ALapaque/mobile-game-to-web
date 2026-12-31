#!/bin/bash
# Refait les sons. npm pack game-sound-effects@0.2.6, puis : bash tools/sons.sh package/public/sounds
S=$1; O=$S/opengameart; D=$(cd "$(dirname "$0")/../sounds" && pwd)
m() { local o=$1 f=$2; shift 2; ffmpeg -v error -y -i "$f" -ac 1 -ar 44100 -af "$1" -b:a 80k "$D/$o.mp3"; }
T="silenceremove=start_periods=1:start_threshold=-42dB"
m touche $S/ui-audio/click3.mp3 "$T,volume=0.8"
m choix $O/pop-2.mp3 "$T,volume=0.8"
m avale $O/drink-2.mp3 "$T,asetrate=44100*.8,aresample=44100"
m plaf1 $O/squish-2.mp3 "$T"
m plaf2 $O/squish-3.mp3 "$T"
m plaf3 $O/squish-5.mp3 "$T,asetrate=44100*.85,aresample=44100"
m roulement $O/drumroll-1.mp3 "$T,atrim=0:1.7,afade=t=out:st=1.5:d=0.2"
m oh $S/freesound/gasp-2.mp3 "$T,volume=1.6"
m rire $O/laugh-1.mp3 "$T,volume=1.8"
m bravo $O/applause-1.mp3 "atrim=0.3:4.2,asetpts=PTS-STARTPTS,afade=t=in:d=0.15,afade=t=out:st=2.4:d=1.5"
m fin $S/music-jingles/jingles_PIZZI07.mp3 "$T,volume=1.8"
m surgit $O/page_turn-2.mp3 "$T,volume=0.8"
m page $O/page_turn-1.mp3 "$T,volume=0.8"
m note $S/impact-sounds/impactBell_heavy_003.mp3 "$T,atrim=0:0.7,afade=t=out:st=0.4:d=0.3"
ffmpeg -v error -y -i $O/spray-1.mp3 -i $O/pop-2.mp3 -filter_complex "[0]$T,atrim=0:0.26,asetrate=44100*.7,aresample=44100,afade=t=out:st=0.2:d=0.14,volume=0.8[a];[1]asetrate=44100*.6,aresample=44100[b];[b][a]amix=inputs=2:duration=longest:normalize=0" -ac 1 -ar 44100 -b:a 80k "$D/crache.mp3"
