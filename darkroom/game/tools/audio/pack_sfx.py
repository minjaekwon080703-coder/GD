"""Pack every short sound and loop in art/audio/sfx/ into one file, art/audio/sfx/pack-sfx.mp3.

Why: the game link holds at most 512 files, so the 18 sounds travel as 1. audio.ts decodes the pack once and
cuts each sound back out as its own buffer, so they play exactly as before (loops still loop seamlessly).
Usage:

    python3 pack_sfx.py SRC_DIR OUT_FILE     # SRC_DIR holds the single sound files (bell.mp3, rain.mp3, ...)

Layout: 0.05 s of silence, one full-scale click (the sync mark: a decoder may add a few ms of its own silence at
the start, and audio.ts finds the click to measure it), 0.25 s of silence, then each sound followed by 0.25 s of
silence. Mono 44.1 kHz, CBR 128 kbps (above the sources' 80-96 kbps, so a second encode loses nothing you can hear).
Prints the table for SFX_AT in src/ui/audio.ts: [start, length] in samples at 44.1 kHz. Needs ffmpeg.
"""
import array, os, subprocess, sys, tempfile, wave

RATE = 44100
MARK = 2205          # the click's sample
GAP = RATE // 4

def pcm(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(RATE), '-'],
                         capture_output=True, check=True).stdout
    return array.array('h', raw)

def main(src, out):
    names = sorted(f[:-4] for f in os.listdir(src) if f.endswith('.mp3') and not f.startswith('pack-'))
    data = array.array('h', [0] * MARK) + array.array('h', [32767]) + array.array('h', [0] * GAP)
    rows = []
    for n in names:
        s = pcm(os.path.join(src, n + '.mp3'))
        rows.append(f'  {n}: [{len(data)}, {len(s)}],')
        data += s + array.array('h', [0] * GAP)
    w = os.path.join(tempfile.mkdtemp(), 'pack.wav')
    with wave.open(w, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes(data.tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '128k', out], check=True)
    print('\n'.join(rows))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
