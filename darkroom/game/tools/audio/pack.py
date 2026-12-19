"""Pack the per-character / per-suspect / per-boss / per-place music into four long MP3 files.

Why: the game link holds at most 512 files, so 18 tracks travel as 4 files. audio.ts seeks to a
track's start in its pack and loops inside it. Usage:

    python3 pack.py SRC_DIR OUT_DIR [PACK ...]   # SRC_DIR holds the incompetech MP3s under their own names; name packs to make only those

Prints the offsets as TypeScript for PACKED in src/ui/audio.ts (also written to OUT_DIR/packs.txt).
Each track: first MAX seconds, levelled to -18 LUFS, mono 44.1 kHz, 0.4 s fade in, 4 s fade out,
then 1 s of silence before the next. The packs are CBR 64 kbps so seeking by time is exact.
Needs ffmpeg.
"""
import os, subprocess, sys, tempfile, wave

MAX = 150.0
GAP = 1.0
PACKS = {
    'heroes': [('ray', 'Hard Boiled.mp3'), ('nora', 'Sad Trio.mp3'), ('john', 'As I Figure.mp3'), ('pruitt', 'Covert Affair.mp3')],
    'suspects': [('moreau', 'Vanishing.mp3'), ('dewey', 'I Knew a Guy.mp3'), ('vivian', 'Evening Fall - Piano.mp3'),
                 ('whitcomb', 'Intractable.mp3'), ('deacon', 'Oppressive Gloom.mp3')],
    'bosses': [('choirboy', 'Night Vigil.mp3'), ('coyle', 'Mystery Sax.mp3'), ('shaw', 'Smoking Gun.mp3'), ('final', 'Lightless Dawn.mp3')],
    'places': [('chapel', 'Amazing Grace 2011.mp3'), ('hotel', 'Cool Vibes.mp3'), ('pawnradio', 'Long Stroll.mp3'),
               ('endrain', 'Rains Will Fall.mp3'), ('sun', 'Peaceful Desolation.mp3')],
    # Dec 18: a theme per street lane, the random nobody's sit-down, and the killer's tail
    'lanes': [('lanedocks', 'Dark Fog.mp3'), ('lanedowntown', 'Dances and Dames.mp3'), ('lanehills', 'Interloper.mp3'),
              ('lanemarket', 'Investigations.mp3'), ('nobody', 'Unanswered Questions.mp3'), ('killer', 'Volatile Reaction.mp3')],
}

def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True, check=True).stdout)

def main(src, out, only=()):
    os.makedirs(out, exist_ok=True)
    lines = []
    tmp = tempfile.mkdtemp()
    for pack, items in PACKS.items():
        if only and pack not in only:
            continue
        parts, t = [], 0.0
        for name, fn in items:
            p = os.path.join(src, fn)
            d = min(MAX, dur(p))
            w = os.path.join(tmp, f'{pack}-{name}.wav')
            af = f'loudnorm=I=-18:TP=-1.5:LRA=11,afade=t=in:d=0.4,afade=t=out:st={d - 4:.2f}:d=4,apad=pad_dur={GAP}'
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-t', f'{d:.3f}', '-i', p, '-af', af, '-ac', '1', '-ar', '44100',
                            '-t', f'{d + GAP:.3f}', w], check=True)
            with wave.open(w) as f:
                n = f.getnframes() / f.getframerate()
            lines.append(f"  {name}: {{ pack: '{pack}', start: {t:.2f}, end: {t + d:.2f} }},")
            parts.append(w)
            t += n
        lst = os.path.join(tmp, f'{pack}.txt')
        open(lst, 'w').write(''.join(f"file '{x}'\n" for x in parts))
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-map_metadata', '-1',
                        '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(out, f'pack-{pack}.mp3')], check=True)
    txt = '\n'.join(lines)
    open(os.path.join(out, 'packs.txt'), 'w').write(txt + '\n')
    print(txt)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], tuple(sys.argv[3:]))
