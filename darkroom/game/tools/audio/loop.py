import sys, numpy as np, subprocess
src, out, start, length, xf, target = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
sr = 44100
raw = subprocess.run(['ffmpeg','-v','error','-ss',str(start),'-t',str(length+xf),'-i',src,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32).copy()
L, X = int(length*sr), int(xf*sr)
a, tail = x[:L].copy(), x[L:L+X]
r = np.linspace(0, 1, X, dtype=np.float32)
a[:X] = a[:X]*np.sqrt(r) + tail*np.sqrt(1-r)
rms = np.sqrt(np.mean(a**2)); a *= (10**(target/20))/rms
a = np.clip(a, -0.98, 0.98)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','80k',out],input=a.tobytes(),check=True)
print(out, L/sr)
