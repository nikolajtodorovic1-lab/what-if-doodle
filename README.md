# What If Doodle

A Claude Code skill that turns a story idea into a finished long-form **"What if ...?"** YouTube video in a
black-and-white doodle style. (The colour version is [what-if-studio](https://github.com/nikolajtodorovic1-lab/what-if-studio).)
You send an idea and a length; Claude researches it, writes the script, and the studio animates, voices,
mixes and renders the whole video locally.

![preview](docs/preview.jpg)

- Doodle people: white round heads and bodies, thick black outlines, dot eyes (doctor, astronaut, chef … by shape)
- Line-art backgrounds: 38 places (hospital, library, classroom, living room, office, city, space …)
- Voice-over (Chatterbox, local and free; Kokoro as fallback) with word-timed black captions; the key word gets a hand-drawn underline
- Counters, timers, charts, bars, big numbers, chapter title cards, icons, effects, sound effects and music
- Lands on the length you ask for (`minutes: 10` → a 10:00 video, usually within a second)
- 1920×1080, 30 fps, MP4 + .srt, loudness-normalised to −14 LUFS

## Install (Windows)
Needs ffmpeg, Node.js and Python (the installer tells you the `winget` command for anything missing).
```powershell
git clone https://github.com/nikolajtodorovic1-lab/what-if-doodle
cd what-if-doodle
powershell -ExecutionPolicy Bypass -File install.ps1
```
This installs Playwright, a Python env with the voice models (~1 GB) and the Chatterbox voice (~4 GB, needs an NVIDIA GPU to be fast; skip with -NoChatterbox) and links the skill to
`%USERPROFILE%\.claude\skills\what-if-doodle`.

## Use
In Claude Code:
```
/what-if-doodle what if you read every book ever written? 10 minutes
```
The video lands in `output/<name>.mp4`.

By hand:
```powershell
mkdir projects\demo; copy examples\read-every-book.txt projects\demo\script.txt
.\wis.cmd build demo                 # projects/demo/script.txt -> output/demo.mp4
```
See [SKILL.md](SKILL.md) for the script format and the full catalog, and
[examples/read-every-book.txt](examples/read-every-book.txt) for a complete script.

## License
MIT. Fonts: Poppins and Anton, SIL Open Font License (see `engine/fonts`).
