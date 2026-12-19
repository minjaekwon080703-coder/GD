"""Pack the six whole score tracks (title/map, street, interrogation, club, pub, diner radio) into one file,
art/audio/music/pack-score.mp3, to keep the game link under its 512-file cap.

Unlike pack.py these are not trimmed, faded or levelled: each plays whole and loops, exactly as it did as its own
file. Stereo 44.1 kHz, CBR 128 kbps (seeking by time stays exact; above the sources' 96 kbps), 1 s of silence after each.
Usage:  python3 pack_score.py SRC_DIR OUT_FILE      Prints the offsets for PACKED in src/ui/audio.ts. Needs ffmpeg.
"""
import os, subprocess, sys, tempfile, wave

RATE, GAP = 44100, 1.0
ITEMS = [('docks', 'night-on-the-docks-trumpet.mp3'), ('street', 'deadly-roulette.mp3'), ('grill', 'bass-walker.mp3'),
         ('club', 'spy-glass.mp3'), ('pub', 'fig-leaf-rag-distressed.mp3'), ('radio', 'night-in-venice.mp3')]

def main(src, out):
    tmp = tempfile.mkdtemp()
    parts, t, lines = [], 0.0, []
    for name, fn in ITEMS:
        w = os.path.join(tmp, name + '.wav')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(src, fn), '-af', f'apad=pad_dur={GAP}',
                        '-ac', '2', '-ar', str(RATE), w], check=True)
        with wave.open(w) as f:
            n = f.getnframes() / RATE
        lines.append(f"  {name}: {{ pack: 'score', start: {t:.2f}, end: {t + n - GAP:.2f} }},")
        parts.append(w)
        t += n
    lst = os.path.join(tmp, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{x}'\n" for x in parts))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-map_metadata', '-1',
                    '-c:a', 'libmp3lame', '-b:a', '128k', out], check=True)
    print('\n'.join(lines))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
