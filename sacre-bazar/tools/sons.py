# Fabrique les sons à partir du paquet npm game-sound-effects 0.2.6 (enregistrements CC0).
# python3 tools/sons.py <dossier du paquet>/public/sounds
import subprocess, sys, pathlib
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds'
CUT = 'silenceremove=start_periods=1:start_threshold=-38dB'
SONS = {  # nom: (source, durée max, crête visée en dB, filtre)
    'prend': ('rpg-audio/handleSmallLeather', .3, -5, ''), 'pose': ('impact-sounds/impactWood_light_001', .3, -3, ''), 'crochet': ('rpg-audio/metalClick', .35, -4, ''),
    'tombe': ('impact-sounds/impactSoft_medium_001', .35, -4, ''), 'non': ('impact-sounds/impactPlank_medium_000', .35, -4, 'asetrate=44100*.8,aresample=44100'), 'note': ('impact-sounds/impactGlass_medium_004', .6, -2, ''),
    'surgit': ('opengameart/spring-2', .5, -5, ''), 'cavale': ('opengameart/whoosh-2', .9, -3, ''), 'chute': ('impact-sounds/impactWood_heavy_000', .4, -3, ''), 'carton': ('opengameart/paper-2', .6, -3, ''),
    'porte': ('rpg-audio/doorOpen_1', .9, -3, ''), 'claque': ('rpg-audio/doorClose_1', .6, -3, ''), 'gagne': ('music-jingles/jingles_PIZZI07', 2.5, -2, ''), 'ronfle': ('opengameart/breath-1', 1.6, -8, ''),
}
run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-y', *map(str, a)], capture_output=True, text=True, check=True).stderr
for name, (src, dur, peak, extra) in SONS.items():
    f = ','.join(x for x in ['aresample=44100', CUT, extra, f'atrim=0:{dur}', 'asetpts=N/SR/TB'] if x)
    top = float(run('-i', SRC / f'{src}.mp3', '-ac', 1, '-af', f + ',volumedetect', '-f', 'null', '-').split('max_volume: ')[1].split(' dB')[0])
    run('-i', SRC / f'{src}.mp3', '-ac', 1, '-af', f'{f},volume={peak - top}dB,areverse,afade=d=0.03,areverse', '-ar', 44100, '-b:a', '96k', OUT / f'{name}.mp3')
    print(name, top)
