"""Render a villancico as a nylon-string guitar MP3, with the start time of every lyric line.

    pip install numpy; pip install --no-deps tinysoundfont   # plus ffmpeg on the PATH
    npm pack generaluser                                     # GeneralUser.sf2 is inside
    python3 tools/guitarra.py tutaina path/to/GeneralUser.sf2

Writes audio/<id>-<speed>-<key>.mp3 for three speeds and three keys (original, and one full
tone either way), and adds the line times to js/tiempos.js.
"coro" (the short gozos chorus) has a single version, audio/coro.mp3.
The accompaniments are original; the tunes are traditional or in the public domain.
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
    "G": ("G2", "D3", ["G3", "B3"]),
    "D": ("D3", "A2", ["F#3", "A3"]),
    "Bb": ("Bb2", "F2", ["D3", "F3"]),
    "Eb": ("Eb3", "Bb2", ["G3", "Bb3"]),
    "Em": ("E2", "B2", ["G3", "B3"]),
    "Am": ("A2", "E3", ["A3", "C4"]),
    "Gm": ("G2", "D3", ["G3", "Bb3"]),
    "Cm": ("C3", "G2", ["Eb3", "G3"]),
    "C7": ("C3", "G2", ["E3", "Bb3"]),
    "D7": ("D3", "A2", ["F#3", "C4"]),
}

# A section is a list of bars: (chord, melody). The melody is "note:beats", "-" is a rest.
# "|" before a note marks where a new line of the lyrics starts. Several chords split the bar evenly.
# Accompaniment styles: "vals" (bass, pluck, pluck), "arpegio" (flowing eighths) and
# "marcha" (bass and pluck in turn, one every "step" beats). "style" is one name, or one per section.
SONGS = {
    "tutaina": {
        "tempos": {"lento": 132, "medio": 150, "rapido": 168}, "beats": 3, "style": {"verso": "arpegio"},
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
    "anton": {
        "tempos": {"lento": 112, "medio": 130, "rapido": 148}, "beats": 3, "style": {"verso": "arpegio"},
        "intro": [("F", "A4:1 A4:1 A4:1"), ("C", "G4:1 G4:1 G4:1"), ("G7", "F4:1 F4:1 G4:.5 F4:.5"), ("C", "E4:2 |G4:1")],
        "coro": [
            ("C", "E4:1 E4:.5 D4:.5 E4:.5 F4:.5"), ("C", "G4:1 E4:1 |G4:1"), ("G7", "F4:1 F4:.5 E4:.5 F4:.5 G4:.5"), ("C", "E4:2 |F4:1"),
            ("C", "E4:1 E4:.5 D4:.5 E4:.5 F4:.5"), ("C", "G4:1 E4:1 |G4:1"), ("G7", "F4:1 F4:.5 E4:.5 F4:.5 G4:.5"), ("C", "E4:2 |C4:1"),
            ("F", "A4:1 A4:1 A4:1"), ("C", "G4:1 G4:1 |G4:1"), ("G7", "F4:1 F4:1 G4:.5 F4:.5"), ("C", "E4:2 |C4:1"),
            ("F", "A4:1 A4:1 A4:1"), ("C", "G4:1 G4:1 |G4:1"), ("G7", "F4:1 F4:1 G4:.5 F4:.5"), ("C", "E4:3"),
        ],
        "verso": [
            ("C", "|G4:1.5 E4:.5 G4:1"), ("F", "A4:1.5 F4:.5 A4:1"), ("G7", "G4:2 F4:1"), ("C", "E4:3"),
            ("F", "|F4:1.5 G4:.5 A4:1"), ("G7", "D4:1.5 G4:.5 F4:1"), ("C", "E4:3"), ("C", "E4:2 -:1"),
            ("C", "|G4:1.5 E4:.5 G4:1"), ("F", "A4:1.5 F4:.5 A4:1"), ("G7", "G4:2 F4:1"), ("C", "E4:3"),
            ("F", "|F4:1.5 G4:.5 A4:1"), ("G7", "D4:1.5 G4:.5 F4:1"), ("C", "E4:3"), ("C", "E4:2 |G4:1"),
        ],
        "form": [("intro", None), ("coro", 0), ("verso", 1), ("coro", 0), ("verso", 2), ("coro", 0), ("final", None)],
        "final": [("C", "-:3")],
    },
    "pastores": {
        "tempos": {"lento": 60, "medio": 70, "rapido": 80}, "beats": 2, "style": "marcha", "step": .5,
        "intro": [("Gm", "G4:.5 A4:.25 Bb4:.25 C5:.5 D5:.5"), ("Cm", "Eb5:.5 C5:1 A4:.5"), ("Gm D7", "Bb4:.5 G4:.5 A4:.5 F#4:.5"), ("Gm", "G4:2")],
        "coro": [
            ("Gm", "|D5:.5 C5:.25 Bb4:.25 A4:.5 Bb4:.5"), ("Gm", "A4:.5 G4:1.5"), ("Cm", "|F4:.75 Eb4:.25 F4:.5 Eb4:.5"), ("D7", "D4:2"),
            ("D7", "|D4:.5 E4:.25 F#4:.25 G4:.5 A4:.5"), ("Gm", "Bb4:.5 G4:1.5"), ("Gm", "|G4:.5 F#4:.25 G4:.25 Bb4:.5 A4:.5"), ("D7", "D4:2"),
            ("Gm", "|G4:.5 A4:.25 Bb4:.25 C5:.5 D5:.5"), ("Cm", "Eb5:.5 C5:1 |A4:.5"), ("Gm D7", "Bb4:.5 G4:.5 A4:.5 F#4:.5"), ("Gm", "G4:2"),
        ],
        "verso": [
            ("Gm", "|G4:.5 G4:.25 A4:.25 Bb4:.5 C5:.5"), ("Gm", "D5:.25 Eb5:.25 D5:1.5"), ("D7", "|A4:.5 Bb4:.25 C5:.25 Bb4:.5 A4:.5"), ("Gm", "G4:2"),
            ("Gm", "|G4:.5 G4:.25 A4:.25 Bb4:.5 C5:.5"), ("Gm", "D5:.25 Eb5:.25 D5:1.5"), ("D7", "|A4:.5 Bb4:.25 C5:.25 Bb4:.5 A4:.5"), ("Gm", "G4:2"),
        ],
        "verso2": [
            ("Bb", "|D5:.5 Eb5:.25 F5:.25 Eb5:.5 D5:.5"), ("F", "Eb5:.25 D5:.25 C5:1 -:.5"), ("F", "|C5:.5 D5:.25 Eb5:.25 D5:.5 C5:.5"), ("Bb", "Bb4:1.5 -:.5"),
            ("D7", "|A4:.5 Bb4:.25 C5:.25 Bb4:.5 A4:.5"), ("Eb", "G4:.25 A4:.25 Bb4:1.5"), ("D7", "|A4:.5 Bb4:.25 C5:.25 Bb4:.5 A4:.5"), ("Gm", "G4:2"),
        ],
        "form": [("intro", None), ("coro", 0), ("verso", 1), ("verso2", 2), ("coro", 0), ("final", None)],
        "final": [("Gm", "-:2")],
    },
    "nanita": {
        "tempos": {"lento": 84, "medio": 96, "rapido": 108}, "beats": 3, "style": "arpegio",
        "intro": [("Gm", "G4:1 A4:.5 Bb4:.5 C5:.5 Bb4:.5"), ("Dm", "A4:1 F4:.5 G4:.5 A4:.5 F4:.5"), ("A7", "G4:1 E4:.5 F4:.5 G4:.5 E4:.5"), ("Dm", "F4:1 D4:2")],
        "coro": [
            ("Dm", "|D4:1 D4:.5 E4:.5 F4:.5 G4:.5"), ("Dm", "A4:1 A4:.5 |A4:.5 Bb4:.5 G4:.5"), ("Dm", "A4:1 A4:.5 A4:.5 Bb4:.5 G4:.5"), ("Dm", "D5:1 A4:2"),
            ("Gm", "|G4:1 A4:.5 Bb4:.5 C5:.5 Bb4:.5"), ("Dm", "A4:1 F4:.5 |G4:.5 A4:.5 F4:.5"), ("A7", "G4:1 E4:.5 F4:.5 G4:.5 E4:.5"), ("Dm", "F4:1 D4:2"),
        ],
        "verso": [
            ("D", "|F#4:.5 A4:.5 D5:1 C#5:.5 B4:.5"), ("D", "D5:1 A4:2"), ("G", "|B4:1 A4:1 G4:1"), ("D", "F#4:.5 G4:.5 A4:2"),
            ("D", "|F#4:.5 A4:.5 D5:1 C#5:.5 B4:.5"), ("D", "D5:1 A4:2"), ("G", "|B4:1 A4:1 G4:1"), ("D", "F#4:.5 G4:.5 A4:2"),
            ("Gm", "|Bb4:1 Bb4:.5 Bb4:.5 Bb4:.5 Bb4:.5"), ("D", "A4:1 A4:2"), ("A7", "|G4:1 G4:1 G4:1"), ("D", "F#4:.5 G4:.5 A4:2"),
            ("Gm", "|G4:1 G4:.5 G4:.5 G4:.5 G4:.5"), ("D", "F#4:1 F#4:2"), ("A7", "|E4:1 E4:1 E4:1"), ("D", "F#4:.5 E4:.5 D4:2"),
        ],
        "form": [("intro", None), ("coro", 0), ("verso", 1), ("coro", 0), ("final", None)],
        "final": [("Dm", "-:3")],
    },
    "campana": {
        "tempos": {"lento": 84, "medio": 98, "rapido": 112}, "beats": 2, "style": "marcha", "step": .5,
        "intro": [("Bb", "D5:.5 C5:.5 D5:.5 E5:.5"), ("F", "F5:.5 C5:.5 A4:.5 D5:.5"), ("C7", "C5:.5 Bb4:.5 A4:.5 G4:.5"), ("F", "F4:1 -:1")],
        "verso": [
            ("F", "|F4:1 F4:.5 F4:.5"), ("F", "F4:1 E4:.5 F4:.5"), ("C7", "G4:1.5 E4:.5"), ("C7", "C4:2"),
            ("C7", "|G4:1 G4:.5 A4:.5"), ("C7", "Bb4:1 A4:.5 G4:.5"), ("F", "A4:1.5 G4:.5"), ("F", "F4:2"),
            ("F", "|F4:1 F4:.5 F4:.5"), ("F", "F4:1 E4:.5 F4:.5"), ("C7", "G4:1.5 E4:.5"), ("C7", "C4:2"),
            ("C7", "|G4:1 G4:.5 A4:.5"), ("C7", "Bb4:1 A4:.5 G4:.5"), ("F", "A4:1.5 G4:.5"), ("F", "F4:1.5 |A4:.5"),
        ],
        "coro": [
            ("F", "C5:1 -:.5 C5:.5"), ("Bb", "D5:.5 C5:.5 Bb4:.5 D5:.5"), ("F", "C5:1 -:.5 |C5:.5"), ("Bb", "D5:.5 C5:.5 D5:.5 E5:.5"),
            ("F", "F5:.5 C5:.5 |A4:.5 D5:.5"), ("C7", "C5:.5 Bb4:.5 A4:.5 G4:.5"), ("F", "F4:1 -:1"),
        ],
        "pastor": [
            ("F", "|A4:1.5 Bb4:.5"), ("F", "A4:.5 G4:.5 F4:1"), ("F", "C5:1.5 D5:.5"), ("F", "C5:.5 Bb4:.5 A4:1"),
            ("C", "|C5:1.5 C5:.5"), ("G7", "B4:1.5 G4:.5"), ("C7", "C5:1.5 Bb4:.5"), ("F", "A4:.5 G4:.5 F4:1"),
            ("F", "|A4:1.5 Bb4:.5"), ("F", "A4:.5 G4:.5 F4:1"), ("F", "C5:1.5 D5:.5"), ("F", "C5:.5 Bb4:.5 A4:1"),
            ("C", "|C5:1.5 C5:.5"), ("G7", "B4:1.5 G4:.5"), ("C7", "C5:1.5 Bb4:.5"), ("F", "A4:.5 G4:.5 F4:.5 |A4:.5"),
        ],
        "form": [("intro", None), ("verso", 0), ("coro", 1), ("pastor", 2), ("coro", 1), ("verso", 3), ("coro", 1), ("final", None)],
        "final": [("F", "-:2")],
    },
    "peces": {
        "tempos": {"lento": 92, "medio": 106, "rapido": 120}, "beats": 2, "style": "marcha", "step": .5,
        "intro": [("D7", "C5:.5 Bb4:.5 C5:.5 Bb4:.5"), ("D7", "A4:.5 A4:.5 -:.5 G4:.5"), ("D7", "F#4:.5 G4:.5 A4:.5 Bb4:.5"), ("Gm", "G4:1 -:1")],
        "verso": [
            ("Gm", "|Bb4:1 Bb4:.5 Bb4:.5"), ("Gm", "Bb4:1 A4:.5 G4:.5"), ("D7", "A4:.5 G4:.5 A4:.5 F#4:.5"), ("D7", "D4:1 -:1"),
            ("D7", "|C5:1 C5:.5 C5:.5"), ("D7", "C5:1 Bb4:.5 A4:.5"), ("D7", "Bb4:.5 A4:.5 Bb4:.5 A4:.5"), ("Gm", "G4:1 -:1"),
            ("Gm", "|Bb4:1 Bb4:.5 Bb4:.5"), ("Gm", "Bb4:1 A4:.5 G4:.5"), ("D7", "A4:.5 G4:.5 A4:.5 F#4:.5"), ("D7", "D4:1 -:1"),
            ("D7", "|C5:1 C5:.5 C5:.5"), ("D7", "C5:1 Bb4:.5 A4:.5"), ("D7", "Bb4:.5 A4:.5 Bb4:.5 A4:.5"), ("Gm", "G4:1 -:.5 |G4:.25 A4:.25"),
        ],
        "coro": [
            ("Gm", "Bb4:.5 A4:.5 Bb4:.5 A4:.5"), ("Gm", "Bb4:.5 Bb4:.5 -:.5 |Bb4:.5"), ("D7", "C5:.5 Bb4:.5 C5:.5 Bb4:.5"), ("D7", "A4:.5 A4:.5 -:.5 |A4:.25 Bb4:.25"),
            ("D7", "C5:.5 Bb4:.5 C5:.5 Bb4:.5"), ("D7", "A4:.5 A4:.5 -:.5 |G4:.5"), ("D7", "F#4:.5 G4:.5 A4:.5 Bb4:.5"), ("Gm", "G4:.5 G4:.5 -:1"),
            ("Gm", "|Bb4:1 Bb4:.5 A4:.5"), ("Gm", "Bb4:.5 Bb4:.5 -:.5 |Bb4:.5"), ("D7", "C5:.5 Bb4:.5 C5:.5 Bb4:.5"), ("D7", "A4:1 -:.5 |A4:.25 Bb4:.25"),
            ("D7", "C5:.5 Bb4:.5 C5:.5 Bb4:.5"), ("D7", "A4:.5 A4:.5 -:.5 |G4:.5"), ("D7", "F#4:.5 G4:.5 A4:.5 Bb4:.5"), ("Gm", "G4:1.5 -:.5"),
        ],
        "form": [("intro", None), ("verso", 0), ("coro", 1), ("verso", 2), ("coro", 1), ("final", None)],
        "final": [("Gm", "-:2")],
    },
    "noche": {
        "tempos": {"lento": 84, "medio": 96, "rapido": 108}, "beats": 3, "style": "arpegio",
        "intro": [("C", "C5:1.5 G4:.5 E4:1"), ("G7", "G4:1.5 F4:.5 D4:1"), ("C", "C4:3"), ("C", "-:3")],
        "verso": [
            ("C", "|G4:1.5 A4:.5 G4:1"), ("C", "E4:3"), ("C", "G4:1.5 A4:.5 G4:1"), ("C", "E4:3"),
            ("G7", "|D5:2 D5:1"), ("G7", "B4:3"), ("C", "C5:2 C5:1"), ("C", "G4:3"),
            ("F", "|A4:2 A4:1"), ("F", "C5:1.5 B4:.5 A4:1"), ("C", "G4:1.5 A4:.5 G4:1"), ("C", "E4:3"),
            ("F", "|A4:2 A4:1"), ("F", "C5:1.5 B4:.5 A4:1"), ("C", "G4:1.5 A4:.5 G4:1"), ("C", "E4:3"),
            ("G7", "|D5:2 D5:1"), ("G7", "F5:1.5 D5:.5 B4:1"), ("C", "C5:3"), ("C", "E5:3"),
            ("C", "|C5:1.5 G4:.5 E4:1"), ("G7", "G4:1.5 F4:.5 D4:1"), ("C", "C4:3"), ("C", "-:3"),
        ],
        "form": [("intro", None), ("verso", 0), ("verso", 1), ("verso", 2), ("final", None)],
        "final": [("C", "-:3")],
    },
    "jingle": {
        "tempos": {"lento": 132, "medio": 156, "rapido": 180}, "beats": 4, "style": "marcha", "step": 1,
        "intro": [("Bb", "Bb4:1 Bb4:1 Bb4:1.5 Bb4:.5"), ("F", "Bb4:1 A4:1 A4:1 A4:.5 A4:.5"), ("C7", "C5:1 C5:1 Bb4:1 G4:1"), ("F", "F4:4")],
        "verso": [
            ("F", "|C4:1 A4:1 G4:1 F4:1"), ("F", "C4:3 |C4:.5 C4:.5"), ("F", "C4:1 A4:1 G4:1 F4:1"), ("Bb", "D4:4"),
            ("Gm", "|D4:1 Bb4:1 A4:1 G4:1"), ("C7", "E4:4"), ("C7", "|C5:1 C5:1 Bb4:1 G4:1"), ("F", "A4:4"),
            ("F", "|C4:1 A4:1 G4:1 F4:1"), ("F", "C4:4"), ("F", "|C4:1 A4:1 G4:1 F4:1"), ("Bb", "D4:2 -:1 |D4:1"),
            ("Gm", "D4:1 Bb4:1 A4:1 G4:1"), ("C7", "C5:1 C5:1 C5:1 |C5:1"), ("C7", "D5:1 C5:1 Bb4:1 G4:1"), ("F", "F4:3 -:1"),
        ],
        "coro": [
            ("F", "|A4:1 A4:1 A4:2"), ("F", "A4:1 A4:1 A4:2"), ("F", "|A4:1 C5:1 F4:1.5 G4:.5"), ("F", "A4:4"),
            ("Bb", "|Bb4:1 Bb4:1 Bb4:1.5 Bb4:.5"), ("F", "Bb4:1 A4:1 A4:1 |A4:.5 A4:.5"), ("G7", "A4:1 G4:1 G4:1 A4:1"), ("C7", "G4:2 C5:2"),
            ("F", "|A4:1 A4:1 A4:2"), ("F", "A4:1 A4:1 A4:2"), ("F", "|A4:1 C5:1 F4:1.5 G4:.5"), ("F", "A4:4"),
            ("Bb", "|Bb4:1 Bb4:1 Bb4:1.5 Bb4:.5"), ("F", "Bb4:1 A4:1 A4:1 |A4:.5 A4:.5"), ("C7", "C5:1 C5:1 Bb4:1 G4:1"), ("F", "F4:4"),
        ],
        "form": [("intro", None), ("verso", 0), ("coro", 1), ("verso", 2), ("coro", 1), ("final", None)],
        "final": [("F", "-:4")],
    },
    "adeste": {
        "tempos": {"lento": 92, "medio": 104, "rapido": 116}, "beats": 4, "style": "arpegio",
        "intro": [("Bb G7", "Bb4:1 A4:1 G4:1 F4:1"), ("C7", "E4:1 D4:1 C4:1 Bb4:1"), ("F C7", "A4:2 G4:2"), ("F", "F4:3 |F4:1")],
        "verso": [
            ("F", "F4:2 C4:1 F4:1"), ("C7", "G4:2 C4:2"), ("F", "|A4:1 G4:1 A4:1 Bb4:1"), ("F C7", "A4:2 G4:1 |F4:1"),
            ("Dm G7", "F4:2 E4:1 D4:1"), ("C F", "E4:1 F4:1 G4:1 A4:1"), ("C G7", "E4:2 D4:2"), ("C", "C4:4"),
            ("F", "|C5:2 Bb4:1 A4:1"), ("C7 F", "Bb4:2 A4:2"), ("C7 Dm", "|G4:1 A4:1 F4:1 G4:1"), ("C7", "E4:1 D4:1 C4:1 |F4:1"),
        ],
        "coro": [
            ("F C7", "F4:1 E4:1 F4:1 G4:1"), ("F", "F4:2 C4:1 |A4:1"), ("F", "A4:1 G4:1 A4:1 Bb4:1"), ("F C7", "A4:2 G4:1 |A4:1"),
            ("Bb G7", "Bb4:1 A4:1 G4:1 F4:1"), ("C7", "E4:1 D4:1 C4:1 |Bb4:1"), ("F C7", "A4:2 G4:2"), ("F", "F4:3 |F4:1"),
        ],
        "form": [("intro", None), ("verso", 0), ("coro", 1), ("verso", 2), ("coro", 1), ("verso", 3), ("coro", 1), ("final", None)],
        "final": [("F", "-:4")],
    },
    "emmanuel": {
        "tempos": {"lento": 60, "medio": 70, "rapido": 80}, "beats": 4, "style": "arpegio",
        "intro": [("Em D Em Em", "E4:.5 G4:.5 A4:.5 F#4:.5 E4:.5 D4:.5 E4:1"), ("Em", "-:3.5 |E4:.5")],
        "verso": [
            ("Em D7", "G4:.5 B4:.5 B4:.5 B4:.5 A4:.5 C5:.5 B4:.5 A4:.5"), ("G Em", "G4:1.5 |A4:.5 B4:.5 G4:.5 E4:.5 G4:.5"),
            ("D Em", "A4:.5 F#4:.5 E4:.5 D4:.5 E4:1.5 |A4:.5"), ("Am Em", "A4:.5 E4:.5 E4:.5 F#4:.5 G4:1 F#4:.5 E4:.5"),
            ("D Em", "D4:1.5 |G4:.5 A4:.5 B4:.5 B4:.5 B4:.5"), ("D7 G", "A4:.5 C5:.5 B4:.5 A4:.5 G4:1.5 |D5:.5"),
        ],
        "coro": [
            ("G Em", "D5:1.5 B4:.5 B4:1.5 B4:.5"), ("Am G", "A4:.5 C5:.5 B4:.5 A4:.5 G4:.5 |A4:.5 B4:.5 G4:.5"),
            ("Em D Em Em", "E4:.5 G4:.5 A4:.5 F#4:.5 E4:.5 D4:.5 E4:1"), ("Em", "-:3.5 |E4:.5"),
        ],
        "form": [("intro", None), ("verso", 0), ("coro", 1), ("verso", 2), ("coro", 1), ("verso", 3), ("coro", 1), ("final", None)],
        "final": [("Em", "-:4")],
    },
    # Short refrain for the gozos; a tied note simply runs past its bar line
    "coro": {
        "tempos": {"lento": 100}, "beats": 2, "style": "marcha", "step": .5, "tail": 2.2,
        "coro": [
            ("Dm", "A4:1.5 F4:.5"), ("Dm", "D4:2"), ("Dm", "A4:.5 A4:.5 Bb4:.5 A4:.25 A4:.5"), ("A7 D7", "-:.25 G4:.5 E4:.25 F4:.5 F#4:.5"),
            ("A7", "G4:1.5 E4:.5"), ("A7", "C#4:2"), ("A7", "G4:.5 G4:.5 A4:.5 G4:.25 G4:.5"), ("Dm", "-:.25 F4:.5 E4:.25 F4:.5 G4:.5"),
            ("Dm", "A4:.5 A4:.5 G#4:.5 A4:.5"), ("D7", "A4:2"), ("Gm", "G4:2"), ("Gm", "Bb4:2"),
            ("Dm", "A4:1 G4:1"), ("Dm", "A4:.25 A4:.5 A4:.25 G4:.5 F4:.5"), ("A7", "G4:.25 G4:.5 G4:.25 F4:.5 E4:.5"), ("Dm", "D4:2"),
        ],
        "form": [("coro", None), ("final", None)],
        "final": [("Dm", "-:2")],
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
        style = song.get("style", "vals")
        style = style if isinstance(style, str) else style.get(section, "vals")
        closing = index >= len(form) - 2
        for n, (names, melody) in enumerate(bars):
            last = section == "final"
            # Ease into the ending
            b = beat * (1 + 0.07 * max(0, n - len(bars) + 4)) if closing and not last else beat
            human = lambda: rnd.gauss(0, 0.006)
            chords = names.split()
            bar = b * song["beats"]
            t = now
            tune = []
            if closing and not last and n == len(bars) - 1:
                melody = melody.split(" |")[0]  # nothing follows, so no pickup
            for token in melody.split():
                line = token.startswith("|")
                pitch, length = token.lstrip("|").split(":")
                if line:
                    starts.append(round(t, 2))
                if pitch != "-":
                    tune.append((t, float(length) * b, midi(pitch)))
                t += float(length) * b
            sounding = {p for _, _, p in tune}
            for s, d, p in tune:
                accent = 100 if abs(s - now) < 0.01 else 90
                events.append((s + human() * 0.6, d * 1.12, p, accent + rnd.randint(-5, 5), "melody"))
            if last:  # roll the closing chord
                low, third = midi(names[:2].rstrip("m7") + "3"), 15 if "m" in names else 16
                low -= 12 if low > 51 else 0
                for i, up in enumerate((0, 7, 12, third, 19, 24)):
                    events.append((now + i * 0.055, 4.5, low + up, 78 - 2 * i, "chord"))
                now += song.get("tail", 5)
                continue
            span = song["beats"] / len(chords)
            for c, chord in enumerate(chords):
                bass, alt, inner = CHORDS[chord]
                at = now + c * span * b
                low = alt if c == 0 and n % 2 and bars[n - 1][0].split()[-1] == chord and style != "marcha" else bass
                strings = [midi(x) for x in inner if midi(x) not in sounding] or [midi(inner[0])]
                if style == "marcha":  # bass and pluck in turn
                    step = song["step"]
                    for k in range(round(span / step)):
                        when = at + k * step * b
                        if k % 2 == 0:
                            events.append((when + human(), 1.9 * step * b, midi(bass if k % 4 == 0 else alt), (74 if k % 4 == 0 else 66) + rnd.randint(-4, 4), "chord"))
                        else:
                            for j, p in enumerate(strings):
                                events.append((when + j * 0.012 + human(), 0.95 * step * b, p, 56 + rnd.randint(-4, 4), "chord"))
                    continue
                events.append((at + human(), span * b * 0.98, midi(low), 74 + rnd.randint(-4, 4), "chord"))
                if style == "arpegio":
                    for k in range(1, round(span * 2)):
                        p = strings[0] if k % 2 else strings[-1]
                        events.append((at + k * b / 2 + human(), (span - k / 2) * b, p, (56 if k % 2 == 0 else 46) + rnd.randint(-4, 4), "chord"))
                else:
                    for k in (1, 2):
                        for j, p in enumerate(strings):
                            events.append((at + k * b + j * 0.012 + human(), b * 0.95, p, (62 if k == 1 else 55) + rnd.randint(-4, 4), "chord"))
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
    out = ROOT / "audio" / ("coro.mp3" if name == "coro" else f"{name}-{speed}-{key}.mp3")
    out.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
                    "-af", "loudnorm=I=-16:TP=-3", "-ar", str(RATE), "-b:a", "96k", str(out)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    return f"{out.name} {length:.1f}s"


def main():
    name, soundfont = sys.argv[1], sys.argv[2]
    song = SONGS[name]
    with ProcessPoolExecutor(4) as pool:
        for job in [pool.submit(make, name, s, k, soundfont) for s in song["tempos"] for k in (["original"] if name == "coro" else KEYS)]:
            print(job.result())
    if name == "coro":
        return
    path = ROOT / "js" / "tiempos.js"
    prefix = "const TIEMPOS = "
    data = json.loads(path.read_text().split(prefix)[1].rstrip(";\n")) if path.exists() else {}
    data[name] = {"order": [v for _, v in song["form"] if v is not None], "lead": LEAD,
                  "tempos": song["tempos"], "lines": arrange(song)[1]}
    path.write_text("// Written by tools/guitarra.py: verses in the order sung, and the second each line starts at the slowest speed.\n"
                    + prefix + json.dumps(data) + ";\n")


if __name__ == "__main__":
    main()
