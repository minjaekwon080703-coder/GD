"""Cut the four Korean fonts down to the Hangul the language file uses (Dec 17, 2026).

The full fonts are 1-3 MB each; the game link is near its file cap and should stay quick, so each is cut to the
characters in src/i18n/ko/*.json (plus a space and Korean punctuation) and written as woff2 into src/i18n/fonts/.
Run again whenever the language file changes:  python3 tools/i18n/subset.py
Fonts (SIL Open Font License 1.1, from github.com/google/fonts): Song Myung (reading text),
Nanum Pen Script (handwriting), Black Han Sans (stamps, headlines, buttons).
Incheon Edu Sotong (bold marker writing; free font of the Incheon Office of Education: free use and embedding,
no selling the font itself). It is not on GitHub: copy IncheonEduSotong.ttf from the project files
(darkroom/korean/fonts/) into tools/i18n/.fonts/ before running.
"""
import pathlib, re, sys, urllib.request
from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'tools' / 'i18n' / '.fonts'
OUT = ROOT / 'src' / 'i18n' / 'fonts'
FONTS = {
    'ko-type': 'songmyung/SongMyung-Regular.ttf',
    'ko-hand': 'nanumpenscript/NanumPenScript-Regular.ttf',
    'ko-stamp': 'blackhansans/BlackHanSans-Regular.ttf',
    'ko-marker': 'local/IncheonEduSotong.ttf',
}

def main() -> None:
    text = ''.join(f.read_text(encoding='utf8') for f in sorted((ROOT / 'src' / 'i18n' / 'ko').glob('*.json')))
    text += (ROOT / 'src' / 'ui' / 'screens' / 'pause.ts').read_text(encoding='utf8')  # the language row's own word
    chars = {c for c in text if ord(c) > 0x2E7F} | set(' \u3000\u00b7')
    CACHE.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    for name, src in FONTS.items():
        ttf = CACHE / pathlib.Path(src).name
        if not ttf.exists() and src.startswith('local/'):
            sys.exit(f'{ttf.name} is missing from {CACHE}: copy it from the project files (darkroom/korean/fonts/).')
        if not ttf.exists():
            urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/' + src, ttf)
        opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']; opts.name_IDs = ['*']
        f = subset.load_font(str(ttf), opts)
        s = subset.Subsetter(opts); s.populate(text=''.join(sorted(chars))); s.subset(f)
        out = OUT / f'{name}.woff2'
        subset.save_font(f, str(out), opts)
        print(f'{out.name}: {out.stat().st_size // 1024} KB, {len(chars)} characters')

if __name__ == '__main__':
    sys.exit(main())
