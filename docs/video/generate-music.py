# Original ambient background track (synthesised here, no third-party music, no copyright issues).
import numpy as np, wave, sys
sr = 44100
bpm_chord = 4.0  # seconds per chord
# Cmaj7 - Am7 - Fmaj7 - G6 (frequencies in Hz)
n = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 64]]
arp = [[72, 76, 79, 83], [69, 72, 76, 79], [65, 69, 72, 76], [67, 71, 74, 76]]
total = float(sys.argv[2]) if len(sys.argv) > 2 else 64
t_all = np.arange(int(sr * total)) / sr
out = np.zeros_like(t_all)
seg = int(sr * bpm_chord)
for i in range(int(total / bpm_chord) + 1):
    c = chords[i % 4]
    s0 = i * seg
    s1 = min(len(out), s0 + seg + sr)  # 1 s overlap
    if s0 >= len(out): break
    t = np.arange(s1 - s0) / sr
    env = np.minimum(1, t / 1.2) * np.minimum(1, (s1 - s0) / sr - t)
    pad = sum(np.sin(2 * np.pi * n(m) * t) * 0.5 + np.sin(2 * np.pi * n(m) * 1.003 * t) * 0.5 for m in c) / len(c)
    out[s0:s1] += pad * env * 0.35
    # soft plucked arpeggio, 8th notes
    for k in range(8):
        a0 = s0 + int(k * sr * 0.5)
        if a0 >= len(out): break
        a1 = min(len(out), a0 + int(sr * 1.2))
        ta = np.arange(a1 - a0) / sr
        m = arp[i % 4][k % 4]
        out[a0:a1] += np.sin(2 * np.pi * n(m) * ta) * np.exp(-ta * 3.5) * 0.12
# gentle low-pass via moving average, normalise, fade in/out
out = np.convolve(out, np.ones(8) / 8, mode='same')
out /= np.max(np.abs(out)) + 1e-9
fade = int(sr * 3)
out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
pcm = (out * 0.8 * 32767).astype(np.int16)
stereo = np.column_stack([pcm, pcm]).ravel()
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(stereo.tobytes())
print('ok', total)
