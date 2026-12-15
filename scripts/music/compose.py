"""
«Ай» — собственная фортепианная пьеса для сайта.

Мелодия, гармония и аранжировка написаны специально для этого проекта.
Звук рояля: Salamander Grand Piano V3, автор Alexander Holm, лицензия CC BY 3.0.

Запуск:
  npm i --no-save @audio-samples/piano-velocity4 @audio-samples/piano-velocity6 @audio-samples/piano-velocity8
  python3 compose.py <папка node_modules/@audio-samples> <папка для wav>
"""
import sys, os, math
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt

SR = 44100
rng = np.random.default_rng(14)
SAMPLES = sys.argv[1]
OUT = sys.argv[2]

NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def note(n):
    """'Db4' -> midi"""
    flats = {'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#', 'Cb': 'B', 'Fb': 'E'}
    name, octv = n[:-1], int(n[-1])
    if name == 'Cb': octv -= 1
    return NAMES.index(flats.get(name, name)) + 12 * (octv + 1)

# ---------- рояль из сэмплов ----------
_cache = {}
SAMPLED = [m for m in range(21, 109) if NAMES[m % 12] in ('A', 'C', 'D#', 'F#')]
def sample(midi, layer):
    key = (midi, layer)
    if key not in _cache:
        nm = NAMES[midi % 12] + str(midi // 12 - 1)
        d, sr = sf.read(f'{SAMPLES}/piano-velocity{layer}/audio/{nm}v{layer}.ogg', dtype='float32', always_2d=True)
        if d.shape[1] == 1: d = np.repeat(d, 2, 1)
        if sr != SR:
            x = np.arange(int(len(d) * SR / sr)) * sr / SR
            d = np.stack([np.interp(x, np.arange(len(d)), d[:, c]) for c in (0, 1)], 1).astype('float32')
        on = np.argmax(np.abs(d).max(1) > 0.004)
        _cache[key] = d[max(0, on - 60):]
    return _cache[key]

def piano(buf, t, midi, dur, vel, pan=0.0, gain=1.0, layer=None):
    layer = layer or (4 if vel < 0.42 else 6 if vel < 0.66 else 8)
    base = min(SAMPLED, key=lambda s: abs(s - midi))
    s = sample(base, layer)
    ratio = 2 ** ((midi - base) / 12)
    n = int(min(dur + 1.1, len(s) / SR / ratio - 0.02) * SR)
    if n <= 0: return
    x = np.arange(n) * ratio
    i = x.astype(np.int64); f = (x - i)[:, None].astype('float32')
    y = s[i] * (1 - f) + s[np.minimum(i + 1, len(s) - 1)] * f
    env = np.ones(n, 'float32')
    rel = int(0.9 * SR); hold = int(dur * SR)
    if hold < n:
        k = np.arange(n - hold) / rel
        env[hold:] = np.exp(-4.2 * k)
    env[-400:] *= np.linspace(1, 0, 400)
    g = {4: 1.36, 6: 1.12, 8: 1.0}[layer] * (0.35 + 0.65 * vel) * gain
    y = y * env[:, None] * g
    y[:, 0] *= math.cos((pan + 1) * math.pi / 4) * 1.414
    y[:, 1] *= math.sin((pan + 1) * math.pi / 4) * 1.414
    a = int(t * SR); b = min(a + n, len(buf))
    if a < len(buf): buf[a:b] += y[:b - a]

def bell(buf, t, midi, vel, pan=0.0, decay=2.4):
    """Музыкальная шкатулка: чистые затухающие обертоны."""
    f0 = 440 * 2 ** ((midi - 69) / 12)
    n = int(decay * 1.6 * SR); tt = np.arange(n) / SR
    y = np.zeros(n)
    for mult, amp, dk in ((1, 1, 1), (2.0, .32, .62), (3.01, .16, .4), (5.42, .07, .2)):
        if f0 * mult < 15000:
            y += amp * np.sin(2 * np.pi * f0 * mult * tt) * np.exp(-tt / (decay * dk / 3.2))
    y *= np.minimum(1, tt / 0.003) * vel
    st = np.stack([y * math.cos((pan + 1) * math.pi / 4), y * math.sin((pan + 1) * math.pi / 4)], 1)
    a = int(t * SR); b = min(a + n, len(buf))
    buf[a:b] += st[:b - a]

def pad(buf, t, midis, dur, vel):
    """Тёплая струнная подложка."""
    n = int((dur + 1.8) * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 1.3) ** 1.5 * np.where(tt > dur, np.exp(-(tt - dur) * 2.6), 1)
    L = np.zeros(n); R = np.zeros(n)
    for m in midis:
        f0 = 440 * 2 ** ((m - 69) / 12)
        for det, side in ((-5, -1), (0, 0), (6, 1)):
            ph = rng.uniform(0, 6.28)
            f = f0 * 2 ** (det / 1200)
            vib = 0.0022 * np.sin(2 * np.pi * (4.4 + 0.3 * side) * tt + ph) * np.minimum(1, tt / 2)
            phase = 2 * np.pi * np.cumsum(f * (1 + vib)) / SR + ph
            y = np.zeros(n)
            for k in range(1, 8):
                if f * k > 5200: break
                y += np.sin(k * phase) / k ** 1.9
            L += y * (0.5 - 0.35 * side); R += y * (0.5 + 0.35 * side)
    buf_a = int(t * SR); b = min(buf_a + n, len(buf))
    g = vel / max(1, len(midis)) * 0.5
    st = np.stack([L * env, R * env], 1) * g
    buf[buf_a:b] += st[:b - buf_a]

# ---------- гармония (ре-бемоль мажор — тональность «лунного света») ----------
CH = {
    #            бас    арпеджио левой руки                      подложка
    'Db':   ('Db2', ['Ab2', 'Db3', 'Eb3', 'F3', 'Ab3'],      ['Db3', 'Ab3', 'F4']),
    'Ab/C': ('C2',  ['Ab2', 'C3', 'Eb3', 'Ab3', 'Bb3'],      ['C3', 'Ab3', 'Eb4']),
    'Bbm7': ('Bb1', ['F2', 'Bb2', 'Db3', 'F3', 'Ab3'],       ['Bb2', 'F3', 'Db4', 'Ab4']),
    'Gb':   ('Gb1', ['Db2', 'Gb2', 'Bb2', 'Db3', 'F3'],      ['Gb2', 'Db3', 'Bb3', 'F4']),
    'Db/F': ('F2',  ['Ab2', 'Db3', 'F3', 'Ab3', 'Db4'],      ['F3', 'Ab3', 'Db4']),
    'Gb9':  ('Gb1', ['Db2', 'Gb2', 'Ab2', 'Bb2', 'Db3'],     ['Gb2', 'Db3', 'Ab3', 'Bb3']),
    'Ebm7': ('Eb2', ['Bb2', 'Eb3', 'Gb3', 'Bb3', 'Db4'],     ['Eb3', 'Bb3', 'Gb4']),
    'Absus':('Ab1', ['Eb2', 'Ab2', 'Db3', 'Eb3', 'Ab3'],     ['Ab2', 'Eb3', 'Db4']),
    'Ab7':  ('Ab1', ['Eb2', 'Ab2', 'C3', 'Eb3', 'Gb3'],      ['Ab2', 'Eb3', 'C4', 'Gb4']),
    'Ab/Gb':('Gb1', ['Eb2', 'Ab2', 'C3', 'Eb3', 'Ab3'],      ['Gb2', 'Eb3', 'C4']),
    'Fm7':  ('F2',  ['C3', 'Eb3', 'Ab3', 'C4', 'Eb4'],       ['F3', 'C4', 'Ab4']),
    'Gbm6': ('Gb1', ['Db2', 'Gb2', 'A2', 'Db3', 'Eb3'],      ['Gb2', 'Db3', 'A3', 'Eb4']),
}
A_CH  = ['Db', 'Ab/C', 'Bbm7', 'Gb', 'Db/F', 'Gb9', 'Ebm7', 'Absus']
A2_CH = ['Db', 'Ab/C', 'Bbm7', 'Gb', 'Db/F', 'Gb9', ('Ebm7', 'Ab7'), 'Db']
B_CH  = ['Gb', 'Ab/Gb', 'Fm7', 'Bbm7', 'Gb', 'Ab7', 'Gbm6', ('Absus', 'Ab7')]

# ---------- мелодия: (нота, длительность в долях) ----------
MEL_A = [
    [('F5', 1.5), ('Eb5', .5), ('F5', .5), ('Ab5', 1.5)],
    [('Eb5', 2.5), ('Db5', .5), ('C5', .5), ('Db5', .5)],
    [('Db5', 1.5), ('C5', .5), ('Db5', .5), ('F5', 1.5)],
    [('Bb4', 3), ('Ab4', .5), ('Bb4', .5)],
    [('Db5', 1), ('Eb5', .5), ('F5', 1.5), ('Ab5', 1)],
    [('Bb5', 1.5), ('Ab5', .5), ('Gb5', .5), ('F5', 1.5)],
    [('Gb5', 1.5), ('F5', .5), ('Eb5', 1), ('Db5', 1)],
    [('Eb5', 3), (None, 1)],
]
MEL_A2 = MEL_A[:6] + [
    [('Gb5', 1), ('F5', .5), ('Eb5', 1), ('C5', .5), ('Eb5', 1)],
    [('Db5', 3), (None, .5), ('F5', .5)],
]
MEL_B = [
    [('Bb5', 1.5), ('Ab5', .5), ('Bb5', .5), ('Db6', 1.5)],
    [('C6', 1.5), ('Ab5', .5), ('Eb5', 2)],
    [('Ab5', 1.5), ('Gb5', .5), ('Ab5', .5), ('C6', 1.5)],
    [('Bb5', 2), ('F5', .5), ('Ab5', .5), ('Bb5', 1)],
    [('Db6', 1.5), ('C6', .5), ('Bb5', .5), ('Ab5', 1.5)],
    [('Gb5', 1), ('Ab5', 1), ('Eb5', 2)],
    [('Eb5', 1.5), ('Db5', .5), ('A4', 2)],
    [('Ab4', 1), ('Db5', 1), ('C5', 2)],
]

class Song:
    def __init__(self, bpm, bars, tail=5.0):
        self.bpm = bpm
        self.beats = bars * 4
        self.t = [0.0]
        for b in range(self.beats + 8):                       # лёгкое рубато по фразам
            pos = (b % 16) / 16
            slow = 1 + 0.018 * math.cos(2 * math.pi * pos) + (0.05 if b % 32 in (30, 31) else 0)
            if b >= self.beats - 8: slow += 0.045 * (b - self.beats + 8)
            self.t.append(self.t[-1] + 60 / bpm * slow)
        n = int((self.t[self.beats] + tail) * SR)
        self.p, self.b, self.s = (np.zeros((n, 2), 'float32') for _ in range(3))
    def at(self, beat):
        i = int(beat); f = beat - i
        return self.t[i] * (1 - f) + self.t[min(i + 1, len(self.t) - 1)] * f
    def span(self, beat, d): return self.at(min(beat + d, len(self.t) - 2)) - self.at(beat)

def hum(x=0.010): return float(np.clip(rng.normal(0, x), -0.022, 0.022))

def left(song, bar, chord, vel, pattern='flow'):
    parts = chord if isinstance(chord, tuple) else (chord,)
    step = 4 // len(parts)
    for k, c in enumerate(parts):
        bass, arp, _ = CH[c]
        b0 = bar * 4 + k * step
        song_t = song.at(b0)
        hold = song.span(b0, step) + 0.12
        piano(song.p, song_t + 0.012 + abs(hum()), note(bass), hold + .5, vel * 0.98, -0.18, 0.50)
        if pattern == 'full' and note(bass) - 12 >= 25:
            piano(song.p, song_t + 0.012, note(bass) - 12 if note(bass) > 36 else note(bass) + 12, hold, vel * 0.6, -0.15, 0.42)
        seq = [0, 1, 3, 4, 3, 2, 1] if pattern != 'sparse' else [1, 3, 4]
        for j, idx in enumerate(seq):
            beat = (j + 1) * (0.5 if pattern != 'sparse' else 1.0)
            if beat >= step: break
            accent = 0.86 + 0.12 * math.sin(math.pi * beat / step)
            piano(song.p, song.at(b0 + beat) + 0.012 + hum(), note(arp[idx]), hold - song.span(b0, beat), vel * accent * 0.86, -0.12 + 0.07 * idx, 0.64)

def melody(song, bar0, mel, vel, octave=0, double=False, bells=0.0):
    for i, bar in enumerate(mel):
        beat = (bar0 + i) * 4
        phrase = 0.9 + 0.16 * math.sin(math.pi * ((i % 4) + .5) / 4)
        for n, d in bar:
            if n:
                m = note(n) + octave
                v = min(1, vel * phrase * (1.06 if d >= 1.5 else 0.94) + hum(0.02))
                t = song.at(beat) + 0.02 + hum(0.008)
                ln = song.span(beat, d) + 0.25
                piano(song.p, t, m, ln, v, 0.12, 1.75 + 0.5 * max(0, m - 76) / 12, 8 if v > .5 else 6)
                if double: piano(song.p, t + 0.018, m - 12, ln, v * 0.62, 0.05, 1.0)
                if bells: bell(song.b, t, m + 12, bells * v, 0.3, 2.2)
            beat += d

def pads(song, bar, chord, vel):
    parts = chord if isinstance(chord, tuple) else (chord,)
    step = 4 // len(parts)
    for k, c in enumerate(parts):
        b0 = bar * 4 + k * step
        pad(song.s, song.at(b0), [note(x) for x in CH[c][2]], song.span(b0, step), vel)

# ---------- зал ----------
def hall(decay=2.9, pre=0.022, bright=5200):
    n = int((decay * 1.25) * SR); tt = np.arange(n) / SR
    ir = rng.normal(0, 1, (n, 2)) * np.exp(-6.2 * tt / decay)[:, None]
    lo = sosfilt(butter(2, 1500, 'low', fs=SR, output='sos'), ir, axis=0)
    hi = sosfilt(butter(1, bright, 'low', fs=SR, output='sos'), ir, axis=0)
    mixk = np.exp(-3.2 * tt)[:, None]
    ir = hi * mixk + lo * (1 - mixk)
    ir = sosfilt(butter(1, 160, 'high', fs=SR, output='sos'), ir, axis=0)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
    ir = np.concatenate([np.zeros((int(pre * SR), 2)), ir])
    for d, g in ((0.011, .5), (0.019, .4), (0.031, .33), (0.043, .25)):
        i = int(d * SR); ir[i, 0] += g * 9; ir[int(i * 1.13), 1] += g * 9
    return ir / np.sqrt((ir ** 2).sum(0)).max()

def curve(song, pts, n):
    """Динамика: громкость по тактам."""
    x = [int(song.at(min(b * 4, song.beats)) * SR) for b, _ in pts]
    return np.interp(np.arange(n), x, [g for _, g in pts])[:, None]

def finish(song, path, wet=0.24, bells=0.14, strings=0.16, target=-18.5, dyn=((0, 1),)):
    felt = sosfilt(butter(1, 7200, 'low', fs=SR, output='sos'), song.p, axis=0)
    air = sosfilt(butter(2, [1300, 4200], 'band', fs=SR, output='sos'), song.p, axis=0)
    felt = felt + air * 0.55
    dry = felt + song.b * bells + song.s * strings
    send = felt * 0.8 + song.b * bells * 1.6 + song.s * strings * 0.8
    dry = dry * curve(song, dyn, len(dry)); send = send * curve(song, dyn, len(send))
    send = sosfilt(butter(1, 260, 'high', fs=SR, output='sos'), send, axis=0)
    ir = hall()
    rev = np.stack([fftconvolve(send[:, c], ir[:, c])[:len(dry)] for c in (0, 1)], 1)
    mix = dry + rev * wet * 1.7
    mix = sosfilt(butter(1, 95, 'high', fs=SR, output='sos'), mix, axis=0)
    rms = np.sqrt((mix[np.abs(mix).max(1) > 1e-3] ** 2).mean())
    mix *= 10 ** (target / 20) / rms
    mid = mix.mean(1, keepdims=True); mix = mid + (mix - mid) * 0.62         # собранное стерео: хорошо звучит и в одном динамике
    mix = np.tanh(mix * 1.05) / 1.05                         # мягкий потолок
    f = int(2.2 * SR); mix[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
    mix[:200] *= np.linspace(0, 1, 200)[:, None]
    sf.write(path, mix.astype('float32'), SR, subtype='PCM_16')
    print(os.path.basename(path), f'{len(mix)/SR:.1f} c', f'peak {np.abs(mix).max():.2f}')

# ==================== основная тема ====================
s = Song(64, 44)
bar = 0
for i, c in enumerate(['Db', 'Gb9', 'Db', 'Gb9']):                          # вступление
    left(s, i, c, 0.40)
for b, n, v in ((4.0, 'Ab5', .3), (6.0, 'Db6', .28), (7.0, 'Eb6', .26), (12.0, 'F6', .28), (13.5, 'Eb6', .25), (14.0, 'Ab5', .28)):
    piano(s.p, s.at(b), note(n), 2.6, v + .08, .25); bell(s.b, s.at(b), note(n), v, .3)
bar = 4
for i, c in enumerate(A_CH): left(s, bar + i, c, 0.44)
melody(s, bar, MEL_A, 0.60)
bar = 12
for i, c in enumerate(A2_CH): left(s, bar + i, c, 0.48); pads(s, bar + i, c, 0.5)
melody(s, bar, MEL_A2, 0.66)
bar = 20
for i, c in enumerate(B_CH): left(s, bar + i, c, 0.55, 'full'); pads(s, bar + i, c, 0.85)
melody(s, bar, MEL_B, 0.74, double=True)
bar = 28
for i, c in enumerate(A2_CH): left(s, bar + i, c, 0.50); pads(s, bar + i, c, 0.9)
melody(s, bar, MEL_A2, 0.68, double=True, bells=0.8)
bar = 36                                                                    # кода
for i, c in enumerate(['Gb9', 'Gbm6', 'Db', 'Bbm7', 'Gb9', 'Gbm6', 'Db', 'Db']):
    left(s, bar + i, c, 0.42 - i * 0.012, 'flow' if i < 6 else 'sparse'); pads(s, bar + i, c, 0.6 - i * 0.05)
melody(s, bar, [
    [('Bb5', 2), ('Ab5', 1), ('F5', 1)], [('Eb5', 2), ('Db5', 1), ('A4', 1)], [('Ab4', 3), ('F5', 1)], [('Eb5', 1.5), ('Db5', 2.5)],
    [('Bb5', 2), ('Ab5', 1), ('F5', 1)], [('A5', 2), ('Ab5', 1), ('Gb5', 1)], [('F5', 4)], [(None, 4)],
], 0.54, bells=0.35)
for k, n in enumerate(['Db4', 'Ab4', 'Eb5', 'F5', 'Ab5', 'Db6']):
    piano(s.p, s.at(42 * 4 + 4) + k * 0.16, note(n), 5, 0.36 - k * .01, -.2 + .08 * k)
finish(s, f'{OUT}/music.wav', target=-21.0, dyn=((0, 1.5), (3.5, 1.4), (4, 1.05), (12, 1.0), (20, .96), (27, 1.1), (28, .96), (36, .96), (44, 1.0)))

# ==================== тема финала: полнее и светлее ====================
s = Song(72, 26)
ch = B_CH + A2_CH
for i, c in enumerate(['Db', 'Ab/C']):
    left(s, i, c, 0.5, 'full'); pads(s, i, c, 0.8)
for k, n in enumerate(['Ab4', 'Db5', 'F5', 'Ab5', 'Db6', 'F6', 'Ab6']):
    piano(s.p, s.at(1 + k * 0.5), note(n), 3, 0.42 + k * .03, -.2 + .08 * k); bell(s.b, s.at(1 + k * .5), note(n) + 12, .5, .1 * k - .2)
for i, c in enumerate(ch): left(s, 2 + i, c, 0.60, 'full'); pads(s, 2 + i, c, 1.15)
melody(s, 2, MEL_B, 0.80, double=True, bells=0.9)
melody(s, 10, MEL_A2, 0.78, double=True, bells=1.0)
for i, c in enumerate(['Gb9', 'Ab7', 'Fm7', 'Bbm7', 'Gb9', ('Absus', 'Ab7'), 'Db', 'Db']):
    left(s, 18 + i, c, 0.56 - i * .02, 'full' if i < 6 else 'sparse'); pads(s, 18 + i, c, 1.1 - i * .08)
melody(s, 18, [
    [('Db6', 1.5), ('C6', .5), ('Bb5', 1), ('Ab5', 1)], [('C6', 2), ('Ab5', 1), ('Eb5', 1)], [('Ab5', 1.5), ('Gb5', .5), ('Eb5', 2)], [('F5', 1), ('Ab5', 1), ('Db6', 2)],
    [('Bb5', 1.5), ('Ab5', .5), ('F5', 2)], [('Eb5', 2), ('C5', 1), ('Eb5', 1)], [('Db5', 4)], [(None, 4)],
], 0.72, double=True, bells=0.8)
for k, n in enumerate(['Db4', 'Ab4', 'Eb5', 'F5', 'Ab5', 'Db6', 'F6']):
    piano(s.p, s.at(24 * 4 + 2) + k * 0.13, note(n), 5, 0.42, -.2 + .07 * k)
finish(s, f'{OUT}/finale.wav', wet=0.26, strings=0.21, bells=0.16, target=-20.0, dyn=((0, 1.0), (2, .95), (10, 1.0), (18, 1.05), (26, 1.0)))
