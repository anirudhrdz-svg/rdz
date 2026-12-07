// One source of truth for timing. Read by story.html (as a script) and by
// score.py / voiceover.py / mix.py (which strip the first line and parse the JSON).
window.TIMELINE = {
  "duration": 52.0,
  "fps": 30,
  "bpm": 100,
  "scenes": [
    {"id": "spark", "start": 0.0, "end": 5.0},
    {"id": "home", "start": 5.0, "end": 8.6},
    {"id": "problem", "start": 8.6, "end": 15.0},
    {"id": "turn", "start": 15.0, "end": 20.2},
    {"id": "options", "start": 20.2, "end": 28.2},
    {"id": "journey", "start": 28.2, "end": 35.0},
    {"id": "proof", "start": 35.0, "end": 41.6},
    {"id": "promise", "start": 41.6, "end": 46.4},
    {"id": "brand", "start": 46.4, "end": 52.0}
  ],
  "drops": [
    {"start": 4.45, "hit": 5.0},
    {"start": 14.35, "hit": 15.0},
    {"start": 40.95, "hit": 41.6}
  ],
  "sfx": [
    {"t": 8.6, "kind": "whoosh"},
    {"t": 13.9, "kind": "collapse"},
    {"t": 17.84, "kind": "glint"},
    {"t": 18.1, "kind": "glint"},
    {"t": 18.42, "kind": "glint"},
    {"t": 20.2, "kind": "whoosh"},
    {"t": 20.8, "kind": "glint"},
    {"t": 22.12, "kind": "glint"},
    {"t": 23.46, "kind": "glint"},
    {"t": 28.2, "kind": "whoosh"},
    {"t": 29.54, "kind": "tick"},
    {"t": 30.48, "kind": "tick"},
    {"t": 30.92, "kind": "tick"},
    {"t": 32.38, "kind": "tick"},
    {"t": 35.0, "kind": "whoosh"},
    {"t": 46.4, "kind": "whoosh"},
    {"t": 48.8, "kind": "chime"}
  ],
  "voice": [
    {"t": 0.7, "scene": "spark", "text": "Every family has a recipe it never wrote down."},
    {"t": 5.3, "scene": "home", "text": "It began in Jordan, and found its home in Dubai."},
    {"t": 9.2, "scene": "problem", "text": "But in a city this fast, food can lose its story."},
    {"t": 15.45, "scene": "turn", "text": "Three by Eva keeps it simple. Flour, water, salt."},
    {"t": 20.8, "scene": "options", "text": "Sit at our table, learn our recipes, or take a little home."},
    {"t": 28.7, "scene": "journey", "text": "Passed down by hand, from mother to daughters, all the way to your table."},
    {"t": 35.9, "scene": "proof", "text": "One mother, two daughters, and one family table."},
    {"t": 42.0, "scene": "promise", "text": "So take your seat, and let the story unfold."},
    {"t": 49.6, "scene": "brand", "text": "Three by Eva."}
  ],
  "cues": {"flour": 17.84, "water": 18.1, "salt": 18.42, "dine": 20.8, "learn": 22.12, "take": 23.46, "j0": 29.54, "j1": 30.48, "j2": 30.92, "j3": 32.38, "seat": 42.2, "unfold": 43.4}
};
