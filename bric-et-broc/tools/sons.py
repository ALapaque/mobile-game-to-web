# Refait les sons à partir du paquet npm game-sound-effects (CC0) : python3 tools/sons.py <paquet>/public/sounds
import subprocess, sys, pathlib
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds'
CUT = 'silenceremove=start_periods=1:start_threshold=-45dB'
# nom : (source, durée, crête en dB, filtre)
SONS = {
    'prend': ('casino-audio/chip-lay-1', .25, -5, ''), 'pose': ('impact-sounds/impactWood_light_001', .3, -4, ''), 'sort': ('opengameart/pop-1', .35, -4, ''),
    'note': ('impact-sounds/impactGlass_medium_004', .6, -3, ''), 'fusion': ('opengameart/pop-3', .35, -5, ''), 'carton': ('casino-audio/cards-pack-open-1', .6, -4, ''),
    'vend': ('rpg-audio/handleCoins', .7, -4, ''), 'refus': ('impact-sounds/impactSoft_medium_001', .3, -4, ''), 'ailes': ('opengameart/wing_flap-1', .8, -6, ''),
    'cui': ('opengameart/bird-2', .7, -8, ''), 'merci': ('opengameart/bicycle_bell-1', .9, -6, ''), 'surgit': ('rpg-audio/cloth3', .5, -8, ''),
    'gagne': ('music-jingles/jingles_PIZZI07', 2.5, -2, ''), 'rideau': ('opengameart/chain-2', .9, -6, ''), 'colle': ('opengameart/magic-3', 1.1, -6, ''),
}
run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-y', *map(str, a)], capture_output=True, text=True, check=True).stderr
for name, (src, dur, peak, extra) in SONS.items():
    f = ','.join(x for x in ['aresample=44100', CUT, extra, f'atrim=0:{dur}', 'asetpts=N/SR/TB'] if x)
    top = float(run('-i', SRC / f'{src}.mp3', '-ac', 1, '-af', f + ',volumedetect', '-f', 'null', '-').split('max_volume: ')[1].split(' dB')[0])
    run('-i', SRC / f'{src}.mp3', '-ac', 1, '-af', f'{f},volume={peak - top}dB,areverse,afade=d=0.03,areverse', '-ar', 44100, '-b:a', '96k', OUT / f'{name}.mp3')
    print(name, top)
