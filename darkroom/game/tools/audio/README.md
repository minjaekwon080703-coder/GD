# How the audio files were made

The finished files are in `darkroom/art/audio/` (sources and licenses: `CREDITS.md` there).

- `freesound_search.py "rubber stamp"` lists CC0 sounds on Freesound, most downloaded first, with each
  one's preview link (no account needed).
- `trim.sh` cuts each short sound to the part that matters, makes it mono, levels it to -2 dB peak and saves
  a 96 kbps MP3. It expects the downloads in `/tmp/dl/sfx/` named by their game name (`stamp.mp3` ...).
- `loop.py IN OUT START LENGTH CROSSFADE LOUDNESS` makes a seamless loop (the rain, the downpour, the hiss):
  the end is blended into the start so there is no click where it repeats.
  Used: rain `20 48 3 -20`, downpour `5 40 3 -16`, hiss `12 10 1.5 -24`.
- The typewriter file is four single keys a quarter second apart (from 0.2, 0.8, 1.46 and 2.0 s of the original).
- Music: `ffmpeg -i IN -af loudnorm=I=-18:TP=-1.5:LRA=11 -ar 44100 -map_metadata -1 -c:a libmp3lame -b:a 96k OUT`.

Needs `ffmpeg` and Python with numpy.
