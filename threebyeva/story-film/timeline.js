// One source of truth for timing. Read by story.html (as a script) and by
// score.py / voiceover.py / mix.py (which strip the first line and parse the JSON).
window.TIMELINE = {
  "duration": 52.0,
  "fps": 30,
  "bpm": 100,
  "scenes": [
    { "id": "spark",   "start": 0.0,  "end": 5.0 },
    { "id": "home",    "start": 5.0,  "end": 8.6 },
    { "id": "problem", "start": 8.6,  "end": 15.0 },
    { "id": "turn",    "start": 15.0, "end": 20.2 },
    { "id": "options", "start": 20.2, "end": 28.2 },
    { "id": "journey", "start": 28.2, "end": 35.0 },
    { "id": "proof",   "start": 35.0, "end": 41.6 },
    { "id": "promise", "start": 41.6, "end": 46.4 },
    { "id": "brand",   "start": 46.4, "end": 52.0 }
  ],
  "drops": [
    { "start": 4.45,  "hit": 5.0 },
    { "start": 14.35, "hit": 15.0 },
    { "start": 40.95, "hit": 41.6 }
  ],
  "sfx": [
    { "t": 8.6,  "kind": "whoosh" },
    { "t": 13.9, "kind": "collapse" },
    { "t": 17.7, "kind": "glint" }, { "t": 18.55, "kind": "glint" }, { "t": 19.4, "kind": "glint" },
    { "t": 20.2, "kind": "whoosh" },
    { "t": 21.0, "kind": "glint" }, { "t": 23.4, "kind": "glint" }, { "t": 25.8, "kind": "glint" },
    { "t": 28.2, "kind": "whoosh" },
    { "t": 28.9, "kind": "tick" }, { "t": 30.3, "kind": "tick" }, { "t": 31.7, "kind": "tick" }, { "t": 33.1, "kind": "tick" },
    { "t": 35.0, "kind": "whoosh" },
    { "t": 46.4, "kind": "whoosh" },
    { "t": 48.8, "kind": "chime" }
  ],
  "voice": [
    { "t": 0.7,  "scene": "spark",   "text": "Every family has a recipe it never wrote down." },
    { "t": 6.1,  "scene": "home",    "text": "This one came from Jordan." },
    { "t": 9.3,  "scene": "problem", "text": "But in a city this fast," },
    { "t": 11.7, "scene": "problem", "text": "food can lose its story." },
    { "t": 15.6, "scene": "turn",    "text": "Three by Eva keeps it simple." },
    { "t": 17.7, "scene": "turn",    "text": "Flour." },
    { "t": 18.55,"scene": "turn",    "text": "Water." },
    { "t": 19.4, "scene": "turn",    "text": "Salt." },
    { "t": 21.0, "scene": "options", "text": "Sit at our table." },
    { "t": 23.4, "scene": "options", "text": "Learn our recipes." },
    { "t": 25.8, "scene": "options", "text": "Take a little home." },
    { "t": 29.0, "scene": "journey", "text": "Passed down, by hand," },
    { "t": 32.6, "scene": "journey", "text": "all the way to your table." },
    { "t": 36.2, "scene": "proof",   "text": "One mother. Two daughters." },
    { "t": 42.2, "scene": "promise", "text": "Take your seat." },
    { "t": 44.1, "scene": "promise", "text": "Let the story unfold." },
    { "t": 49.8, "scene": "brand",   "text": "Three by Eva." }
  ]
};
