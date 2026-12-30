# Fabrique les sons à partir du paquet npm game-sound-effects 0.2.6 (enregistrements CC0).
import subprocess, sys, pathlib
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds'
CUT = 'silenceremove=start_periods=1:start_threshold=-38dB'
SONS = {  # nom: (source, durée max, crête visée en dB, filtre)
    'prend': ('casino-audio/card-slide-1', .25, -5, ''), 'pose': ('casino-audio/card-place-2', .35, -2, ''), 'assis': ('impact-sounds/impactPlate_light_001', .4, -3, ''),
    'tire': ('casino-audio/card-slide-5', .4, -4, ''), 'melange': ('casino-audio/card-shuffle', 1.1, -3, ''), 'retourne': ('casino-audio/card-place-4', .3, -5, ''),
    'faux': ('rpg-audio/bookPlace1', .35, -3, 'asetrate=44100*.8,aresample=44100'), 'note': ('impact-sounds/impactGlass_medium_004', .6, -2, ''),
    'surgit': ('opengameart/pop-2', .4, -3, ''), 'verre': ('impact-sounds/impactGlass_light_000', .7, -3, ''), 'photo': ('opengameart/camera-2', .9, -2, ''),
    'gagne': ('music-jingles/jingles_PIZZI03', 2.5, -2, ''), 'perdu': ('music-jingles/jingles_PIZZI01', 1.6, -4, 'asetrate=44100*.75,aresample=44100'), 'nappe': ('casino-audio/card-fan-1', .9, -3, ''),
}
run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-y', *map(str, a)], capture_output=True, text=True, check=True).stderr
for name, (src, dur, peak, extra) in SONS.items():
    f = ','.join(x for x in ['aresample=44100', CUT, extra, f'atrim=0:{dur}', 'asetpts=N/SR/TB'] if x)
    top = float(run('-i', SRC / f'{src}.mp3', '-ac', 1, '-af', f + ',volumedetect', '-f', 'null', '-').split('max_volume: ')[1].split(' dB')[0])
    run('-i', SRC / f'{src}.mp3', '-ac', 1, '-af', f'{f},volume={peak - top}dB,areverse,afade=d=0.03,areverse', '-ar', 44100, '-b:a', '96k', OUT / f'{name}.mp3')
    print(name, top)
