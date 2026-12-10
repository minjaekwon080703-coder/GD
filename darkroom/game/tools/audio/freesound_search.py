import sys, re, urllib.parse, subprocess, html
q = sys.argv[1]; extra = sys.argv[2] if len(sys.argv) > 2 else ''
url = 'https://freesound.org/search/?' + urllib.parse.urlencode({'q': q, 'f': 'license:"Creative Commons 0"' + extra, 's': 'Downloads (most first)'})
t = subprocess.run(['curl', '-s', '-m', '40', url], capture_output=True, text=True).stdout
for m in re.finditer(r'data-sound-id="(\d+)"\s+data-username="([^"]*)".*?data-mp3="([^"]*)".*?data-title="([^"]*)"\s+data-duration="([\d.]+)".*?data-num-downloads="(\d+)"', t, re.S):
    sid, user, mp3, title, dur, dl = m.groups()
    print(f'{sid}\t{float(dur):6.1f}s\t{dl:>7}\t{user}\t{html.unescape(title)[:60]}\t{mp3}')
