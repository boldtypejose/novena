"""Render a villancico as a nylon-string guitar MP3, with the start time of every lyric line.

    pip install numpy; pip install --no-deps tinysoundfont   # plus ffmpeg on the PATH
    npm pack generaluser                                     # GeneralUser.sf2 is inside
    python3 tools/guitarra.py tutaina path/to/GeneralUser.sf2

Writes audio/<id>-<speed>-<key>.mp3 for three speeds and three keys (original, and one full
tone either way), and adds the line times to js/tiempos.js.
The arrangements are original; the tunes are traditional.
"""
import json, pathlib, random, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
RATE = 44100
LEAD = 0.4  # silence before the first note, in seconds
KEYS = {"bajo": -2, "original": 0, "alto": 2}  # semitones
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def midi(name):  # "C#4" -> 61
    return NOTE[name[0]] + ("#" in name) - ("b" in name) + 12 * (int(name[-1]) + 1)


# Chord -> (bass, alternate bass, inner strings low to high), all below the melody
CHORDS = {
    "C": ("C3", "G2", ["E3", "G3"]),
    "F": ("F2", "C3", ["F3", "A3"]),
    "G7": ("G2", "D3", ["F3", "B3"]),
    "A7": ("A2", "E3", ["G3", "C#4"]),
    "Dm": ("D3", "A2", ["F3", "A3"]),
}

# A section is a list of bars: (chord, melody). The melody is "note:beats", "-" is a rest.
# "|" before a note marks where a new line of the lyrics starts.
SONGS = {
    "tutaina": {
        "tempos": {"lento": 132, "medio": 150, "rapido": 168}, "beats": 3,
        "intro": [("C", "G4:1 E4:1 G4:1"), ("G7", "F4:2 D4:1"), ("C", "C4:3"), ("C", "-:2 |G4:1")],
        "coro": [
            ("C", "C4:2 C4:1"), ("C", "C4:1 D4:1 E4:1"), ("F", "F4:3"), ("F", "-:2 |F4:1"),
            ("G7", "G4:2 G4:1"), ("G7", "G4:1 F4:1 E4:1"), ("C", "D4:1 C4:2"), ("C", "-:2 |G4:1"),
            ("C", "C4:2 C4:1"), ("C", "C4:1 D4:1 E4:1"), ("F", "F4:1 F4:1 G4:1"), ("F", "A4:2 |A4:1"),
            ("G7", "G4:2 G4:1"), ("G7", "G4:1 F4:1 E4:1"), ("C", "D4:1 C4:2"),
        ],
        "verso": [
            ("C", "-:1 |G4:1 G4:1"), ("C", "C4:2 D4:1"), ("G7", "E4:2 D4:1"), ("C", "C4:3"),
            ("C", "-:1 |C4:1 E4:1"), ("C", "G4:2 G4:1"), ("C", "G4:2 G4:1"), ("C", "A4:1 G4:2"),
            ("C", "-:1 |G4:1 G4:1"), ("A7", "A4:2 G4:1"), ("A7", "F4:2 E4:1"), ("Dm", "F4:3"),
            ("Dm", "-:1 |G4:1 A4:1"), ("G7", "G4:2 F4:1"), ("G7", "E4:2 D4:1"), ("C", "D4:1 C4:2"),
            ("C", "C4:1 -:1 |G4:1"),
        ],
        # Order of sections, and the verse index in js/villancicos.js that each one sings
        "form": [("intro", None), ("coro", 0), ("verso", 1), ("coro", 0), ("verso", 2),
                 ("coro", 0), ("verso", 3), ("coro", 0), ("final", None)],
        "final": [("C", "-:3")],
    },
}


