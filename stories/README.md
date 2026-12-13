# Shape & Chance: episode stories

Every episode's script lives in this folder, one file per champion:

| File | Topic | Champion |
|---|---|---|
| `geometry.js` | Geometry and measures | Akano |
| `number.js` | Number | Riku |
| `algebra.js` | Algebra | Daichi |
| `ratio.js` | Ratio, proportion and rates of change | Hikari & Kage |
| `probability.js` | Probability | Mei |
| `statistics.js` | Statistics | Sora |

The game code (`quest.js`) reads these files. Nothing to do with the story lives in the code any more.

## What an episode looks like

```
{
  "n": 101, "no": 1, "name": "Place value and ordering", "tech": "Rank Order", "type": "Defence", "t": "num",
  "sc": [
    {"w": "N", "s": "Triazaki Castle, at dawn...", "v": ["loc", "village", "Triazaki Castle Town"], "a": "ns01_00", "d": 5.86},
    ...
  ]
}
```

Episode fields:

- `n`: the episode's ID. **Don't change it**: saved progress and practice questions are linked to it.
- `no`: the episode number shown on the quest map.
- `name`: the episode title.
- `tech` / `type`: the technique earned and whether it's an Attack or a Defence.
- `t`: the topic code (`geo`, `num`, `alg`, `rat`, `pro`, `sta`). Leave it as it is.
- `side`: `1` marks a side quest (stretch content). It doesn't count toward the main battle.
- `sc`: the scenes, one line each, played in order.

Scene fields:

- `w`: who is speaking. `N` = narrator, `A` = this topic's champion (in ratio, `A` and `B` are the twins), `K` = Kuzure, `C` = another character (named in `who`).
- `who`: the name shown for a `C` speaker, e.g. `"Villager"`.
- `s`: **the words shown on screen. This is the part to edit.**
- `say`: how the voice reads the line, when that's different from `s` (e.g. "ninety degrees" for "90°").
- `v`: what's drawn on screen. `["loc", ...]` is a location backdrop; the other entries are maths diagrams.
- `l`: highlighted key points that pop up during the line.
- `a` / `d`: the recorded voice clip and how long it runs. **Don't change these by hand.**
- `act` (optional): a stage direction for the champion's puppet in location scenes: `"alert"` (snaps round at a sound), `"nod"` (a firm nod). The puppet talks on its own whenever the champion speaks. Puppets are being trialled in Akano's Episode 1 first.

## Editing safely

1. **Change only what's inside the quotes** after `"s":` (and `"say":`, if there is one). Keep the quote marks and the commas between lines.
2. **Use curly quotes or apostrophes inside a line** (’ “ ”), or put a backslash in front of a straight double quote: `\"`.
3. **Re-record the voice after changing words.** The narration is a recording, so changing `s` changes the text on screen but not what's spoken. List the episodes you've changed and ask Claude to re-voice those lines.
4. **Adding or removing a scene** is fine. Copy a whole `{ ... }` line, keep the commas between lines, and leave out `a` and `d` until it's voiced.
5. House style: "zero", not "nought". Every speaker gets their own icon.

If something breaks after an edit, it's almost always a missing comma or quote mark. Ask Claude to check the file.