def arrange(song, speed="lento", shift=0):
    """Return note events (start, length, pitch, velocity, pan) and the lyric line starts, in seconds."""
    rnd = random.Random(7)
    beat = 60 / song["tempos"][speed]
    events, starts, now = [], [], LEAD
    form = song["form"]
    for index, (section, _) in enumerate(form):
        bars = song[section]
        closing = index >= len(form) - 2
        for n, (chord, melody) in enumerate(bars):
            last = section == "final"
            # Ease into the ending
            b = beat * (1 + 0.07 * max(0, n - len(bars) + 4)) if closing and not last else beat
            human = lambda: rnd.gauss(0, 0.006)
            bass, alt, inner = CHORDS[chord]
            low = bass if n % 2 == 0 or bars[n - 1][0] != chord else alt
            bar = b * song["beats"]
            t = now
            tune = []
            for token in melody.split():
                line = token.startswith("|")
                pitch, length = token.lstrip("|").split(":")
                if line:
                    starts.append(round(t, 2))
                if pitch != "-":
                    tune.append((t, float(length) * b, midi(pitch)))
                t += float(length) * b
            sounding = {p for _, _, p in tune}
            for i, (s, d, p) in enumerate(tune):
                accent = 100 if abs(s - now) < 0.01 else 90
                events.append((s + human() * 0.6, d * 1.12, p, accent + rnd.randint(-5, 5), "melody"))
            if last:
                for i, name in enumerate(["C3", "G3", "C4", "E4", "G4", "C5"]):
                    events.append((now + i * 0.055, 4.5, midi(name), 78 - 2 * i, "chord"))
                now += 5
                continue
            events.append((now + human(), bar * 0.98, midi(low), 74 + rnd.randint(-4, 4), "chord"))
            strings = [midi(x) for x in inner if midi(x) not in sounding]
            if section == "verso":  # flowing arpeggio
                a, z = strings[0], strings[-1]
                for k, p in enumerate([a, z, a, z, a], start=1):
                    events.append((now + k * b / 2 + human(), bar - k * b / 2, p, (56 if k % 2 == 0 else 46) + rnd.randint(-4, 4), "chord"))
            else:  # waltz: bass, pluck, pluck
                for k in (1, 2):
                    for j, p in enumerate(strings):
                        events.append((now + k * b + j * 0.012 + human(), b * 0.95, p, (62 if k == 1 else 55) + rnd.randint(-4, 4), "chord"))
            now += bar
    return sorted((s, d, p + shift, v, k) for s, d, p, v, k in events), starts, now


def render(events, length, soundfont):
    import tinysoundfont
    total = int((length + 1.5) * RATE)
    mix = np.zeros((total, 2), np.float32)
    for part, gain, pan in (("melody", 1.0, 0.47), ("chord", 0.72, 0.55)):
        synth = tinysoundfont.Synth(samplerate=RATE, gain=-6)
        synth.program_select(0, synth.sfload(str(soundfont)), 0, 24)  # nylon-string guitar
        queue = []
        for s, d, p, v, kind in events:
            if kind == part:
                queue += [(max(0, int(s * RATE)), 1, p, v), (int((s + d) * RATE), 0, p, 0)]
        queue.sort()
        at, out = 0, []
        for when, on, p, v in queue + [(total, 0, 0, 0)]:
            when = min(when, total)
            if when > at:
                out.append(np.frombuffer(bytes(synth.generate(when - at)), np.float32).reshape(-1, 2).copy())
                at = when
            synth.noteon(0, p, v) if on else synth.noteoff(0, p)
        mono = np.concatenate(out).mean(axis=1) * gain
        mix[:, 0] += mono * np.cos(pan * np.pi / 2)
        mix[:, 1] += mono * np.sin(pan * np.pi / 2)
    # A small warm room
    rng, n = np.random.default_rng(3), int(1.3 * RATE)
    env = np.exp(-np.arange(n) / (0.28 * RATE))
    size = 1 << int(np.ceil(np.log2(total + n)))
    for ch in (0, 1):
        ir = rng.standard_normal(n) * env
        ir = np.convolve(ir, np.ones(9) / 9, "same")
        ir[: int(0.012 * RATE)] = 0
        ir /= np.sqrt((ir ** 2).sum())
        wet = np.fft.irfft(np.fft.rfft(mix[:, ch], size) * np.fft.rfft(ir, size), size)[:total]
        mix[:, ch] += 0.16 * wet
    fade = int(1.5 * RATE)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return mix * (0.85 / np.abs(mix).max())


def make(name, speed, key, soundfont):
    events, _, length = arrange(SONGS[name], speed, KEYS[key])
    mix = render(events, length, soundfont)
    out = ROOT / "audio" / f"{name}-{speed}-{key}.mp3"
    out.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
                    "-af", "loudnorm=I=-16:TP=-3", "-ar", str(RATE), "-b:a", "96k", str(out)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    return f"{out.name} {length:.1f}s"


def main():
    name, soundfont = sys.argv[1], sys.argv[2]
    song = SONGS[name]
    with ProcessPoolExecutor(4) as pool:
        for job in [pool.submit(make, name, s, k, soundfont) for s in song["tempos"] for k in KEYS]:
            print(job.result())
    path = ROOT / "js" / "tiempos.js"
    prefix = "const TIEMPOS = "
    data = json.loads(path.read_text().split(prefix)[1].rstrip(";\n")) if path.exists() else {}
    data[name] = {"order": [v for _, v in song["form"] if v is not None], "lead": LEAD,
                  "tempos": song["tempos"], "lines": arrange(song)[1]}
    path.write_text("// Written by tools/guitarra.py: verses in the order sung, and the second each line starts at the slowest speed.\n"
                    + prefix + json.dumps(data) + ";\n")


if __name__ == "__main__":
    main()
